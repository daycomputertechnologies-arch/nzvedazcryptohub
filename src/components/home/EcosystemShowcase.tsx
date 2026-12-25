import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { communityInitiatives, ecosystemProducts } from "@/content/ecosystem";
import type { EcosystemSummary } from "@/content/ecosystem";

function EcosystemCard({ item }: { item: EcosystemSummary }) {
  return (
    <article className="group rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
      <Link
        href={`/ecosystem/${item.slug}`}
        className="flex h-full flex-col gap-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <div className="flex items-start justify-between gap-3">
          <BrandLogo
            src={item.logo}
            name={item.name}
            monogram={item.monogram}
            onLight={item.logoOnLight}
            size="md"
          />
          <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-text-secondary">
            {item.tag}
          </span>
        </div>

        <h4 className="text-lg font-semibold tracking-tight text-text">{item.name}</h4>
        <p className="text-sm leading-relaxed text-text-secondary">{item.role}</p>

        <p className="mt-auto flex items-center gap-2 pt-2 text-xs font-medium text-text-muted">
          <span
            aria-hidden="true"
            className={
              item.logo
                ? "h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal"
                : "h-1.5 w-1.5 shrink-0 rounded-full bg-text-muted/60"
            }
          />
          {item.logo ? "Official logo" : "Official asset pending"}
        </p>
      </Link>
    </article>
  );
}

export function EcosystemShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="01 — Ecosystem"
        title="The NZVEDAZ Ecosystem"
        description="Decentralised products and community initiatives connected through the NZVEDAZ platform."
      />

      <div className="mt-10">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
          Decentralised Products
        </h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {ecosystemProducts.map((item) => (
            <EcosystemCard key={item.slug} item={item} />
          ))}
        </div>
      </div>

      <div className="mt-12">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
          Community Initiatives
        </h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {communityInitiatives.map((item) => (
            <EcosystemCard key={item.slug} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
