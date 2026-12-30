"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthActionCode, AuthActionState, MarketingActionState } from "./action-state";
import { getAuthActionMessage } from "./action-state";
import {
  AUTH_GROUPS,
  getAuthGroupConfig,
  isAuthCookieName,
  parseAccountGroup,
  recoveryCookieName,
  type AccountGroup,
} from "./groups";
import { createServerSupabaseClient } from "./server";
import { getVerifiedAccount, loadAccountSessions } from "./session";
import { isRecoveryMarkerValid, recoveryCookieOptions } from "./recovery";
import { buildAuthPageHref, buildCallbackUrl, resolveSafeNextPath } from "./urls";
import {
  forgotPasswordFormSchema,
  loginFormSchema,
  normalizeEmail,
  normalizeFullName,
  parseOptIn,
  passwordUpdateFormSchema,
  registerFormSchema,
} from "./validation";
import { sendWelcomeEmailIfNeeded } from "@/lib/email/resend";

const MENTEE_SIGNUP_FAILURE_COPY =
  "We could not create that account. Check your entry details, or create a General account.";
const SEND_FAILURE_COPY = "We could not send that email right now. Please try again shortly.";
const UPDATE_PASSWORD_FAILURE_COPY =
  "We could not update your password right now. Please try again.";

type CookieJar = Awaited<ReturnType<typeof cookies>>;

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function submittedGroup(formData: FormData): AccountGroup | null {
  const raw = getString(formData, "group");
  if (raw.trim() === "") return "general";
  return parseAccountGroup(raw);
}

function resolveNext(value: string, allowReset: boolean): string {
  const safe = resolveSafeNextPath(value === "" ? "/dashboard" : value);
  if (!allowReset) {
    const pathname = new URL(safe, "https://nzvedaz.invalid").pathname;
    if (pathname === "/reset-password") return "/dashboard";
  }
  return safe;
}

function collectFieldErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): NonNullable<AuthActionState["fieldErrors"]> {
  const errors: NonNullable<AuthActionState["fieldErrors"]> = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (key === "email" || key === "password" || key === "confirmPassword" || key === "fullName") {
      errors[key] = issue.message;
    }
  }
  return errors;
}

function errorState(
  group: AccountGroup,
  code: AuthActionCode,
  next: string,
  email?: string,
  fieldErrors?: AuthActionState["fieldErrors"],
  message?: string,
): AuthActionState {
  return {
    status: "error",
    code,
    message: message ?? getAuthActionMessage(code) ?? "Check the highlighted fields.",
    fieldErrors,
    group,
    next,
    email,
  };
}

function successState(group: AccountGroup, code: AuthActionCode, next: string, email?: string): AuthActionState {
  return {
    status: "success",
    code,
    message: getAuthActionMessage(code),
    group,
    next,
    email,
  };
}

function errorText(error: unknown): string {
  if (!error || typeof error !== "object") return "";
  const candidate = error as { code?: unknown; message?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = typeof candidate.message === "string" ? candidate.message : "";
  return `${code} ${message}`.toLowerCase();
}

function isUnverifiedError(error: unknown): boolean {
  const text = errorText(error);
  return (
    text.includes("email_not_confirmed") ||
    text.includes("email_not_verified") ||
    text.includes("email not confirmed") ||
    text.includes("email not verified") ||
    text.includes("confirm your email")
  );
}

function isNeutralSendError(error: unknown): boolean {
  const text = errorText(error);
  return [
    "user_not_found",
    "user not found",
    "no user",
    "signups not allowed",
    "already confirmed",
    "already verified",
    "already registered",
    "user already exists",
    "email address not authorized",
  ].some((marker) => text.includes(marker));
}

function providerSendFailure(group: AccountGroup, next: string, email: string): AuthActionState {
  return errorState(group, "unavailable", next, email, undefined, SEND_FAILURE_COPY);
}

function clearAuthCookiesForGroup(jar: CookieJar, group: AccountGroup): void {
  for (const cookie of jar.getAll()) {
    if (isAuthCookieName(cookie.name, group)) {
      jar.set(cookie.name, "", { path: "/", maxAge: 0 });
    }
  }
}

function clearRecoveryCookie(jar: CookieJar, group: AccountGroup): void {
  jar.set(recoveryCookieName(group), "", { ...recoveryCookieOptions(), maxAge: 0 });
}

export async function registerAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const next = resolveNext(getString(formData, "next"), true);
  const email = normalizeEmail(getString(formData, "email"));
  const group = submittedGroup(formData);
  if (!group) return errorState("general", "invalid-group", next, email);

  const fullName = normalizeFullName(getString(formData, "fullName"));
  const password = getString(formData, "password");
  const confirmPassword = getString(formData, "confirmPassword");
  const marketingOptIn = parseOptIn(formData.get("marketingOptIn"));

  const parsed = registerFormSchema.safeParse({
    email,
    password,
    confirmPassword,
    fullName,
    marketingOptIn: group === "general" ? marketingOptIn : undefined,
    group,
  });
  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error.issues);
    return errorState(
      group,
      "invalid-input",
      next,
      email,
      fieldErrors,
      Object.keys(fieldErrors).length > 0 ? undefined : "Check the highlighted fields.",
    );
  }

  const config = getAuthGroupConfig(group);
  if (!config) return errorState(group, "unavailable", next, email);

  try {
    const supabase = await createServerSupabaseClient(group);
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: buildCallbackUrl(config.siteUrl, group, next),
        data: {
          full_name: parsed.data.fullName,
          account_group: group,
          ...(group === "general" ? { marketing_opt_in: parsed.data.marketingOptIn === true } : {}),
        },
      },
    });

    if (error) {
      if (group === "mentee") {
        return errorState(group, "invalid-input", next, email, undefined, MENTEE_SIGNUP_FAILURE_COPY);
      }
      return successState(group, "check-email", next, email);
    }

    return successState(group, "check-email", next, email);
  } catch {
    return errorState(group, "unavailable", next, email);
  }
}

export async function loginAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const next = resolveNext(getString(formData, "next"), false);
  const email = normalizeEmail(getString(formData, "email"));
  const group = submittedGroup(formData);
  if (!group) return errorState("general", "invalid-group", next, email);

  const intent = getString(formData, "intent") || "password";
  const password = getString(formData, "password");
  const parsed = loginFormSchema.safeParse({
    email,
    intent,
    group,
    next,
    ...(intent === "password" ? { password } : {}),
  });
  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error.issues);
    return errorState(
      group,
      "invalid-input",
      next,
      email,
      fieldErrors,
      Object.keys(fieldErrors).length > 0 ? undefined : "Choose a valid login option.",
    );
  }

  const config = getAuthGroupConfig(group);
  if (!config) return errorState(group, "unavailable", next, email);

  try {
    const supabase = await createServerSupabaseClient(group);

    if (parsed.data.intent === "magic-link") {
      let sendError: unknown = null;
      try {
        const result = await supabase.auth.signInWithOtp({
          email: parsed.data.email,
          options: {
            shouldCreateUser: false,
            emailRedirectTo: buildCallbackUrl(config.siteUrl, group, next),
          },
        });
        sendError = result?.error ?? null;
      } catch {
        return providerSendFailure(group, next, email);
      }
      if (sendError && !isNeutralSendError(sendError)) return providerSendFailure(group, next, email);
      return successState(group, "magic-link-sent", next, email);
    }

    if (parsed.data.intent === "resend-verification") {
      let sendError: unknown = null;
      try {
        const result = await supabase.auth.resend({
          type: "signup",
          email: parsed.data.email,
          options: {
            emailRedirectTo: buildCallbackUrl(config.siteUrl, group, next),
          },
        });
        sendError = result?.error ?? null;
      } catch {
        return providerSendFailure(group, next, email);
      }
      if (sendError && !isNeutralSendError(sendError)) return providerSendFailure(group, next, email);
      return successState(group, "verification-email-sent", next, email);
    }

    const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password });
    if (error) {
      if (isUnverifiedError(error)) {
        try {
          await supabase.auth.signOut({ scope: "local" });
        } catch {
          // The login still failed; the user receives verification guidance.
        }
        return errorState(group, "email-unverified", next, email);
      }
      return errorState(group, "invalid-credentials", next, email);
    }

    const account = await getVerifiedAccount(supabase, group);
    if (!account) {
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Local sign-out cleanup must not expose provider details.
      }
      return errorState(group, "email-unverified", next, email);
    }

    try {
      await sendWelcomeEmailIfNeeded(account, supabase);
    } catch {
      // Welcome delivery is best effort and never blocks login.
    }
  } catch {
    return errorState(group, "unavailable", next, email);
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function requestPasswordResetAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const next = resolveNext(getString(formData, "next"), true);
  const email = normalizeEmail(getString(formData, "email"));
  const group = submittedGroup(formData);
  if (!group) return errorState("general", "invalid-group", next, email);

  const parsed = forgotPasswordFormSchema.safeParse({ email, group });
  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error.issues);
    return errorState(group, "invalid-input", next, email, fieldErrors);
  }

  const config = getAuthGroupConfig(group);
  if (!config) return errorState(group, "unavailable", next, email);

  try {
    const supabase = await createServerSupabaseClient(group);
    const resetNext = buildAuthPageHref("/reset-password", { group });
    const result = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: buildCallbackUrl(config.siteUrl, group, resetNext),
    });
    const error = result?.error ?? null;
    if (error && !isNeutralSendError(error)) return providerSendFailure(group, next, email);
  } catch {
    return providerSendFailure(group, next, email);
  }
  return successState(group, "reset-email-sent", next, email);
}

export async function updatePasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const next = resolveNext(getString(formData, "next"), true);
  const group = submittedGroup(formData);
  if (!group) return errorState("general", "invalid-group", next);

  const password = getString(formData, "password");
  const confirmPassword = getString(formData, "confirmPassword");
  const parsed = passwordUpdateFormSchema.safeParse({ password, confirmPassword, group });
  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error.issues);
    return errorState(group, "invalid-input", next, undefined, fieldErrors);
  }

  const config = getAuthGroupConfig(group);
  if (!config) return errorState(group, "unavailable", next);

  try {
    const supabase = await createServerSupabaseClient(group);
    const account = await getVerifiedAccount(supabase, group);
    if (!account) return errorState(group, "invalid-recovery", next);

    const jar = await cookies();
    const marker = jar.get(recoveryCookieName(group))?.value;
    if (!isRecoveryMarkerValid(marker, account.userId)) {
      return errorState(group, "invalid-recovery", next);
    }

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
      return errorState(group, "unavailable", next, undefined, undefined, UPDATE_PASSWORD_FAILURE_COPY);
    }

    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Browser-side cookie cleanup below still ends the local session.
    }
    clearAuthCookiesForGroup(jar, group);
    clearRecoveryCookie(jar, group);
  } catch {
    return errorState(group, "unavailable", next);
  }

  revalidatePath("/", "layout");
  redirect(buildAuthPageHref("/login", { group, reset: "success" }));
}

export async function updateMarketingPreferenceAction(
  _prev: MarketingActionState,
  formData: FormData,
): Promise<MarketingActionState> {
  const marketingOptIn = parseOptIn(formData.get("marketingOptIn"));
  const sessions = await loadAccountSessions();
  if (!sessions.general) {
    return { status: "error", message: "Sign in with a verified General account to update this setting." };
  }

  try {
    const supabase = await createServerSupabaseClient("general");
    const { error } = await supabase.rpc("set_own_marketing_preference", { p_opt_in: marketingOptIn });
    if (error) return { status: "error", message: "Could not save your preference. Try again." };
  } catch {
    return { status: "error", message: "Could not save your preference. Try again." };
  }

  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { status: "success", message: "Preference saved.", marketingOptIn };
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();

  for (const group of AUTH_GROUPS) {
    if (getAuthGroupConfig(group)) {
      try {
        const supabase = await createServerSupabaseClient(group);
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Continue signing out the other group and clear local cookies.
      }
    }
    clearAuthCookiesForGroup(jar, group);
    clearRecoveryCookie(jar, group);
  }

  revalidatePath("/", "layout");
  redirect("/");
}
