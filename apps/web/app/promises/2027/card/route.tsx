import { ImageResponse } from "next/og";
import { PROMISES_2027, RECEIPTS, RECEIPTS_LABELS as L, companyReceiptNo, dueLabel, receiptFor } from "../../../../lib/receipts-2027.mjs";

// The feed picture for one company's 2027 receipt, or for all of them.

export function GET(request: Request) {
  const one = receiptFor(new URL(request.url).searchParams.get("c") ?? "");
  const R = L.receipt;
  const company = one?.company ?? "BIG TECH";
  const lines = one ? one.items.map((p) => [p.item, dueLabel(p.due)]) : RECEIPTS.slice(0, 6).map((r) => [r.company, `${r.items.length} promise${r.items.length === 1 ? "" : "s"}`]);
  const total = one ? one.items.length : PROMISES_2027.length;
  const paid = one ? one.paid : 0;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b4f4b" }}>
        <div style={{ width: 960, display: "flex", flexDirection: "column", background: "#fffdf7", color: "#111827", padding: "30px 44px" }}>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 36, fontWeight: 700, letterSpacing: 5 }}>{R.header(company)}</div>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 22, color: "#6b7280", marginTop: 4 }}>{`${R.no} ${companyReceiptNo(company)}`}</div>
          <div style={{ display: "flex", borderTop: "3px dashed #9ca3af", marginTop: 14, marginBottom: 6 }} />
          {lines.slice(0, 6).map(([left, right]) => (
            <div key={left} style={{ display: "flex", justifyContent: "space-between", fontSize: 26, marginTop: 8 }}>
              <div style={{ display: "flex", maxWidth: 700 }}>{left.length > 56 ? `${left.slice(0, 56)}…` : left}</div>
              <div style={{ display: "flex", color: "#6b7280" }}>{right}</div>
            </div>
          ))}
          <div style={{ display: "flex", borderTop: "3px dashed #9ca3af", marginTop: 14 }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 700, marginTop: 10 }}>
            <div style={{ display: "flex" }}>{R.paid}</div>
            <div style={{ display: "flex" }}>{R.paidValue(paid, total)}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 20, color: "#6b7280", marginTop: 12 }}>{R.footer}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
