import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { communityInitiatives, ecosystemProducts } from "@/content/ecosystem";

export const metadata: Metadata = {
  title: "About",
  description:
    "The NZVEDAZ story: crypto education, the Nzvedaz Foundation, Women in Crypto and the community around the hub.",
};

const socials = [
  { label: "X (Twitter)", href: "https://twitter.com/NzvedazCrypto" },
  { label: "Facebook", href: "https://www.facebook.com/VengieZim/" },
  { label: "Instagram", href: "https://www.instagram.com/nzvedazcryptoacademy/" },
  { label: "TikTok", href: "https://www.tiktok.com/@nzvedazcryptohub" },
  { label: "YouTube", href: "https://youtube.com/@nzvedazcryptohub" },
];

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-wrap items-center gap-6">
        <Image
          src="/brand/hub-logo-transparent.png"
          alt="NZVEDAZ Crypto Hub & Academy logo"
          width={72}
          height={72}
          className="h-18 w-18"
        />
        <SectionHeading
          eyebrow="About"
          title="African-Rooted. Globally Connected."
          description="NZVEDAZ Crypto Hub & Academy brings cryptocurrency education, market intelligence and the NZVEDAZ ecosystem together in one place."
        />
      </div>

      <section aria-labelledby="story-heading" className="mt-12">
        <h2 id="story-heading" className="text-2xl font-semibold tracking-tight text-text">
          Our Story
        </h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-text-secondary">
          <p>
            NZVEDAZ has been involved in cryptocurrency education since 2016. What began as
            teaching people the fundamentals has grown into a hub that also follows the markets
            and supports the wider ecosystem.
          </p>
          <p>
            The revamped platform is organised around three ideas: understand the technology,
            follow the markets with clear eyes and discover the projects and community that make
            up the NZVEDAZ ecosystem.
          </p>
          <p className="text-sm text-text-muted">
            Team names, photographs and organisational details are published only once officially
            confirmed. See the <Link href="/team" className="text-brand-blue hover:underline">Team page</Link> for current placeholders.
          </p>
        </div>
      </section>

      <section aria-labelledby="products-heading" className="mt-12">
        <h2 id="products-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Decentralised Products
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {ecosystemProducts.map((product) => (
            <article key={product.slug} className="rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
              <BrandLogo
                src={product.logo}
                name={product.name}
                monogram={product.monogram}
                onLight={product.logoOnLight}
                size="md"
              />
              <h3 className="mt-4 text-lg font-semibold text-text">{product.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{product.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="initiatives-heading" className="mt-12">
        <h2 id="initiatives-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Community Initiatives
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {communityInitiatives.map((initiative) => (
            <article key={initiative.slug} className="rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
              <BrandLogo
                src={initiative.logo}
                name={initiative.name}
                monogram={initiative.monogram}
                onLight={initiative.logoOnLight}
                size="md"
              />
              <h3 className="mt-4 text-lg font-semibold text-text">{initiative.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{initiative.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="community-heading" className="mt-12 rounded-2xl border border-border bg-surface/70 p-6">
        <h2 id="community-heading" className="text-lg font-semibold text-text">
          Community and Contact
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Follow NZVEDAZ for education, updates and ecosystem developments, or reach the team
          directly.
        </p>
        <a
          href="mailto:enquiries@nzvedazcryptohub.io"
          className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-brand-blue transition hover:underline ${focusRingClasses}`}
        >
          <Mail aria-hidden="true" className="h-4 w-4" />
          enquiries@nzvedazcryptohub.io
        </a>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {socials.map((social) => (
            <li key={social.href}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center rounded-md text-sm text-text-secondary transition hover:text-text ${focusRingClasses}`}
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <ButtonLink href="/learn">Start Learning</ButtonLink>
        <ButtonLink href="/ecosystem" variant="secondary">
          Explore the Ecosystem
        </ButtonLink>
        <ButtonLink href="/team" variant="secondary">
          Meet the Team
        </ButtonLink>
      </div>
    </div>
  );
}
