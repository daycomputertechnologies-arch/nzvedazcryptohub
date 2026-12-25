import { NextResponse } from "next/server";
import { requestChatReply } from "@/lib/chat/provider";
import { checkChatRateLimit } from "@/lib/chat/rateLimit";
import { CHAT_RATE_LIMIT_MESSAGE } from "@/lib/chat/types";
import { parseChatRequest } from "@/lib/chat/validation";

export async function POST(request: Request): Promise<Response> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkChatRateLimit(ip)) {
    return NextResponse.json({ error: CHAT_RATE_LIMIT_MESSAGE }, { status: 429 });
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > 20_000) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const messages = parseChatRequest(payload);
  if (!messages) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  const result = await requestChatReply(messages);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ reply: result.reply });
}
