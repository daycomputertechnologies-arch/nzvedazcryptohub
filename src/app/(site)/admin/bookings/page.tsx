import type { Metadata } from "next";
import { requireAdminPanelPage } from "@/lib/admin/access";
import { AdminNav } from "@/components/admin/AdminNav";
import { listCoachBookings, type CoachBooking } from "@/lib/promotions/store";

export const metadata: Metadata = { title: "Admin - Bookings", robots: { index: false, follow: false } };

export default async function AdminBookingsPage() {
  const admin = await requireAdminPanelPage();
  let bookings: CoachBooking[] = [];
  try {
    bookings = await listCoachBookings();
  } catch {
    // show empty
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminNav email={admin.email} />
      <h1 className="mt-8 text-3xl font-bold text-text">Coach bookings</h1>
      <p className="mt-2 text-sm text-text-secondary">Coaching session requests submitted from the team page.</p>

      <div className="mt-8 space-y-4">
        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface/70 p-5">
            <p className="text-sm text-text-secondary">No booking requests yet.</p>
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-border bg-surface/70 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-text">
                    {b.bookingRef} · <span className="text-yellow-300">{b.status}</span>
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {b.coachRole} ({b.coachEmail}) · {b.topic} · {b.timeSlot}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {b.menteeEmail} · {b.menteePhone}
                  </p>
                </div>
                <p className="text-xs text-text-muted">
                  {b.createdAt ? new Date(b.createdAt).toISOString().slice(0, 16).replace("T", " ") + " UTC" : ""}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
