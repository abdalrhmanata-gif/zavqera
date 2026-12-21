import { ImageResponse } from "next/og";
import { HOME_SHARE_IMAGE as L } from "../lib/home-share-image.mjs";

export const alt = L.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture zavqera.com shows when its link is shared. Without it,
// Facebook picked the first image on the home page: a press logo.
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0b4f4b", color: "#f8fafc" }}>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: "#9fe3da" }}>{L.brand}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 104, fontWeight: 700, lineHeight: 1.1 }}>{L.title}</div>
          <div style={{ display: "flex", fontSize: 40, lineHeight: 1.35, marginTop: 24, color: "#d5f3ef" }}>{L.line}</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#9fe3da" }}>{L.site}</div>
      </div>
    ),
    size,
  );
}
