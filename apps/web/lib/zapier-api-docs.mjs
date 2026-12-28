// The public documentation of ZAVQERA's REST API for Zapier
// (/integrations/zapier/api). English on purpose: it is read by developers
// and by Zapier's reviewers. test/zapier.test.mjs checks that every endpoint
// is here with its real method and that the examples carry the real fields.

const MISSION = {
  id: "7c1f0a52-3b1e-4c55-9a55-0d5a3f0c1b11",
  mission_id: "7c1f0a52-3b1e-4c55-9a55-0d5a3f0c1b11",
  name: "Onboard Acme Ltd",
  state: "active",
  progress_percent: 50,
  steps_done: 1,
  steps_total: 2,
  next_step: { step_id: "b2d9c0de-54aa-4e0f-8f43-6a1f5a7e2202", title: "Hold the kick-off call", status: "not_started" },
  target_date: "2027-01-31",
  days_left: 39,
  late_steps: 0,
  url: "https://zavqera.com/app/missions/7c1f0a52-3b1e-4c55-9a55-0d5a3f0c1b11",
  intent: "Get Acme Ltd set up as a client.",
  success_criteria: ["The first invoice is sent"],
  steps: [
    { step_id: "a1c8b9cd-43f9-4d9e-9e32-590e496d1101", title: "Send the contract", status: "done", due_date: "2027-01-10", due_set_by_law: false, proof_note: "Signed copy received", proof_url: "https://example.com/contract.pdf" },
    { step_id: "b2d9c0de-54aa-4e0f-8f43-6a1f5a7e2202", title: "Hold the kick-off call", status: "not_started", due_date: null, due_set_by_law: false, proof_note: null, proof_url: null },
  ],
  outcome: null,
};
const { intent: _intent, success_criteria: _criteria, steps: _steps, outcome: _outcome, ...SUMMARY } = MISSION;
const json = (value) => JSON.stringify(value, null, 2);

const MISSION_ID = ["mission_id", "Yes", "The Mission's id, a UUID."];
const TARGET_DATE = ["target_date", "No", "When the goal should be done, YYYY-MM-DD."];

export const ZAPIER_API_DOCS = Object.freeze({
  path: "/integrations/zapier/api",
  metaTitle: "ZAVQERA API for Zapier: endpoints, fields and errors",
  metaDescription: "The REST API behind ZAVQERA's Zapier integration: OAuth 2.0 sign-in, every endpoint with its fields, example answers and error codes.",
  title: "ZAVQERA API for Zapier",
  lead: "The REST API behind ZAVQERA's Zapier integration. A checklist or plan is called a Mission: a goal with ordered steps, due dates and proof on finished steps.",
  labels: {
    back: "ZAVQERA + Zapier", start: "Basics", auth: "Sign-in", endpoints: "Endpoints", mission: "The Mission object",
    request: "Example request", errors: "Errors", support: "Limits and support", used: "Used by:", answer: "Example answer",
    answerIs: "Answer:", missionLink: "the Mission object",
    authColumns: ["Address", "URL"], fieldColumns: ["Field", "Required", "What it is"], errorColumns: ["Status", "What it means"],
  },
  basics: [
    "Base URL: https://zavqera.com/api/zapier",
    "HTTPS only. Answers are JSON.",
    "GET endpoints take query parameters. POST endpoints take a JSON body.",
    "Dates are written YYYY-MM-DD. Ids are UUIDs, except template ids, which are short names.",
    "Lists come back as arrays, and every object in them has an id.",
  ],
  auth: [
    "OAuth 2.0 authorization code flow with PKCE (S256), scope openid.",
    "The person signs in and presses Allow on zavqera.com. Send the access token with every request: Authorization: Bearer <access token>.",
    "Access tokens are short-lived. Use the refresh token to get a new one when a request answers 401.",
    "Everything runs with that person's own permissions. They can remove the connection at any time at zavqera.com/app/connections.",
  ],
  authUrls: [
    ["Authorization URL", "https://mberkzpgypgeychmjtfx.supabase.co/auth/v1/oauth/authorize"],
    ["Token and refresh URL", "https://mberkzpgypgeychmjtfx.supabase.co/auth/v1/oauth/token"],
  ],
  endpoints: [
    { action: "me", method: "GET", title: "Test the connection", used: "Authentication test and connection label", text: "Returns the account's id and a label with a shortened email address.", fields: [], example: json({ id: "2f6b0c1e-9d0a-4a7b-8a52-6f1f2f9f3303", label: "so***@example.com" }) },
    { action: "missions", method: "GET", title: "List Missions", used: "Trigger: New Mission", text: "The person's Missions, active and completed, at most 50.", fields: [], example: json([SUMMARY]) },
    { action: "find-mission", method: "GET", title: "Find a Mission", used: "Search: Find Mission", text: "Missions whose name contains the text, upper or lower case. An empty array when none match.", fields: [["name", "No", "Part of the Mission's name. Without it, the same list as List Missions."]], example: json([SUMMARY]) },
    { action: "mission", method: "GET", title: "Get one Mission", used: "Not used by a Zap step", text: "One Mission in full, with its steps.", fields: [MISSION_ID], example: null },
    { action: "steps", method: "GET", title: "List a Mission's open steps", used: "Dropdown in Complete Step", text: "The steps of one Mission that can still be completed, in order. Finished and cancelled steps are left out.", fields: [MISSION_ID], example: json([{ id: MISSION.steps[1].step_id, ...MISSION.steps[1] }]) },
    { action: "next-steps", method: "GET", title: "List next steps", used: "Not used by a Zap step", text: "What to do next across all open Missions: late steps, steps due within 7 days, then the next open step of each other Mission. At most 25.", fields: [], example: json([{ id: "b2d9c0de-54aa-4e0f-8f43-6a1f5a7e2202", mission_id: MISSION.id, mission_name: MISSION.name, step_id: "b2d9c0de-54aa-4e0f-8f43-6a1f5a7e2202", title: "Hold the kick-off call", status: "not_started", due_date: null, due_set_by_law: false, days_until_due: null, reason: "next" }]) },
    { action: "templates", method: "GET", title: "List templates", used: "Dropdown in Create Mission From Template", text: "ZAVQERA's ready-made templates. steps is the number of steps.", fields: [], example: json([{ id: "launch-plan", template_id: "launch-plan", title: "Launch a small project", description: "Turn an idea into a bounded launch plan with clear milestones.", steps: 3 }]) },
    { action: "create-mission", method: "POST", title: "Create a Mission", used: "Action: Create Mission", text: "Creates a Mission and returns it. The same Mission sent again within 10 minutes is not saved twice; the first one is returned.", fields: [
      ["name", "Yes", "A short name, at most 100 characters."],
      ["intent", "No", "What should be achieved, at most 3,000 characters. Written from the name if left out."],
      ["steps", "No", "A list, or text with one step per line. At most 50 steps."],
      ["success_criteria", "No", "A list, or text with one line each. At most 12."],
      TARGET_DATE,
    ], example: null },
    { action: "create-mission-from-template", method: "POST", title: "Create a Mission from a template", used: "Action: Create Mission From Template", text: "Creates a Mission with the template's goal and steps, and returns it.", fields: [["template_id", "Yes", "An id from List templates."], ["name", "No", "A name to use instead of the template's title, at most 100 characters."], TARGET_DATE], example: null },
    { action: "add-steps", method: "POST", title: "Add steps", used: "Action: Add Steps to Mission", text: "Adds steps at the end of a Mission and returns the Mission. A completed Mission takes no new steps. Sending the same request twice adds the steps twice.", fields: [MISSION_ID, ["steps", "Yes", "A list, or text with one step per line. At most 50 steps."]], example: null },
    { action: "complete-step", method: "POST", title: "Complete a step", used: "Action: Complete Step", text: "Marks a step done, with optional proof, and returns the Mission.", fields: [MISSION_ID, ["step_id", "No", "The step's id. Without it, the Mission's next open step is completed."], ["proof_note", "No", "What shows it is done, at most 1,000 characters."], ["proof_url", "No", "A link to the proof, starting with https:// or http://."]], example: null },
  ],
  missionExample: json(MISSION),
  missionNotes: [
    "state is active, waiting or completed.",
    "A step's status is not_started, in_progress, waiting, done or cancelled.",
    "due_set_by_law is true when the due date is a legal deadline.",
    "target_date, days_left, due_date, proof_note, proof_url, next_step and outcome are null when there is nothing to show.",
    "List Missions and Find a Mission leave out intent, success_criteria, steps and outcome.",
  ],
  request: `curl -X POST https://zavqera.com/api/zapier/create-mission \\
  -H "Authorization: Bearer <access token>" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Onboard Acme Ltd", "steps": ["Send the contract", "Hold the kick-off call"], "target_date": "2027-01-31"}'`,
  errorsIntro: "Errors are JSON with one field, error, that says what to do.",
  errorExample: json({ error: "The connection to ZAVQERA expired or was removed. Reconnect your ZAVQERA account." }),
  errors: [
    ["400", "A field is missing or not valid, or the Mission or step was not found."],
    ["401", "No access token, or it expired or was removed. Refresh the token or connect again."],
    ["404", "No endpoint with that name."],
    ["405", "Wrong method. The message says which one to use."],
    ["500", "Something went wrong on our side."],
    ["503", "ZAVQERA could not check the connection just now. Try again in a moment."],
  ],
  limits: "The API cannot delete Missions, change the account or billing, take payments, or reach anything outside the person's workspace.",
  support: "hello@zavqera.com",
});
