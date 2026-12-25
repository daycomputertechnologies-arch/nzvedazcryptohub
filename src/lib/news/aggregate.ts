import { parseFeed } from "./parse";
import { newsSources } from "./sources";
import type { NewsItem } from "./types";

const REVALIDATE_SECONDS = 900;
const MAX_ITEMS = 80;

export async function getNewsItems(fetchImpl: typeof fetch = fetch): Promise<NewsItem[]> {
  const init = {
    headers: {
      accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
    next: { revalidate: REVALIDATE_SECONDS },
  } as RequestInit & { next: { revalidate: number } };

  const results = await Promise.allSettled(
    newsSources.map(async (source) => {
      const response = await fetchImpl(source.url, init);
      if (!response.ok) return [];
      const xml = await response.text();
      return parseFeed(xml, source.name, source.categories);
    }),
  );

  const seen = new Set<string>();
  const items: NewsItem[] = [];
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const item of result.value) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
  }

  return items
    .sort((a, b) => {
      if (a.publishedAt === null && b.publishedAt === null) return 0;
      if (a.publishedAt === null) return 1;
      if (b.publishedAt === null) return -1;
      return b.publishedAt.localeCompare(a.publishedAt);
    })
    .slice(0, MAX_ITEMS);
}
