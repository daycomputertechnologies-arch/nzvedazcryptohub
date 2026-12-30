import type { AccountGroup } from "./groups";

export type AuthActionCode =
  | "check-email"
  | "magic-link-sent"
  | "reset-email-sent"
  | "verification-email-sent"
  | "password-updated"
  | "invalid-input"
  | "invalid-recovery"
  | "invalid-credentials"
  | "email-unverified"
  | "unavailable"
  | "callback-failed"
  | "invalid-group";

export type AuthActionState = {
  status: "idle" | "error" | "success";
  code?: AuthActionCode;
  message?: string;
  fieldErrors?: Partial<Record<"email" | "password" | "confirmPassword" | "fullName", string>>;
  group: AccountGroup;
  next?: string;
  email?: string;
};

export type MarketingActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  marketingOptIn?: boolean;
};

const COPY: Partial<Record<AuthActionCode, string>> = {
  "check-email": "Check your email to verify your account.",
  "password-updated": "Your password has been updated. Log in with your new password.",
  "invalid-input": "Check the highlighted fields.",
  "invalid-recovery": "Your recovery link is invalid or expired. Request a new one.",
  "invalid-credentials":
    "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
  "email-unverified":
    "Verify your email before logging in. You can request a new verification link or reset your password.",
  "magic-link-sent": "If that account exists, a magic link is on its way.",
  "verification-email-sent":
    "If that account needs verification, a new verification link is on its way.",
  "reset-email-sent": "If that account exists, a reset link is on its way.",
  unavailable: "Accounts are not available yet. Please try again shortly.",
  "callback-failed": "We could not complete that sign-in link. Request a new link or log in again.",
  "invalid-group": "Choose a General or Mentee account and try again.",
};

export function getAuthActionMessage(code: AuthActionCode): string | undefined {
  return COPY[code];
}

export function getAuthActionMessageForCode(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return getAuthActionMessage(value as AuthActionCode);
}
