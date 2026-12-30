"use client";

import { useTransition } from "react";
import { verifyOrderAction, rejectOrderAction } from "@/lib/orders/admin-actions";

type Props = {
  orderId: string;
  status: string;
};

export function OrderActions({ orderId, status }: Props) {
  const [pending, startTransition] = useTransition();
  const isPendingOrder = status === "pending_verification";

  function run(action: (id: string) => Promise<{ status: "success" | "error"; message: string }>) {
    startTransition(async () => {
      await action(orderId);
    });
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={pending || !isPendingOrder}
        onClick={() => run(verifyOrderAction)}
        className="rounded bg-emerald-500/10 text-emerald-300 text-xs px-2 py-1 disabled:opacity-40"
      >
        {pending ? "Working..." : "Verify"}
      </button>
      <button
        type="button"
        disabled={pending || !isPendingOrder}
        onClick={() => run(rejectOrderAction)}
        className="rounded bg-red-500/10 text-red-300 text-xs px-2 py-1 disabled:opacity-40"
      >
        Reject
      </button>
    </div>
  );
}
