"use server";

import { redirect } from "next/navigation";
import { getAdminContext } from "./auth";
import { createAndSendAdminOtp, verifyAdminOtp, isAdminTwoFaEnabled } from "./twofa";

export type TwoFaState = { status: "idle" | "success" | "error"; message?: string };

export async function sendAdminCodeAction(_prev: TwoFaState): Promise<TwoFaState> {
  const admin = await getAdminContext();
  if (!admin) return { status: "error", message: "Admin login required." };

  // Bypass mode: no email is sent until ADMIN_2FA_ENABLED=true and the
  // Resend domain is verified. Keeps the current behavior unchanged.
  if (!isAdminTwoFaEnabled()) {
    return { status: "success", message: "Code send attempted." };
  }

  const result = await createAndSendAdminOtp(admin.email);
  return { status: result.ok ? "success" : "error", message: result.message };
}

export async function verifyAdminCodeAction(_prev: TwoFaState, formData: FormData): Promise<TwoFaState> {
  const admin = await getAdminContext();
  if (!admin) return { status: "error", message: "Admin login required." };

  // Bypass mode: grant access without a code (unchanged current behavior).
  if (!isAdminTwoFaEnabled()) {
    redirect("/admin");
  }

  const codeRaw = formData.get("code");
  const code = typeof codeRaw === "string" ? codeRaw.trim() : "";
  if (!code) return { status: "error", message: "Enter the verification code." };

  const result = await verifyAdminOtp(admin.email, code);
  if (!result.ok) return { status: "error", message: result.message };
  redirect("/admin");
}
