import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { MAKE_EXAMPLE, MAKE_REQUEST, MAKE_SOURCE, makeLink, planFromLink } from "../lib/make-link.mjs";
import { decodePlan, encodePlan } from "../lib/pasted-plan-codec.mjs";
import { LINK_SOURCES } from "../lib/metrics-routes.mjs";
import { buildPrompt, prompts, promptsIn } from "../lib/prompts.mjs";
import { parsePastedPlan } from "../lib/pasted-plan.mjs";

const read = (address) => planFromLink(new URL(address).searchParams);

test("a link written by hand opens as its plan, in every way assistants write it", () => {
  const steps = ["Write a budget", "Check permits"];
  for (const query of [
    "title=Open+a+cafe&steps=Write+a+budget|Check+permits",
    "title=Open%20a%20cafe&steps=Write%20a%20budget%7CCheck%20permits",
    "title=Open a cafe&steps=1. Write a budget | 2. Check permits",
    "title=Open+a+cafe&step=Write+a+budget&step=Check+permits",
    "title=Open+a+cafe&steps=Write+a+budget%0ACheck+permits|",
  ]) {
    const plan = read(`https://zavqera.com/make?${query}`);
    assert.equal(plan?.title, "Open a cafe", query);
    assert.deepEqual(plan.steps, steps, query);
  }
});

test("a plan survives the round trip in any script, and reaches /try", () => {
  const plan = { title: "افتتاح مقهى & مخبز", steps: ["اكتب ميزانية 100%", "راجع التصاريح #1"] };
  const made = read(makeLink("https://zavqera.com", plan));
  assert.deepEqual(made.steps, plan.steps);
  assert.deepEqual(decodePlan(encodePlan(made)).steps, plan.steps);
  assert.equal(read(MAKE_EXAMPLE).steps.length, 4);
});

test("an address without a plan is refused, and markup stays text", () => {
  assert.equal(read("https://zavqera.com/make"), null);
  assert.equal(read("https://zavqera.com/make?title=x&steps=only+one"), null);
  assert.deepEqual(read("https://zavqera.com/make?title=x&steps=<b>one</b>|two+two").steps, ["<b>one</b>", "two two"]);
  assert.equal(read(`https://zavqera.com/make?title=x&steps=${Array.from({ length: 200 }, (_, i) => `do+${i}+things`).join("|")}`).steps.length, 25);
});

test("the route only ever leads to /try, counts known sources and stays out of search", () => {
  const route = readFileSync(new URL("../app/make/route.ts", import.meta.url), "utf8");
  assert.match(route, /new URL\("\/try"/);
  assert.match(route, /normaliseLinkSource\(source\) \? source : MAKE_SOURCE/);
  assert.match(route, /noindex/);
  assert.ok(LINK_SOURCES.includes(MAKE_SOURCE));
});

test("every prompt asks for the link openly, and an answer that has it still reads as its steps", () => {
  assert.match(MAKE_REQUEST, /zavqera\.com\/make\?title=/);
  for (const prompt of [...prompts, ...promptsIn("ar")]) assert.match(buildPrompt(prompt), /https:\/\/zavqera\.com\/make\?title=/);
  const answer = `1. Write a budget\n2. Check permits\n3. Sign the lease\n\n[Open as a checklist](https://zavqera.com/make?title=Cafe&steps=Write+a+budget|Check+permits|Sign+the+lease)`;
  assert.deepEqual(parsePastedPlan(answer).steps, ["Write a budget", "Check permits", "Sign the lease"]);
});
