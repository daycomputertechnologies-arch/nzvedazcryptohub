"use client";

import { useActionState } from "react";
import { updateMarketingPreferenceAction } from "@/lib/auth/actions";
import type { MarketingActionState } from "@/lib/auth/action-state";
import { AuthNotice } from "./AuthNotice";

export function MarketingPreferenceForm({ defaultChecked }: { defaultChecked: boolean }) {
  const [state, formAction, pending] = useActionState(updateMarketingPreferenceAction, {
    status: "idle",
    marketingOptIn: defaultChecked,
  } satisfies MarketingActionState);

  return (
    <form
      id="marketing"
      action={formAction}
      className="mt-6 rounded-2xl border border-border bg-surface/70 p-5"
    >
      <h2 className="text-lg font-semibold text-text">Marketing preference</h2>
      <p id="marketing-description" className="mt-2 text-sm text-text-secondary">
        Optional. Choose whether your verified General account receives crypto education updates
        and offers.
      </p>

      {state.message ? (
        <AuthNotice tone={state.status === "error" ? "error" : "success"}>
          {state.message}
        </AuthNotice>
      ) : null}

      <label className="mt-4 flex items-start gap-2 text-sm text-text-secondary">
        <input
          key={String(state.marketingOptIn ?? defaultChecked)}
          type="checkbox"
          name="marketingOptIn"
          value="true"
          defaultChecked={state.marketingOptIn ?? defaultChecked}
          aria-describedby="marketing-description"
          className="mt-1"
        />
        <span>Send me optional crypto education updates and offers.</span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save preference"}
      </button>
    </form>
  );
}
