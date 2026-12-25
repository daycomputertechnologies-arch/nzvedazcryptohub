import { z } from "zod";
import { MAX_CHAT_MESSAGES, MAX_CHAT_MESSAGE_LENGTH, type ChatMessage } from "./types";

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_CHAT_MESSAGE_LENGTH),
});

const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1),
});

export function parseChatRequest(payload: unknown): ChatMessage[] | null {
  const parsed = chatRequestSchema.safeParse(payload);
  if (!parsed.success) return null;
  return parsed.data.messages.slice(-MAX_CHAT_MESSAGES);
}
