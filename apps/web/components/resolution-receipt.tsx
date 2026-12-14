import { RESOLUTION_LABELS as L, RESOLUTION_YEAR, receiptNumber, type Receipt } from "../lib/resolutions.mjs";

// The receipt card itself, shared by the tool and the shared-link page.
export function ResolutionReceipt({ receipt }: { receipt: Receipt }) {
  const R = L.receipt;
  return <div className="resolution-receipt" role="img" aria-label={`${R.header}: ${receipt.goal}`}>
    <p className="resolution-receipt-head">{R.header}</p>
    <p className="resolution-receipt-no">{R.no} {receiptNumber(receipt.goal, receipt.name)} · {RESOLUTION_YEAR}</p>
    <hr />
    <dl>
      <dt>{R.item}</dt><dd className="resolution-receipt-item">{receipt.goal}</dd>
      <dt>{R.due}</dt><dd>{R.dueValue(RESOLUTION_YEAR)}</dd>
      <dt>{R.payments}</dt><dd>{R.paymentsValue}</dd>
      <dt>{R.paid}</dt><dd>{R.paidValue}</dd>
      <dt>{R.signed}</dt><dd className="resolution-receipt-sign">{receipt.name || R.anonymous}</dd>
    </dl>
    <hr />
    <p className="resolution-receipt-foot">{R.footer}</p>
  </div>;
}
