import { describe, expect, it } from "vitest";
import { parseChatRequest } from "./validation";

describe("parseChatRequest", () => {
  it("trims content and keeps only the last 8 messages", () => {
    const messages = Array.from({ length: 10 }, (_, index) => ({
      role: index % 2 === 0 ? "user" : "assistant",
      content: ` message ${index} `,
    }));
    const parsed = parseChatRequest({ messages });
    expect(parsed).toHaveLength(8);
    expect(parsed?.[0]).toEqual({ role: "user", content: "message 2" });
    expect(parsed?.[7]).toEqual({ role: "assistant", content: "message 9" });
  });

  it.each([
    null,
    {},
    { messages: [] },
    { messages: [{ role: "system", content: "hi" }] },
    { messages: [{ role: "user", content: "   " }] },
    { messages: [{ role: "user", content: "x".repeat(1001) }] },
  ])("rejects invalid payload %#", (payload) => {
    expect(parseChatRequest(payload)).toBeNull();
  });
});
