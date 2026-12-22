import { ImageResponse } from "next/og";
import { TOOK_LONGER_LABELS, timedThings, tookLongerPath } from "../../../lib/took-longer.mjs";

// The picture a shared link to the game shows in a feed: one pair, no answer.
// English for both languages, because the built-in font covers Latin text only.

export const dynamic = "force-static";

export function GET() {
  const L = TOOK_LONGER_LABELS.en;
  const pair = ["eiffel-tower", "gta-6"].map((id) => timedThings.find((thing) => thing.id === id)!);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#10201d", color: "#f3f0e6", padding: "44px 56px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 700, justifyContent: "center" }}>{L.question}</div>
        <div style={{ display: "flex", gap: 28, marginTop: 36, flexGrow: 1 }}>
          {pair.map((thing, k) => (
            <div key={thing.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexGrow: 1, flexBasis: 0, borderRadius: 32, background: k ? "#5fd0be" : "#ffb84d", color: "#10201d" }}>
              <div style={{ display: "flex", fontSize: 60, fontWeight: 700 }}>{thing.name.en}</div>
              <div style={{ display: "flex", fontSize: 30, marginTop: 10 }}>{thing.what.en}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", fontSize: 30, marginTop: 30, color: "#9fb5ae" }}>{`zavqera.com${tookLongerPath("en")}`}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
