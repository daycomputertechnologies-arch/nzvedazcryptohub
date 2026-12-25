import { afterEach, describe, expect, it, vi } from "vitest";
import { CHAT_RATE_LIMIT_MESSAGE, CHAT_UNAVAILABLE_MESSAGE } from "@/lib/chat/types";
import { POST } from "./route";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function makeRequest(body: unknown, ip: string) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/chat", () => {
  it("rejects invalid JSON and empty messages with 400", async () => {
    const badJson = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.10" },
        body: "{",
      }),
    );
    expect(badJson.status).toBe(400);
    const empty = await POST(makeRequest({ messages: [] }, "198.51.100.11"));
    expect(empty.status).toBe(400);
  });

  it("rejects non-JSON content types with 400", async () => {
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "content-type": "text/plain", "x-forwarded-for": "198.51.100.15" },
        body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }),
      }),
    );
    expect(response.status).toBe(400);
  });

  it("returns 503 when the provider key is missing", async () => {
    vi.stubEnv("GROQ_API_KEY", "");
    const response = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "What is blockchain?" }] },
        "198.51.100.12",
      ),
    );
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: CHAT_UNAVAILABLE_MESSAGE });
  });

  it("returns the provider reply", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-key");
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ choices: [{ message: { content: "A shared ledger." } }] }),
            { status: 200 },
          ),
      ),
    );
    const response = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "What is blockchain?" }] },
        "198.51.100.13",
      ),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ reply: "A shared ledger." });
  });

  it("returns 429 after 10 requests in a minute from one IP", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-key");
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }] }), {
            status: 200,
          }),
      ),
    );
    const ip = "198.51.100.14";
    for (let index = 0; index < 10; index += 1) {
      const response = await POST(makeRequest({ messages: [{ role: "user", content: "hi" }] }, ip));
      expect(response.status).toBe(200);
    }
    const blocked = await POST(makeRequest({ messages: [{ role: "user", content: "hi" }] }, ip));
    expect(blocked.status).toBe(429);
    await expect(blocked.json()).resolves.toEqual({ error: CHAT_RATE_LIMIT_MESSAGE });
  });
});
