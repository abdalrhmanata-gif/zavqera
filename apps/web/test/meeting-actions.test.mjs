import assert from "node:assert/strict";
import test from "node:test";
import { MEETING_EXAMPLE, actionItemsAsPlan, actionItemsText, parseActionLine, parseMeetingNotes } from "../lib/meeting-actions.mjs";

test("the example notes give five action items and skip the discussion", () => {
  const { items, skipped } = parseMeetingNotes(MEETING_EXAMPLE);
  assert.deepEqual(items, [
    { task: "Send the updated contract to Acme", owner: "Sara", due: "Friday" },
    { task: "Book the venue for the team day", owner: "Omar", due: "" },
    { task: "Review the month-end close checklist", owner: "Lena", due: "15 Dec" },
    { task: "Update the pricing page", owner: "Omar", due: "" },
    { task: "Call the accountant about the VAT return", owner: "", due: "tomorrow" },
  ]);
  assert.ok(skipped >= 2);
});

test("owners are found in the ways people write them", () => {
  assert.equal(parseActionLine("Sara and Omar will finish the deck by 12 Dec").owner, "Sara and Omar");
  assert.equal(parseActionLine("- [ ] Send invoice to client owner: Lena").owner, "Lena");
  assert.equal(parseActionLine("Omar – call the bank").owner, "Omar");
  assert.equal(parseActionLine("Send minutes before 2026-12-20 @lena").owner, "lena");
  assert.equal(parseActionLine("Lars skal sende tilbudet innen fredag").owner, "Lars");
});

test("deadlines are copied as written, never invented", () => {
  assert.equal(parseActionLine("Send minutes before 2026-12-20 @lena").due, "2026-12-20");
  assert.equal(parseActionLine("Le client doit signer avant le 15 décembre").due, "15 décembre");
  assert.equal(parseActionLine("Lars skal sende tilbudet innen fredag").due, "fredag");
  assert.equal(parseActionLine("Review the deck").due, "");
});

test("discussion lines and labelled lines are not tasks", () => {
  assert.equal(parseActionLine("Q4 numbers look good"), null);
  assert.equal(parseActionLine("We talked about Friday"), null);
  assert.equal(parseActionLine("Attendees: Sara, Omar, Lena"), null);
  assert.deepEqual(parseMeetingNotes(""), { items: [], skipped: 0 });
});

test("text and plan output keep owner and date", () => {
  const items = [{ task: "Send the contract", owner: "Sara", due: "Friday" }, { task: "Call the bank", owner: "", due: "" }];
  assert.equal(actionItemsText(items), "Send the contract — Sara — (Friday)\nCall the bank");
  assert.equal(actionItemsAsPlan(items), "- Send the contract (Sara) – Friday\n- Call the bank");
});
