import { ImageResponse } from "next/og";
import { ASK_CARD } from "../../../lib/ask.mjs";

// The picture a sent link shows: the three answers. It says nothing about the
// request itself.

export const dynamic = "force-static";

const COLOURS = ["#5fd0be", "#ffd166", "#f3f0e6"];

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0f2f3a", color: "#ffffff", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>{ASK_CARD.title}</div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 22, color: "#c3d8dc" }}>{ASK_CARD.small}</div>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {ASK_CARD.answers.map((word, index) => <div key={word} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 336, height: 150, borderRadius: 32, background: COLOURS[index], color: "#0f2f3a", fontSize: 58, fontWeight: 700 }}>{word}</div>)}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#9dbcc2" }}>{ASK_CARD.site}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
