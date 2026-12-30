import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createMenteeAdminClient } from "@/lib/supabase/admin";
import { sendAdminOtpEmail } from "@/lib/email/resend";

const COOKIE = "nzvedaz-admin-2fa";
const TTL_MINUTES = 10;
const TRUST_HOURS = 24;
const MAX_OTP_ATTEMPTS = 5;

// 2FA is kept bypassed until the Resend sending domain is verified.
// Set ADMIN_2FA_ENABLED=true in the environment to turn on the real OTP flow.
export function isAdminTwoFaEnabled(): boolean {
  return process.env.ADMIN_2FA_ENABLED === "true";
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function randomCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

function randomToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function hashesEqual(left: string, right: string): boolean {
  if (!/^[0-9a-f]{64}$/i.test(left) || !/^[0-9a-f]{64}$/i.test(right)) return false;
  return crypto.timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex"));
}

export async function createAndSendAdminOtp(email: string): Promise<{ ok: boolean; message: string }> {
  const admin = createMenteeAdminClient();
  const lowerEmail = email.toLowerCase();
  const code = randomCode();
  const expiresAt = new Date(Date.now() + TTL_MINUTES * 60_000).toISOString();
  await admin
    .from("admin_otp_codes")
    .update({ consumed_at: new Date().toISOString() })
    .eq("email", lowerEmail)
    .is("consumed_at", null);
  const { error } = await admin.from("admin_otp_codes").insert({
    email: lowerEmail,
    code_hash: sha256(code),
    expires_at: expiresAt,
  });
  if (error) return { ok: false, message: "Could not create verification code." };

  const sent = await sendAdminOtpEmail({
    to: email.toLowerCase(),
    code,
    expiresInMinutes: TTL_MINUTES,
  });
  if (sent !== "sent") {
    return { ok: false, message: "Could not send the verification email. Check that the Resend domain is verified." };
  }

  return { ok: true, message: "Admin verification code sent." };
}

export async function verifyAdminOtp(email: string, code: string): Promise<{ ok: boolean; message: string }> {
  const admin = createMenteeAdminClient();
  const now = new Date().toISOString();
  const { data, error } = await admin
    .from("admin_otp_codes")
    .select("id, code_hash, expires_at, consumed_at, attempt_count")
    .eq("email", email.toLowerCase())
    .is("consumed_at", null)
    .gt("expires_at", now)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return { ok: false, message: "Invalid or expired code." };
  const row = data as { id: string; code_hash: string; attempt_count?: number };
  const attempts = typeof row.attempt_count === "number" ? row.attempt_count : 0;
  if (!hashesEqual(row.code_hash, sha256(code.trim()))) {
    const nextAttempts = attempts + 1;
    await admin
      .from("admin_otp_codes")
      .update({
        attempt_count: nextAttempts,
        ...(nextAttempts >= MAX_OTP_ATTEMPTS ? { consumed_at: new Date().toISOString() } : {}),
      })
      .eq("id", row.id);
    return { ok: false, message: "Invalid or expired code." };
  }

  const { data: consumed, error: consumeErr } = await admin
    .from("admin_otp_codes")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", row.id)
    .is("consumed_at", null)
    .select("id")
    .maybeSingle();
  if (consumeErr || !consumed) return { ok: false, message: "Invalid or expired code." };

  const token = randomToken();
  const expiresAt2 = new Date(Date.now() + TRUST_HOURS * 60 * 60_000).toISOString();
  const { error: insErr } = await admin.from("admin_trusted_sessions").insert({
    email: email.toLowerCase(),
    token_hash: sha256(token),
    expires_at: expiresAt2,
  });
  if (insErr) return { ok: false, message: "Could not create admin session." };

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TRUST_HOURS * 60 * 60,
  });
  return { ok: true, message: "Admin access verified." };
}

export async function hasTrustedAdminSession(email: string): Promise<boolean> {
  // Check trusted admin session
  try {
    const jar = await cookies();
    const storedToken = jar.get(COOKIE)?.value;
    if (!storedToken) return false;
    const admin = createMenteeAdminClient();
    const now = new Date().toISOString();
    const { data, error: err } = await admin
      .from("admin_trusted_sessions")
      .select("id")
      .eq("email", email.toLowerCase())
      .eq("token_hash", sha256(storedToken))
      .gt("expires_at", now)
      .limit(1)
      .maybeSingle();
    return Boolean(!err && data);
  } catch {
    return false;
  }
}

export async function clearTrustedAdminSession(): Promise<void> {
  try {
    const jar = await cookies();
    const storedToken = jar.get(COOKIE)?.value;
    if (storedToken) {
      const admin = createMenteeAdminClient();
      await admin.from("admin_trusted_sessions").delete().eq("token_hash", sha256(storedToken));
    }
    jar.set(COOKIE, "", { path: "/", maxAge: 0 });
  } catch {
    // ignore
  }
}
