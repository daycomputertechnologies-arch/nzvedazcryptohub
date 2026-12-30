import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MarketingPreferenceForm } from "@/components/auth/MarketingPreferenceForm";
import { logoutAction } from "@/lib/auth/actions";
import { loadAccountSessions, selectActiveAccount } from "@/lib/auth/session";
import { buildAuthPageHref } from "@/lib/auth/urls";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const sessions = await loadAccountSessions();
  const active = selectActiveAccount(sessions);
  if (!active) {
    redirect(buildAuthPageHref("/login", { group: "general", next: "/account" }));
  }

  const activeLabel = active.group === "mentee" ? "Mentee" : "General";
  const dualSession = sessions.general !== null && sessions.mentee !== null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">Account</p>
      <h1 className="mt-3 text-3xl font-bold text-text">Account settings</h1>

      <div className="mt-8 rounded-2xl border border-border bg-surface/70 p-5">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-text-muted">Active account</dt>
            <dd className="text-text">
              <span className="rounded-full bg-surface-2 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-brand-teal">
                {activeLabel}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">Name</dt>
            <dd className="text-text">{active.fullName}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Email</dt>
            <dd className="text-text">{active.email}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Mentee access</dt>
            <dd className="text-text">
              {active.group === "mentee"
                ? "Verified Mentee account with access to Mentees-only lessons."
                : "General access covers public lessons only."}
            </dd>
          </div>
        </dl>
      </div>

      {dualSession ? (
        <div className="mt-4 rounded-2xl border border-border bg-surface/70 p-5 text-sm text-text-secondary">
          <p>
            Both account types are signed in. Mentee is active on this page. Your General account
            ({sessions.general?.email}) is also signed in as a separate account with separate data.
          </p>
        </div>
      ) : null}

      {sessions.general ? (
        <div className="mt-6">
          {active.group === "mentee" ? (
            <p className="text-sm text-text-secondary">
              This preference belongs to your separate General account, even while Mentee is active.
            </p>
          ) : null}
          <MarketingPreferenceForm defaultChecked={sessions.general.marketingOptIn} />
        </div>
      ) : null}

      <div className="mt-6 rounded-2xl border border-border bg-surface/70 p-5">
        <h2 className="text-lg font-semibold text-text">Password and login</h2>
        <p className="mt-2 text-sm text-text-secondary">
          {activeLabel} account ({active.email}). Use the links below for this account type only.
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link
            href={buildAuthPageHref("/login", { group: active.group, next: "/account" })}
            className="text-brand-teal underline"
          >
            Log in again
          </Link>
          <Link
            href={buildAuthPageHref("/forgot-password", { group: active.group })}
            className="text-brand-teal underline"
          >
            Reset {activeLabel} password
          </Link>
        </div>
      </div>

      <form action={logoutAction} className="mt-8">
        <button
          type="submit"
          className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text"
        >
          Log out of all accounts
        </button>
      </form>
    </main>
  );
}
