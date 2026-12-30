import { NextResponse } from "next/server";
import { getNewsItems } from "@/lib/news/aggregate";

export const revalidate = 900;

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
};

export async function GET() {
  const items = await getNewsItems();
  return NextResponse.json(items, { headers });
}
