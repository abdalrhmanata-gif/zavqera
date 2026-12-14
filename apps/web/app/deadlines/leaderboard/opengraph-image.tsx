import { ImageResponse } from "next/og";
import { LEADERBOARD, LEADERBOARD_LABELS as L } from "../../../lib/deadline-leaderboard.mjs";

export const alt = L.og.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture the leaderboard link shows in a feed: the title and the top
// rows. Every word comes from lib/deadline-leaderboard.mjs.

export default function Image() {
  const rows = LEADERBOARD.slice(0, 5);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#0b4f4b", color: "#f8fafc" }}>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#9fe3da" }}>{L.og.brand}</div>
        <div style={{ display: "flex", fontSize: 54, fontWeight: 700, lineHeight: 1.1 }}>{L.metaTitle}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {rows.map((row, index) => (
            <div key={row.repo} style={{ display: "flex", justifyContent: "space-between", fontSize: 32, marginTop: 10 }}>
              <div style={{ display: "flex" }}>{`${index + 1}. ${row.repo}`}</div>
              <div style={{ display: "flex", color: "#9fe3da" }}>{L.og.row(row.onTimePct, row.scored)}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#cbd5e1" }}>{L.og.footer}</div>
      </div>
    ),
    size,
  );
}
