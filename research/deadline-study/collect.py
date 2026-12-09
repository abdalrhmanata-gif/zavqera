"""Collect public GitHub milestones that have a due date.

Uses the issue search API (milestone:*), one or two pages per day of issue
creation. Keeps repo-level milestone data only: no user logins, no avatars.
Output: data/milestones.jsonl (one line per unique milestone id, latest seen).
"""
import datetime as dt
import json
import subprocess
import sys
import time
from pathlib import Path

OUT = Path(__file__).parent / "data" / "milestones.jsonl"
SEEN = Path(__file__).parent / "data" / "done_queries.txt"
START = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else dt.date(2023, 1, 1)
END = dt.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else dt.date(2025, 12, 31)
PAGES = (1, 4)  # two spread-out pages per day
STEP = int(sys.argv[3]) if len(sys.argv) > 3 else 1

KEEP = ("id", "number", "title", "due_on", "closed_at", "created_at", "state",
        "open_issues", "closed_issues", "html_url")


def search(q, page):
    for attempt in range(6):
        p = subprocess.run(
            ["gh", "api", "-X", "GET", "search/issues", "-f", f"q={q}",
             "-f", "per_page=100", "-f", f"page={page}"],
            capture_output=True, text=True)
        if p.returncode == 0:
            return json.loads(p.stdout)
        err = p.stdout + p.stderr
        if "rate limit" in err.lower() or "403" in err or "429" in err:
            time.sleep(30 * (attempt + 1))
            continue
        if "422" in err:  # past the 1000-result window
            return {"items": []}
        print("ERR", q, page, err[:200], file=sys.stderr)
        time.sleep(5)
    return {"items": []}


def main():
    OUT.parent.mkdir(exist_ok=True)
    done = set(SEEN.read_text().split("\n")) if SEEN.exists() else set()
    day = START
    with OUT.open("a") as out, SEEN.open("a") as seen:
        while day <= END:
            for page in PAGES:
                key = f"{day}:{page}"
                if key in done:
                    continue
                q = f"is:issue milestone:* created:{day}"
                data = search(q, page)
                n = 0
                for it in data.get("items", []):
                    m = it.get("milestone")
                    if not m or not m.get("due_on"):
                        continue
                    rec = {k: m.get(k) for k in KEEP}
                    rec["repo"] = it["repository_url"].split("/repos/", 1)[1]
                    # issue-level outcome (no author or text kept)
                    rec["issue_state"] = it.get("state")
                    rec["issue_closed_at"] = it.get("closed_at")
                    rec["issue_reason"] = it.get("state_reason")
                    rec["issue_is_pr"] = "pull_request" in it
                    out.write(json.dumps(rec) + "\n")
                    n += 1
                out.flush()
                seen.write(key + "\n")
                seen.flush()
                print(day, page, n, flush=True)
                time.sleep(2.2)
            day += dt.timedelta(days=STEP)


if __name__ == "__main__":
    main()
