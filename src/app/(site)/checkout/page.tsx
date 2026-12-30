import type { Metadata } from "next";

import CheckoutForm from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your cart and complete payment for courses.",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <CheckoutForm />
    </main>
  );
}
