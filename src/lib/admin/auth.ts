import { createMenteeAdminClient } from "@/lib/supabase/admin";
import { loadAccountSessions, selectActiveAccount } from "@/lib/auth/session";
import { hasTrustedAdminSession, isAdminTwoFaEnabled } from "./twofa";

export type AdminContext = {
  email: string;
  fullName: string;
};

export async function getAdminContext(): Promise<AdminContext | null> {
  const sessions = await loadAccountSessions();
  const active = selectActiveAccount(sessions);
  if (!active?.email) return null;
  const email = active.email.trim().toLowerCase();
  try {
    const admin = createMenteeAdminClient();
    const { data, error } = await admin
      .from("admins")
      .select("email")
      .eq("email", email)
      .maybeSingle();
    if (error || !data) return null;
    return { email, fullName: active.fullName };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminContext> {
  const ctx = await getAdminContext();
  if (!ctx) throw new Error("Admin access required.");
  if (isAdminTwoFaEnabled()) {
    const trusted = await hasTrustedAdminSession(ctx.email);
    if (!trusted) throw new Error("Admin verification required.");
  }
  return ctx;
}
