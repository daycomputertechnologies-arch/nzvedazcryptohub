import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

const bubbles = [
  { size: "h-28 w-28", color: "from-brand-blue/70 to-brand-blue/20", offset: "sm:translate-y-4" },
  { size: "h-20 w-20", color: "from-brand-teal/70 to-brand-teal/20", offset: "" },
  { size: "h-16 w-16", color: "from-positive/60 to-positive/15", offset: "sm:translate-y-6" },
  { size: "h-12 w-12", color: "from-brand-blue/50 to-brand-teal/20", offset: "" },
  { size: "h-10 w-10", color: "from-negative/50 to-negative/15", offset: "sm:translate-y-2" },
];

export function BubblesTeaser() {
  return (
    <section id="bubbles" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid items-center gap-10 rounded-3xl border border-border bg-surface/60 p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <SectionHeading
            eyebrow="Intelligence"
            title="Crypto Bubbles"
            description="See the cryptocurrency market at a glance. Bubble size reflects market capitalisation; colour reflects performance across 1H, 24H, 7D and 30D timeframes."
          />
          <div className="mt-8">
            <ButtonLink href="/bubbles">Open Crypto Bubbles</ButtonLink>
          </div>
        </div>

        <div aria-hidden="true" className="flex flex-wrap items-center justify-center gap-4">
          {bubbles.map((bubble, index) => (
            <span
              key={index}
              className={`${bubble.size} ${bubble.offset} rounded-full bg-gradient-to-br ${bubble.color} border border-white/10 motion-safe:transition-transform motion-safe:hover:scale-105`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
