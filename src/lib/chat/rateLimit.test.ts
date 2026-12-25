import { describe, expect, it } from "vitest";
import { checkChatRateLimit } from "./rateLimit";

describe("checkChatRateLimit", () => {
  it("allows 10 requests per minute and blocks the 11th", () => {
    const key = `ip-${Date.now()}-${Math.random()}`;
    for (let index = 0; index < 10; index += 1) {
      expect(checkChatRateLimit(key, 1_000)).toBe(true);
    }
    expect(checkChatRateLimit(key, 1_000)).toBe(false);
    expect(checkChatRateLimit(key, 61_001)).toBe(true);
  });
});
