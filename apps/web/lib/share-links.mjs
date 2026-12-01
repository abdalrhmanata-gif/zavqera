// Where a plan or checklist can be shared, and how the link says it came
// from a share. "from=share" is read on /try to welcome the person who
// opened it and to count shared views (/try/shared). It carries nothing
// about who shared.

export const SHARE_TARGETS = ["whatsapp", "linkedin", "x", "email"];

/** The page's own address with from=share, so a shared visit can be told apart. */
export function sharedUrl(href) {
  const url = new URL(href);
  url.searchParams.set("from", "share");
  url.hash = "";
  return url.toString();
}

/** A ready-to-send link for one network. Nothing is sent until the person sends it there. */
export function shareTargetUrl(target, url, text) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  if (target === "whatsapp") return `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  if (target === "linkedin") return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
  if (target === "x") return `https://x.com/intent/post?text=${t}&url=${u}`;
  if (target === "email") return `mailto:?subject=${t}&body=${encodeURIComponent(`${text}\n\n${url}`)}`;
  return url;
}

/** The line under every email ZAVQERA sends, for people who have never seen it. */
export const MADE_WITH_URL = "https://zavqera.com/?utm_source=email&utm_medium=made_with";

/** The "Made with ZAVQERA" link in an email, tagged with which email it was. */
export function madeWith(source) {
  return MADE_WITH_URL.replace("made_with", `made_with_${source}`);
}

/** The same line as HTML: small, grey, under everything else in the email. */
export function madeWithHtml(source) {
  return `<p style="margin-top:32px;padding-top:14px;border-top:1px solid #eee;font-size:12px;color:#888">Made with <a href="${madeWith(source)}" style="color:#0b8f86;text-decoration:none;font-weight:bold">ZAVQERA</a>: turn any plan into a checklist with owners, due dates and proof.</p>`;
}

/**
 * A phone or tablet, where mail apps catch web mail links and the device has
 * its own share sheet. Read from the browser's own report where it gives one.
 */
export function isPhone(userAgent = "", reportedMobile = undefined) {
  if (typeof reportedMobile === "boolean" && reportedMobile) return true;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(String(userAgent));
}
