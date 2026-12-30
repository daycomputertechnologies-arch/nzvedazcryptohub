"use client";
import { useActionState } from "react";
import { addMenteeAllowlistAction, uploadMenteeCsvAction, type AdminActionState } from "@/lib/promotions/actions";
const initial: AdminActionState = { status: "idle" };
export function MenteesManager() {
  const [oneState, oneAction, onePending] = useActionState(addMenteeAllowlistAction, initial);
  const [csvState, csvAction, csvPending] = useActionState(uploadMenteeCsvAction, initial);
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface/70 p-5">
        <h2 className="text-lg font-semibold text-text">Add one mentee</h2>
        <form action={oneAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input name="fullName" placeholder="Full name" required className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <input name="email" type="email" placeholder="mentee@email.com" required className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <button disabled={onePending} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60">{onePending ? "Saving..." : "Add mentee"}</button>
        </form>
        {oneState.message ? <p className={`mt-3 text-sm ${oneState.status === "error" ? "text-red-300" : "text-emerald-300"}`}>{oneState.message}</p> : null}
      </div>
      <div className="rounded-2xl border border-border bg-surface/70 p-5">
        <h2 className="text-lg font-semibold text-text">Import CSV</h2>
        <p className="mt-2 text-sm text-text-secondary">Headers: <code>email,name</code> or <code>full_name</code>.</p>
        <form action={csvAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <input name="csv" type="file" accept=".csv,text/csv" required className="text-sm text-text-secondary" />
          <button disabled={csvPending} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60">{csvPending ? "Importing..." : "Upload CSV"}</button>
        </form>
        {csvState.message ? <p className={`mt-3 text-sm ${csvState.status === "error" ? "text-red-300" : "text-emerald-300"}`}>{csvState.message}</p> : null}
      </div>
    </div>
  );
}
