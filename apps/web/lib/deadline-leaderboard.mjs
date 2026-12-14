// The Deadline Leaderboard: well-known open-source projects ranked by how
// often their GitHub milestones were closed by the due date. Same rules as the
// Deadline Study (lib/deadline-check.mjs), limited to milestones due from
// 1 January 2023, read from GitHub's public milestones API on LEADERBOARD_CHECKED.
//
// Rules for this page (checked by test/deadline-leaderboard.test.mjs):
// - every row adds up, and the rank follows the on-time share;
// - a project is ranked only with at least MIN_SCORED scored milestones;
// - the fairness notes sit next to the table, and every row links to a
//   re-check that anyone can run in their own browser.

import { DEADLINE_STUDY } from "./deadline-study.mjs";

export const LEADERBOARD_CHECKED = "2026-12-14";
export const LEADERBOARD_SINCE = "2023-01-01";
export const MIN_SCORED = 8;

// [repository, scored milestones, on time, late, open with work left, work done but never closed, median days late (late ones only)]
const RAW = [
  ["microsoft/vscode", 108, 31, 77, 0, 0, 1],
  ["grafana/grafana", 15, 14, 0, 0, 1, null],
  ["hashicorp/terraform-provider-aws", 192, 135, 57, 0, 0, 0],
  ["hashicorp/terraform-provider-azurerm", 177, 69, 108, 0, 0, 0],
  ["home-assistant/core", 216, 171, 45, 0, 0, 1],
  ["spring-projects/spring-boot", 147, 120, 27, 0, 0, 0],
  ["spring-projects/spring-framework", 126, 122, 4, 0, 0, 0],
  ["spring-projects/spring-security", 137, 110, 27, 0, 0, 0],
  ["quarkusio/quarkus", 201, 200, 1, 0, 0, 1],
  ["apache/arrow", 26, 25, 1, 0, 0, 8],
  ["brave/brave-browser", 253, 199, 54, 0, 0, 0],
  ["fleetdm/fleet", 142, 42, 99, 1, 0, 2],
  ["k3s-io/k3s", 209, 3, 191, 10, 5, 30],
  ["rancher/rke2", 225, 4, 217, 1, 3, 31],
  ["pulumi/pulumi", 58, 0, 56, 1, 1, 17],
  ["nushell/nushell", 47, 10, 37, 0, 0, 0],
  ["redpanda-data/redpanda", 183, 52, 131, 0, 0, 2],
  ["longhorn/longhorn", 37, 3, 32, 0, 2, 18],
  ["Azure/azure-dev", 48, 2, 42, 3, 1, 27],
  ["posit-dev/positron", 40, 15, 25, 0, 0, 1],
  ["OpenLiberty/open-liberty", 102, 0, 95, 7, 0, 73],
  ["microsoft/vscode-cpptools", 135, 35, 99, 1, 0, 0],
  ["microsoft/typespec", 48, 1, 46, 1, 0, 6],
  ["microsoft/vscode-python", 48, 5, 43, 0, 0, 5],
  ["microsoft/vscode-jupyter", 44, 6, 38, 0, 0, 5],
  ["microsoft/winget-cli", 12, 2, 9, 1, 0, 7],
  ["microsoft/devhome", 20, 0, 18, 2, 0, 5],
  ["microsoft/azuredatastudio", 22, 8, 11, 3, 0, 5],
  ["microsoft/aspire", 14, 0, 13, 1, 0, 17],
  ["dotnet/razor", 43, 0, 43, 0, 0, 39],
  ["Azure/azure-sdk-for-net", 45, 0, 44, 1, 0, 11],
  ["Azure/bicep", 29, 2, 27, 0, 0, 31],
  ["bazelbuild/bazel", 67, 11, 56, 0, 0, 4],
  ["netbox-community/netbox", 48, 37, 11, 0, 0, 0],
  ["dbeaver/dbeaver", 94, 34, 60, 0, 0, 1],
  ["envoyproxy/gateway", 30, 6, 24, 0, 0, 1],
  ["nextcloud/server", 147, 108, 39, 0, 0, 1],
  ["dotnet/aspnetcore", 14, 2, 12, 0, 0, 29],
  ["dotnet/maui", 37, 1, 36, 0, 0, 7],
  ["dotnet/roslyn", 11, 0, 10, 1, 0, 26],
  ["microsoft/terminal", 8, 0, 8, 0, 0, 69],
  ["elastic/kibana", 17, 0, 1, 7, 9, 123],
  ["aquasecurity/trivy", 52, 10, 42, 0, 0, 3],
  ["mrdoob/three.js", 39, 5, 34, 0, 0, 0],
  ["letsencrypt/boulder", 157, 126, 31, 0, 0, 6],
  ["libsdl-org/SDL", 28, 9, 19, 0, 0, 1],
  ["go-gitea/gitea", 50, 14, 36, 0, 0, 9],
  ["scala/scala3", 20, 0, 19, 0, 1, 57],
  ["crossplane/crossplane", 16, 4, 12, 0, 0, 12],
  ["gitkraken/vscode-gitlens", 47, 8, 39, 0, 0, 2],
  ["jhipster/generator-jhipster", 27, 3, 24, 0, 0, 15],
  ["internetarchive/openlibrary", 47, 7, 40, 0, 0, 8],
  ["koreader/koreader", 21, 2, 19, 0, 0, 4],
  ["kyverno/kyverno", 36, 8, 28, 0, 0, 6],
  ["nginx/nginx-gateway-fabric", 18, 14, 4, 0, 0, 0],
  ["medplum/medplum", 52, 5, 47, 0, 0, 1],
  ["micrometer-metrics/micrometer", 139, 100, 39, 0, 0, 0],
  ["checkstyle/checkstyle", 74, 65, 9, 0, 0, 2],
  ["pgadmin-org/pgadmin4", 47, 29, 18, 0, 0, 0],
  ["WordPress/gutenberg", 101, 1, 80, 1, 19, 84],
  ["denoland/deno", 17, 4, 13, 0, 0, 12],
  ["angular/angular", 12, 0, 10, 0, 2, 31],
  ["apache/airflow", 35, 20, 15, 0, 0, 2],
  ["mattermost/mattermost", 34, 33, 1, 0, 0, 2],
  ["Esri/calcite-design-system", 72, 22, 50, 0, 0, 0],
  ["keymanapp/keyman", 103, 21, 82, 0, 0, 0],
  ["microsoft/fluentui", 38, 0, 12, 15, 11, 213],
  ["grafana/k6", 31, 19, 12, 0, 0, 0],
  ["cilium/cilium", 10, 0, 6, 1, 3, 44],
  ["istio/istio", 12, 0, 0, 5, 7, null],
  ["openssl/openssl", 13, 0, 13, 0, 0, 25],
];

// Projects we looked at that set no due dates (or too few) since 2023.
export const LEADERBOARD_UNRANKED = ["facebook/react", "kubernetes/kubernetes", "microsoft/TypeScript", "golang/go", "flutter/flutter", "dotnet/runtime", "dotnet/efcore", "godotengine/godot", "microsoft/PowerToys", "hashicorp/terraform", "rust-lang/rust", "nodejs/node", "vercel/next.js", "electron/electron", "pytorch/pytorch", "prometheus/prometheus", "apache/kafka", "microsoft/playwright", "mastodon/mastodon", "zed-industries/zed", "JetBrains/kotlin", "jenkinsci/jenkins", "hashicorp/vault", "woocommerce/woocommerce"];

const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);

export const LEADERBOARD = RAW
  .filter((row) => row[1] >= MIN_SCORED)
  .map(([repo, scored, onTime, late, openWithWork, doneNotClosed, medianLateDays]) => ({ repo, scored, onTime, late, openWithWork, doneNotClosed, medianLateDays, onTimePct: pct(onTime, scored) }))
  .sort((a, b) => b.onTimePct - a.onTimePct || b.scored - a.scored || a.repo.localeCompare(b.repo));

const L_ = LEADERBOARD;
const total = L_.reduce((sum, row) => sum + row.scored, 0);
const onTimeTotal = L_.reduce((sum, row) => sum + row.onTime, 0);
const medianPct = (() => {
  const values = L_.map((row) => row.onTimePct).sort((a, b) => a - b);
  if (!values.length) return 0;
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : Math.round(((values[mid - 1] + values[mid]) / 2) * 10) / 10;
})();
const above = L_.filter((row) => row.onTimePct >= 50).length;

const MICROSOFT_ORGS = ["microsoft", "dotnet", "azure"];
const ms = L_.filter((row) => MICROSOFT_ORGS.includes(row.repo.split("/")[0].toLowerCase()));
const msScored = ms.reduce((sum, row) => sum + row.scored, 0);
const msOnTime = ms.reduce((sum, row) => sum + row.onTime, 0);
const nearMiss = L_.filter((row) => row.late > 0 && row.medianLateDays !== null && row.medianLateDays <= 1).length;

export const LEADERBOARD_SUMMARY = {
  projects: L_.length, milestones: total, onTime: onTimeTotal, pooledPct: pct(onTimeTotal, total), medianPct, above50: above,
  microsoft: { projects: ms.length, milestones: msScored, onTime: msOnTime, pct: pct(msOnTime, msScored) },
  nearMiss,
};
const S_ = LEADERBOARD_SUMMARY;
const top = L_[0];

export const LEADERBOARD_LABELS = {
  metaTitle: "Which big open-source projects hit their deadlines?",
  metaDescription: `We ranked ${L_.length} well-known open-source projects by how often their GitHub milestones closed by the due date since 2023. Check any repo yourself.`,
  eyebrow: "ZAVQERA Deadline Leaderboard 2026",
  title: "Which big open-source projects hit their deadlines?",
  lead: [
    `GitHub milestones are public deadlines. We read every milestone with a due date since 1 January 2023 from well-known open-source projects and ranked them by one thing: how often a milestone was closed by the end of its due day.`,
    `${L_.length} projects had at least ${MIN_SCORED} milestones to score. The median project met ${medianPct}% of its deadlines; across all ${DEADLINE_STUDY.milestones.toLocaleString("en-US")} milestones in our wider study, ${DEADLINE_STUDY.overall.onTimePct}% were met.`,
  ],
  disclosure: "ZAVQERA makes a tool for tracking plans with dates and proof, so we have an interest in deadlines. We picked the projects for being widely used and for setting due dates, not for their results. Every row links to a re-check you can run in your own browser.",
  checkedLabel: "Data read from GitHub on",
  studyLink: { text: "Part of the Deadline Study: 17,790 milestones, why Friday deadlines fail, and a check for your own repository.", href: "/deadlines" },
  keyTitle: "Key findings",
  key: [
    { figure: `${top.onTimePct}%`, text: `${top.repo} closed ${top.onTime} of its ${top.scored} milestones by the due date, the best record we found. ${L_.slice(1, 4).map((row) => row.repo).join(", ")} follow.` },
    { figure: `${S_.above50} of ${S_.projects}`, text: `projects met more than half of their deadlines. The median project met ${S_.medianPct}%.` },
    { figure: `${S_.microsoft.pct}%`, text: `is the combined share for the ${S_.microsoft.projects} Microsoft-run projects on the list (the microsoft, dotnet and Azure organizations): ${S_.microsoft.onTime} of ${S_.microsoft.milestones} milestones. Most of them sit in the lower half.` },
    { figure: `${S_.nearMiss}`, text: `projects close their late milestones a day or less after the due date, at the median. For them, "late" is mostly a closing habit: shipping on the day and tidying up the milestone afterwards.` },
  ],
  lessThanOne: "<1",
  tableTitle: "The leaderboard",
  tableText: `Ranked by the share of milestones closed by the end of their due day, among milestones due from 1 January 2023 to a week before we read them. Ties go to the project with more milestones.`,
  columns: ["#", "Project", "Milestones", "On time", "Closed late", "Median days late", "Open or never closed", "Re-check"],
  recheck: "Check",
  recheckHref: (repo) => `/deadlines?repo=${repo}&since=2023-01-01#check`,
  fairTitle: "Read this before you judge a project",
  fair: [
    "Closing a milestone is a habit, not proof that the work shipped. Some teams release on the day and close the milestone the next week; that counts as late here. The median days late column shows how far off a project usually is.",
    "Some projects use the due date as a target to aim at, others as a promise. A low share can mean ambitious planning, not a broken one.",
    "GitHub keeps only the latest due date. A team that moved its date before the deadline shows as on time, so projects that re-plan openly look better than projects that keep a missed date visible.",
    "Milestones that finished every issue but were never closed count against a project. That is a tidiness problem as much as a deadline problem, and it is shown in its own column.",
    "Small numbers swing: a project with 8 milestones changes by more than 10 points with one milestone.",
  ],
  unrankedTitle: "Famous projects that don't set due dates",
  unrankedText: "We also looked at these projects. They use milestones without due dates, or set too few since 2023 to rank, so there is nothing to score. That is a choice, not a failure.",
  missingTitle: "Is your project missing?",
  missingText: "Check any public repository with the same rules and add the result to your README as a badge. To be warned before the next milestone slips, add the free GitHub Action.",
  missingCheck: { href: "/deadlines#check", button: "Check a repository" },
  missingAction: { href: "https://github.com/marketplace/actions/milestone-deadline-check", button: "Get the GitHub Action" },
  methodTitle: "Method",
  method: [
    `Source: GitHub's public REST API (GET /repos/{owner}/{repo}/milestones?state=all), read on ${LEADERBOARD_CHECKED}.`,
    "A milestone counts when it has a due date from 1 January 2023, its due day ended at least 7 days before we read it, and it holds at least one issue or pull request. The whole due day counts, in any time zone.",
    "On time: closed by the end of the due day. Closed late: closed after it. Open or never closed: still open, with or without work left.",
    `A project is ranked with at least ${MIN_SCORED} scored milestones. We chose widely used projects that appear in our wider study or are well known, before seeing their results.`,
    "The re-check link scores the same milestones live in your browser, so numbers can move as milestones close or dates change after the day we read them.",
  ],
  reuseTitle: "Use these numbers",
  reuse: "Published under CC BY 4.0: quote and reuse them freely with a link to this page. Maintainers: if a number is wrong or a milestone is not a deadline, write to hello@zavqera.com and we correct it within 24 hours.",
  cta: { title: "Your team's next deadline, with an owner on every step", text: "Paste a plan and ZAVQERA turns it into steps with dates, owners and proof. Free to try, no account needed.", href: "/try", button: "Try it with your plan" },
  og: { alt: "The ZAVQERA Deadline Leaderboard: big open-source projects ranked by milestones closed on time", brand: "ZAVQERA DEADLINE LEADERBOARD", footer: "Milestones due since 2023 · zavqera.com/deadlines/leaderboard", row: (pct, n) => `${pct}% of ${n}` },
  sourcesTitle: "Sources",
  sources: [
    ["GitHub REST API: milestones", "https://docs.github.com/en/rest/issues/milestones"],
    ["ZAVQERA Deadline Study 2026", "https://zavqera.com/deadlines"],
  ],
};
