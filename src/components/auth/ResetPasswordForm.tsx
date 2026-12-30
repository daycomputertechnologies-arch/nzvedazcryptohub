"use client";

import { useActionState } from "react";
import Link from "next/link";
import { updatePasswordAction } from "@/lib/auth/actions";
import { getAuthActionMessage, type AuthActionState } from "@/lib/auth/action-state";
import type { AccountGroup } from "@/lib/auth/groups";
import { buildAuthPageHref } from "@/lib/auth/urls";
import { AuthGroupToggle } from "./AuthGroupToggle";
import { AuthNotice } from "./AuthNotice";

type Props = {
  group: AccountGroup;
  next: string;
  configuredGroups: Record<AccountGroup, boolean>;
  recoveryValid?: boolean;
};

export function ResetPasswordForm({
  group,
  next,
  configuredGroups,
  recoveryValid = true,
}: Props) {
  const [state, formAction, pending] = useActionState(updatePasswordAction, {
    status: "idle",
    group,
    next,
  } satisfies AuthActionState);
  const activeGroup: AccountGroup = state.group === "mentee" ? "mentee" : "general";
  const configured = configuredGroups[activeGroup] === true;
  const invalidRecovery = recoveryValid === false || state.code === "invalid-recovery";

  if (invalidRecovery) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
        <AuthGroupToggle
          path="/reset-password"
          group={activeGroup}
          next={next}
          configuredGroups={configuredGroups}
        />
        <h1 className="text-2xl font-semibold text-text">Reset link expired or invalid</h1>
        <AuthNotice tone="error">
          {state.message ??
            getAuthActionMessage("invalid-recovery") ??
            "Your recovery link is invalid or expired. Request a new one."}
        </AuthNotice>
        <p className="mt-3 text-sm text-text-secondary">
          Request a new reset link for this account type, or return to log in. Other account
          sessions are not changed.
        </p>
        <div className="mt-5 space-y-2 text-sm">
          <p>
            <Link
              href={buildAuthPageHref("/forgot-password", { group: activeGroup, next })}
              className="text-brand-teal underline"
            >
              Request a new reset link
            </Link>
          </p>
          <p>
            <Link
              href={buildAuthPageHref("/login", { group: activeGroup, next })}
              className="text-brand-teal underline"
            >
              Back to log in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const notice = state.message
    ? { tone: state.status === "success" ? ("success" as const) : ("error" as const), message: state.message }
    : !configured
      ? {
          tone: "error" as const,
          message:
            getAuthActionMessage("unavailable") ??
            "Accounts are not available yet. Please try again shortly.",
        }
      : null;
  const passwordError = state.fieldErrors?.password;
  const confirmPasswordError = state.fieldErrors?.confirmPassword;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
      <AuthGroupToggle
        path="/reset-password"
        group={activeGroup}
        next={next}
        configuredGroups={configuredGroups}
      />

      <h1 className="text-2xl font-semibold text-text">Set new password</h1>
      <p className="mt-2 text-sm text-text-secondary">
        Choose a new password for your {activeGroup === "mentee" ? "Mentee" : "General"} account.
      </p>

      {notice ? <AuthNotice tone={notice.tone}>{notice.message}</AuthNotice> : null}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="group" value={activeGroup} />
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="reset-password" className="block text-sm font-medium text-text">
            New password
          </label>
          <input
            id="reset-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={passwordError ? "reset-password-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {passwordError ? (
            <p id="reset-password-error" className="mt-1 text-xs text-red-300">
              {passwordError}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="reset-confirm-password"
            className="block text-sm font-medium text-text"
          >
            Confirm new password
          </label>
          <input
            id="reset-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={confirmPasswordError ? true : undefined}
            aria-describedby={confirmPasswordError ? "reset-confirm-password-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {confirmPasswordError ? (
            <p id="reset-confirm-password-error" className="mt-1 text-xs text-red-300">
              {confirmPasswordError}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
        >
          {pending ? "Saving..." : "Update password"}
        </button>
      </form>

      <p className="mt-5 text-sm">
        <Link
          href={buildAuthPageHref("/forgot-password", { group: activeGroup, next })}
          className="text-brand-teal underline"
        >
          Need a new reset link?
        </Link>
      </p>
    </div>
  );
}
