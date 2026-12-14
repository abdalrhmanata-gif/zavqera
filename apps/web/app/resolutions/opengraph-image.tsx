import { GET } from "./card/route";
import { RESOLUTION_KINDS, RESOLUTION_LABELS as L, receiptQuery } from "../../lib/resolutions.mjs";

export const alt = L.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The tool page's own preview: an example receipt.
export default function Image() {
  return GET(new Request(`https://zavqera.com/resolutions/card?${receiptQuery({ goal: RESOLUTION_KINDS[0].example, kind: RESOLUTION_KINDS[0].id })}`));
}
