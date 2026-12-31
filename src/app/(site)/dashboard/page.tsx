import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/lib/auth/actions";
import { loadDashboardData, type DashboardData } from "@/lib/auth/dashboard";
import { createServerSupabaseClient } from "@/lib/auth/server";
import { loadAccountSessions, selectActiveAccount } from "@/lib/auth/session";
import { buildAuthPageHref } from "@/lib/auth/urls";
import { sendWelcomeEmailIfNeeded } from "@/lib/email/resend";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

function shortDate(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}

export default async function DashboardPage() {
  const sessions = await loadAccountSessions();
  const active = selectActiveAccount(sessions);
  if (!active) {
    redirect(buildAuthPageHref("/login", { group: "general", next: "/dashboard" }));
  }

  let data: DashboardData | null = null;
  try {
    const client = await createServerSupabaseClient(active.group);
    try {
      await sendWelcomeEmailIfNeeded(active, client);
    } catch {
      // Welcome delivery never blocks the dashboard.
    }
    try {
      data = await loadDashboardData(client, active.userId);
    } catch {
      data = null;
    }
  } catch {
    data = null;
  }

  const other = active.group === "mentee" ? sessions.general : sessions.mentee;
  const activeLabel = active.group === "mentee" ? "Mentee" : "General";

  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">Dashboard</p>
      <h1 className="mt-3 text-3xl font-bold text-text">Welcome, {active.fullName}</h1>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-text-secondary">
        <span>Active account:</span>
        <span className="rounded-full bg-surface-2 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-brand-teal">
          {activeLabel}
        </span>
        <span>({active.email})</span>
      </p>
      {other ? (
        <p className="mt-2 text-sm text-text-muted">
          Also signed in: {other.group === "mentee" ? "Mentee" : "General"} ({other.email}). This is
          a separate account; logging out signs out both.
        </p>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface/70 p-5">
          <h2 className="text-lg font-semibold text-text">Learn</h2>
          <p className="mt-2 text-sm text-text-secondary">
            {active.group === "mentee"
              ? "You have Mentee access to all lessons."
              : "You have General access. Public lessons are open; Mentees-only lessons need a Mentee account."}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link href="/learn" className="text-brand-teal underline">
              Go to Learn
            </Link>
            {active.group === "general" ? (
              <Link
                href={buildAuthPageHref("/register", { group: "mentee" })}
                className="text-brand-teal underline"
              >
                Register as mentee
              </Link>
            ) : (
              <Link href="/education" className="text-brand-teal underline">
                Academy overview
              </Link>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface/70 p-5">
          <h2 className="text-lg font-semibold text-text">Account</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Manage your account and sign out of both account types.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link href="/account" className="text-brand-teal underline">
              Account settings
            </Link>
            <Link
              href={buildAuthPageHref("/forgot-password", { group: active.group })}
              className="text-brand-teal underline"
            >
              Reset password
            </Link>
          </div>
        </div>
      </div>

      {data === null ? (
        <p
          role="alert"
          className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-200"
        >
          We couldn&apos;t load your dashboard activity right now. Please try again shortly.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-surface/70 p-5">
            <h2 className="text-lg font-semibold text-text">Announcements</h2>
            {data.announcements.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No announcements yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {data.announcements.map((announcement) => (
                  <li
                    key={announcement.id}
                    className="border-b border-border pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-sm font-medium text-text">{announcement.title}</p>
                    <p className="mt-1 text-sm text-text-secondary">{announcement.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface/70 p-5">
            <h2 className="text-lg font-semibold text-text">Progress</h2>
            {data.progress.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No completed lessons yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                {data.progress.map((entry) => (
                  <li key={`${entry.courseSlug}-${entry.lessonSlug}`}>
                    {entry.courseSlug} / {entry.lessonSlug} — completed
                  </li>
                ))}
              </ul>
            )}

            <h3 className="mt-5 text-sm font-semibold text-text">Bookmarks</h3>
            {data.bookmarks.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No bookmarks yet.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm text-text-secondary">
                {data.bookmarks.map((bookmark) => (
                  <li key={bookmark.key}>
                    {bookmark.courseSlug
                      ? `${bookmark.courseSlug} / ${bookmark.lessonSlug}`
                      : bookmark.lessonSlug}
                  </li>
                ))}
              </ul>
            )}

            <h3 className="mt-5 text-sm font-semibold text-text">Recent quiz attempts</h3>
            {data.attempts.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No quiz attempts yet.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm text-text-secondary">
                {data.attempts.map((attempt, index) => (
                  <li key={`${attempt.courseSlug}-${attempt.lessonSlug}-${attempt.createdAt ?? index}-${index}`}>
                    {attempt.courseSlug
                      ? `${attempt.courseSlug} / ${attempt.lessonSlug}`
                      : attempt.lessonSlug}{" "}
                    — score {attempt.score}
                    {attempt.total !== null ? `/${attempt.total}` : ""}
                    {attempt.createdAt ? ` on ${shortDate(attempt.createdAt)}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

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
