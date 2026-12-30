"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createMenteeAdminClient } from "@/lib/supabase/admin";
import { getUsdZarRate } from "./fx";
import { getProduct } from "@/content/products";
import { parsePaymentMethod, type PaymentMethod } from "./payment";
import { getCryptoWalletForPayment } from "./wallets";

export type CheckoutState = { status: "idle" | "success" | "error"; message?: string; orderRef?: string };

export type { PaymentMethod };

const MAX_PROOF_BYTES = 8 * 1024 * 1024;
const ALLOWED_PROOF_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

function text(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function submitOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  try {
    const paymentMethod = parsePaymentMethod(text(formData, "paymentMethod"));
    const customerName = text(formData, "customerName");
    const customerEmail = text(formData, "customerEmail").toLowerCase();
    const customerPhone = text(formData, "customerPhone");
    const customerCountry = text(formData, "customerCountry");
    const customerAddress = text(formData, "customerAddress");
    const customerCity = text(formData, "customerCity");
    const customerState = text(formData, "customerState");
    const customerZip = text(formData, "customerZip");
    const notes = text(formData, "notes");
    const txHash = text(formData, "txHash");
    const cartRaw = text(formData, "cartJson");

    if (!customerName || !customerEmail || !customerPhone || !customerCountry || !customerAddress || !customerCity) {
      return { status: "error", message: "Fill all required customer details." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) return { status: "error", message: "Enter a valid email." };

    let cart: Array<{ slug: string; quantity: number }> = [];
    try { cart = JSON.parse(cartRaw) as Array<{ slug: string; quantity: number }>; } catch { return { status: "error", message: "Cart data invalid." }; }
    if (!Array.isArray(cart) || cart.length === 0) return { status: "error", message: "Cart is empty." };

    const items = cart.map((i) => {
      const p = getProduct(String(i.slug));
      const qty = Math.max(1, Math.min(99, Number(i.quantity) || 1));
      if (!p) return null;
      return { product_slug: p.slug, product_name: p.name, unit_price_usd: p.priceUsd, quantity: qty, line_total_usd: p.priceUsd * qty };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
    if (items.length === 0) return { status: "error", message: "No valid products in cart." };

    const proof = formData.get("proof");
    const hasProof = proof instanceof File && proof.size > 0;
    if (paymentMethod === "bank_transfer" && !hasProof) {
      return { status: "error", message: "Upload proof of payment (image/PDF)." };
    }
    if (hasProof) {
      if (!ALLOWED_PROOF_TYPES.has(proof.type)) {
        return { status: "error", message: "Proof must be a PNG, JPEG, WebP, GIF or PDF file." };
      }
      if (proof.size > MAX_PROOF_BYTES) {
        return { status: "error", message: "Proof file must be 8 MB or smaller." };
      }
    }
    if (paymentMethod !== "bank_transfer") {
      if (!getCryptoWalletForPayment(paymentMethod)) {
        return { status: "error", message: "Crypto payments are not configured yet. Use bank transfer." };
      }
      if (!txHash) return { status: "error", message: "Enter transaction hash/reference." };
    }

    const subtotalUsd = items.reduce((s, i) => s + i.line_total_usd, 0);
    const fx = paymentMethod === "bank_transfer" ? await getUsdZarRate() : null;
    const totalZar = fx ? Number((subtotalUsd * fx.usdZar).toFixed(2)) : null;
    if (paymentMethod === "bank_transfer" && !fx) return { status: "error", message: "Could not fetch USD/ZAR rate. Try again." };

    const cryptoAsset =
      paymentMethod === "crypto_usdt" || paymentMethod === "crypto_usdt_bnb"
        ? "USDT"
        : paymentMethod === "crypto_bnb"
          ? "BNB"
          : null;
    const cryptoNetwork =
      paymentMethod === "crypto_usdt"
        ? "Solana"
        : paymentMethod === "crypto_usdt_bnb" || paymentMethod === "crypto_bnb"
          ? "BNB Chain"
          : null;

    const admin = createMenteeAdminClient();
    const orderRef = `NZV-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
    const { data: order, error } = await admin.from("orders").insert({
      order_ref: orderRef,
      status: "pending_verification",
      payment_method: paymentMethod,
      currency: "USD",
      subtotal_usd: subtotalUsd,
      exchange_rate_usd_zar: fx?.usdZar ?? null,
      total_zar: totalZar,
      crypto_network: cryptoNetwork,
      crypto_asset: cryptoAsset,
      tx_hash: paymentMethod === "bank_transfer" ? null : txHash,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      customer_country: customerCountry,
      customer_address: customerAddress,
      customer_city: customerCity,
      customer_state: customerState,
      customer_zip: customerZip,
      notes: notes || null,
    }).select("id").single();
    if (error || !order) return { status: "error", message: `Could not create order: ${error?.message ?? "unknown"}` };
    const orderId = String((order as { id: string }).id);

    const itemsPayload = items.map((i) => ({ ...i, order_id: orderId }));
    const { error: itemsErr } = await admin.from("order_items").insert(itemsPayload);
    if (itemsErr) {
      await admin.from("orders").delete().eq("id", orderId);
      return { status: "error", message: "Could not save order items." };
    }

    if (hasProof) {
      const safeName = proof.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120) || "proof";
      const path = `${orderId}/${Date.now()}-${safeName}`;
      const bytes = Buffer.from(await proof.arrayBuffer());
      const { error: upErr } = await admin.storage.from("order-proofs").upload(path, bytes, {
        contentType: proof.type,
        upsert: false,
      });
      if (upErr) {
        await admin.from("orders").delete().eq("id", orderId);
        return { status: "error", message: `Could not upload proof: ${upErr.message}` };
      }
      const expiresAt = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();
      const { error: proofErr } = await admin.from("order_proofs").insert({
        order_id: orderId,
        storage_path: path,
        file_name: proof.name.slice(0, 200),
        mime_type: proof.type,
        expires_at: expiresAt,
      });
      if (proofErr) {
        await admin.storage.from("order-proofs").remove([path]);
        await admin.from("orders").delete().eq("id", orderId);
        return { status: "error", message: "Could not save proof record." };
      }
    }

    revalidatePath("/admin/orders");
    return { status: "success", message: "Order received. Proof submitted for verification. You will get confirmation after admin verification.", orderRef };
  } catch {
    return { status: "error", message: "Could not submit order." };
  }
}
