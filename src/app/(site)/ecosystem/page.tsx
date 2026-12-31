import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { communityInitiatives, ecosystemProducts } from "@/content/ecosystem";
import type { EcosystemSummary } from "@/content/ecosystem";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Ecosystem",
  description:
    "Big Five Token, BabyBFT, Big Five Swap and the NZVEDAZ community initiatives: Foundation, Women in Crypto and Nzvedaz Nodes.",
};

function EcosystemCard({ profile }: { profile: EcosystemSummary }) {
  return (
    <article className="rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <BrandLogo
          src={profile.logo}
          name={profile.name}
          monogram={profile.monogram}
          onLight={profile.logoOnLight}
          size="md"
        />
        <span className="rounded-full border border-border px-2.5 py-1 text-xs text-text-muted">
          {profile.tag}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-text">{profile.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-text-secondary">{profile.role}</p>
      <Link
        href={`/ecosystem/${profile.slug}`}
        className={cn(
          "mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-brand-blue transition hover:underline",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        )}
      >
        View profile
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </article>
  );
}

export default function EcosystemPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Ecosystem"
        title="The NZVEDAZ Ecosystem"
        description="Decentralised products and community initiatives connected through the NZVEDAZ platform. Official assets and details appear only once verified."
      />

      <section aria-labelledby="products-heading" className="mt-10">
        <h2 id="products-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Decentralised Products
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ecosystemProducts.map((profile) => (
            <EcosystemCard key={profile.slug} profile={profile} />
          ))}
        </div>
      </section>

      <section aria-labelledby="initiatives-heading" className="mt-12">
        <h2 id="initiatives-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Community Initiatives
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {communityInitiatives.map((profile) => (
            <EcosystemCard key={profile.slug} profile={profile} />
          ))}
        </div>
      </section>

      <div className="mt-12 rounded-2xl border border-border bg-surface/70 p-6">
        <p className="text-sm text-text-secondary">
          Looking for market data or education? The Intelligence and Education pillars cover both.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/markets" variant="secondary">
            Explore Markets
          </ButtonLink>
          <ButtonLink href="/learn" variant="secondary">
            Start Learning
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
