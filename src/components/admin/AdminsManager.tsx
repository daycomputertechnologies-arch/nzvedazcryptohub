"use client";
import { useActionState } from "react";
import { addAdminAction, type AdminActionState } from "@/lib/promotions/actions";
const initial: AdminActionState = { status: "idle" };
export function AdminsManager({ admins }: { admins: Array<{ email: string; createdAt: string }> }) {
  const [state, action, pending] = useActionState(addAdminAction, initial);
  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-5">
      <ul className="space-y-1 text-sm text-text-secondary">{admins.map((a) => <li key={a.email}>{a.email}</li>)}</ul>
      <form action={action} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input name="email" type="email" placeholder="admin@email.com" required className="flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
        <button disabled={pending} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60">{pending ? "Adding..." : "Add admin"}</button>
      </form>
      {state.message ? <p className={`mt-3 text-sm ${state.status === "error" ? "text-red-300" : "text-emerald-300"}`}>{state.message}</p> : null}
    </div>
  );
}
