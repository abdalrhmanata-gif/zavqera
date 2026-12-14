import { ImageResponse } from "next/og";
import { RESOLUTION_LABELS as L, RESOLUTION_YEAR, readReceipt, receiptNumber } from "../../../lib/resolutions.mjs";

// The picture a shared receipt shows in a feed. Built from the link only.
// The built-in font covers Latin text, so other scripts fall back to the
// generic line.

const LATIN = /^[ -ɏ‐-‧’‘“”]+$/;

export function GET(request: Request) {
  const found = readReceipt(new URL(request.url).searchParams);
  const goal = found && LATIN.test(found.goal) ? found.goal : L.receipt.anonymous;
  const name = found && found.name && LATIN.test(found.name) ? found.name : L.receipt.anonymous;
  const R = L.receipt;
  const row = (label: string, value: string, big = false) => (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: big ? 40 : 28, marginTop: 10 }}>
      <div style={{ display: "flex", color: "#6b7280" }}>{label}</div>
      <div style={{ display: "flex", maxWidth: 640, textAlign: "right", fontWeight: big ? 700 : 400 }}>{value}</div>
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b4f4b" }}>
        <div style={{ width: 900, display: "flex", flexDirection: "column", background: "#fffdf7", color: "#111827", padding: "36px 48px", fontFamily: "monospace" }}>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 40, fontWeight: 700, letterSpacing: 6 }}>{R.header}</div>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 24, color: "#6b7280", marginTop: 6 }}>{`${R.no} ${found ? receiptNumber(found.goal, found.name) : "000000"} · ${RESOLUTION_YEAR}`}</div>
          <div style={{ display: "flex", borderTop: "3px dashed #9ca3af", marginTop: 18, marginBottom: 6 }} />
          {row(R.item, goal.length > 40 ? `${goal.slice(0, 40)}…` : goal, true)}
          {row(R.due, R.dueValue(RESOLUTION_YEAR))}
          {row(R.payments, R.paymentsValue)}
          {row(R.paid, R.paidValue)}
          {row(R.signed, name)}
          <div style={{ display: "flex", borderTop: "3px dashed #9ca3af", marginTop: 18 }} />
          <div style={{ display: "flex", justifyContent: "center", fontSize: 22, color: "#6b7280", marginTop: 14 }}>{R.footer}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
