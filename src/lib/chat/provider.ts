import { buildProviderMessages } from "./prompt";
import {
  CHAT_ERROR_MESSAGE,
  CHAT_UNAVAILABLE_MESSAGE,
  MAX_CHAT_MESSAGE_LENGTH,
  type ChatMessage,
  type ChatReplyResult,
} from "./types";

const DEFAULT_MODEL = "openai/gpt-oss-20b";
const DEFAULT_BASE_URL = "https://api.groq.com/openai/v1/chat/completions";

export type ChatProviderEnv = Record<string, string | undefined>;

export type ChatProviderConfig = {
  apiKey: string;
  model: string;
  baseUrl: string;
};

export function getChatProviderConfig(env: ChatProviderEnv = process.env): ChatProviderConfig | null {
  const apiKey = env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  return {
    apiKey,
    model: env.GROQ_MODEL?.trim() || DEFAULT_MODEL,
    baseUrl: env.CHATBOT_API_BASE_URL?.trim() || DEFAULT_BASE_URL,
  };
}

export async function requestChatReply(
  messages: ChatMessage[],
  options: { fetchImpl?: typeof fetch; env?: ChatProviderEnv } = {},
): Promise<ChatReplyResult> {
  const config = getChatProviderConfig(options.env ?? process.env);
  if (!config) {
    return { ok: false, status: 503, error: CHAT_UNAVAILABLE_MESSAGE };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetchImpl(config.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: buildProviderMessages(messages),
        temperature: 0.3,
        max_tokens: 400,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, status: 502, error: CHAT_ERROR_MESSAGE };
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return { ok: false, status: 502, error: CHAT_ERROR_MESSAGE };
    }

    return { ok: true, reply: reply.slice(0, MAX_CHAT_MESSAGE_LENGTH) };
  } catch {
    return { ok: false, status: 502, error: CHAT_ERROR_MESSAGE };
  } finally {
    clearTimeout(timeout);
  }
}
