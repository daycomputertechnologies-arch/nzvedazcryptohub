import { describe, expect, it } from "vitest";
import { buildProviderMessages, CHAT_SYSTEM_PROMPT } from "./prompt";

describe("chat prompt", () => {
  it("sets educational guardrails", () => {
    expect(CHAT_SYSTEM_PROMPT).toContain("not financial advice");
    expect(CHAT_SYSTEM_PROMPT).toContain("Do not invent");
    expect(CHAT_SYSTEM_PROMPT).toContain("pending confirmation");
  });

  it("prepends a system message with site context", () => {
    const result = buildProviderMessages([{ role: "user", content: "What is blockchain?" }]);
    expect(result[0].role).toBe("system");
    expect(result[0].content).toContain("Big Five Token");
    expect(result[1]).toEqual({ role: "user", content: "What is blockchain?" });
  });
});
