import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatRelativeTime } from "@/lib/format";
import type { NewsItem } from "@/lib/news/types";

const topics = ["Bitcoin & Ethereum", "BNB", "DeFi & Web3", "Regulation"];

export function NewsPreview({ items = [] }: { items?: NewsItem[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Intelligence"
        title="Latest Crypto News"
        description="Live headlines from reputable crypto publishers with source attribution and links to the original reporting."
      />

      <ul className="mt-8 flex flex-wrap gap-2.5">
        {topics.map((topic) => (
          <li
            key={topic}
            className="inline-flex items-center rounded-full border border-border bg-surface/70 px-4 py-2 text-sm font-medium text-text-secondary"
          >
            {topic}
          </li>
        ))}
      </ul>

      {items.length > 0 ? (
        <ul className="mt-8 divide-y divide-border rounded-2xl border border-border bg-surface/70">
          {items.map((item) => (
            <li key={item.id} className="p-5">
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md font-medium text-text transition hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {item.title}
              </a>
              <p className="mt-1.5 text-xs text-text-muted">
                {item.source}
                <span aria-hidden="true"> · </span>
                <time dateTime={item.publishedAt ?? undefined}>
                  {formatRelativeTime(item.publishedAt)}
                </time>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-8 text-sm text-text-secondary">
          Headlines are temporarily unavailable. Open the news centre to retry.
        </p>
      )}

      <div className="mt-8">
        <ButtonLink href="/news" variant="secondary">
          Open news centre
        </ButtonLink>
      </div>
    </section>
  );
}
