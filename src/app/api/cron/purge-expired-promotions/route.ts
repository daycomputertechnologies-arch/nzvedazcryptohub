import { NextResponse } from "next/server";
import { purgeExpiredPromotions } from "@/lib/promotions/cleanup";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const result = await purgeExpiredPromotions();
    return NextResponse.json(result, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Failed to purge expired promotions:", error);
    return NextResponse.json(
      { error: "Could not purge expired promotions." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
