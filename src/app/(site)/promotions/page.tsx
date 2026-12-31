import type { Metadata } from "next";
import Link from "next/link";
import { listPublishedPromotions } from "@/lib/promotions/store";
import { loadAccountSessions } from "@/lib/auth/session";
import { getAdminContext } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Promotions",
  description: "NZVEDAZ events and promotions.",
};

function PromotionCard({ p }: { p: Awaited<ReturnType<typeof listPublishedPromotions>>[number] }) {
  return (
    <article className="rounded-2xl border border-border bg-surface/70 p-5 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
        <span className="rounded-full border border-border px-2 py-1 uppercase tracking-[0.14em]">{p.audience}</span>
        {p.eventDate ? <span>Event: {new Date(p.eventDate).toISOString().slice(0, 10)}</span> : null}
        {p.expiresAt ? <span>Expires: {new Date(p.expiresAt).toISOString().slice(0, 10)}</span> : null}
      </div>
      <h3 className="mt-3 text-lg font-semibold text-text">{p.title}</h3>
      {p.description ? <p className="mt-2 text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">{p.description}</p> : null}
      {p.link ? <a href={p.link} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm text-brand-teal underline">Open link</a> : null}
      {p.images.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {p.images.map((img) => (
            <img key={img.id} src={img.publicUrl} alt={p.title} className="h-48 w-full rounded-xl border border-border object-cover" />
          ))}
        </div>
      ) : null}
    </article>
  );
}

export default async function PromotionsPage() {
  const sessions = await loadAccountSessions();
  const isMentee = Boolean(sessions.mentee);
  const admin = await getAdminContext();
  const general = await listPublishedPromotions(["general"]);
  const mentee = isMentee ? await listPublishedPromotions(["mentee"]) : [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">Promotions</p>
          <h1 className="mt-3 text-3xl font-bold text-text">Events & Promotions</h1>
          <p className="mt-3 max-w-2xl text-text-secondary">Updates, events, and offers from NZVEDAZ.</p>
        </div>
        {admin ? <Link href="/admin/promotions" className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text">Admin panel</Link> : null}
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-text">General</h2>
        <div className="mt-4 space-y-4">
          {general.length === 0 ? <p className="text-sm text-text-secondary">No promotions yet.</p> : general.map((p) => <PromotionCard key={p.id} p={p} />)}
        </div>
      </section>

      {isMentee ? (
        <section className="mt-12">
          <h2 className="text-xl font-semibold text-text">Mentee</h2>
          <p className="mt-2 text-sm text-text-secondary">Visible to mentees only.</p>
          <div className="mt-4 space-y-4">
            {mentee.length === 0 ? <p className="text-sm text-text-secondary">No mentee promotions yet.</p> : mentee.map((p) => <PromotionCard key={p.id} p={p} />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
