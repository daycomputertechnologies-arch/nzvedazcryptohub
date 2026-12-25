import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ecosystemProfiles, getEcosystemProfile } from "@/content/ecosystem";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ecosystemProfiles.map((profile) => ({ slug: profile.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = getEcosystemProfile(slug);
  if (!profile) return { title: "Project not found" };
  return {
    title: `${profile.name} | Ecosystem`,
    description: profile.role,
  };
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="border-t border-border py-4 first:border-t-0">
      <dt className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">{label}</dt>
      <dd className="mt-1.5 text-sm text-text-secondary">
        {value ?? "Details pending official confirmation."}
      </dd>
    </div>
  );
}

export default async function EcosystemProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const profile = getEcosystemProfile(slug);
  if (!profile) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/ecosystem" className="rounded-md transition hover:text-text">
              Ecosystem
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text-secondary">
            {profile.name}
          </li>
        </ol>
      </nav>

      <header className="mt-6 flex flex-wrap items-center gap-5">
        <BrandLogo
          src={profile.logo}
          name={profile.name}
          monogram={profile.monogram}
          onLight={profile.logoOnLight}
          size="lg"
        />
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            {profile.tag}
            {profile.logo ? null : " · Official asset pending"}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-text sm:text-4xl">
            {profile.name}
          </h1>
        </div>
      </header>

      <p className="mt-6 max-w-2xl text-base leading-relaxed text-text-secondary">
        {profile.intro}
      </p>

      <dl className="mt-10 rounded-2xl border border-border bg-surface/70 px-6">
        <DetailRow label="Blockchain / network" />
        <DetailRow label="Verified contract address" />
        <DetailRow label="Market information" />
        <DetailRow label="Tokenomics" />
      </dl>

      <section aria-labelledby="links-heading" className="mt-8">
        <h2 id="links-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Official links
        </h2>
        {profile.links.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">
            Official links pending confirmation.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {profile.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-brand-blue transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {link.label}
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-10">
        <ButtonLink href="/ecosystem" variant="secondary">
          Back to Ecosystem
        </ButtonLink>
      </div>
    </div>
  );
}
