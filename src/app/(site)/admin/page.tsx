import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPanelPage } from "@/lib/admin/access";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const admin = await requireAdminPanelPage();
  const cards = [
    { href: "/admin/promotions", title: "Promotions", text: "Manage promotions, images, publish state." },
    { href: "/admin/orders", title: "Orders", text: "Review payments, proofs, verify orders." },
    { href: "/admin/bookings", title: "Bookings", text: "Review coaching session requests." },
    { href: "/admin/mentees", title: "Mentees", text: "Add/import mentee allowlist." },
    { href: "/admin/admins", title: "Admins", text: "Add admin emails." },
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminNav email={admin.email} />
      <p className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">Admin panel</p>
      <h1 className="mt-3 text-3xl font-bold text-text">Control center</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="rounded-2xl border border-border bg-surface/70 p-5 hover:bg-surface">
            <h2 className="text-lg font-semibold text-text">{c.title}</h2>
            <p className="mt-2 text-sm text-text-secondary">{c.text}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
