import type { Metadata } from "next";
import { requireAdminPanelPage } from "@/lib/admin/access";
import { AdminNav } from "@/components/admin/AdminNav";
import { MenteesManager } from "@/components/admin/MenteesManager";
export const metadata: Metadata = { title: "Admin - Mentees", robots: { index: false, follow: false } };
export default async function AdminMenteesPage() {
  const admin = await requireAdminPanelPage();
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminNav email={admin.email} />
      <h1 className="mt-8 text-3xl font-bold text-text">Mentees</h1>
      <p className="mt-2 text-sm text-text-secondary">Manage mentee allowlist for registration.</p>
      <div className="mt-8"><MenteesManager /></div>
    </main>
  );
}
