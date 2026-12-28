// Who may show our pages inside a frame, as the host really sends it.
//   node tool/check-frame-headers.mjs https://zavqera.com
// Trello must be able to frame Checklist Proof, Bored Button our hand game, and nobody the rest. Waits
// for a deploy that is still being built (up to 12 minutes).
const base = (process.argv[2] || "https://zavqera.com").replace(/\/$/, "");
const TRELLO = "script-src 'self' https://p.trellocdn.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors https://trello.com https://*.trello.com";
const EXPECTED = {
  "/checklist-proof/index.html": TRELLO, "/checklist-proof/section.html": TRELLO, "/checklist-proof/board.html": TRELLO, "/checklist-proof/welcome.html": TRELLO,
  "/slap-the-quit": "frame-ancestors 'self' https://boredbutton.com https://www.boredbutton.com",
  "/": "frame-ancestors 'none'", "/auth/sign-in": "frame-ancestors 'none'", "/privacy": "frame-ancestors 'none'",
};
async function look() {
  const wrong = [];
  for (const [path, policy] of Object.entries(EXPECTED)) {
    try {
      const response = await fetch(base + path, { redirect: "manual", headers: { "accept-language": "en" } });
      const got = response.headers.get("content-security-policy");
      if (response.status !== 200 || got !== policy) wrong.push(`${path}: ${response.status}, ${got}, x-frame-options ${response.headers.get("x-frame-options")}`);
    } catch (error) { wrong.push(`${path}: ${error.message}`); }
  }
  return wrong;
}
let wrong = [];
for (let attempt = 0; attempt < 36; attempt += 1) {
  wrong = await look();
  if (!wrong.length) { console.log(`${base}: all ${Object.keys(EXPECTED).length} pages send the right policy`); process.exit(0); }
  await new Promise((resolve) => setTimeout(resolve, 20_000));
}
console.error(wrong.join("\n"));
process.exit(1);
