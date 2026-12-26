// What every tool here is made of: reading one input, giving one answer, and
// saying honestly what the tool does (its annotations).

/** Something in the request is wrong. The message says what, for the assistant to act on. */
export class InvalidInput extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidInput";
  }
}

export function oneLine(value) {
  return value.replace(/\s+/g, " ").trim();
}

export function requiredText(args, key, max, min = 1) {
  const value = args[key];
  if (typeof value !== "string") throw new InvalidInput(`${key} is required and must be text.`);
  const text = value.trim();
  if (text.length < min) throw new InvalidInput(min > 1 ? `${key} must be at least ${min} characters: describe it in a full sentence.` : `${key} cannot be empty.`);
  if (text.length > max) throw new InvalidInput(`${key} must be at most ${max} characters (it has ${text.length}).`);
  return text;
}

export function ok(text, structuredContent) {
  return { content: [{ type: "text", text }], structuredContent };
}

export function refuse(message) {
  return { content: [{ type: "text", text: message }], isError: true };
}

export function annotations(title, { readOnly, destructive = false, openWorld = false, idempotent = false }) {
  return { title, readOnlyHint: readOnly, destructiveHint: destructive, openWorldHint: openWorld, idempotentHint: idempotent };
}
