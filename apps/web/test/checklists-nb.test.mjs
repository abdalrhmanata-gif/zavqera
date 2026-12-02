import assert from "node:assert/strict";
import test from "node:test";
import { checklistsIn } from "../lib/checklists.mjs";

// Norwegian checklists built on legal duties (internkontroll, IK-mat,
// påseplikt) cite the Norwegian authorities, never a vendor or a blog.
const OFFICIAL_NO = /^https:\/\/(www\.)?(lovdata\.no|arbeidstilsynet\.no|mattilsynet\.no|regjeringen\.no|altinn\.no)\//;

test("every Norwegian source is an official Norwegian site", () => {
  for (const item of checklistsIn("nb")) {
    for (const step of item.steps) {
      if (step.source) assert.match(step.source.url, OFFICIAL_NO, `${item.slug} / ${step.heading}`);
    }
  }
});

test("the legal-duty checklists are there and cite their sources", () => {
  for (const slug of ["internkontroll-hms-sjekkliste", "ik-mat-sjekkliste-smilefjes", "sjekkliste-kjop-av-renhold"]) {
    const item = checklistsIn("nb").find((c) => c.slug === slug);
    assert.ok(item, slug);
    assert.ok(item.steps.filter((s) => s.source).length >= 3, `${slug}: too few sources`);
    assert.ok(item.metaTitle.length < 60 && item.metaDescription.length < 160, slug);
  }
});
