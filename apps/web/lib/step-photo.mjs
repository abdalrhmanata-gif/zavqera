// A photo as proof on a step: the pure rules, shared by the browser (which
// shrinks the picture before sending it) and the server (which checks what
// arrived). The database decides where a photo may go; see
// supabase/migrations/20261201120000_step_done_links_and_photo_proof.sql.

/** What the bucket accepts. The browser sends far less, about 200 to 500 KB. */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
/** The longest side after shrinking: enough to read a receipt, small to store. */
export const PHOTO_MAX_EDGE = 1600;
export const PHOTO_QUALITY = 0.82;

const PHOTO_PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/;

export function isPhotoPath(value) {
  return typeof value === "string" && PHOTO_PATH.test(value);
}

/** The size to draw a picture at so its longest side is at most max. */
export function fitWithin(width, height, max = PHOTO_MAX_EDGE) {
  const w = Math.max(1, Math.round(Number(width) || 1));
  const h = Math.max(1, Math.round(Number(height) || 1));
  const scale = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
}

/** A JPEG starts with FF D8 FF; anything else is refused, whatever its name says. */
export function looksLikeJpeg(bytes) {
  return Boolean(bytes) && bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** The sentence for a database refusal about photos. */
export function photoRefusal(code) {
  switch (code) {
    case "PHOTO_LIMIT_REACHED": return "That is enough photos for this step today. Try again tomorrow.";
    case "PHOTO_NOT_UPLOADED": return "The photo did not arrive. Try again.";
    case "PHOTO_NOT_ACCEPTED": return "This photo can no longer be added. Choose it again.";
    default: return "The photo could not be saved. Try again.";
  }
}
