"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { sendAdminCodeAction, verifyAdminCodeAction, type TwoFaState } from "@/lib/admin/twofa-actions";

const initialState: TwoFaState = { status: "idle" };

export function AdminVerifyForm({ email, enabled }: { email: string; enabled: boolean }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<TwoFaState, FormData>(verifyAdminCodeAction, initialState);
  const [sendState, sendAction, sendPending] = useActionState<TwoFaState, FormData>(sendAdminCodeAction, initialState);

  // Bypass mode: keep current behavior (no code required) until the Resend
  // domain is verified and ADMIN_2FA_ENABLED=true.
  useEffect(() => {
    if (!enabled) {
      router.push("/admin");
    }
  }, [enabled, router]);

  if (!enabled) return null;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/70 p-6">
      <h1 className="text-xl font-bold text-text">Admin verification</h1>
      <p className="mt-2 text-sm text-text-secondary">
        Send a 6-digit verification code to <span className="text-text">{email}</span>. It expires
        after 10 minutes.
      </p>

      {sendState.status === "success" && (
        <p className="mt-3 text-sm text-emerald-300" role="status">
          {sendState.message}
        </p>
      )}
      {sendState.status === "error" && (
        <p className="mt-3 text-sm text-red-300" role="alert">
          {sendState.message}
        </p>
      )}

      <form action={formAction} className="mt-5 space-y-4">
        <input
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          required
          disabled={pending}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
        />

        {state.status === "error" && (
          <p className="text-sm text-red-300" role="alert">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
        >
          {pending ? "Verifying..." : "Verify code"}
        </button>
      </form>

      <form action={sendAction} className="mt-3">
        <button
          type="submit"
          disabled={sendPending || pending}
          className="w-full rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm text-text-secondary hover:text-text disabled:opacity-60"
        >
          {sendPending ? "Sending..." : sendState.status === "success" ? "Send a new code" : "Send verification code"}
        </button>
      </form>
    </div>
  );
}
