import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PAPER_ADDRESS, QUIT_LABELS as L, dayFromCode } from "../../../../lib/daily-quit.mjs";
import { dateText } from "../../../../lib/slap-the-quit.mjs";

// The picture a shared link shows: the top of the paper. /quit/card/paper is
// the page's own; /quit/card/01-14 is drawn the first time somebody sends that
// date and kept. The font travels with the function (next.config.mjs).

export const dynamic = "force-static";
const GENERAL = "paper";

export const generateStaticParams = () => [{ date: GENERAL }];

export async function GET(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const day = dayFromCode(date);
  if (day === null && date !== GENERAL) return new Response(null, { status: 404 });
  const font = await readFile(join(process.cwd(), "lib", "card-fonts", "gloock-latin-400-normal.woff"));
  const [first, second] = day === null ? L.cardHeadline : [`${dateText(day)}:`, L.cardFriend];
  const rule = (height: number) => <div style={{ display: "flex", height, background: "#171512" }} />;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ece6da", color: "#171512", padding: "34px 60px 36px", fontFamily: "Gloock" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 92, lineHeight: 1.1 }}>{L.name}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 14 }}>{rule(4)}</div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, padding: "8px 4px" }}>
            <div style={{ display: "flex" }}>{L.earLeft}</div><div style={{ display: "flex" }}>{L.edition}</div><div style={{ display: "flex" }}>{L.earRight}</div>
          </div>
          {rule(2)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.05 }}>
          <div style={{ display: "flex", fontSize: 128, color: "#b3201a" }}>{first}</div>
          <div style={{ display: "flex", fontSize: 84 }}>{second}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {rule(2)}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 34, paddingTop: 14 }}>
            <div style={{ display: "flex" }}>{L.cardLine}</div><div style={{ display: "flex" }}>{PAPER_ADDRESS}</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Gloock", data: font, weight: 400, style: "normal" }] },
  );
}
