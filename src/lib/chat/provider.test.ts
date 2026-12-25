import { afterEach, describe, expect, it, vi } from "vitest";
import { getChatProviderConfig, requestChatReply } from "./provider";
import { CHAT_ERROR_MESSAGE, CHAT_UNAVAILABLE_MESSAGE, MAX_CHAT_MESSAGE_LENGTH } from "./types";

const messages = [{ role: "user" as const, content: "What is blockchain?" }];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getChatProviderConfig", () => {
  it("returns null without a key", () => {
    expect(getChatProviderConfig({})).toBeNull();
    expect(getChatProviderConfig({ GROQ_API_KEY: "   " })).toBeNull();
  });

  it("uses Groq defaults and env overrides", () => {
    expect(getChatProviderConfig({ GROQ_API_KEY: " key " })).toEqual({
      apiKey: "key",
      model: "openai/gpt-oss-20b",
      baseUrl: "https://api.groq.com/openai/v1/chat/completions",
    });
    expect(
      getChatProviderConfig({
        GROQ_API_KEY: "key",
        GROQ_MODEL: "m",
        CHATBOT_API_BASE_URL: "https://example.test/chat",
      }),
    ).toMatchObject({ model: "m", baseUrl: "https://example.test/chat" });
  });
});

describe("requestChatReply", () => {
  it("returns 503 without a key", async () => {
    const fetchImpl = vi.fn();
    await expect(
      requestChatReply(messages, { env: {}, fetchImpl: fetchImpl as unknown as typeof fetch }),
    ).resolves.toEqual({
      ok: false,
      status: 503,
      error: CHAT_UNAVAILABLE_MESSAGE,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends auth, model and messages and returns the reply", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: " A ledger. " } }] }), {
          status: 200,
        }),
    );
    const result = await requestChatReply(messages, {
      env: { GROQ_API_KEY: "secret" },
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result).toEqual({ ok: true, reply: "A ledger." });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer secret");
    const body = JSON.parse(String(init.body));
    expect(body.model).toBe("openai/gpt-oss-20b");
    expect(body.max_tokens).toBe(400);
    expect(body.temperature).toBe(0.3);
    expect(body.messages[0].role).toBe("system");
  });

  it("truncates replies to the message limit", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: "x".repeat(1001) } }] }), {
          status: 200,
        }),
    );
    const result = await requestChatReply(messages, {
      env: { GROQ_API_KEY: "secret" },
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result).toEqual({ ok: true, reply: "x".repeat(MAX_CHAT_MESSAGE_LENGTH) });
  });

  it("returns 502 on provider error, malformed body or network failure", async () => {    const env = { GROQ_API_KEY: "secret" };
    const nonOk = vi.fn(async () => new Response("nope", { status: 500 }));
    const malformed = vi.fn(
      async () => new Response(JSON.stringify({ choices: [] }), { status: 200 }),
    );
    const throwing = vi.fn(async () => {
      throw new Error("down");
    });
    await expect(
      requestChatReply(messages, { env, fetchImpl: nonOk as unknown as typeof fetch }),
    ).resolves.toEqual({ ok: false, status: 502, error: CHAT_ERROR_MESSAGE });
    await expect(
      requestChatReply(messages, { env, fetchImpl: malformed as unknown as typeof fetch }),
    ).resolves.toEqual({ ok: false, status: 502, error: CHAT_ERROR_MESSAGE });
    await expect(
      requestChatReply(messages, { env, fetchImpl: throwing as unknown as typeof fetch }),
    ).resolves.toEqual({ ok: false, status: 502, error: CHAT_ERROR_MESSAGE });
  });
});
