// Writes the Resolution Receipts goal types and their 12-month plans as JSON,
// for tool/pins/make_resolution_pins.py. Run from apps/web.
import { RESOLUTION_KINDS, resolutionPlan } from "../../lib/resolutions.mjs";

const data = RESOLUTION_KINDS.map((kind) => ({ id: kind.id, label: kind.label, example: kind.example, plan: resolutionPlan(kind.id) }));
process.stdout.write(JSON.stringify(data, null, 2));
