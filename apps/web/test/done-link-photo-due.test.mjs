import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fitWithin, isPhotoPath, looksLikeJpeg, photoRefusal, PHOTO_MAX_EDGE } from "../lib/step-photo.mjs";
import { doneLinkProblem, doneLinkUrl, isDoneToken, parseDonePreview } from "../lib/done-link.mjs";
import { stepOwnerEmail } from "../lib/step-owner-email.mjs";
import { dueHorizon, dueSoonSteps, dueWhen } from "../lib/due-soon.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const MIGRATION = readFileSync(new URL("../../../supabase/migrations/20261201120000_step_done_links_and_photo_proof.sql", import.meta.url), "utf8");
const TOKEN = "A".repeat(20) + "b_-" + "9".repeat(20);
const PATH = "11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/33333333-3333-3333-3333-333333333333.jpg";

test("photos are shrunk to 1600 px, must be JPEG, and only go to a database slot", () => {
  assert.deepEqual(fitWithin(4032, 3024), { width: PHOTO_MAX_EDGE, height: 1200 });
  assert.deepEqual(fitWithin(800, 600), { width: 800, height: 600 }, "small pictures are not enlarged");
  assert.deepEqual(fitWithin(3000, 6000), { width: 800, height: 1600 });
  assert.ok(looksLikeJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])));
  assert.ok(!looksLikeJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), "a PNG named .jpg is refused");
  assert.ok(isPhotoPath(PATH));
  for (const bad of ["../x.jpg", `${PATH}x`, PATH.replace(".jpg", ".png"), "a/b/c.jpg", null]) assert.ok(!isPhotoPath(bad), String(bad));
  assert.match(photoRefusal("PHOTO_LIMIT_REACHED"), /tomorrow/);
});

test("a done link is 43 base64url characters and the preview never trusts its input", () => {
  assert.ok(isDoneToken(TOKEN));
  for (const bad of ["", "short", `${TOKEN}=`, TOKEN.replace("A", "/"), null]) assert.ok(!isDoneToken(bad), String(bad));
  assert.equal(doneLinkUrl("https://zavqera.com/", TOKEN), `https://zavqera.com/done/${TOKEN}`);
  assert.deepEqual(parseDonePreview({ state: "weird" }), { state: "invalid" });
  assert.deepEqual(parseDonePreview(null), { state: "invalid" });
  const open = parseDonePreview({ state: "open", title: "Pay the deposit", objective: "Move office\n\nBy Friday", due_on: "2026-12-04", proof_note: 5 });
  assert.equal(open.state, "open");
  assert.equal(open.title, "Pay the deposit");
  assert.equal(open.missionName, "Move office");
  assert.equal(open.dueOn, "2026-12-04");
  assert.equal(open.proofNote, null);
  for (const state of ["expired", "gone", "cancelled", "invalid"]) assert.ok(doneLinkProblem(state).length > 20, state);
});

test("the email leads with Mark it done, and still opens the step without it", () => {
  const link = "https://zavqera.com/app/open/m1";
  const doneLink = `https://zavqera.com/done/${TOKEN}`;
  const withDone = stepOwnerEmail({ assignerEmail: "a@example.com", stepTitle: "Pay", missionName: "Office", link, doneLink });
  assert.ok(withDone.html.indexOf(doneLink) < withDone.html.indexOf(link), "Mark it done comes first");
  assert.match(withDone.html, /Mark it done/);
  assert.match(withDone.text, /Mark it done \(no sign-in needed\): https:\/\/zavqera\.com\/done\//);
  const without = stepOwnerEmail({ assignerEmail: "a@example.com", stepTitle: "Pay", missionName: "Office", link });
  assert.ok(!/done\//.test(without.html));
  assert.match(without.html, /Open the step/);
  const route = read("app/api/missions/[id]/actions/[actionId]/owner/route.ts");
  assert.match(route, /const token = await createDoneLink\(action\.id\);/, "the link is made inside after(), as the person who gave the step");
});

test("opening the link changes nothing; only a POST marks the step done", () => {
  const page = read("app/done/[token]/page.tsx");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /referrer: "no-referrer"/);
  assert.ok(!/complete/i.test(page.replace(/DoneStepForm|readDoneLink/g, "")), "the page itself completes nothing");
  const route = read("app/api/done/[token]/route.ts");
  assert.match(route, /export async function POST/);
  assert.ok(!/export async function GET/.test(route));
  assert.match(route, /"Cache-Control": "no-store"/);
});

test("the database keeps only a hash, checks owner and state, and acts as the owner for one transaction", () => {
  assert.match(MIGRATION, /token_hash bytea primary key/);
  assert.match(MIGRATION, /extensions\.gen_random_bytes\(32\)/);
  assert.match(MIGRATION, /revoke all on private\.step_done_links from public, anon, authenticated;/);
  assert.match(MIGRATION, /v_action\.assignee_id is distinct from v_link\.assignee_id/, "a new owner makes the old link stop");
  assert.match(MIGRATION, /private\.can_edit_workspace\(v_mission\.workspace_id, v_link\.assignee_id\)/, "someone who left cannot use it");
  assert.match(MIGRATION, /interval '30 days'/);
  assert.match(MIGRATION, /set_config\('request\.jwt\.claims', jsonb_build_object\('sub', v_link\.assignee_id/);
  assert.match(MIGRATION, /set_config\('request\.jwt\.claims', coalesce\(v_claims, ''\), true\)/, "and puts the caller back");
  assert.match(MIGRATION, /perform private\.complete_mission_action\(v_link\.action_id, v_version/, "the same completion as a signed-in Mark done");
  assert.match(MIGRATION, /revoke all on function public\.create_step_done_link\(uuid\) from public, anon;/);
  assert.match(MIGRATION, /for insert to anon, authenticated\s+with check \(bucket_id = 'step-proof' and public\.step_photo_slot_is_open\(name\)\)/);
  assert.match(MIGRATION, /for select to authenticated\s+using \(bucket_id = 'step-proof' and public\.can_view_step_photo\(name\)\)/, "anonymous visitors never read photos");
  assert.match(MIGRATION, /values \('step-proof', 'step-proof', false, 5242880, array\['image\/jpeg'\]\)/);
  assert.ok(!/\b(drop table|delete from|truncate)\b/i.test(MIGRATION), "additive only");
  assert.ok(!/create or replace function private\.complete_mission_action/.test(MIGRATION), "the completion MCP uses is untouched");
});

test("the bell knows step due dates: late, today, tomorrow, this week; yours first on the same day", () => {
  const today = "2026-12-01";
  assert.equal(dueWhen("2026-11-30", today), "overdue");
  assert.equal(dueWhen("2026-12-01", today), "today");
  assert.equal(dueWhen("2026-12-02", today), "tomorrow");
  assert.equal(dueWhen("2026-12-08", today), "soon");
  assert.equal(dueWhen("2026-12-09", today), null);
  assert.equal(dueHorizon(today), "2026-12-08");
  const missions = [{ id: "m1", name: "Office", actions: [
    { id: "a", title: "A", status: "PENDING" },
    { id: "b", title: "B", status: "COMPLETED" },
    { id: "c", title: "C", status: "RUNNING" },
    { id: "d", title: "D", status: "BLOCKED" },
  ] }];
  const dueDates = [{ actionId: "a", dueOn: "2026-12-02" }, { actionId: "b", dueOn: "2026-11-01" }, { actionId: "c", dueOn: "2026-12-02" }, { actionId: "d", dueOn: "2027-01-01" }];
  const items = dueSoonSteps({ missions, dueDates, assignedIds: new Set(["c"]), today });
  assert.deepEqual(items.map((item) => item.id), ["c", "a"], "done and far-off steps are left out");
  assert.equal(items[0].yours, true);
  assert.equal(items[0].when, "tomorrow");
  const bell = read("app/api/notifications/route.ts");
  assert.match(bell, /dueSoonSteps\(\{ missions, dueDates, today \}\)/);
});

test("proof photos stay out of what assistants see and out of shared pages", () => {
  const repo = read("lib/supabase/mission-repository.ts");
  assert.match(repo, /export async function readStepPhotoPaths/);
  for (const path of ["lib/mcp/data.ts", "lib/mcp/tools.mjs", "lib/mcp/format.mjs"]) assert.ok(!/photo/i.test(read(path)), path);
  assert.ok(!/photo/i.test(read("app/share/m/[id]/page.tsx")), "a shared checklist shows no photos");
});

test("a phone gets a camera button as well as the gallery", () => {
  const picker = read("components/photo-proof-picker.tsx");
  assert.match(picker, /capture="environment"/, "opens the back camera directly");
  assert.match(picker, /\{phone && <label/, "only on a phone, where capture means something");
  assert.equal((picker.match(/type="file" accept="image\/\*"/g) ?? []).length, 2, "gallery stays available");
});
