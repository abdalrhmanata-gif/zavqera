import assert from "node:assert/strict";
import test from "node:test";
import { madeWith, shareTargetUrl, sharedUrl } from "../lib/share-links.mjs";
import { stepOwnerEmail } from "../lib/step-owner-email.mjs";
import { COUNTED_ROUTES } from "../lib/metrics-routes.mjs";

// Every plan that leaves ZAVQERA should bring the next person back to it:
// shared links say they were shared, and emails say where they came from.

test("a shared link keeps the plan and says it was shared", () => {
  const url = sharedUrl("https://zavqera.com/try?plan=abc&lang=ar#top");
  assert.equal(url, "https://zavqera.com/try?plan=abc&lang=ar&from=share");
  assert.equal(sharedUrl(url), url);
  assert.ok(COUNTED_ROUTES.includes("/try/shared"));
});

test("each network gets a ready link and nothing is posted for the person", () => {
  const url = "https://zavqera.com/try?plan=abc&from=share";
  assert.match(shareTargetUrl("whatsapp", url, "Plan"), /^https:\/\/wa\.me\/\?text=Plan%20https/);
  assert.match(shareTargetUrl("linkedin", url, "Plan"), /^https:\/\/www\.linkedin\.com\/sharing\/share-offsite\/\?url=/);
  assert.match(shareTargetUrl("x", url, "Plan"), /^https:\/\/x\.com\/intent\/post\?text=Plan&url=/);
  assert.match(shareTargetUrl("email", url, "Plan"), /^mailto:\?subject=Plan&body=/);
});

test("the step-owner email ends with a tagged Made with ZAVQERA line", () => {
  const email = stepOwnerEmail({ assignerEmail: "a@example.com", stepTitle: "Book the venue", missionName: "Party", link: "https://zavqera.com/app/open/1" });
  assert.ok(email.text.includes(madeWith("step_owner")));
  assert.ok(email.html.includes("utm_medium=made_with_step_owner"));
});
