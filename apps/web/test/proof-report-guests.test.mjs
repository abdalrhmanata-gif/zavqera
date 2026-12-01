import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { cleanGuestEmail, cleanGuestName, guestRefusal, isProofToken, parseProofReport, proofReportUrl, reportPlan } from "../lib/proof-report.mjs";
import { guestStepEmail } from "../lib/step-owner-email.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const MIGRATION = readFileSync(new URL("../../../supabase/migrations/20261201170000_proof_reports_and_guest_steps.sql", import.meta.url), "utf8");
const TOKEN = "Ab_-".repeat(8);
const PHOTO = "11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/33333333-3333-3333-3333-333333333333.jpg";

test("a proof report is read defensively: only real steps, safe links, real photo paths", () => {
  assert.ok(isProofToken(TOKEN));
  for (const bad of ["", TOKEN.slice(1), `${TOKEN}x`, TOKEN.replace("A", "/")]) assert.ok(!isProofToken(bad), bad);
  assert.equal(proofReportUrl("https://zavqera.com/", TOKEN), `https://zavqera.com/proof/${TOKEN}`);
  assert.equal(parseProofReport(null), null);
  const report = parseProofReport({
    business: "Fjord Cleaning",
    objective: "Turnover, Apartment 4B\n\nBy 15:00",
    mission_status: "ACTIVE",
    steps: [
      { title: "Change the sheets", status: "COMPLETED", completed_at: "2026-12-01T13:00:00Z", note: "Done", url: "javascript:alert(1)", photo: PHOTO },
      { title: "Restock coffee", status: "PENDING", due_on: "2026-12-02", photo: "../../etc/passwd" },
      { title: "Hidden", status: "WEIRD" },
    ],
  });
  assert.equal(report.business, "Fjord Cleaning");
  assert.equal(report.missionName, "Turnover, Apartment 4B");
  assert.equal(report.total, 2);
  assert.equal(report.done, 1);
  assert.equal(report.steps[0].url, null, "only http(s) links are shown");
  assert.equal(report.steps[0].photo, PHOTO);
  assert.equal(report.steps[1].photo, null);
  assert.equal(report.steps[1].dueOn, "2026-12-02");
  assert.deepEqual(reportPlan(report), { title: "Turnover, Apartment 4B", steps: ["Change the sheets", "Restock coffee"] });
});

test("guests are an email and an optional name, checked before the database sees them", () => {
  assert.equal(cleanGuestEmail("  Ola.Nordmann@Example.NO "), "ola.nordmann@example.no");
  for (const bad of ["", "no-at-sign", "a@b", "a b@c.no", null]) assert.equal(cleanGuestEmail(bad), null, String(bad));
  assert.equal(cleanGuestName("  Ola   Nordmann "), "Ola Nordmann");
  assert.equal(cleanGuestName("   "), null);
  assert.match(guestRefusal("GUEST_LIMIT_REACHED"), /20 steps/);
});

test("the guest email has one action, escapes what people type, and says what ZAVQERA is", () => {
  const doneLink = `https://zavqera.com/done/${"x".repeat(43)}`;
  const email = guestStepEmail({ assignerEmail: "boss@example.com", guestName: "<b>Ola</b>", stepTitle: "Clean <script>", missionName: "Flat 4B", doneLink });
  assert.ok(email.html.includes(doneLink));
  assert.ok(!email.html.includes("<script>"), "user text is escaped");
  assert.ok(!email.html.includes("<b>Ola</b>"));
  assert.ok(!email.html.includes("/app/open/"), "a guest has no account, so no sign-in link");
  assert.match(email.html, /Mark it done/);
  assert.match(email.html, /utm_medium=guest_step/);
  assert.match(email.text, /no account needed/);
  assert.match(email.subject, /^boss@example\.com asked you to do: Clean/);
});

test("the client page is private, names nobody on the team, and invites the client to try", () => {
  const page = read("app/proof/[token]/page.tsx");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /referrer: "no-referrer"/);
  assert.ok(!/assignee|email|ownerName/i.test(page), "no team names or emails");
  assert.match(page, /Make a checklist like this/);
  assert.match(page, /utm_source=proof_report/);
  assert.match(page, /<CountView path="\/proof\/opened" \/>/);
  assert.ok(COUNTED_ROUTES.includes("/proof/opened"));
});

test("the database: one live link per mission, readable by token only, guests limited and checked", () => {
  assert.match(MIGRATION, /create unique index if not exists proof_reports_one_live_idx on private\.proof_reports \(mission_id\) where revoked_at is null;/);
  assert.match(MIGRATION, /revoke all on private\.proof_reports from public, anon, authenticated;/);
  assert.match(MIGRATION, /extensions\.gen_random_bytes\(24\)/);
  assert.match(MIGRATION, /grant execute on function public\.read_proof_report\(text\) to anon, authenticated;/);
  assert.match(MIGRATION, /revoke all on function public\.create_proof_report\(uuid\) from public, anon;/);
  assert.match(MIGRATION, /where token = p_token and revoked_at is null/, "a stopped link reads nothing");
  assert.ok(!/assignee_id|auth\.users/.test(MIGRATION.slice(MIGRATION.indexOf("function public.read_proof_report"), MIGRATION.indexOf("function public.photo_in_live_report"))), "the report carries no people");
  assert.match(MIGRATION, /join private\.proof_reports r on r\.mission_id = a\.mission_id and r\.revoked_at is null/, "photos only while a report is live");
  assert.match(MIGRATION, />= 20 then\s+raise exception 'GUEST_LIMIT_REACHED'/);
  assert.match(MIGRATION, /g\.email = v_link\.guest_email and g\.invited_by = v_link\.assignee_id/, "a guest link stops when the guest is changed or taken back");
  assert.match(MIGRATION, /private\.can_edit_workspace\(v_mission\.workspace_id, v_link\.assignee_id\)/, "and when the inviter leaves");
  assert.ok(!/\b(drop table|truncate)\b/i.test(MIGRATION));
  assert.ok(!/create or replace function private\.complete_mission_action/.test(MIGRATION));
});

test("giving a step to a team member takes it back from a guest; MCP is untouched", () => {
  const owner = read("app/api/missions/[id]/actions/[actionId]/owner/route.ts");
  assert.match(owner, /if \(action\.assigneeId\) await clearStepGuest\(action\.id\)\.catch/);
  for (const path of ["lib/mcp/data.ts", "lib/mcp/tools.mjs", "lib/mcp/format.mjs"]) assert.ok(!/guest|proof_report|proofReport/i.test(read(path)), path);
});
