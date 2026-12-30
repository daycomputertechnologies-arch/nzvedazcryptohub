"use server";

import { revalidatePath } from "next/cache";
import { createMenteeAdminClient } from "@/lib/supabase/admin";
import { requireAdminPanelAction } from "@/lib/admin/access";
import { getSiteUrl } from "@/lib/auth/groups";
import { sendOrderVerifiedEmail } from "@/lib/email/resend";

export type OrderActionState = { status: "success" | "error"; message: string };

export async function verifyOrderAction(orderId: string): Promise<OrderActionState> {
  let adminEmail: string;
  try {
    const admin = await requireAdminPanelAction();
    adminEmail = admin.email;
  } catch {
    return { status: "error", message: "Admin access required." };
  }

  const client = createMenteeAdminClient();
  const now = new Date().toISOString();

  try {
    const { data: order, error } = await client
      .from("orders")
      .update({ status: "verified", verified_at: now, verified_by: adminEmail })
      .eq("id", orderId)
      .eq("status", "pending_verification")
      .select("id, order_ref, customer_email, customer_name")
      .maybeSingle();
    if (error || !order) {
      return { status: "error", message: "Order not found or is no longer pending." };
    }

    const siteUrl = getSiteUrl();
    if (siteUrl && order.customer_email) {
      const result = await sendOrderVerifiedEmail({
        to: String(order.customer_email),
        customerName: String(order.customer_name ?? "there"),
        orderRef: String(order.order_ref),
        siteUrl,
      });
      if (result === "sent") {
        await client
          .from("orders")
          .update({ confirmation_email_sent_at: new Date().toISOString() })
          .eq("id", orderId);
      }
    }

    revalidatePath("/admin/orders");
    return { status: "success", message: "Order verified." };
  } catch {
    return { status: "error", message: "Could not verify order." };
  }
}

export async function rejectOrderAction(orderId: string): Promise<OrderActionState> {
  let adminEmail: string;
  try {
    const admin = await requireAdminPanelAction();
    adminEmail = admin.email;
  } catch {
    return { status: "error", message: "Admin access required." };
  }

  const client = createMenteeAdminClient();
  try {
    const { data, error } = await client
      .from("orders")
      .update({ status: "rejected", verified_at: new Date().toISOString(), verified_by: adminEmail })
      .eq("id", orderId)
      .eq("status", "pending_verification")
      .select("id")
      .maybeSingle();
    if (error || !data) {
      return { status: "error", message: "Order not found or is no longer pending." };
    }
    revalidatePath("/admin/orders");
    return { status: "success", message: "Order rejected." };
  } catch {
    return { status: "error", message: "Could not reject order." };
  }
}
