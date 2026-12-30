import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPanelPage } from "@/lib/admin/access";
import { AdminNav } from "@/components/admin/AdminNav";
import { OrderActions } from "@/components/admin/OrderActions";
import { listOrders, getProofSignedUrls, type OrderWithItems } from "@/lib/orders/store";

export const metadata: Metadata = { title: "Admin - Orders", robots: { index: false, follow: false } };

function paymentLabel(method: string): string {
  switch (method) {
    case "crypto_usdt":
      return "USDT (Solana)";
    case "crypto_usdt_bnb":
      return "USDT (BNB Chain)";
    case "crypto_bnb":
      return "BNB (BNB Chain)";
    default:
      return "Bank Transfer";
  }
}

export default async function AdminOrdersPage() {
  const admin = await requireAdminPanelPage();

  let orders: OrderWithItems[] = [];
  const proofUrls: Record<string, Record<string, string>> = {};
  try {
    orders = await listOrders();
    for (const order of orders) {
      proofUrls[order.id] = await getProofSignedUrls(order.id);
    }
  } catch {
    // show empty
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminNav email={admin.email} />
      <h1 className="mt-8 text-3xl font-bold text-text">Orders</h1>
      <p className="mt-2 text-sm text-text-secondary">Order verification and proof review</p>

      <div className="mt-8 space-y-6">
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface/70 p-5">
            <p className="text-sm text-text-secondary">No orders yet.</p>
          </div>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="rounded-2xl border border-border bg-surface/70 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-text">
                    {o.order_ref}{" "}
                    <span
                      className={
                        o.status === "verified"
                          ? "text-emerald-300 font-medium"
                          : o.status === "rejected"
                            ? "text-red-300 font-medium"
                            : "text-yellow-300 font-medium"
                      }
                    >
                      · {o.status}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {o.customer_name} · {o.customer_email} · {o.customer_phone || "no phone"} ·{" "}
                    {o.customer_city || "no city"}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {paymentLabel(o.payment_method)}
                    {o.payment_method !== "bank_transfer" && o.tx_hash
                      ? ` · tx: ${o.tx_hash}`
                      : ""}{" "}
                    · {o.total_zar ? `${Number(o.total_zar).toFixed(2)} ZAR` : `${Number(o.subtotal_usd).toFixed(2)} USD`}
                  </p>
                </div>
                <OrderActions orderId={o.id} status={o.status} />
              </div>

              {o.items && o.items.length > 0 && (
                <div className="mt-4 rounded-lg border border-border bg-bg p-3">
                  <p className="text-xs font-medium text-text-secondary mb-2">Items</p>
                  <ul className="space-y-1">
                    {o.items.map((item) => (
                      <li key={item.id} className="text-xs text-text">
                        {item.product_name} × {item.quantity} — $
                        {Number(item.line_total_usd).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {o.proofs && o.proofs.length > 0 && (
                <div className="mt-3 rounded-lg border border-border bg-bg p-3">
                  <p className="text-xs font-medium text-text-secondary mb-2">Proof of payment</p>
                  <ul className="space-y-1">
                    {o.proofs.map((proof) => {
                      const url = proofUrls[o.id]?.[proof.id];
                      return (
                        <li key={proof.id} className="text-xs">
                          {url ? (
                            <Link
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brand-blue hover:underline"
                            >
                              {proof.file_name} ↗
                            </Link>
                          ) : (
                            <span className="text-text-muted">{proof.file_name}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </main>
  );
}
