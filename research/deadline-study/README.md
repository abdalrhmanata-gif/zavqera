# Deadline Study 2026 — how the numbers on zavqera.com/deadlines were made

1. `python3 collect.py 2023-01-01 2023-02-25` then `python3 collect.py 2023-02-26 2025-12-31 3`
   (needs the GitHub CLI `gh`, logged in; uses the issue search API, about 30 requests a minute).
   Writes `data/milestones.jsonl`: one line per issue found, with its milestone's
   repository, number, title, dates, state and issue counts. No logins or issue text.
2. `python3 analyze.py 2026-12-09T00:00:00+00:00` prints the figures and writes `data/summary.json`.

The rules for "on time" live in `apps/web/lib/deadline-check.mjs`, which the
site's "check your repository" tool uses too. Data read on 9 December 2026.
