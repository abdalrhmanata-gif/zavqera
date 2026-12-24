import { NextResponse, type NextRequest } from "next/server";
import { readReceipt, resolutionCalendar } from "../../../lib/resolutions.mjs";

// The calendar file of a shared receipt: 12 all-day check-ins, made from the
// link itself. The tool on /resolutions makes the same file in the browser.

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const receipt = readReceipt(request.nextUrl.searchParams);
  if (!receipt) return NextResponse.redirect(new URL("/resolutions", request.url), 307);
  return new NextResponse(resolutionCalendar(receipt), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="resolution-2027.ics"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
