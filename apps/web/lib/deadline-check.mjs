// The rules of the Deadline Study, shared by the study's numbers and the
// "check your repository" tool, so a project's own result is measured exactly
// like the study. Pure functions, no network.
//
// A milestone counts when it has a due date, at least one issue or pull
// request, and its due day ended at least 7 days before `now`. The whole due
// day counts (24 hours of grace for time zones).

const DAY = 86400000;

/** @returns {"on_time"|"late"|"open_with_work"|"done_not_closed"|null} */
export function classifyMilestone(m, now) {
  if (!m || !m.due_on) return null;
  const deadline = Date.parse(m.due_on) + DAY;
  if (!(deadline <= now - 7 * DAY)) return null;
  const open = Number(m.open_issues) || 0;
  const closedIssues = Number(m.closed_issues) || 0;
  if (open + closedIssues === 0) return null;
  if (m.state === "closed") {
    return Date.parse(m.closed_at) <= deadline ? "on_time" : "late";
  }
  return open > 0 ? "open_with_work" : "done_not_closed";
}

export function daysLateOf(m) {
  if (m.state !== "closed" || !m.closed_at) return null;
  const late = Date.parse(m.closed_at) - (Date.parse(m.due_on) + DAY);
  return late > 0 ? Math.floor(late / DAY) : 0;
}

export function scoreMilestones(milestones, now) {
  const counts = { on_time: 0, late: 0, open_with_work: 0, done_not_closed: 0 };
  for (const m of milestones) {
    const status = classifyMilestone(m, now);
    if (status) counts[status] += 1;
  }
  const decided = counts.on_time + counts.late + counts.open_with_work + counts.done_not_closed;
  const onTimePct = decided ? Math.round((1000 * counts.on_time) / decided) / 10 : null;
  return { ...counts, decided, onTimePct };
}

// A repository name as GitHub accepts it: owner/name, from text or a URL.
export function parseRepo(input) {
  const text = String(input || "").trim().replace(/\.git$/, "").replace(/\/+$/, "");
  const match = text.match(/^(?:https?:\/\/(?:www\.)?github\.com\/)?([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})$/);
  return match ? `${match[1]}/${match[2]}` : null;
}

export function badgeColor(pct) {
  if (pct === null) return "lightgrey";
  if (pct >= 50) return "brightgreen";
  if (pct >= 30) return "green";
  if (pct >= 15) return "yellow";
  return "orange";
}

// A static shields.io badge that links back to the repository's result here.
export function badgeMarkdown(repo, pct, site = "https://zavqera.com") {
  const label = pct === null ? "n%2Fa" : `${pct}%25`;
  const img = `https://img.shields.io/badge/deadlines%20met-${label}-${badgeColor(pct)}`;
  return `[![Deadlines met](${img})](${site}/deadlines?repo=${repo})`;
}
