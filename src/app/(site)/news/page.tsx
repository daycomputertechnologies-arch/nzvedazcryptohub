import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard } from "@/components/news/NewsCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getNewsItems } from "@/lib/news/aggregate";
import { newsCategories } from "@/lib/news/classify";
import type { NewsCategory } from "@/lib/news/types";
import { cn } from "@/lib/utils";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Crypto News",
  description:
    "Aggregated cryptocurrency headlines from reputable publishers, with source attribution and links to the original reporting.",
};

const PAGE_SIZE = 12;

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

type SearchParams = { category?: string; q?: string; page?: string };

function filterHref({
  category,
  q,
  page,
}: {
  category?: NewsCategory;
  q?: string;
  page?: number;
}): string {
  const search = new URLSearchParams();
  if (category) search.set("category", category);
  if (q) search.set("q", q);
  if (page && page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `/news?${query}` : "/news";
}

function chipClasses(active: boolean): string {
  return cn(
    "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition",
    active
      ? "border-brand-blue/60 bg-brand-blue/15 text-text"
      : "border-border bg-surface/70 text-text-secondary hover:text-text",
    focusRingClasses,
  );
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { category, q, page } = await searchParams;
  const items = await getNewsItems();

  const activeCategory = newsCategories.find((item) => item === category);
  const query = q?.trim() ?? "";
  const lowered = query.toLowerCase();
  const filtered = items.filter(
    (item) =>
      (!activeCategory || item.categories.includes(activeCategory)) &&
      (!lowered ||
        `${item.title} ${item.excerpt} ${item.source}`.toLowerCase().includes(lowered)),
  );

  const pageNumber = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const visible = filtered.slice(0, pageNumber * PAGE_SIZE);
  const hasMore = filtered.length > visible.length;
  const [featured, ...rest] = visible;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Intelligence"
          title="Crypto News Centre"
          description="Headlines from reputable publishers, each linked to the original reporting."
        />
        <ButtonLink href="/intelligence" variant="secondary">
          Back to Intelligence
        </ButtonLink>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <ul aria-label="News categories" className="flex flex-wrap gap-2">
          <li>
            <Link
              href={filterHref({ q: query })}
              aria-current={activeCategory ? undefined : "page"}
              className={chipClasses(!activeCategory)}
            >
              All
            </Link>
          </li>
          {newsCategories.map((item) => (
            <li key={item}>
              <Link
                href={filterHref({ category: item, q: query })}
                aria-current={activeCategory === item ? "page" : undefined}
                className={chipClasses(activeCategory === item)}
              >
                {item}
              </Link>
            </li>
          ))}
        </ul>

        <form action="/news" method="get" role="search" className="flex flex-wrap gap-2">
          {activeCategory ? (
            <input type="hidden" name="category" value={activeCategory} />
          ) : null}
          <label htmlFor="news-search" className="sr-only">
            Search news
          </label>
          <input
            id="news-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search headlines"
            className={cn(
              "min-h-11 flex-1 rounded-xl border border-border bg-surface px-4 text-sm text-text placeholder:text-text-muted",
              focusRingClasses,
            )}
          />
          <button
            type="submit"
            className={cn(
              "inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-2",
              focusRingClasses,
            )}
          >
            Search
          </button>
          {query || activeCategory ? (
            <Link href="/news" className={cn("inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-medium text-brand-blue transition hover:underline", focusRingClasses)}>
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      <div className="mt-10">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
            <p role="status" className="text-base font-medium text-text">
              Crypto news is temporarily unavailable.
            </p>
            <p className="mt-2 text-sm text-text-secondary">
              Please retry shortly. Headlines refresh every few minutes.
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
            <p role="status" className="text-base font-medium text-text">
              No stories match this filter.
            </p>
            <Link
              href="/news"
              className={cn("mt-4 inline-flex min-h-11 items-center rounded-md text-sm font-medium text-brand-blue transition hover:underline", focusRingClasses)}
            >
              Reset filters
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {featured ? <NewsCard item={featured} featured /> : null}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rest.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
            {hasMore ? (
              <div className="mt-4 flex justify-center">
                <Link
                  href={filterHref({
                    category: activeCategory,
                    q: query,
                    page: pageNumber + 1,
                  })}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-2",
                    focusRingClasses,
                  )}
                >
                  Load more stories
                </Link>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <p className="mt-10 text-xs text-text-muted">
        Headlines aggregated from Cointelegraph, Decrypt and The Block. Each story links to the
        original publisher. No full articles are republished.
      </p>
    </div>
  );
}
