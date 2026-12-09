"""Analyze collected milestones. Prints findings and writes data/summary.json."""
import collections
import datetime as dt
import json
import re
import statistics as st
import sys
from pathlib import Path

D = Path(__file__).parent / "data"
SNAPSHOT = dt.datetime.fromisoformat(sys.argv[1] if len(sys.argv) > 1 else "2026-12-09T00:00:00+00:00")
GRACE = dt.timedelta(days=1)  # the whole due day counts, in any time zone


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00")) if s else None


ISSUES = []


def load():
    ms = {}
    for line in (D / "milestones.jsonl").open():
        r = json.loads(line)
        ms[r["id"]] = r  # latest record wins (same values in practice)
        ISSUES.append(r)
    return list(ms.values())


def issue_level():
    c = collections.Counter()
    late = []
    for r in ISSUES:
        if "issue_state" not in r:
            continue
        deadline = ts(r["due_on"]) + GRACE
        if deadline > SNAPSHOT - dt.timedelta(days=7):
            continue
        if r["issue_reason"] == "not_planned":
            c["dropped"] += 1
            continue
        if r["issue_state"] == "closed":
            closed = ts(r["issue_closed_at"])
            if closed <= deadline:
                c["on_time"] += 1
            else:
                c["late"] += 1
                late.append((closed - deadline).days)
        else:
            c["still_open"] += 1
    n = c["on_time"] + c["late"] + c["still_open"]
    return {"n": n, **c, "on_time_pct": pct(c["on_time"], n), "late_pct": pct(c["late"], n),
            "still_open_pct": pct(c["still_open"], n),
            "median_late_days": st.median(late) if late else None,
            "dropped_not_planned": c["dropped"]}


def kind(title):
    t = title.lower()
    if re.search(r"\bv?\d+\.\d+", t):
        return "version"
    if re.search(r"sprint|iteration|week", t):
        return "sprint"
    if re.search(r"jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q[1-4]|20\d\d", t):
        return "calendar"
    return "other"


def classify(m):
    due = ts(m["due_on"])
    deadline = due + GRACE
    if deadline > SNAPSHOT - dt.timedelta(days=7):
        return None, None
    if (m["open_issues"] or 0) + (m["closed_issues"] or 0) == 0:
        return None, None
    if m["state"] == "closed":
        closed = ts(m["closed_at"])
        if closed <= deadline:
            return "on_time", 0
        return "late", (closed - deadline).days
    if not m["open_issues"]:
        return "done_not_closed", (SNAPSHOT - deadline).days
    return "overdue_open", (SNAPSHOT - deadline).days


def pct(a, b):
    return round(100 * a / b, 1) if b else None


def block(rows):
    c = collections.Counter(r["status"] for r in rows)
    n = len(rows)
    late = [r["days"] for r in rows if r["status"] == "late"]
    return {
        "n": n,
        "on_time": c["on_time"], "late": c["late"], "overdue_open": c["overdue_open"],
        "done_not_closed": c["done_not_closed"],
        "on_time_pct": pct(c["on_time"], n),
        "late_pct": pct(c["late"], n),
        "overdue_open_pct": pct(c["overdue_open"], n),
        "median_late_days": st.median(late) if late else None,
    }


def main():
    ms = load()
    rows = []
    for m in ms:
        s, d = classify(m)
        if not s:
            continue
        due = ts(m["due_on"])
        size = (m["open_issues"] or 0) + (m["closed_issues"] or 0)
        rows.append({**m, "status": s, "days": d, "year": due.year,
                     "weekday": due.strftime("%a"), "kind": kind(m["title"]),
                     "size": size,
                     "lead_days": (due - ts(m["created_at"])).days})
    out = {"snapshot": SNAPSHOT.date().isoformat(),
           "milestones_seen": len(ms),
           "repos": len({r["repo"] for r in rows}),
           "overall": block(rows),
           "issues": issue_level()}

    def by(key, buckets=None):
        g = collections.defaultdict(list)
        for r in rows:
            k = buckets(r) if buckets else r[key]
            if k is not None:
                g[k].append(r)
        return {k: block(v) for k, v in sorted(g.items(), key=lambda x: str(x[0]))}

    out["by_year"] = by("year")
    out["by_kind"] = by("kind")
    out["by_size"] = by(None, lambda r: "1-5" if r["size"] <= 5 else "6-20" if r["size"] <= 20
                        else "21-100" if r["size"] <= 100 else "101+")
    out["by_lead"] = by(None, lambda r: None if r["lead_days"] < 0 else
                        "<2w" if r["lead_days"] < 14 else "2w-2m" if r["lead_days"] < 60
                        else "2m-6m" if r["lead_days"] < 180 else "6m+")
    out["by_weekday"] = by("weekday")
    late = sorted(r["days"] for r in rows if r["status"] == "late")
    if late:
        out["late_days_quartiles"] = st.quantiles(late, n=4)
        out["late_within_7d_pct"] = pct(sum(d <= 7 for d in late), len(late))
        out["late_over_90d_pct"] = pct(sum(d > 90 for d in late), len(late))
    # Repos with at least 8 decided milestones: punctuality ranking
    per = collections.defaultdict(list)
    for r in rows:
        per[r["repo"]].append(r)
    ranked = [(repo, block(v)) for repo, v in per.items() if len(v) >= 8]
    ranked.sort(key=lambda x: (-x[1]["on_time_pct"], -x[1]["n"]))
    out["repos_ranked_n"] = len(ranked)
    out["most_punctual"] = ranked[:25]
    out["repo_on_time_distribution"] = {
        "median_repo_on_time_pct": st.median([b["on_time_pct"] for _, b in ranked]) if ranked else None,
        "repos_100pct": sum(b["on_time_pct"] == 100 for _, b in ranked),
        "repos_0pct": sum(b["on_time_pct"] == 0 for _, b in ranked),
    }
    (D / "summary.json").write_text(json.dumps(out, indent=1))
    print(json.dumps({k: v for k, v in out.items() if k != "most_punctual"}, indent=1))
    print("TOP:", [(r, b["on_time_pct"], b["n"]) for r, b in out["most_punctual"][:15]])


if __name__ == "__main__":
    main()
