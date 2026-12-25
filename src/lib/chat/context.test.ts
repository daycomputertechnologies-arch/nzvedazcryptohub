import { describe, expect, it } from "vitest";
import { buildSiteContext } from "./context";

describe("buildSiteContext", () => {
  it("includes verified routes, ecosystem, team, learn and contact facts", () => {
    const context = buildSiteContext();
    for (const expected of [
      "/learn",
      "/ecosystem",
      "/team",
      "/markets",
      "/academy",
      "Big Five Token",
      "BabyBFT",
      "Big Five Swap",
      "NZVEDAZ Foundation",
      "Women in Crypto",
      "Nzvedaz Nodes",
      "CEO",
      "COO",
      "Coach 12",
      "What Is a Blockchain?",
      "enquiries@nzvedazcryptohub.io",
      "https://twitter.com/NzvedazCrypto",
    ]) {
      expect(context).toContain(expected);
    }
  });
});
