// The tools of "New Year's Resolutions ZAVQERA", a small second server for
// ChatGPT at /resolutions/mcp. No account, no token, no database: every answer
// is worked out from the request, and the links it gives carry the person's
// words in the address itself. Pure, so the tests drive it directly.

import { makeLink } from "../make-link.mjs";
import { sanitisePlan } from "../pasted-plan.mjs";
import { GOAL_MAX, NAME_MAX, RESOLUTION_KINDS, RESOLUTION_YEAR, cleanText, isKind, receiptNumber, receiptQuery, resolutionPlan } from "../resolutions.mjs";

/** Counts visits from this plugin's links (LINK_SOURCES in metrics-routes.mjs). */
export const RESOLUTION_SOURCE = "resolutions-plugin";

export const RESOLUTION_SERVER_INFO = Object.freeze({
  name: "zavqera-resolutions",
  title: "New Year's Resolutions ZAVQERA",
  version: "1.0.0",
  websiteUrl: "https://zavqera.com/resolutions",
  icons: [{ src: "https://zavqera.com/icon.svg", mimeType: "image/svg+xml", sizes: ["any"] }],
});

export const RESOLUTION_INSTRUCTIONS = `Plans a New Year's resolution for ${RESOLUTION_YEAR} as 12 monthly check-ins, each with a date and a proof. Nothing is stored. The links contain the words given to the tools, so anyone who has a link can read them.`;

// A plan built on body weight is not offered here: a chat cannot know whether
// it is safe for the person asking.
const KINDS = RESOLUTION_KINDS.filter((kind) => kind.id !== "weight");
const KIND_IDS = KINDS.map((kind) => kind.id);
const STEP_MAX = 140;
const PRIVATE = "Anyone who has the link can read it.";

const NO_ACCOUNT = Object.freeze([{ type: "noauth" }]);
const annotations = (title) => ({ title, readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true });
const ok = (text, structuredContent) => ({ content: [{ type: "text", text }], structuredContent });
const refuse = (text) => ({ content: [{ type: "text", text }], isError: true });
const withSource = (url) => `${url}${url.includes("?") ? "&" : "?"}utm_source=${RESOLUTION_SOURCE}`;

export const RESOLUTION_TOOLS = Object.freeze([
  {
    name: "plan_resolution",
    title: "Plan a resolution as 12 check-ins",
    description: `Turns one New Year's resolution into a ready-made ${RESOLUTION_YEAR} plan: 12 monthly check-ins, each with a due date, one step and the proof to keep. Also returns a receipt page to share and a calendar file with the 12 dates. No account is needed and nothing is stored. The receipt link contains the resolution, so anyone who has it can read it. Read only.`,
    inputSchema: {
      type: "object",
      properties: {
        resolution: { type: "string", minLength: 3, maxLength: GOAL_MAX, description: "The resolution in the person's own words, short and checkable, e.g. \"Read 24 books\". No private details: it appears in the link." },
        kind: { type: "string", enum: KIND_IDS, description: `The kind of goal: ${KINDS.map((kind) => `${kind.id} (${kind.label.toLowerCase()})`).join(", ")}.` },
        first_name: { type: "string", maxLength: NAME_MAX, description: "Optional. A first name to print on the receipt, only if the person asked for it." },
      },
      required: ["resolution", "kind"],
      additionalProperties: false,
    },
    run(args, { origin }) {
      const goal = cleanText(typeof args.resolution === "string" ? args.resolution : "", GOAL_MAX);
      if (goal.length < 3) return refuse("resolution is required: the goal in a few words, e.g. \"Read 24 books\".");
      if (!isKind(args.kind) || !KIND_IDS.includes(args.kind)) return refuse(`kind must be one of: ${KIND_IDS.join(", ")}.`);
      const name = cleanText(typeof args.first_name === "string" ? args.first_name : "", NAME_MAX);
      const query = receiptQuery({ goal, kind: args.kind, name });
      const checkIns = resolutionPlan(args.kind);
      const receiptUrl = withSource(`${origin}/resolutions/r?${query}`);
      const calendarUrl = `${origin}/resolutions/calendar?${query}`;
      const text = [
        `${goal} (${RESOLUTION_YEAR}), receipt no. ${receiptNumber(goal, name)}`,
        ...checkIns.map((row) => `- ${row.due}: ${row.step}. Proof: ${row.proof}`),
        `Receipt to share: ${receiptUrl} (${PRIVATE})`,
        `Calendar file with the 12 dates: ${calendarUrl}`,
      ].join("\n");
      return ok(text, { resolution: goal, year: RESOLUTION_YEAR, check_ins: checkIns, receipt_url: receiptUrl, calendar_url: calendarUrl });
    },
  },
  {
    name: "make_check_in_link",
    title: "Make a checklist link of your own steps",
    description: "Turns the person's own check-ins, 2 to 12 steps, into a checklist page on zavqera.com and returns its link, to open on a phone or send to a friend. Use it when the plan was changed or written in the chat. No account is needed and nothing is stored. The link contains the steps, so anyone who has it can read them. Read only.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1, maxLength: 90, description: "The resolution as a short title, e.g. \"Run a half marathon in 2027\"." },
        steps: { type: "array", minItems: 2, maxItems: 12, items: { type: "string", minLength: 2, maxLength: STEP_MAX }, description: "The check-ins in order, one short step each, e.g. \"January: book the first 3 sessions\". No private details." },
      },
      required: ["title", "steps"],
      additionalProperties: false,
    },
    run(args, { origin }) {
      const title = cleanText(typeof args.title === "string" ? args.title : "", 90);
      if (!title) return refuse("title is required: the resolution in a few words.");
      const raw = Array.isArray(args.steps) ? args.steps : [];
      if (raw.length > 12) return refuse(`steps can hold at most 12 check-ins (it has ${raw.length}).`);
      if (raw.some((step) => typeof step !== "string" || step.length > STEP_MAX)) return refuse(`Each step must be text of at most ${STEP_MAX} characters.`);
      // "|" separates the steps in the address.
      const plan = sanitisePlan({ title, steps: raw.map((step) => cleanText(step, STEP_MAX).replace(/\|/g, "/")) });
      if (!plan) return refuse("steps needs at least two different steps.");
      const url = withSource(makeLink(origin, plan));
      return ok(`Checklist "${plan.title}" with ${plan.steps.length} check-ins: ${url}\n${PRIVATE}`, { url, title: plan.title, steps: plan.steps });
    },
  },
  {
    name: "list_resolution_ideas",
    title: "Browse resolution ideas",
    description: "Lists the kinds of New Year's resolutions there is a ready-made plan for, each with an example and its first step in January. Use it when the person has not chosen a resolution yet. No account is needed. Read only.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run() {
      const ideas = KINDS.map(({ id, label, example }) => ({ kind: id, label, example, january: resolutionPlan(id)[0].step }));
      return ok(ideas.map((idea) => `- ${idea.label} (kind ${idea.kind}): "${idea.example}". January: ${idea.january}`).join("\n"), { ideas });
    },
  },
]);

export function resolutionToolDescriptors() {
  return RESOLUTION_TOOLS.map(({ name, title, description, inputSchema }) => ({
    name, title, description, inputSchema, annotations: annotations(title), securitySchemes: NO_ACCOUNT, _meta: { securitySchemes: NO_ACCOUNT },
  }));
}

/** Runs one tool; null for an unknown name, which is a protocol error. */
export async function callResolutionTool(name, args, context) {
  const tool = RESOLUTION_TOOLS.find((candidate) => candidate.name === name);
  return tool ? tool.run(args ?? {}, context) : null;
}
