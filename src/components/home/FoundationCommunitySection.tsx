import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { communityInitiatives } from "@/content/ecosystem";

export function FoundationCommunitySection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Community"
        title="Built for Community. Powered by Knowledge."
        description="The Nzvedaz Foundation, Women in Crypto and Nzvedaz Nodes use blockchain knowledge to support education and community development."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {communityInitiatives.map((block) => (
          <article key={block.slug} className="flex flex-col rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
            <BrandLogo
              src={block.logo}
              name={block.name}
              monogram={block.monogram}
              onLight={block.logoOnLight}
              size="md"
            />
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-text">{block.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{block.role}</p>
            <Link
              href={`/ecosystem/${block.slug}`}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-brand-blue transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              View initiative
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </article>
        ))}
      </div>

      <div className="mt-8">
        <ButtonLink href="/about" variant="secondary">
          About NZVEDAZ
        </ButtonLink>
      </div>
    </section>
  );
}
