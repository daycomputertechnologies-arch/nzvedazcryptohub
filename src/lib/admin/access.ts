import { redirect } from "next/navigation";
import { getAdminContext } from "./auth";
import { hasTrustedAdminSession, isAdminTwoFaEnabled } from "./twofa";

export async function requireAdminPanelPage() {
  const admin = await getAdminContext();
  if (!admin) redirect("/login?next=%2Fadmin");
  if (isAdminTwoFaEnabled()) {
    const trusted = await hasTrustedAdminSession(admin.email);
    if (!trusted) redirect("/admin/verify");
  }
  return admin;
}

export async function requireAdminPanelAction() {
  const admin = await getAdminContext();
  if (!admin) throw new Error("Admin access required.");
  if (isAdminTwoFaEnabled()) {
    const trusted = await hasTrustedAdminSession(admin.email);
    if (!trusted) throw new Error("Admin verification required.");
  }
  return admin;
}