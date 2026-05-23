import { NextRequest, NextResponse } from "next/server";
import { autoCompleteStaleOrders } from "@/lib/order-actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Vercel Cron will call this with the `Authorization: Bearer ${CRON_SECRET}`
// header. Reject anything else.
function ok(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = req.headers.get("authorization") || req.nextUrl.searchParams.get("secret");
  if (!header) return false;
  return header === `Bearer ${secret}` || header === secret;
}

export async function GET(req: NextRequest) {
  if (!ok(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await autoCompleteStaleOrders();
  return NextResponse.json(result);
}
