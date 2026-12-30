import Link from "next/link";
import { isAdminTwoFaEnabled } from "@/lib/admin/twofa";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/promotions", label: "Promotions" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/mentees", label: "Mentees" },
  { href: "/admin/admins", label: "Admins" },
];

export function AdminNav({ email }: { email: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">Admin: <span className="text-text">{email}</span></p>
        <p className="text-xs text-text-muted">
          {isAdminTwoFaEnabled() ? "2FA verified" : "2FA disabled"}
        </p>
      </div>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Admin sections">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text hover:bg-surface">
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
