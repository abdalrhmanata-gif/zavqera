# ZAVQERA

**Checklists and shared lists that work with one link.** Free to try, no account needed: [zavqera.com](https://zavqera.com)

## Free tools, no sign-up

| Tool | What it does |
|---|---|
| [Shared grocery list](https://zavqera.com/shared-list) | One link. Everyone adds, ticks and changes items in the browser. Works offline after the first visit, in 14 languages, and is kept for a year after the last change. |
| [Shared checklist](https://zavqera.com/live-checklist) | Write or paste the steps, send one link. Everyone ticks, and everyone sees what is done, when and by whom. |
| [Send someone a task](https://zavqera.com/ask) | One person, one request, three buttons to answer: on it, done, can't. You see the answer on your own page. |
| [Move a shared Microsoft To Do list](https://zavqera.com/microsoft-to-do-shared-list) | Microsoft To Do ends on 30 June 2027. Paste a shared list or choose a file, and keep the people on it without new accounts. |
| [Paste a plan](https://zavqera.com/try) | A plan from ChatGPT, Claude or Gemini becomes a list of steps. |

More: [all free tools](https://zavqera.com/tools) and [ready-made checklists](https://zavqera.com/checklists).

## For small teams

With a free account, every step can have an owner, a due date and proof that it was done: a note, a link or a photo. Checklists can start again every day, week or month. What it does not do: approvals, conditional steps, file uploads other than photos, or a Slack or Teams app. Paid plans are on the [pricing page](https://zavqera.com/pricing).

## With AI assistants

**A link any assistant can write.** No API key and no integration:

```text
https://zavqera.com/shared-list#title=Tacos&items=beef|lime|tortillas
https://zavqera.com/make?title=TITLE&steps=STEP|STEP|STEP
```

The first opens a shared list that is already filled in; the reader presses one button and gets a link to send. The second opens a plan as a checklist.

**MCP server.** Remote, streamable HTTP, listed in the official MCP Registry as `io.github.abdalrhmanata-gif/zavqera`:

```json
{ "mcpServers": { "zavqera": { "type": "http", "url": "https://zavqera.com/mcp" } } }
```

Making a checklist link, shared lists and reading the templates need no account. Saving and changing your own checklists asks you to sign in (OAuth). It is also in the directories of ChatGPT and Claude: [how to connect](https://zavqera.com/ai).

**Only the shared lists, with no sign-in at all.** Four tools: make a list, read it, add to it, tick it. In the MCP Registry as `io.github.abdalrhmanata-gif/shared-list`:

```json
{ "mcpServers": { "shared-list": { "type": "http", "url": "https://zavqera.com/shared-list/mcp" } } }
```

Then ask: "Make a shared grocery list for tacos, sorted by aisle, and give me the link." Everyone who opens the link adds and ticks on the same list. Whoever has the link can see and change it, so leave private details out.

## This repository

| Path | What it is |
|---|---|
| `apps/web` | The website, the app and the MCP server: Next.js, Supabase Postgres with row-level security |
| `apps/extension` | The browser extension for Chrome and Edge |
| `apps/ask-addon`, `apps/docs-addon` | The Gmail and Google Docs add-ons |
| `supabase/migrations` | The database, one migration at a time |
| `docs` | Contracts and notes, the early ones in `docs/VERSION_NOTES_ARCHIVE.md` |

```bash
cd apps/web
npm ci
npm test
npx next build
```

The code is published so that what the app says about your data can be checked against the code that does it. It is **not** open source: see [LICENSE](LICENSE). Security reports: [SECURITY.md](SECURITY.md).

Contact: hello@zavqera.com
