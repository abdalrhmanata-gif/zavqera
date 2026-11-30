import { deflateRawSync, inflateRawSync } from "node:zlib";
import { sanitisePlan } from "./pasted-plan.mjs";

// A pasted plan travels in its link (/try?plan=…), so it can be shared, can
// survive a sign-up and an email confirmation, and is never stored on our
// side before the person saves it. Compressed so a 25-step plan still fits
// comfortably in a URL. Server-only: it uses node:zlib.

/** Longest link value accepted; well above what 25 clipped steps produce. */
export const PLAN_CODE_MAX_LENGTH = 6000;

export function encodePlan(plan) {
  const clean = sanitisePlan(plan);
  if (!clean) return null;
  return deflateRawSync(Buffer.from(JSON.stringify([clean.title, ...clean.steps]), "utf8"), { level: 9 }).toString("base64url");
}

/** The plan in a link value, re-checked, or null for anything unreadable. */
export function decodePlan(code) {
  if (typeof code !== "string" || !code || code.length > PLAN_CODE_MAX_LENGTH || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    const json = inflateRawSync(Buffer.from(code, "base64url"), { maxOutputLength: 64 * 1024 }).toString("utf8");
    const value = JSON.parse(json);
    if (!Array.isArray(value) || value.length < 3) return null;
    const [title, ...steps] = value;
    return sanitisePlan({ title, steps });
  } catch {
    return null;
  }
}
