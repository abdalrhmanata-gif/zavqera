-- One row for each home. The single numbers are never stored: only how many
-- people have answered, and the sum.
CREATE TABLE IF NOT EXISTS homes (
  code TEXT PRIMARY KEY,
  kind INTEGER NOT NULL,            -- place in KINDS (worker.js): add at the end, never reorder
  size INTEGER NOT NULL,
  n INTEGER NOT NULL,
  sum INTEGER NOT NULL,
  last TEXT NOT NULL,               -- the last answer's own number, so that a repeated request counts once
  day TEXT NOT NULL,
  src TEXT,                         -- where the starter came from: a known name or null
  lang TEXT,
  via TEXT,                         -- 'start', 'again' (another question) or 'guest' (somebody who first answered)
  done TEXT                         -- the day the last person answered
) WITHOUT ROWID;
-- Running totals, so that nothing has to read all homes.
CREATE TABLE IF NOT EXISTS totals (kind INTEGER PRIMARY KEY, homes INTEGER NOT NULL, sum INTEGER NOT NULL, over INTEGER NOT NULL);
-- Opened pages for each day, known source and language. No person, no address.
CREATE TABLE IF NOT EXISTS opens (day TEXT, page TEXT, src TEXT, lang TEXT, views INTEGER NOT NULL, PRIMARY KEY (day, page, src, lang)) WITHOUT ROWID;
