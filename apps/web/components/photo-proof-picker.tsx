"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslate } from "./localized-text";
import { PHOTO_QUALITY, fitWithin } from "../lib/step-photo.mjs";
import { isPhone } from "../lib/share-links.mjs";

/**
 * Pick a photo as proof (a receipt, the finished job, a signed paper). On a
 * phone this offers the camera or the gallery. The picture is shrunk in the
 * browser to at most 1600 px and sent as a JPEG, usually a few hundred KB,
 * then stored by the server, which answers with its path. The path goes
 * with "Save as done"; until then the photo is on no step.
 */
export function PhotoProofPicker({ uploadUrl, disabled, onChange }: {
  uploadUrl: string;
  disabled?: boolean;
  onChange: (path: string | null, busy: boolean) => void;
}) {
  const t = useTranslate();
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  // Some phones (seen 1 Dec 2026 on a Samsung) open only the gallery for a
  // plain image field, so a phone also gets a button that opens the camera.
  const [phone, setPhone] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => {
    const reported = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile;
    const iPad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    setPhone(isPhone(navigator.userAgent, reported) || iPad);
  }, []);

  async function choose(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    onChange(null, true);
    try {
      const jpeg = await shrink(file);
      const form = new FormData();
      form.append("photo", jpeg, "proof.jpg");
      const response = await fetch(uploadUrl, { method: "POST", body: form });
      const payload = await response.json().catch(() => ({})) as { path?: string; error?: string };
      if (!response.ok || !payload.path) {
        setError(payload.error ? t(payload.error) : t("The photo could not be saved. Try again."));
        onChange(null, false);
        return;
      }
      setPreview(URL.createObjectURL(jpeg));
      onChange(payload.path, false);
    } catch {
      setError(t("This photo could not be read. Choose a JPG or PNG photo."));
      onChange(null, false);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
      if (camera.current) camera.current.value = "";
    }
  }

  function remove() {
    setPreview(null);
    setError("");
    onChange(null, false);
  }

  return <div className="photo-proof">
    {preview
      ? <div className="photo-proof-chosen">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt={t("Photo proof")} />
        <button className="button button-small button-quiet" type="button" disabled={disabled} onClick={remove}>{t("Remove photo")}</button>
      </div>
      : busy
        ? <span className="button button-small button-quiet photo-proof-add is-disabled" role="status">{t("Adding photo…")}</span>
        : <span className="photo-proof-buttons">
          {phone && <label className={`button button-small button-quiet photo-proof-add${disabled ? " is-disabled" : ""}`}>
            <span aria-hidden="true">📷 </span>{t("Take a photo")}
            <input ref={camera} className="visually-hidden" type="file" accept="image/*" capture="environment" disabled={disabled} onChange={(event) => void choose(event.target.files?.[0])} />
          </label>}
          <label className={`button button-small button-quiet photo-proof-add${disabled ? " is-disabled" : ""}`}>
            <span aria-hidden="true">{phone ? "🖼️ " : "📷 "}</span>{phone ? t("Choose from gallery") : t("Add a photo (optional)")}
            <input ref={input} className="visually-hidden" type="file" accept="image/*" disabled={disabled} onChange={(event) => void choose(event.target.files?.[0])} />
          </label>
        </span>}
    {error && <p className="field-error" role="alert">{error}</p>}
  </div>;
}

/** Draws the picture at most 1600 px on its longest side and returns a JPEG. */
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("unreadable"));
      img.src = url;
    });
    const size = fitWithin(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(image, 0, 0, size.width, size.height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("no blob")), "image/jpeg", PHOTO_QUALITY));
  } finally {
    URL.revokeObjectURL(url);
  }
}
