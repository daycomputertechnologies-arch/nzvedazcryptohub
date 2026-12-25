import type { Metadata } from "next";
import { TradingViewEvents } from "@/components/market/TradingViewEvents";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Economic Calendar",
  description:
    "Global economic events that move markets, powered by the TradingView economic calendar.",
};

export default function CalendarPage() {
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Intelligence"
          title="Economic Calendar"
          description="Rate decisions, inflation data, employment reports and other macro events that move markets."
        />
        <ButtonLink href="/intelligence" variant="secondary">
          Back to Intelligence
        </ButtonLink>
      </div>

      <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-surface/70 p-2 sm:p-4">
        <TradingViewEvents height={820} />
      </div>

      <p className="mt-4 text-xs text-text-muted">
        Economic Calendar by{" "}
        <a
          href="https://www.tradingview.com/economic-calendar/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline transition hover:text-text"
        >
          TradingView
        </a>
        . Event times follow your browser timezone.
      </p>
    </div>
  );
}
