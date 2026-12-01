// Steps whose due date is close or past, for the bell and the notifications
// page. Due dates live in action_due_dates, apart from the steps; until
// 1 Dec 2026 the bell only knew follow-up dates, so a step due tomorrow
// never showed up there.

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const OPEN = new Set(["PENDING", "RUNNING", "BLOCKED"]);
export const DUE_SOON_DAYS = 7;

/** Whole days from one calendar day to another ("2026-12-01" to "2026-12-02" is 1). */
export function daysBetween(from, to) {
  if (!DAY.test(from) || !DAY.test(to)) return null;
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** "overdue", "today", "tomorrow" or "soon" (within 7 days); null for later or unknown. */
export function dueWhen(dueOn, today) {
  const days = daysBetween(today, dueOn);
  if (days === null) return null;
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return days <= DUE_SOON_DAYS ? "soon" : null;
}

/** The last day the bell looks at, for the database query. */
export function dueHorizon(today) {
  const at = Date.parse(`${today}T00:00:00Z`) + DUE_SOON_DAYS * 86_400_000;
  return new Date(at).toISOString().slice(0, 10);
}

/** Open steps due within a week or already late, soonest first, yours marked. */
export function dueSoonSteps({ missions = [], dueDates = [], assignedIds = new Set(), today }) {
  const due = new Map(dueDates.filter((row) => row && DAY.test(row.dueOn)).map((row) => [row.actionId, row.dueOn]));
  const items = [];
  for (const mission of missions) {
    for (const action of mission.actions ?? []) {
      const dueOn = due.get(action.id);
      if (!dueOn || !OPEN.has(action.status)) continue;
      const when = dueWhen(dueOn, today);
      if (!when) continue;
      items.push({ id: action.id, missionId: mission.id, missionName: mission.name, title: action.title, dueOn, when, yours: assignedIds.has(action.id) });
    }
  }
  return items.sort((a, b) => a.dueOn.localeCompare(b.dueOn) || Number(b.yours) - Number(a.yours));
}

export function utcToday(now = new Date()) {
  return now.toISOString().slice(0, 10);
}
