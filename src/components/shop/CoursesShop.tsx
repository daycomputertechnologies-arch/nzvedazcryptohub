"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Trash2 } from "lucide-react";
import { products, type Product } from "@/content/products";

export type CartItem = { slug: string; name: string; priceUsd: number; quantity: number };
const KEY = "nzvedaz_cart_v1";

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.slug === "string" && i.quantity > 0) : [];
  } catch { return []; }
}

function saveCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
}

export function CoursesShop() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCart(loadCart());
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (ready) saveCart(cart); }, [cart, ready]);

  const totalUsd = useMemo(() => cart.reduce((s, i) => s + i.priceUsd * i.quantity, 0), [cart]);
  const count = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  // Fetch live USD/ZAR rate
  const [usdZarRate, setUsdZarRate] = useState<number | null>(null);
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
        // silently ignore — fallback used on checkout
      }
    };
    fetchRate();
  }, []);

  const totalZar = useMemo(() => usdZarRate ? Number((totalUsd * usdZarRate).toFixed(2)) : 0, [usdZarRate, totalUsd]);

  function add(product: Product) {
    setCart((prev) => {
      const found = prev.find((i) => i.slug === product.slug);
      if (found) return prev.map((i) => i.slug === product.slug ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { slug: product.slug, name: product.name, priceUsd: product.priceUsd, quantity: 1 }];
    });
  }
  function remove(slug: string) { setCart((prev) => prev.filter((i) => i.slug !== slug)); }

  return (
    <section aria-labelledby="courses-heading" className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">Courses & Training</p>
          <h2 id="courses-heading" className="mt-3 text-2xl font-semibold text-text">Our courses</h2>
          <p className="mt-2 text-sm text-text-secondary">Learn from our online courses put together by crypto experts.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm text-text">
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          <span>{count} item{count === 1 ? "" : "s"}</span>
          <span className="text-text-muted">·</span>
          <span>${totalUsd.toFixed(2)} USD</span>
          {usdZarRate !== null && (
            <span className="text-emerald-300"> · {totalZar.toFixed(2)} ZAR</span>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <article key={product.slug} className="rounded-2xl border border-border bg-surface/70 p-5 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">Course</p>
            <h3 className="mt-3 text-lg font-semibold text-text">{product.name}</h3>
            <p className="mt-2 text-sm text-text-secondary">{product.description}</p>
            <p className="mt-4 text-base font-semibold text-text">${product.priceUsd.toFixed(2)}</p>
            <button type="button" onClick={() => add(product)} className="mt-4 rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg">
              Add to cart
            </button>
          </article>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface/70 p-5">
        <h3 className="text-lg font-semibold text-text">Cart</h3>
        {cart.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">Cart is empty.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {cart.map((item) => (
              <div key={item.slug} className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-text">{item.name}</p>
                  <p className="text-xs text-text-muted">${item.priceUsd.toFixed(2)} x {item.quantity}</p>
                </div>
                <button type="button" onClick={() => remove(item.slug)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-text-secondary">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                </button>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-sm font-semibold text-text">Total: ${totalUsd.toFixed(2)} USD</p>
              {usdZarRate !== null && (
                <p className="text-emerald-300 text-sm font-medium">Total: R{totalZar.toFixed(2)} ZAR</p>
              )}
              <Link href="/checkout" className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg">
                Go to checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
