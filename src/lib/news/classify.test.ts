import { describe, expect, it } from "vitest";
import { classifyNews, newsCategories } from "@/lib/news/classify";

describe("classifyNews", () => {
  it("tags multiple matching topics in canonical order", () => {
    const categories = classifyNews("SEC reviews bitcoin ETF applications");
    expect(categories).toContain("Bitcoin & Ethereum");
    expect(categories).toContain("Regulation");
    expect(categories).toEqual(newsCategories.filter((c) => categories.includes(c)));
  });

  it("uses feed hints and keyword matches together", () => {
    const categories = classifyNews("BNB staking yields rise", ["BNB"]);
    expect(categories).toContain("BNB");
    expect(categories).toContain("DeFi & Web3");
  });

  it("falls back to Blockchain & Tech when nothing matches", () => {
    expect(classifyNews("quiet week for digital assets")).toEqual(["Blockchain & Tech"]);
  });
});
