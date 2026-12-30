"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/lib/auth/actions";
import { getAuthActionMessage, type AuthActionState } from "@/lib/auth/action-state";
import type { AccountGroup } from "@/lib/auth/groups";
import { buildAuthPageHref } from "@/lib/auth/urls";
import { AuthGroupToggle } from "./AuthGroupToggle";
import { AuthNotice, type AuthNoticeTone } from "./AuthNotice";

export type AuthInitialNotice = { tone: AuthNoticeTone; message: string };

type Props = {
  group: AccountGroup;
  next: string;
  configuredGroups: Record<AccountGroup, boolean>;
  initialNotice?: AuthInitialNotice;
};

export function LoginForm({ group, next, configuredGroups, initialNotice }: Props) {
  const [state, formAction, pending] = useActionState(loginAction, {
    status: "idle",
    group,
    next,
  } satisfies AuthActionState);
  const activeGroup: AccountGroup = state.group === "mentee" ? "mentee" : "general";
  const configured = configuredGroups[activeGroup] === true;

  const notice: AuthInitialNotice | null = state.message
    ? {
        tone: state.status === "success" ? "success" : "error",
        message: state.message,
      }
    : !configured
      ? {
          tone: "error",
          message: getAuthActionMessage("unavailable") ?? "Accounts are not available yet. Please try again shortly.",
        }
      : (initialNotice ?? null);

  const emailError = state.fieldErrors?.email;
  const passwordError = state.fieldErrors?.password;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
      <AuthGroupToggle
        path="/login"
        group={activeGroup}
        next={next}
        configuredGroups={configuredGroups}
      />

      <h1 className="text-2xl font-semibold text-text">Log in</h1>
      <p className="mt-2 text-sm text-text-secondary">
        {activeGroup === "mentee"
          ? "For paid Academy mentees. Use the email and full name from your enrolment."
          : "Use your General account for public lessons and account features."}
      </p>

      {notice ? <AuthNotice tone={notice.tone}>{notice.message}</AuthNotice> : null}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="group" value={activeGroup} />
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-text">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email ?? ""}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "login-email-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {emailError ? (
            <p id="login-email-error" className="mt-1 text-xs text-red-300">
              {emailError}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-text">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={passwordError ? "login-password-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {passwordError ? (
            <p id="login-password-error" className="mt-1 text-xs text-red-300">
              {passwordError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <button
            name="intent"
            value="password"
            type="submit"
            disabled={pending}
            className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
          >
            {pending ? "Working..." : "Log in"}
          </button>
          <button
            name="intent"
            value="magic-link"
            type="submit"
            disabled={pending}
            className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60"
          >
            Email me a magic link
          </button>
          <button
            name="intent"
            value="resend-verification"
            type="submit"
            disabled={pending}
            className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60"
          >
            Resend verification email
          </button>
        </div>
      </form>

      <div className="mt-5 space-y-2 text-sm">
        <p>
          <Link
            href={buildAuthPageHref("/forgot-password", { group: activeGroup, next })}
            className="text-brand-teal underline"
          >
            Forgot password?
          </Link>
        </p>
        <p>
          <Link
            href={buildAuthPageHref("/register", { group: activeGroup, next })}
            className="text-brand-teal underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
