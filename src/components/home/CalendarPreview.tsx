import { TradingViewEvents } from "@/components/market/TradingViewEvents";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

const events = ["Global events", "Inflation", "Interest rates", "Employment"];

export function CalendarPreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Intelligence"
        title="Economic Calendar"
        description="Track inflation, interest-rate decisions, employment data and central bank announcements: global economic events powered by the TradingView economic calendar."
      />

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((event) => (
          <li
            key={event}
            className="rounded-2xl border border-border bg-surface/70 px-5 py-4 text-sm font-medium text-text-secondary"
          >
            {event}
          </li>
        ))}
      </ul>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface/70 p-2 sm:p-4">
        <TradingViewEvents height={560} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <ButtonLink href="/calendar" variant="secondary">
          Preview calendar
        </ButtonLink>
        <p className="text-xs text-text-muted">Economic Calendar by TradingView</p>
      </div>
    </section>
  );
}
