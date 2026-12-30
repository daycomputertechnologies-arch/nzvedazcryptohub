"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/lib/auth/actions";
import { getAuthActionMessage, type AuthActionState } from "@/lib/auth/action-state";
import type { AccountGroup } from "@/lib/auth/groups";
import { buildAuthPageHref } from "@/lib/auth/urls";
import { AuthGroupToggle } from "./AuthGroupToggle";
import { AuthNotice } from "./AuthNotice";

type Props = {
  group: AccountGroup;
  next: string;
  configuredGroups: Record<AccountGroup, boolean>;
};

export function RegisterForm({ group, next, configuredGroups }: Props) {
  const [state, formAction, pending] = useActionState(registerAction, {
    status: "idle",
    group,
    next,
  } satisfies AuthActionState);
  const activeGroup: AccountGroup = state.group === "mentee" ? "mentee" : "general";
  const configured = configuredGroups[activeGroup] === true;

  const notice = state.message
    ? {
        tone: state.status === "success" ? ("success" as const) : ("error" as const),
        message: state.message,
      }
    : !configured
      ? {
          tone: "error" as const,
          message:
            getAuthActionMessage("unavailable") ??
            "Accounts are not available yet. Please try again shortly.",
        }
      : null;

  if (state.status === "success" && state.code === "check-email") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
        <AuthGroupToggle
          path="/register"
          group={activeGroup}
          next={next}
          configuredGroups={configuredGroups}
        />
        <h1 className="text-2xl font-semibold text-text">Check your email</h1>
        <AuthNotice tone="success">{state.message}</AuthNotice>
        <p className="mt-3 text-sm text-text-secondary">
          Follow the verification link before logging in.
        </p>
        <p className="mt-5 text-sm">
          <Link
            href={buildAuthPageHref("/login", { group: activeGroup, next })}
            className="text-brand-teal underline"
          >
            Back to log in
          </Link>
        </p>
      </div>
    );
  }

  const fullNameError = state.fieldErrors?.fullName;
  const emailError = state.fieldErrors?.email;
  const passwordError = state.fieldErrors?.password;
  const confirmPasswordError = state.fieldErrors?.confirmPassword;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
      <AuthGroupToggle
        path="/register"
        group={activeGroup}
        next={next}
        configuredGroups={configuredGroups}
      />

      <h1 className="text-2xl font-semibold text-text">Create account</h1>
      <p className="mt-2 text-sm text-text-secondary">
        {activeGroup === "mentee"
          ? "For paid Academy mentees. Use the email and full name from your enrolment."
          : "Create a free General account for public lessons and account features."}
      </p>

      {notice ? <AuthNotice tone={notice.tone}>{notice.message}</AuthNotice> : null}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="group" value={activeGroup} />
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="register-full-name" className="block text-sm font-medium text-text">
            Full name
          </label>
          <input
            id="register-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            aria-invalid={fullNameError ? true : undefined}
            aria-describedby={fullNameError ? "register-full-name-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {fullNameError ? (
            <p id="register-full-name-error" className="mt-1 text-xs text-red-300">
              {fullNameError}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className="block text-sm font-medium text-text">
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email ?? ""}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "register-email-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {emailError ? (
            <p id="register-email-error" className="mt-1 text-xs text-red-300">
              {emailError}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-password" className="block text-sm font-medium text-text">
            Password
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={passwordError ? "register-password-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {passwordError ? (
            <p id="register-password-error" className="mt-1 text-xs text-red-300">
              {passwordError}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="block text-sm font-medium text-text"
          >
            Confirm password
          </label>
          <input
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={confirmPasswordError ? true : undefined}
            aria-describedby={confirmPasswordError ? "register-confirm-password-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {confirmPasswordError ? (
            <p id="register-confirm-password-error" className="mt-1 text-xs text-red-300">
              {confirmPasswordError}
            </p>
          ) : null}
        </div>

        {activeGroup === "general" ? (
          <label className="flex items-start gap-2 text-sm text-text-secondary">
            <input type="checkbox" name="marketingOptIn" value="true" className="mt-1" />
            <span>Send me crypto education updates and offers. Optional.</span>
          </label>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
        >
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-sm">
        <Link
          href={buildAuthPageHref("/login", { group: activeGroup, next })}
          className="text-brand-teal underline"
        >
          Already have an account? Log in
        </Link>
      </p>
    </div>
  );
}
