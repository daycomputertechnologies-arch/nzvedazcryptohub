import { NextResponse } from "next/server";
import { getUsdZarRate } from "@/lib/orders/fx";

export const dynamic = "force-dynamic";

export async function GET() {
  const rate = await getUsdZarRate();
  if (!rate) {
    return NextResponse.json(
      { error: "USD/ZAR rate unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(
    { usdZar: rate.usdZar, source: rate.source, fetchedAt: rate.fetchedAt },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
