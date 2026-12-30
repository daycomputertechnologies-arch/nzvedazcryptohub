"use client";

import { useEffect, useMemo, useState } from "react";
import { useActionState } from "react";
import { Check, Copy } from "lucide-react";
import { getProduct } from "@/content/products";
import { submitOrderAction, type CheckoutState, type PaymentMethod } from "@/lib/orders/actions";
import { getCryptoWallets } from "@/lib/orders/wallets";

type CartLine = { slug: string; quantity: number };

const CART_KEY = "nzvedaz_cart_v1";

function loadCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.slug === "string" && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

function saveCart(cart: CartLine[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // ignore
  }
}

const BANKING_DETAILS = [
  { label: "Account Name", value: "Vengai Dzvedere" },
  { label: "Bank", value: "Standard Bank" },
  { label: "Account Number", value: "10167399789" },
  { label: "Branch", value: "Simmonds Street (005055)" },
  { label: "SWIFT Code", value: "SBZAZAJJ" },
] as const;

export default function CheckoutForm() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank_transfer");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCountry, setCustomerCountry] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [customerState, setCustomerState] = useState("");
  const [customerZip, setCustomerZip] = useState("");
  const [txHash, setTxHash] = useState("");
  const [notes, setNotes] = useState("");
  const [proofName, setProofName] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [usdZarRate, setUsdZarRate] = useState<number | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(submitOrderAction, {
    status: "idle",
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setCart(loadCart()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchRate = async () => {
      try {
        const fr = await fetch("/api/fx/usd-zar", { cache: "no-store" });
        if (!fr.ok) throw new Error("Rate fetch failed");
        const data = (await fr.json()) as { usdZar?: number };
        const rate = data.usdZar;
        if (rate && Number.isFinite(rate) && rate > 0) {
          setUsdZarRate(rate);
        }
      } catch {
        // silently ignore - server uses its own rate on submit
      }
    };
    fetchRate();
  }, []);

  useEffect(() => {
    if (state.status === "success") {
      saveCart([]);
      const timer = window.setTimeout(() => {
        setCart([]);
        setShowDetails(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [state.status]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (getProduct(item.slug)?.priceUsd || 0) * (item.quantity || 1), 0);
  }, [cart]);

  const totalZar = usdZarRate !== null ? Number((subtotal * usdZarRate).toFixed(2)) : null;

  const isCrypto =
    paymentMethod === "crypto_usdt" ||
    paymentMethod === "crypto_usdt_bnb" ||
    paymentMethod === "crypto_bnb";
  const wallets = getCryptoWallets();
  const selectedWallet =
    paymentMethod === "crypto_usdt"
      ? wallets.usdt
      : paymentMethod === "crypto_usdt_bnb" || paymentMethod === "crypto_bnb"
        ? wallets.bnb
        : null;

  const copyToClipboard = async (label: string, value: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedField(label);
      window.setTimeout(() => {
        setCopiedField((current) => (current === label ? null : current));
      }, 1200);
    } catch {
      setCopiedField(null);
    }
  };


  return (
    <section className="py-16">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-2xl font-bold text-text mb-6">Checkout</h2>

        {/* Cart summary */}
        <div className="rounded-2xl border border-border bg-surface/70 p-6 mb-8">
          <h3 className="text-lg font-semibold text-text mb-4">Cart items</h3>
          {cart.length === 0 ? (
            <p className="text-sm text-text-secondary">Cart is empty.</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => {
                const p = getProduct(item.slug);
                return (
                  <div key={item.slug} className="flex items-center justify-between">
                    <span className="text-text">{p?.name || item.slug}</span>
                    <span className="text-sm text-text-secondary">
                      ${((p?.priceUsd || 0) * (item.quantity || 1)).toFixed(2)}
                    </span>
                  </div>
                );
              })}
              <div className="mt-4 border-t border-border pt-4">
                <span className="font-medium text-text">Total: </span>
                <span>${subtotal.toFixed(2)} USD</span>
                {totalZar !== null && <span className="text-emerald-300"> · {totalZar.toFixed(2)} ZAR</span>}
              </div>
            </div>
          )}
        </div>

        <form action={formAction}>
          <input type="hidden" name="paymentMethod" value={paymentMethod} />
          <input type="hidden" name="cartJson" value={JSON.stringify(cart)} />

          {/* Payment method selection */}
          <div className="rounded-2xl border border-border bg-surface/70 p-6 mb-8">
            <h3 className="text-lg font-semibold text-text mb-4">Payment method</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="rounded border border-border bg-bg w-4 h-4"
                />
                <span>Bank Transfer (USD/ZAR)</span>
              </label>
              <p className="text-sm text-text-secondary">
                Pay directly into our Standard Bank account using EFT or direct deposit. Proof of payment is required.
              </p>
              <label className={`flex items-center gap-2 ${wallets.usdt ? "" : "text-text-muted"}`}>
                <input
                  type="radio"
                  checked={paymentMethod === "crypto_usdt"}
                  onChange={() => setPaymentMethod("crypto_usdt")}
                  disabled={!wallets.usdt}
                  className="rounded border border-border bg-bg w-4 h-4"
                />
                <span>Crypto (USDT -Solana){wallets.usdt ? "" : " — unavailable"}</span>
              </label>
              <label className={`flex items-center gap-2 ${wallets.bnb ? "" : "text-text-muted"}`}>
                <input
                  type="radio"
                  checked={paymentMethod === "crypto_usdt_bnb"}
                  onChange={() => setPaymentMethod("crypto_usdt_bnb")}
                  disabled={!wallets.bnb}
                  className="rounded border border-border bg-bg w-4 h-4"
                />
                <span>Crypto (USDT - BNB BEP-20){wallets.bnb ? "" : " — unavailable"}</span>
              </label>
              <label className={`flex items-center gap-2 ${wallets.bnb ? "" : "text-text-muted"}`}>
                <input
                  type="radio"
                  checked={paymentMethod === "crypto_bnb"}
                  onChange={() => setPaymentMethod("crypto_bnb")}
                  disabled={!wallets.bnb}
                  className="rounded border border-border bg-bg w-4 h-4"
                />
                <span>Crypto (BNB · BNB Chain BEP-20){wallets.bnb ? "" : " — unavailable"}</span>
              </label>
              {(!wallets.usdt || !wallets.bnb) && (
                <p className="text-xs text-text-muted">
                  Crypto options marked unavailable cannot be selected until their receiving wallet is configured.
                </p>
              )}

              {selectedWallet && (
                <div className="mt-2 rounded-xl border border-border bg-bg p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-teal">
                    Crypto payment
                  </p>
                  <p className="mt-2 text-sm text-text">
                    Send{" "}
                    <strong>
                      {paymentMethod === "crypto_usdt" || paymentMethod === "crypto_usdt_bnb"
                        ? `${subtotal.toFixed(2)} USDT`
                        : `the USD equivalent of $${subtotal.toFixed(2)} in BNB`}
                    </strong>{" "}
                    on {paymentMethod === "crypto_usdt" ? "Solana" : "BNB Smart Chain (BEP-20)"} to:
                  </p>
                  <div className="relative mt-3 rounded-lg border border-border bg-surface-2 p-3 pr-12">
                    <p className="break-all font-mono text-xs text-text">{selectedWallet}</p>
                    <button
                      type="button"
                      onClick={() => copyToClipboard("Crypto wallet address", selectedWallet)}
                      aria-label="Copy crypto wallet address"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border bg-bg p-1.5 text-text-muted transition-colors hover:text-brand-blue"
                    >
                      {copiedField === "Crypto wallet address" ? (
                        <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-text-muted">
                    Send only the selected asset on the stated network. After the transfer confirms, continue
                    below and enter your transaction hash.
                  </p>
                </div>
              )}
              <p className="text-sm text-text-secondary">
                Select your payment method. After paying, enter your details and upload proof.
              </p>
            </div>

            {/* Banking details — bank transfer only */}
            {paymentMethod === "bank_transfer" && (
              <div className="mt-4 rounded-xl border border-border bg-surface-2 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-teal mb-4">
                  Banking Details
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {BANKING_DETAILS.map((field) => (
                    <div
                      key={field.label}
                      className="relative rounded-lg bg-bg p-3 pr-12 border border-border"
                    >
                      <p className="text-xs font-medium text-text-secondary">{field.label}</p>
                      <p className="mt-1 text-sm font-medium text-text break-words">{field.value}</p>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(field.label, field.value)}
                        aria-label={`Copy ${field.label}`}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border bg-surface-2 p-1.5 text-text-muted transition-colors hover:text-brand-blue"
                      >
                        {copiedField === field.label ? (
                          <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
                {copiedField && (
                  <p className="mt-3 text-xs font-medium text-emerald-300" role="status">
                    {copiedField} copied ✓
                  </p>
                )}
              </div>
            )}
          </div>

          {/* "I have paid" gate */}
          {!showDetails && (
            <div className="rounded-2xl border border-border bg-surface/70 p-6 mb-8">
              <h3 className="text-lg font-semibold text-text mb-4">Payment confirmation</h3>
              <p className="text-sm text-text-secondary mb-4">
                I have made the payment. Confirm below to continue with your order details.
              </p>
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                disabled={cart.length === 0}
                className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-6 py-3 text-lg font-medium text-bg disabled:opacity-50"
              >
                I have paid
              </button>
            </div>
          )}

          {/* Customer details + proof upload */}
          {showDetails && (
            <div className="rounded-2xl border border-border bg-surface/70 p-6 mb-8">
              <h3 className="text-lg font-semibold text-text mb-4">Customer details</h3>
              <p className="text-sm text-text-secondary mb-4">
                Fill in your details and upload proof of payment (bank transfer) or your transaction
                hash (crypto).
              </p>
              <div className="space-y-4">
                <input
                  name="customerName"
                  placeholder="Full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <input
                  name="customerEmail"
                  type="email"
                  placeholder="Email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <input
                  name="customerPhone"
                  placeholder="Phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <input
                  name="customerCountry"
                  placeholder="Country"
                  value={customerCountry}
                  onChange={(e) => setCustomerCountry(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />

                <input
                  name="customerAddress"
                  placeholder="Address"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <input
                  name="customerCity"
                  placeholder="City"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <input
                  name="customerState"
                  placeholder="State/Province (optional)"
                  value={customerState}
                  onChange={(e) => setCustomerState(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <input
                  name="customerZip"
                  placeholder="ZIP/Postal code (optional)"
                  value={customerZip}
                  onChange={(e) => setCustomerZip(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />
                <textarea
                  name="notes"
                  placeholder="Notes (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                />

                <div>
                  <label className="block text-sm text-text-secondary mb-1">
                    Proof of payment {paymentMethod === "bank_transfer" ? "(required)" : "(optional)"} — PNG, JPEG, WebP, GIF or PDF, max 8 MB:
                  </label>
                  <input
                    type="file"
                    name="proof"
                    accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                    onChange={(e) => setProofName(e.target.files?.[0]?.name ?? "")}
                    className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                  />
                  {proofName && <p className="mt-2 text-emerald-300 text-sm">Selected: {proofName}</p>}
                </div>

                {isCrypto && (
                  <div>
                    <label className="block text-sm text-text-secondary mb-1">
                      Transaction hash/reference (required):
                    </label>
                    <textarea
                      name="txHash"
                      placeholder="Transaction hash/reference"
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                      rows={2}
                      required
                      className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
                    />
                  </div>
                )}

                {isCrypto && (
                  <p className="text-xs text-text-muted">
                    Network: {paymentMethod === "crypto_usdt"
                      ? "Solana (USDT, SPL)"
                      : paymentMethod === "crypto_usdt_bnb"
                        ? "BNB Smart Chain (USDT, BEP-20)"
                        : "BNB Smart Chain (BNB, BEP-20)"}.
                    Admin verifies the transaction hash against the order amount before confirming.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-6 py-3 text-lg font-medium text-bg disabled:opacity-60"
                >
                  {pending ? "Submitting..." : "Submit order"}
                </button>
              </div>
            </div>
          )}
        </form>


        {/* Status */}
        {state.status === "success" && (
          <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
            <h3 className="font-semibold text-emerald-300 mb-3">Order received</h3>
            <p className="text-text">{state.message}</p>
            {state.orderRef && (
              <p className="text-sm text-text-secondary mt-2">
                Order reference: <strong>{state.orderRef}</strong>
              </p>
            )}
            <p className="text-sm text-text-secondary mt-2">
              Access to your course will be granted after admin verification. You will receive a
              confirmation email.
            </p>
          </div>
        )}

        {state.status === "error" && (
          <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
            <h3 className="font-semibold text-red-300 mb-3">Error</h3>
            <p className="text-text">{state.message}</p>
          </div>
        )}
      </div>
    </section>
  );
}
