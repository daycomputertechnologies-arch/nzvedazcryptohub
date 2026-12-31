import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CopyContractAddress } from "@/components/ui/CopyContractAddress";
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

const inlineLinkClasses =
  "rounded-sm font-medium text-brand-blue underline underline-offset-2 transition hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

function DetailRow({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="border-t border-border py-4 first:border-t-0">
      <dt className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">{label}</dt>
      <dd className="mt-1.5 break-words text-sm text-text-secondary">
        {value ?? "Details pending official confirmation."}
      </dd>
    </div>
  );
}

export default async function EcosystemProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const profile = getEcosystemProfile(slug);
  if (!profile) notFound();
  const marketplaces = profile.marketplaces ?? [];
  const paragraphs = profile.paragraphs ?? [];
  const hasStory = paragraphs.length > 0;
  const showLinks = profile.links.length > 0 || !hasStory;
  const contracts =
    profile.contracts ??
    (profile.contractAddress
      ? [{ label: "", address: profile.contractAddress }]
      : []);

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
            {profile.logo || hasStory ? null : " · Official asset pending"}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-text sm:text-4xl">
            {profile.name}
          </h1>
        </div>
      </header>

      {hasStory ? (
        <div className="mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-text-secondary">
          {paragraphs.map((paragraph, index) => (
            <p key={paragraph} className={index === 0 ? "text-text" : undefined}>
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-text-secondary">
          {profile.intro}
        </p>
      )}

      {profile.highlight && hasStory ? (
        <blockquote className="mt-6 max-w-3xl rounded-2xl border border-brand-blue/30 bg-surface/70 px-5 py-4 text-base font-medium italic leading-relaxed text-text">
          {profile.highlight}
        </blockquote>
      ) : null}

      {!hasStory ? (
        <dl className="mt-10 rounded-2xl border border-border bg-surface/70 px-6">
          <DetailRow label="Blockchain / network" value={profile.network} />
          <DetailRow
            label="Verified contract address"
            value={
              contracts.length > 0 ? (
                <span className="flex flex-col gap-3">
                  {contracts.map((contract) => (
                    <span key={contract.address} className="flex flex-wrap items-center gap-2">
                      {contract.label ? (
                        <span className="min-w-28 text-xs font-medium uppercase tracking-[0.12em] text-text-muted">
                          {contract.label}
                        </span>
                      ) : null}
                      <CopyContractAddress address={contract.address} />
                    </span>
                  ))}
                </span>
              ) : undefined
            }
          />
          <DetailRow
            label="Market information"
            value={
              marketplaces.length > 0 ? (
                <>
                  Trades on{" "}
                  {marketplaces.map((market, index) => (
                    <span key={market.href}>
                      {index > 0 ? (index === marketplaces.length - 1 ? " and " : ", ") : null}
                      <a
                        href={market.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={inlineLinkClasses}
                      >
                        {market.label}
                      </a>
                    </span>
                  ))}
                  .{profile.marketInfo ? ` ${profile.marketInfo}` : null}
                </>
              ) : (
                profile.marketInfo
              )
            }
          />
          <DetailRow label="Tokenomics" value={profile.tokenomics} />
        </dl>
      ) : null}

      {showLinks ? (
        <section aria-labelledby="links-heading" className="mt-8">
          <h2 id="links-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
            Links &amp; references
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
      ) : null}

      <div className="mt-10">
        <ButtonLink href="/ecosystem" variant="secondary">
          Back to Ecosystem
        </ButtonLink>
      </div>
    </div>
  );
}
