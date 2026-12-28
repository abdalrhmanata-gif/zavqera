// ZAVQERA's REST API for Zapier (and any other automation tool): a thin layer
// over the same tools ChatGPT and Claude use (lib/mcp/tools.mjs), so the
// rules, limits and row level security are exactly the same. Each action maps
// plain form fields, as Zapier sends them, to one tool call. Pure: the route
// (app/api/zapier/[action]/route.ts) does the HTTP and the token check.

export const ZAPIER_ACTIONS = Object.freeze({
  // [HTTP method, tool name or null for a local answer]
  me: ["GET", null],
  missions: ["GET", "list_missions"],
  "find-mission": ["GET", "list_missions"],
  templates: ["GET", "list_templates"],
  "next-steps": ["GET", "get_next_steps"],
  mission: ["GET", "get_mission"],
  steps: ["GET", "get_mission"],
  "create-mission": ["POST", "create_mission"],
  "create-mission-from-template": ["POST", "create_mission_from_template"],
  "add-steps": ["POST", "add_steps"],
  "complete-step": ["POST", "complete_step"],
});

export function isAction(name) {
  return Object.hasOwn(ZAPIER_ACTIONS, name);
}

const text = (value) => (typeof value === "string" ? value.trim() : value === undefined || value === null ? "" : String(value).trim());

/** Zapier sends lists as arrays, or as one text field with a step per line. An older Zap can send both at once: one list item holding several lines. */
export function lines(value) {
  const items = (Array.isArray(value) ? value : [value]).flatMap((item) => text(item).split(/\r?\n/));
  return items.map((item) => text(item).replace(/^[-*•\d.)\s]+/, "").trim()).filter(Boolean);
}

/** The tool arguments for an action, from the query (GET) or body (POST). */
export function toolArgs(action, input = {}) {
  switch (action) {
    case "missions":
      return { state: "all", limit: 50 };
    case "find-mission":
      return { state: "all", limit: 50 };
    case "templates":
      return {};
    case "next-steps":
      return { limit: 25 };
    case "mission":
    case "steps":
      return { mission_id: text(input.mission_id) };
    case "create-mission": {
      const name = text(input.name);
      let intent = text(input.intent);
      if (intent.length < 12) intent = intent ? `${intent} (${name})` : `Get this done: ${name}`;
      const args = { name, intent };
      const steps = lines(input.steps);
      if (steps.length) args.steps = steps;
      const criteria = lines(input.success_criteria);
      if (criteria.length) args.success_criteria = criteria;
      if (text(input.target_date)) args.target_date = text(input.target_date).slice(0, 10);
      return args;
    }
    case "create-mission-from-template": {
      const args = { template_id: text(input.template_id) };
      if (text(input.name)) args.name = text(input.name);
      if (text(input.target_date)) args.target_date = text(input.target_date).slice(0, 10);
      return args;
    }
    case "add-steps":
      return { mission_id: text(input.mission_id), steps: lines(input.steps) };
    case "complete-step": {
      const args = { mission_id: text(input.mission_id), step_id: text(input.step_id) };
      if (text(input.proof_note)) args.proof_note = text(input.proof_note);
      if (text(input.proof_url)) args.proof_url = text(input.proof_url);
      return args;
    }
    default:
      return {};
  }
}

/** Every object Zapier keeps gets an `id`, which it uses to tell new items from old ones. */
function withId(item, key) {
  return item && typeof item === "object" ? { id: item[key], ...item } : item;
}

/**
 * The JSON answer for an action from the tool's structured result. Lists come
 * back as arrays (Zapier triggers and searches expect arrays), single objects
 * as objects.
 */
export function shapeResult(action, structured, input = {}) {
  const s = structured ?? {};
  switch (action) {
    case "missions":
      return (s.missions ?? []).map((m) => withId(m, "mission_id"));
    case "find-mission": {
      const query = text(input.name).toLowerCase();
      const all = (s.missions ?? []).map((m) => withId(m, "mission_id"));
      return query ? all.filter((m) => String(m.name ?? "").toLowerCase().includes(query)) : all;
    }
    case "templates":
      return (s.templates ?? []).map((t) => withId(t, "template_id"));
    case "next-steps":
      return (s.steps ?? []).map((step, index) => ({ id: step.step_id ?? String(index), ...step }));
    // The dropdown in Complete Step: only steps that can still be completed.
    case "steps":
      return (s.mission?.steps ?? []).filter((step) => !["done", "cancelled"].includes(step.status)).map((step) => withId(step, "step_id"));
    default:
      return s.mission ? withId(s.mission, "mission_id") : s;
  }
}

/** The first open step of a Mission detail, for "complete the next step". */
export function nextOpenStepId(mission) {
  const step = (mission?.steps ?? []).find((candidate) => !["done", "cancelled"].includes(candidate.status));
  return step?.step_id ?? mission?.next_step?.step_id ?? "";
}

/**
 * How a connected account is named in Zapier: enough of the address for its
 * owner to recognise it, never the address itself.
 */
export function accountLabel(email) {
  const match = /^([^@\s]+)@([^@\s]+)$/.exec(text(email));
  return match ? `${match[1].slice(0, 2)}***@${match[2]}` : "ZAVQERA account";
}
