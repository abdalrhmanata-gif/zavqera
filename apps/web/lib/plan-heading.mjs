// The paste flow (lib/pasted-plan.mjs) names a plan from a leading "# " heading,
// so free tools hand their title over as one. Empty when there is no title.
export function planHeading(title) {
  const text = String(title ?? "").replace(/\s+/g, " ").replace(/^#+\s*/, "").trim();
  return text ? `# ${text}` : "";
}
