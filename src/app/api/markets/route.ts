import { NextResponse } from "next/server";
import { getMarketSnapshot } from "@/lib/market/coingecko";

export const revalidate = 60;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
};

export async function GET() {
  const snapshot = await getMarketSnapshot();
  if (!snapshot) {
    return NextResponse.json(
      { error: "Live market data is temporarily unavailable." },
      { status: 503, headers: { ...corsHeaders, "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(snapshot, { headers: corsHeaders });
}
