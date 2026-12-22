// zavqera.com/make?title=…&steps=…|…|… : a checklist link that anyone, or any
// AI assistant, can write by hand. No integration, no key, no account.
//
//   https://zavqera.com/make?title=Open+a+cafe&steps=Write+a+budget|Check+permits
//
// The plan is only in the address: opening it shows the steps on /try, and
// nothing is stored before the person saves it. ?step= may be repeated
// instead of ?steps= when a step contains "|".

import { sanitisePlan } from "./pasted-plan.mjs";

export const MAKE_PATH = "/make";
/** Where an address like this came from, when the address does not say. */
export const MAKE_SOURCE = "assistant-link";

/** The plan in the address, cleaned like every pasted plan, or null. */
export function planFromLink(searchParams) {
  const one = searchParams.getAll("step");
  const many = searchParams.getAll("steps").flatMap((value) => value.split(/[|\n]/));
  const steps = [...one, ...many].map((step) => step.trim()).filter(Boolean);
  return sanitisePlan({ title: searchParams.get("title") ?? "", steps });
}

/** The address for a plan. Spaces are "+", so it stays readable. */
export function makeLink(origin, { title, steps }) {
  const write = (text) => encodeURIComponent(text).replace(/%20/g, "+");
  return `${origin}${MAKE_PATH}?title=${write(title)}&steps=${steps.map(write).join("|")}`;
}

export const MAKE_EXAMPLE = makeLink("https://zavqera.com", {
  title: "Open a small cafe",
  steps: ["Write a one-page budget", "Check permits with the city", "Sign the lease", "Hire two baristas"],
});

/** What a person pastes under a plan in any assistant to get the link. */
export const MAKE_REQUEST = "Turn this plan into a checklist link. Fill in this address with a short title and the steps, and give it to me as one link I can click: https://zavqera.com/make?title=TITLE&steps=STEP|STEP|STEP. Write + for spaces, separate the steps with |, and leave out &, # and brackets.";
