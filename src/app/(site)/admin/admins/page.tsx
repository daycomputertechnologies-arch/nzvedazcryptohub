import type { Metadata } from "next";
import { requireAdminPanelPage } from "@/lib/admin/access";
import { listAdmins } from "@/lib/promotions/store";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminsManager } from "@/components/admin/AdminsManager";
export const metadata: Metadata = { title: "Admin - Admins", robots: { index: false, follow: false } };
export default async function AdminAdminsPage() {
  const admin = await requireAdminPanelPage();
  let admins: Awaited<ReturnType<typeof listAdmins>> = [];
  try { admins = await listAdmins(); } catch {}
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminNav email={admin.email} />
      <h1 className="mt-8 text-3xl font-bold text-text">Admins</h1>
      <p className="mt-2 text-sm text-text-secondary">All admins must use email 2FA to access this panel.</p>
      <div className="mt-8"><AdminsManager admins={admins} /></div>
    </main>
  );
}
