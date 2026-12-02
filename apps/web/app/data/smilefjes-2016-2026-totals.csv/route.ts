import { smilefjesCsv } from "../../../lib/data-reports.mjs";

// The totals behind /nb/data/smilefjes-statistikk, for anyone checking or quoting them.
export const dynamic = "force-static";

export function GET() {
  return new Response(smilefjesCsv(), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'inline; filename="smilefjes-2016-2026-totals.csv"' },
  });
}
