import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin/auth";
import { hasTrustedAdminSession, isAdminTwoFaEnabled } from "@/lib/admin/twofa";
import { AdminVerifyForm } from "@/components/admin/AdminVerifyForm";

export const metadata: Metadata = { title: "Admin verification", robots: { index: false, follow: false } };

export default async function AdminVerifyPage() {
  const admin = await getAdminContext();
  if (!admin) redirect("/login?next=%2Fadmin");
  if (!isAdminTwoFaEnabled()) redirect("/admin");
  const trusted = await hasTrustedAdminSession(admin.email);
  if (trusted) redirect("/admin");
  return (
    <main className="px-4 py-16 sm:px-6">
      <AdminVerifyForm email={admin.email} enabled={isAdminTwoFaEnabled()} />
    </main>
  );
}
