import Link from "next/link";
import type { Metadata } from "next";
import { LocalizedText } from "../../components/localized-text";
import { CopyLinkButton } from "../../components/copy-link-button";
import { getTranslate } from "../../lib/i18n-server";
import { MAKE_EXAMPLE, MAKE_REQUEST } from "../../lib/make-link.mjs";

// The public guide to using ZAVQERA from ChatGPT, Claude and Gemini: what it
// does, how to connect it, and what the assistant can and cannot see. It is
// also the documentation page the app directories ask for.

export const metadata: Metadata = {
  title: "ZAVQERA in ChatGPT, Claude and Gemini",
  description: "Connect ZAVQERA to your AI assistant. Plans you make in a conversation become Missions with steps, proof and dates, and the assistant can tell you what is next.",
  alternates: { canonical: "https://zavqera.com/ai" },
};

const SERVER_URL = "https://zavqera.com/mcp";
/** The shared-list tools alone, for whoever wants no account at all (app/shared-list/mcp). */
const LIST_SERVER_URL = "https://zavqera.com/shared-list/mcp";
/** Our public skills (SKILL.md), installable in every agent that reads them. */
const SKILLS_URL = "https://github.com/abdalrhmanata-gif/business-checklists";
const SKILL_COMMAND = "npx skills add abdalrhmanata-gif/business-checklists";
const SUPPORT_EMAIL = "hello@zavqera.com";

const EXAMPLES = [
  "“Save this plan as a ZAVQERA Mission with a target date of 1 March.”",
  "“What should I do next in ZAVQERA?”",
  "“Mark ‘Book an appointment’ as done. The reference is 48213.”",
  "“Start a ZAVQERA Mission from the event template for my sister's wedding.”",
  "“Share my launch Mission so I can send it to my partner.”",
  "“Turn this plan into a ZAVQERA checklist link I can send to my team.”",
  "“Make a shared grocery list for tacos, with a heading for each aisle, and give me the link.”",
  "“What is still open on our shared list?”",
];

const ABILITIES = [
  "Save a plan from the conversation as a Mission, with success criteria, steps and a target date.",
  "Start a Mission from one of ZAVQERA's templates.",
  "Show your Missions, a Mission's steps and proof, and what is late or due next.",
  "Add steps, mark a step done with its proof, or change a step's status.",
  "Set a target date and due dates for steps.",
  "Create a public link to a Mission's result when you ask, and stop it again.",
  "Turn a plan into a checklist link that anyone can tick, without an account.",
  "Make a shared list that everyone can add to, read it, add items and tick them, without an account.",
  "Change a checklist's name or goal, and remove steps nobody has started.",
  "Reopen a step, put steps in another order, and archive or restore a checklist.",
];

// ZAVQERA's published app in ChatGPT's directory (approved by OpenAI on 30 Nov 2026).
// ZAVQERA's published connector in Claude's directory (approved 13 Dec 2026).
const CLAUDE_CONNECTOR_URL = "https://claude.ai/directory/connectors/zavqera";
const CHATGPT_APP_URL = "https://chatgpt.com/plugins/plugin_asdk_app_6b06be9879a48191875b5f3a7dd41f1b";
const POE_BOT_URL = "https://poe.com/ZAVQERA-Checklist";
/** Our remote MCP connector on Glama. awesome-remote-mcp-servers only lists
 * servers whose own website links back to this page, so keep the link. */
const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.abdalrhmanata-gif/zavqera";
/** Stork.AI runs a live MCP handshake against our endpoint (listed 21 Dec 2026). */
const STORK_URL = "https://www.stork.ai/mcp/zavqera";
const MCP_REGISTRY_URL = "https://registry.modelcontextprotocol.io/v0/servers?search=io.github.abdalrhmanata-gif/zavqera";

// ChatGPT and Claude have ZAVQERA in their own directory: a reader took the
// custom connector as the only way in.
const ASSISTANTS = [
  { name: "ChatGPT", href: "https://help.openai.com/en/articles/12584461", how: "Use the button “Add ZAVQERA to ChatGPT” at the top of this page. You don't need the address." },
  { name: "Claude", href: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp", how: "Use the button “Add ZAVQERA to Claude” at the top of this page. You don't need the address." },
  { name: "Gemini", href: "https://support.google.com/gemini/answer/13695044", how: "In Gemini, open Settings, then Connected Apps, add a custom app and paste the address." },
  { name: "Le Chat", href: "https://help.mistral.ai/en/articles/393572-configuring-a-custom-connector", how: "In Le Chat, open Connectors, add a custom MCP connector and paste the address. A workspace admin may need to add it." },
];

export default async function AiAssistantsPage() {
  const t = await getTranslate();
  return <div className="container ai-page">
    <p className="eyebrow"><LocalizedText en="ZAVQERA for AI assistants" /></p>
    <h1 className="detail-title"><LocalizedText en="Plan in your AI assistant. Keep it in ZAVQERA." /></h1>
    <p className="detail-intent"><LocalizedText en="Connect ZAVQERA to ChatGPT, Claude or Gemini. Plans you make in a conversation become Missions with steps, proof and dates, and the assistant can tell you what is next." /></p>

    <section className="card" aria-labelledby="ai-chatgpt">
      <h2 id="ai-chatgpt"><LocalizedText en="Now in Claude and ChatGPT" /></h2>
      <p><LocalizedText en="Add ZAVQERA to Claude or ChatGPT in one click and ask for a checklist link. No account needed: you sign in only to save and track checklists." /></p>
      <p className="ai-directory-buttons">
        <a className="button" href={CLAUDE_CONNECTOR_URL} target="_blank" rel="noopener noreferrer"><LocalizedText en="Add ZAVQERA to Claude" /></a>{" "}
        <a className="button" href={CHATGPT_APP_URL} target="_blank" rel="noopener noreferrer"><LocalizedText en="Add ZAVQERA to ChatGPT" /></a>
      </p>
    </section>

    <section className="card" id="any-assistant" aria-labelledby="ai-any">
      <h2 id="ai-any"><LocalizedText en="Any assistant can make a checklist link" /></h2>
      <p><LocalizedText en="No connector needed: Gemini, Copilot, Perplexity, Grok and others can write the link themselves. Paste this under any plan." /></p>
      <CopyLinkButton value={MAKE_REQUEST} label={t("Copy the request")} copiedLabel={t("Request copied")} />
      <p className="action-hint"><a href={MAKE_EXAMPLE} rel="nofollow"><LocalizedText en="See an example" /></a> · <LocalizedText en="The plan is written in the link itself, so leave out private details." /></p>
    </section>

    <section className="card" id="skills" aria-labelledby="ai-skills">
      <h2 id="ai-skills"><LocalizedText en="A free skill for coding agents" /></h2>
      <p><LocalizedText en="Works in Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and others: it turns a plan into a checklist with an owner, a due date and proof on every step." /></p>
      <CopyLinkButton value={SKILL_COMMAND} label={t("Copy the command")} copiedLabel={t("Command copied")} />
      <p className="action-hint"><a href={SKILLS_URL} target="_blank" rel="noopener noreferrer"><LocalizedText en="See it on GitHub" /></a></p>
    </section>

    <section className="card" aria-labelledby="ai-zapier">
      <h2 id="ai-zapier"><LocalizedText en="Also in Zapier" /></h2>
      <p><LocalizedText en="Connect ZAVQERA to forms, email, Slack and spreadsheets without code." /></p>
      <Link className="button button-quiet" href="/integrations/zapier"><LocalizedText en="ZAVQERA for Zapier" /></Link>
    </section>

    <section className="card" aria-labelledby="ai-poe">
      <h2 id="ai-poe"><LocalizedText en="On Poe too" /></h2>
      <p><LocalizedText en="Tell the ZAVQERA-Checklist bot a goal and get a checklist with proof for each step, then paste it into ZAVQERA to give each step an owner." /></p>
      <a className="button button-quiet" href={POE_BOT_URL} target="_blank" rel="noopener noreferrer"><LocalizedText en="Open the bot on Poe" /></a>
    </section>

    <section className="card" aria-labelledby="ai-glama">
      <h2 id="ai-glama"><LocalizedText en="Checked by Glama" /></h2>
      <p><LocalizedText en="Glama tests the ZAVQERA connector every day and scores each of its tools. See the results, or try it in your browser." /></p>
      <a className="button button-quiet" href={GLAMA_CONNECTOR_URL} target="_blank" rel="noopener noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${GLAMA_CONNECTOR_URL}/badges/score.svg`} alt="" height={20} loading="lazy" /> <LocalizedText en="See ZAVQERA on Glama" />
      </a>
    </section>

    <section className="card" aria-labelledby="ai-directories">
      <h2 id="ai-directories"><LocalizedText en="In MCP directories" /></h2>
      <p><LocalizedText en="Stork checks every day that the ZAVQERA server answers, and the official MCP Registry lists it for any MCP client." /></p>
      <p className="ai-directory-buttons">
        <a className="button button-quiet" href={STORK_URL} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://mcp.stork.ai/badge/zavqera.svg" alt="" height={20} loading="lazy" /> <LocalizedText en="See ZAVQERA on Stork" />
        </a>{" "}
        <a className="button button-quiet" href={MCP_REGISTRY_URL} target="_blank" rel="noopener noreferrer"><LocalizedText en="See it in the MCP Registry" /></a>
      </p>
    </section>

    <section className="card" aria-labelledby="ai-examples">
      <h2 id="ai-examples"><LocalizedText en="Ask things like" /></h2>
      <ul className="ai-examples">{EXAMPLES.map((example) => <li key={example}><LocalizedText en={example} /></li>)}</ul>
    </section>

    <section className="card" aria-labelledby="ai-connect">
      <h2 id="ai-connect"><LocalizedText en="Connect it in a minute" /></h2>
      <ol className="calendar-steps">
        <li><LocalizedText en="Copy this address." /></li>
        <li><LocalizedText en="In your assistant, add it as a custom connector or app." /></li>
        <li><LocalizedText en="Sign in to ZAVQERA when asked and press Allow." /></li>
        <li><LocalizedText en="Ask: “What should I do next in ZAVQERA?”" /></li>
      </ol>
      <CopyLinkButton value={SERVER_URL} label={t("Copy the address")} copiedLabel={t("Address copied")} />
      <ul className="ai-assistants">
        {ASSISTANTS.map((assistant) => <li key={assistant.name}>
          <strong>{assistant.name}</strong>: <LocalizedText en={assistant.how} />{" "}
          <a href={assistant.href} target="_blank" rel="noopener noreferrer"><LocalizedText en="Official help" /></a>
        </li>)}
      </ul>
      <p className="action-hint"><LocalizedText en="Adding a custom connector may need a paid plan of that assistant. Using ZAVQERA from an assistant is included in every ZAVQERA plan, including Free, and does not use your AI drafts." /></p>
    </section>

    <section className="card" id="shared-lists" aria-labelledby="ai-lists">
      <h2 id="ai-lists"><LocalizedText en="Shared lists, with no sign-in at all" /></h2>
      <p><LocalizedText en="An address of its own with four tools: make a list, read it, add to it and tick it. It works in any assistant or agent that takes a remote MCP server." /></p>
      <CopyLinkButton value={LIST_SERVER_URL} label={t("Copy the address")} copiedLabel={t("Address copied")} />
      <p className="action-hint"><LocalizedText en="Whoever has a list's link can see and change it, so leave out private details." /></p>
    </section>

    <section className="card" aria-labelledby="ai-abilities">
      <h2 id="ai-abilities"><LocalizedText en="What the assistant can do" /></h2>
      <ul>{ABILITIES.map((ability) => <li key={ability}><LocalizedText en={ability} /></li>)}</ul>
      <p className="action-hint"><LocalizedText en="It cannot delete Missions, change your account or billing, or see anything outside your workspace." /></p>
    </section>

    <section className="card" id="privacy" aria-labelledby="ai-privacy">
      <h2 id="ai-privacy"><LocalizedText en="Your data and your control" /></h2>
      <ul>
        <li><LocalizedText en="You approve each assistant on zavqera.com. It receives access to your account only, never your password." /></li>
        <li><LocalizedText en="Everything it does runs with your permissions, exactly as on the website." /></li>
        <li><LocalizedText en="What it reads from ZAVQERA becomes part of your conversation with that assistant, under its provider's privacy policy." /></li>
        <li><LocalizedText en="You can remove an assistant at any time, and it stops at once." /> <Link href="/app/connections"><LocalizedText en="Connected AI apps" /></Link></li>
      </ul>
      <p className="action-hint"><Link href="/privacy"><LocalizedText en="Privacy" /></Link> · <Link href="/terms"><LocalizedText en="Terms" /></Link> · <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </section>
  </div>;
}
