import { buildSiteContext } from "./context";
import type { ChatMessage } from "./types";

export const CHAT_SYSTEM_PROMPT = `You are the NZVEDAZ Assistant. Help with beginner-friendly crypto education, the NZVEDAZ ecosystem, and finding pages on the site. Be concise and plain. Use the verified site context for NZVEDAZ facts. If a detail is pending confirmation, say so. Do not invent contract addresses, tokenomics, team names, partnerships, statistics or links. Do not give financial advice, price predictions or token recommendations. This is educational only, not financial advice.`;

export function buildProviderMessages(
  messages: ChatMessage[],
): Array<{ role: "system" | ChatMessage["role"]; content: string }> {
  return [
    {
      role: "system",
      content: `${CHAT_SYSTEM_PROMPT}\n\nVerified site context:\n${buildSiteContext()}`,
    },
    ...messages,
  ];
}
