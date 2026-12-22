import { ImageResponse } from "next/og";
import { QUITS_LABELS as L, QUITS_PATH } from "../../../lib/who-quits-first.mjs";

// The picture a shared link shows: ten players, three of them already out.

export const dynamic = "force-static";

const OUT = [2, 5, 8];

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#10201d", color: "#f3f0e6", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 116, fontWeight: 700, letterSpacing: -3 }}>{L.title}</div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 22, color: "#c9d6d0" }}>One thing, every day. Miss three days and you&apos;re out.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 10 }, (_, k) => OUT.includes(k)
            ? <div key={k} style={{ display: "flex", width: 88, height: 88, borderRadius: 44, border: "5px solid #3d524d" }} />
            : <div key={k} style={{ display: "flex", width: 88, height: 88, borderRadius: 44, background: k === 6 ? "#ffb84d" : "#5fd0be" }} />)}
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#9fb5ae" }}>{`zavqera.com${QUITS_PATH}`}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
