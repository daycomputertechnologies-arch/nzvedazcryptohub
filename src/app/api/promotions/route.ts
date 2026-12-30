import { NextResponse } from "next/server";
import { listPublishedPromotions } from "@/lib/promotions/store";

export const dynamic = "force-dynamic";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
};

export async function GET() {
  const promotions = await listPublishedPromotions(["general"]);
  return NextResponse.json(promotions, { headers });
}
