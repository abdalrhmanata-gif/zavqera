# The 100% Test, 100.zavqera.com

One question for everybody at home (or on a team): how much of it do you do?
Each number is sealed, one link goes round, and only the total is shown.

Runs on Cloudflare, not on Netlify: the pages are static files, which are free
there, and `worker.js` answers `/api/` only. A merge does not publish it.

- `schema.sql`: the D1 database `zavqera-hundred`. Single numbers are never
  stored, only the sum and how many have answered.
- `public/words.js`: every word, six languages. Then run `node pages.mjs`.
- `public/house.js`: the drawing, shared by the page, the picture people share
  and the preview pictures (`pictures.py`).
- Our own tries: open `/?s=test`. They stay out of the totals (`src = 'test'`).
- Try it locally: `wrangler d1 execute zavqera-hundred --local --file schema.sql`,
  then `wrangler dev`.

Never write "the first" or "the only one", and never promise a number above
100: in the 1979 study 27 of 37 couples were above it, by little on average.
