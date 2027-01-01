import { NextResponse } from "next/server";

export const revalidate = 60;

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
};

export async function GET() {
  const headers: Record<string, string> = { accept: "application/json" };
  const apiKey = process.env.COINGECKO_API_KEY?.trim();
  if (apiKey) headers["x-cg-demo-api-key"] = apiKey;

  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd",
      { headers, next: { revalidate: 60 } },
    );
    if (!response.ok) throw new Error("Price fetch failed");
    const payload = (await response.json()) as { binancecoin?: { usd?: number } };
    const usd = payload.binancecoin?.usd;
    if (typeof usd !== "number" || !Number.isFinite(usd) || usd <= 0) {
      throw new Error("Invalid price payload");
    }
    return NextResponse.json({ symbol: "BNB", usd }, { headers: CACHE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "BNB price is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
