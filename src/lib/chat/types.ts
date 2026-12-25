export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatReplyResult =
  | { ok: true; reply: string }
  | { ok: false; status: number; error: string };

export const MAX_CHAT_MESSAGES = 8;
export const MAX_CHAT_MESSAGE_LENGTH = 1000;

export const CHAT_UNAVAILABLE_MESSAGE = "The assistant is not configured yet.";
export const CHAT_ERROR_MESSAGE = "The assistant could not answer right now. Please try again.";
export const CHAT_RATE_LIMIT_MESSAGE =
  "Too many questions in a short time. Please wait a minute and try again.";
