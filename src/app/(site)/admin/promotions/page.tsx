import type { Metadata } from "next";
import { requireAdminPanelPage } from "@/lib/admin/access";
import { listAdmins, listAllPromotions } from "@/lib/promotions/store";
import { AdminPromotionsClient } from "@/components/admin/AdminPromotionsClient";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: "Admin Promotions", robots: { index: false, follow: false } };

export default async function AdminPromotionsPage() {
  const admin = await requireAdminPanelPage();

  let promotions: Awaited<ReturnType<typeof listAllPromotions>> = [];
  let admins: Awaited<ReturnType<typeof listAdmins>> = [];
  try {
    [promotions, admins] = await Promise.all([listAllPromotions(), listAdmins()]);
  } catch {
    // show empty
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminNav email={admin.email} />
      <p className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">Admin</p>
      <h1 className="mt-3 text-3xl font-bold text-text">Promotions</h1>
      <p className="mt-3 text-text-secondary">Manage promotions, admins, and mentee allowlist.</p>
      <div className="mt-8">
        <AdminPromotionsClient
          promotions={promotions.map((p) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            link: p.link,
            audience: p.audience,
            status: p.status,
            eventDate: p.eventDate,
            expiresAt: p.expiresAt,
            images: p.images,
          }))}
          admins={admins}
        />
      </div>
    </main>
  );
}
