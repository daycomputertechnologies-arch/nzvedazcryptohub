import { createMenteeAdminClient } from "@/lib/supabase/admin";

export type OrderStatus = "pending_verification" | "verified" | "rejected";

export type OrderPaymentMethod = "bank_transfer" | "crypto_usdt" | "crypto_usdt_bnb" | "crypto_bnb";

export type Order = {
  id: string;
  order_ref: string;
  status: OrderStatus;
  payment_method: OrderPaymentMethod;
  currency: string;
  subtotal_usd: number;
  exchange_rate_usd_zar?: number | null;
  total_zar?: number | null;
  crypto_network?: string | null;
  crypto_asset?: string | null;
  tx_hash?: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  customer_address?: string | null;
  customer_city?: string | null;
  customer_state?: string | null;
  customer_zip?: string | null;
  notes?: string | null;
  verified_at?: string | null;
  verified_by?: string | null;
  confirmation_email_sent_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  product_slug: string;
  product_name: string;
  unit_price_usd: number;
  quantity: number;
  line_total_usd: number;
};

export type OrderProof = {
  id: string;
  order_id: string;
  storage_path: string;
  file_name: string;
  mime_type?: string | null;
  created_at: string;
};

export type OrderWithItems = Order & {
  items: OrderItem[];
  proofs: OrderProof[];
};

export async function listOrders(): Promise<OrderWithItems[]> {
  const admin = createMenteeAdminClient();
  const { data, error } = await admin
    .from("orders")
    .select(`
      *,
      order_items (*),
      order_proofs (id, order_id, storage_path, file_name, mime_type, created_at)
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as OrderWithItems[];
}

export async function getProofSignedUrls(orderId: string): Promise<Record<string, string>> {
  const admin = createMenteeAdminClient();
  const { data: proofs, error } = await admin
    .from("order_proofs")
    .select("id, storage_path")
    .eq("order_id", orderId);
  if (error || !proofs) return {};

  const urls: Record<string, string> = {};
  for (const proof of proofs) {
    const { data: signed } = await admin.storage
      .from("order-proofs")
      .createSignedUrl(proof.storage_path, 60 * 60);
    if (signed?.signedUrl) urls[proof.id] = signed.signedUrl;
  }
  return urls;
}