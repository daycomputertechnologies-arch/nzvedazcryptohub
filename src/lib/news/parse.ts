import { XMLParser } from "fast-xml-parser";
import { classifyNews } from "./classify";
import type { NewsCategory, NewsItem } from "./types";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

type XmlNode = Record<string, unknown>;

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function fromCodePoint(code: number): string {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return "";
  return String.fromCodePoint(code);
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (match, name: string) => entities[name.toLowerCase()] ?? match)
    .replace(/\s+/g, " ")
    .trim();
}

export function toExcerpt(text: string, max = 180): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 60 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    for (const entry of value) {
      const result = text(entry);
      if (result) return result;
    }
    return "";
  }
  if (value && typeof value === "object") {
    const node = value as XmlNode;
    if (node["#text"] !== undefined) return text(node["#text"]);
    if (typeof node["@_href"] === "string") return node["@_href"];
  }
  return "";
}

function resolveLink(node: XmlNode): string {
  const link = node.link;
  if (Array.isArray(link)) {
    const candidates = link as XmlNode[];
    const alternate = candidates.find(
      (candidate) => !candidate["@_rel"] || candidate["@_rel"] === "alternate",
    );
    const result = text(alternate ?? candidates[0]);
    if (result) return result;
  } else {
    const result = text(link);
    if (result) return result;
  }
  return text(node.guid ?? node.id);
}

function toArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function parseFeed(
  xml: string,
  source: string,
  categoryHints: NewsCategory[] = [],
): NewsItem[] {
  let document: unknown;
  try {
    document = parser.parse(xml);
  } catch {
    return [];
  }
  if (!document || typeof document !== "object") return [];
  const root = document as XmlNode;

  let rawItems: unknown[] = [];
  const rss = root.rss as XmlNode | undefined;
  if (rss?.channel) {
    rawItems = toArray((rss.channel as XmlNode).item);
  } else if (root["rdf:RDF"]) {
    rawItems = toArray((root["rdf:RDF"] as XmlNode).item);
  } else if (root.feed) {
    rawItems = toArray((root.feed as XmlNode).entry);
  }

  const items: NewsItem[] = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const node = raw as XmlNode;
    const title = stripHtml(text(node.title));
    const link = resolveLink(node).trim();
    if (!title || !isHttpUrl(link)) continue;

    const publishedRaw = text(node.pubDate ?? node.published ?? node.updated ?? node["dc:date"]);
    const publishedDate = publishedRaw ? new Date(publishedRaw) : null;
    const publishedAt =
      publishedDate && !Number.isNaN(publishedDate.getTime())
        ? publishedDate.toISOString()
        : null;

    const description = text(
      node.description ?? node.summary ?? node["content:encoded"] ?? node.content,
    );
    const excerpt = toExcerpt(stripHtml(description));

    items.push({
      id: link,
      title,
      link,
      source,
      publishedAt,
      excerpt,
      categories: classifyNews(`${title} ${excerpt}`, categoryHints),
    });
  }
  return items;
}
