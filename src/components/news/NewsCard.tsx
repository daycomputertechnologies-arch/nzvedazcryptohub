import { formatRelativeTime } from "@/lib/format";
import type { NewsItem } from "@/lib/news/types";
import { cn } from "@/lib/utils";

function sourceInitials(source: string): string {
  return source
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function NewsCard({ item, featured = false }: { item: NewsItem; featured?: boolean }) {
  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5",
        featured && "md:flex-row md:items-start md:gap-8 md:p-8",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue/30 via-surface-2 to-brand-teal/20 font-bold tracking-wide text-text-secondary",
          featured
            ? "h-24 w-full text-2xl md:h-44 md:w-60"
            : "h-12 w-12 text-sm",
        )}
      >
        {sourceInitials(item.source)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
          <span className="font-medium uppercase tracking-[0.14em] text-text-secondary">
            {item.source}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={item.publishedAt ?? undefined}>
            {formatRelativeTime(item.publishedAt)}
          </time>
        </div>
        <h2
          className={cn(
            "mt-2 font-semibold tracking-tight text-text",
            featured ? "text-2xl sm:text-3xl" : "text-lg",
          )}
        >
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md transition hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {item.title}
          </a>
        </h2>
        {item.excerpt ? (
          <p className="mt-2 line-clamp-3 text-sm text-text-secondary">{item.excerpt}</p>
        ) : null}
        <ul className="mt-4 flex flex-wrap gap-2">
          {item.categories.map((category) => (
            <li
              key={category}
              className="rounded-full border border-border px-2.5 py-1 text-xs text-text-muted"
            >
              {category}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
