import { describe, expect, it } from "vitest";
import { parseFeed, stripHtml, toExcerpt } from "@/lib/news/parse";

const RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Example</title>
    <item>
      <title>Bitcoin &amp; Ethereum rally</title>
      <link>https://example.com/a</link>
      <pubDate>Tue, 22 Dec 2026 19:49:00 GMT</pubDate>
      <description><![CDATA[<p>Prices <strong>climb</strong> as DeFi activity grows.</p>]]></description>
    </item>
    <item>
      <title>Bad item</title>
      <link>not-a-url</link>
    </item>
  </channel>
</rss>`;

const ATOM = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <title>BNB Chain upgrade ships</title>
    <link rel="self" href="https://example.com/self" />
    <link rel="alternate" href="https://example.com/bnb" />
    <updated>2026-12-22T19:49:00Z</updated>
    <summary>Layer 2 work continues.</summary>
  </entry>
</feed>`;

describe("stripHtml", () => {
  it("removes tags, collapses whitespace and decodes common entities", () => {
    expect(stripHtml("<p>Fees &amp; speed &#8212; up &lt;now&gt;</p>")).toBe("Fees & speed — up <now>");
    expect(stripHtml("<p>&#x1F680; launch</p>")).toBe("🚀 launch");
  });
});

describe("toExcerpt", () => {
  it("shortens long text at a word boundary", () => {
    const text = "word ".repeat(60).trim();
    const excerpt = toExcerpt(text, 40);
    expect(excerpt.endsWith("…")).toBe(true);
    expect(excerpt.length).toBeLessThanOrEqual(41);
  });
  it("keeps short text unchanged", () => {
    expect(toExcerpt("short", 40)).toBe("short");
  });
});

describe("parseFeed", () => {
  it("normalises RSS items, skips invalid links and classifies categories", () => {
    const items = parseFeed(RSS, "Cointelegraph");
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: "https://example.com/a",
      title: "Bitcoin & Ethereum rally",
      source: "Cointelegraph",
      publishedAt: "2026-12-22T19:49:00.000Z",
    });
    expect(items[0].excerpt).toBe("Prices climb as DeFi activity grows.");
    expect(items[0].categories).toContain("Bitcoin & Ethereum");
    expect(items[0].categories).toContain("DeFi & Web3");
  });

  it("reads Atom entries and prefers the alternate link", () => {
    const items = parseFeed(ATOM, "Decrypt");
    expect(items).toHaveLength(1);
    expect(items[0].link).toBe("https://example.com/bnb");
    expect(items[0].publishedAt).toBe("2026-12-22T19:49:00.000Z");
    expect(items[0].categories).toContain("BNB");
  });

  it("keeps feed category hints and tolerates malformed XML", () => {
    const items = parseFeed(RSS, "Cointelegraph", ["DeFi & Web3"]);
    expect(items[0].categories).toContain("DeFi & Web3");
    expect(parseFeed("<rss><channel><item>", "Broken")).toEqual([]);
  });
});
