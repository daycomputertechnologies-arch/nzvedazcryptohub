"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordResetAction } from "@/lib/auth/actions";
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

export function ForgotPasswordForm({ group, next, configuredGroups }: Props) {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, {
    status: "idle",
    group,
    next,
  } satisfies AuthActionState);
  const activeGroup: AccountGroup = state.group === "mentee" ? "mentee" : "general";
  const configured = configuredGroups[activeGroup] === true;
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
  const emailError = state.fieldErrors?.email;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
      <AuthGroupToggle
        path="/forgot-password"
        group={activeGroup}
        next={next}
        configuredGroups={configuredGroups}
      />

      <h1 className="text-2xl font-semibold text-text">Forgot password</h1>
      <p className="mt-2 text-sm text-text-secondary">
        Enter your email and we&apos;ll send a reset link if the account exists.
      </p>

      {notice ? <AuthNotice tone={notice.tone}>{notice.message}</AuthNotice> : null}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="group" value={activeGroup} />
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="forgot-email" className="block text-sm font-medium text-text">
            Email
          </label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email ?? ""}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "forgot-email-error" : undefined}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-text"
          />
          {emailError ? (
            <p id="forgot-email-error" className="mt-1 text-xs text-red-300">
              {emailError}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
        >
          {pending ? "Sending..." : "Send reset link"}
        </button>
      </form>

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
