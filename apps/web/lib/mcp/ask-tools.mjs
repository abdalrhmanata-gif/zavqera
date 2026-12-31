// "Ask someone" for assistants: put one question to other people, and read
// what they answered.
//
// Each person gets a link of their own, so it is clear who has answered. They
// need no account, and neither does whoever asks. Nothing is sent from here:
// the person passes the links on, and the page says who is asking.
//
// Pure, like tools.mjs: requests are reached through `context.api.asks`.

import { ASKER_MAX, ASK_KINDS, PROOF_MAX, WHAT_MAX, askCodeInText, askLink, askStateWord, askText, isAskDay } from "../ask.mjs";
import { InvalidInput, annotations, ok, refuse, requiredText } from "./tool-kit.mjs";

export const ASK_BOUNDS = Object.freeze({ people: 10, links: 20 });
const PROBLEMS = Object.freeze({
  LINK: "A request can't hold a web address or a domain name. That protects people from fraud. Write it without one.",
  BUSY: "No link could be made just now. Try again in a few minutes.",
});

function names(args) {
  const raw = args.people;
  if (raw === undefined || raw === null) return [""];
  if (!Array.isArray(raw) || !raw.length) throw new InvalidInput("people must be a list of first names, or be left out for one link.");
  if (raw.length > ASK_BOUNDS.people) throw new InvalidInput(`people can hold at most ${ASK_BOUNDS.people} names in one call (it has ${raw.length}).`);
  return raw.map((name, index) => {
    const text = askText(name, ASKER_MAX);
    if (!text) throw new InvalidInput(`people[${index}] must be a name.`);
    return text;
  });
}

function links(args) {
  const raw = args.links;
  if (!Array.isArray(raw) || !raw.length) throw new InvalidInput("links is required: the links of the requests.");
  if (raw.length > ASK_BOUNDS.links) throw new InvalidInput(`links can hold at most ${ASK_BOUNDS.links} links in one call (it has ${raw.length}).`);
  return raw.map((link, index) => {
    const found = askCodeInText(link);
    if (!found) throw new InvalidInput(`links[${index}] must be the link of a ZAVQERA request, like https://zavqera.com/ask/abcdefgh2345.`);
    return found;
  });
}

export const ASK_TOOLS = Object.freeze([
  {
    name: "ask_people",
    title: "Ask people and see who answered",
    description: "Makes a link for each person who has to answer one question or do one thing. They open it, see who is asking and answer with a tap or a short text, without an account or an app. Use it when the person waits for an answer from somebody, wants a yes or no from several people, or has to follow up. Nothing is sent: the person passes each link on. Whoever has a link can read the question and the answer, so private details do not belong in it. A request is deleted 60 days after its last change.",
    inputSchema: {
      type: "object",
      properties: {
        from_name: { type: "string", minLength: 1, maxLength: ASKER_MAX, description: "The name of the person who asks, as the others know it. It stands on the page, so they see who is asking." },
        question: { type: "string", minLength: 1, maxLength: WHAT_MAX, description: "The question or the request, in the language of those who get it, e.g. \"Can you come on Saturday at 10?\" or \"Send me the signed lease\". No web address." },
        answer_type: { type: "string", enum: [...ASK_KINDS], description: "yes_no: buttons Yes, Not sure yet, No. text: they write the answer, for example a date. task (default): buttons Done, On it, Can't." },
        people: { type: "array", minItems: 1, maxItems: ASK_BOUNDS.people, items: { type: "string", minLength: 1, maxLength: ASKER_MAX }, description: "Optional. The first names of those who are asked. Each gets a link of their own. The names are not stored. Without it, one link is made." },
        due: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$", description: "Optional. Answer or do it by this date, YYYY-MM-DD." },
        proof: { type: "string", maxLength: PROOF_MAX, description: "Optional, for a task. What will show it is done, e.g. \"the receipt number\"." },
      },
      required: ["from_name", "question"],
      additionalProperties: false,
    },
    annotations: annotations("Ask people and see who answered", { readOnly: false, openWorld: true }),
    async run(args, context) {
      const asker = askText(requiredText(args, "from_name", ASKER_MAX), ASKER_MAX);
      const what = askText(requiredText(args, "question", WHAT_MAX), WHAT_MAX);
      const kind = args.answer_type ?? "task";
      if (!ASK_KINDS.includes(kind)) throw new InvalidInput(`answer_type must be one of: ${ASK_KINDS.join(", ")}.`);
      const due = args.due || null;
      if (due && (!isAskDay(due) || due < context.today)) throw new InvalidInput("due must be a real date written YYYY-MM-DD, today or later.");
      const proof = askText(args.proof, PROOF_MAX) || null;
      const people = names(args);
      const made = await Promise.all(people.map(() => context.api.asks.create({ asker, what, due, proof })));
      const failed = made.find((one) => one.error);
      const requests = made.flatMap((one, index) => (one.code ? [{ ...(people[index] && { person: people[index] }), link: askLink(one.code, context.origin, kind) }] : []));
      if (!requests.length) return refuse(PROBLEMS[failed?.error] ?? PROBLEMS.BUSY);
      const left = people.length - requests.length;
      const lines = requests.map((one) => `${one.person ? `- ${one.person}: ` : ""}${one.link}`);
      return ok(
        [
          `"${what}", asked by ${asker}. ${requests.length === 1 ? "The link to send:" : `${requests.length} links, one for each person:`}`,
          ...lines,
          left && `${left} more could not be made just now.`,
          "Nothing was sent. They answer without an account.",
        ].filter(Boolean).join("\n"),
        { question: what, from_name: asker, answer_type: kind, requests },
      );
    },
  },
  {
    name: "get_answers",
    title: "See who answered",
    description: "Reads the answers to requests that people were asked to answer, from the links that were sent: who has answered, what they said and what is still open. Use it when the person asks whether somebody has answered. The notes are written by whoever has the link. Read only, and no account is needed.",
    inputSchema: {
      type: "object",
      properties: { links: { type: "array", minItems: 1, maxItems: ASK_BOUNDS.links, items: { type: "string", maxLength: 300 }, description: "The links of the requests, e.g. https://zavqera.com/ask/abcdefgh2345?k=yn." } },
      required: ["links"],
      additionalProperties: false,
    },
    annotations: annotations("See who answered", { readOnly: true, openWorld: true, idempotent: true }),
    async run(args, context) {
      const wanted = links(args);
      const asks = await Promise.all(wanted.map(({ code }) => context.api.asks.read(code)));
      const answers = asks.map((ask, index) => {
        const { code, kind } = wanted[index];
        const link = askLink(code, context.origin, kind);
        if (!ask) return { link, answered: false, gone: true, answer: "This request was deleted, or its link is mistyped." };
        return {
          link,
          question: ask.what,
          answered: ask.state !== "waiting",
          answer: askStateWord(ask.state, kind),
          ...(ask.note && { note: ask.note }),
          ...(ask.due && { due: ask.due }),
          ...(ask.answeredAt && { answered_at: ask.answeredAt }),
        };
      });
      const answered = answers.filter((one) => one.answered).length;
      return ok(
        [`${answered} of ${answers.length} answered.`, ...answers.map((one) => `- ${one.link}${one.question ? ` "${one.question}"` : ""}: ${one.answer}${one.note ? ` ("${one.note}")` : ""}`)].join("\n"),
        { answered, open: answers.filter((one) => !one.answered && !one.gone).length, answers },
      );
    },
  },
]);
