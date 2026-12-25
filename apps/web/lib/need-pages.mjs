// Pages that answer one need each, under the name people give it when they ask
// an assistant or a search engine (25 Dec 2026). ChatGPT named fifteen tools
// for three such needs, most of them small, and linked to a page of that name.
//
// Rules, checked by test/need-pages.test.mjs:
// - only what the product does today, with its limits on the same page;
// - nothing about other products except what we saw ourselves, with the date;
// - prices come from the same data as /pricing.
// English on purpose, like the questions.

import { PLAN_PRICES_USD } from "./site-schema.mjs";

const { Plus, Pro, Scale } = PLAN_PRICES_USD;
const PRICE = `The Free plan has unlimited checklists, with owners, due dates and proof on every step, and your team joins free. No card. Paid plans are $${Plus}, $${Pro} and $${Scale} a month for one person and add AI drafts, more repeating checklists and, from Pro, your own templates. Teammates never need a paid plan.`;

export const CHATGPT_NEED_PATH = "/chatgpt-to-team-checklist";
export const PHOTO_NEED_PATH = "/checklist-app-with-photo-proof";
export const NEED_CHECKED = "2026-12-25";

export const NEED_PAGES = [
  {
    path: CHATGPT_NEED_PATH,
    metaTitle: "Turn a ChatGPT plan into a team checklist",
    metaDescription: "Paste a plan from ChatGPT, Claude or Gemini. Each line becomes a step your team can tick, or a step with an owner, a due date and proof. Free, no card.",
    title: "Turn a ChatGPT plan into a checklist your team can tick",
    answer: "Copy the plan from ChatGPT and paste it below. Each line becomes a step. Then send one link that everyone can tick without an account, or save it for free and give every step an owner, a due date and proof.",
    tryTitle: "Paste your plan",
    tryText: "You see the steps before you decide anything. No account is needed for that.",
    stepsTitle: "How it works",
    steps: [
      ["Copy the plan", "Use the copy button under ChatGPT's answer. If ChatGPT drew its own checklist, use “Copy checklist to share”. Plans from Claude, Gemini, an email or a document work too."],
      ["Paste it", "Every list item becomes a step, up to 25. The greeting before the list and the closing line after it are left out. No AI rewrites your words."],
      ["Choose how the team gets it", "“Get a link everyone can tick” makes one live list. Or save it in a free account, where each step gets one owner, a due date, and a note, link or photo as proof."],
    ],
    tableTitle: "Which way fits your team?",
    columns: ["", "One link everyone ticks", "Saved in a free account", "The list ChatGPT draws"],
    rows: [
      ["Suits", "A trip, an event, one shift", "Work that has to be done by a certain person and date", "Ticking for yourself, inside the chat"],
      ["Who can tick", "Anyone with the link, no account", "Your team, and helpers outside it by email", "You, in your chat"],
      ["Owner and due date on each step", "No", "Yes", "Not in the list we got"],
      ["Proof on each step", "A name and a short note", "A note, a link and a photo", "Not in the list we got"],
      ["Repeats by itself", "No", "Every day, week or month", "Not in the list we got"],
    ],
    tableNote: "The last column is what we got from ChatGPT on 25 December 2026, in one try. Its “Copy checklist to share” button copied plain text. ChatGPT changes often, so yours may differ.",
    moreTitle: "Without copying and pasting",
    more: [
      ["Inside ChatGPT", "Add “Checklist & To Do List ZAVQERA” from ChatGPT's plugin directory. Type @, choose it, and write “turn this into a checklist”. When we tried it on 25 December 2026, the link came back in 8 seconds. ChatGPT may ask you to sign in to ZAVQERA when you add it."],
      ["In your browser", "The free extension for Chrome and Edge puts a button under every answer from ChatGPT, Claude and Gemini. It turns the answer into a checklist."],
    ],
    links: [["Add it to ChatGPT or Claude", "/ai"], ["Get the browser extension", "/extension"], ["Compare 7 apps for this job", "/best/apps-to-turn-chatgpt-plans-into-team-checklists"]],
    limitsTitle: "What it does not do",
    limits: [
      "One list holds up to 25 steps when you paste it. Split a longer plan in two.",
      "The steps of a live link can't be edited after it is made, and anyone who has the link can tick and untick.",
      "It is a checklist, not a project board: no Gantt chart, no dependencies between steps.",
      "It runs in the browser on a phone or computer. There is no app to install from an app store.",
    ],
    priceTitle: "Price", priceLink: "See all plans",
    price: `Pasting a plan and the live link are free without an account. ${PRICE}`,
    questionsTitle: "Questions",
    questions: [
      ["Can ChatGPT share a checklist that everyone ticks?", "In our try on 25 December 2026, ChatGPT drew a list that could be ticked in the chat, and its share button copied plain text. To tick one list together, the list needs a link of its own, which is what you get here."],
      ["Does my team need an account?", "Not for the live link. For a saved checklist, teammates sign in for free. Someone outside the team, such as a contractor, can finish a step from an email without an account."],
      ["Is my plan sent to an AI?", "No. Fixed rules read the text and find the steps. It is stored only when you make a link or save it."],
      ["Does it work with Claude and Gemini?", "Yes. Paste an answer from either one. ZAVQERA is also in Claude's connector directory."],
    ],
  },
  {
    path: PHOTO_NEED_PATH,
    metaTitle: "Checklist app with photo proof for small teams",
    metaDescription: "Every step can have an owner, a due date and proof: a photo, a note or a link. Helpers add a photo from an email, without an account. Free for the whole team.",
    title: "A checklist app with photo proof, for small teams",
    answer: "ZAVQERA keeps proof on every step: a photo, a note or a link, next to the name of the person who owns the step. It works in the phone's browser, and the free plan includes the whole team. A helper outside the team can add a photo from an email, without an account.",
    tryTitle: "Start with your own list",
    tryText: "Paste the checklist you use today, one step on each line, and see it as steps. No account is needed for that.",
    stepsTitle: "How it works",
    steps: [
      ["Give each step an owner", "One person and a due date for each step. The new owner gets an email, and late steps are marked."],
      ["The owner adds proof", "On a phone, take a photo or choose one from the gallery. A note such as “fridge 3 °C” or a link to a file works too."],
      ["Show it", "Open the checklist to see each step, its owner and its proof. Or send your client one report link with every step, when it was done, and the photos. Your team's names stay private in the report."],
    ],
    example: {
      title: "What the checklist shows",
      note: "An example, not a real customer.",
      rows: [
        ["Clean the kitchen", "Sara · Proof: photo", ""],
        ["Check the fridge temperature", "Omar · Proof: 3 °C", ""],
        ["Lock the back door", "Lina · 1 day late", "late"],
      ],
    },
    moreTitle: "Who uses a list like this",
    more: [
      ["Cleaning and rentals", "A photo of each room before the next guest. There is a ready-made turnover checklist that says which photos to take."],
      ["Restaurants and shops", "Opening, closing and cleaning lists that repeat every day, with the temperature written down."],
      ["Property and handover", "Move-in and move-out rounds, with photos that show the state of each room."],
    ],
    links: [["Turnover cleaning checklist", "/checklists/short-stay-turnover-cleaning-checklist"], ["Restaurant opening and closing", "/checklists/restaurant-opening-closing-checklist"], ["Move-in and move-out inspection", "/checklists/move-in-move-out-inspection-checklist"]],
    limitsTitle: "What it does not do",
    limits: [
      "It does not force a photo. A step can be marked done without one, and then it simply has no picture on it.",
      "One photo for each step. For ten photos, make ten steps or link to a shared album.",
      "A photo is not checked for place or time. The report says when the step was marked done, not where or when the picture was taken. The team can change the proof until the checklist is closed.",
      "Someone without an account gets one email for each step, up to 20 a day in all. If a helper has to do a whole list, invite them to the team, which is free.",
      "No signatures, no approval step, and no app from an app store.",
    ],
    priceTitle: "Price", priceLink: "See all plans",
    price: `${PRICE} Photos and the client report are on every plan, Free too. Free runs one repeating checklist.`,
    questionsTitle: "Questions",
    questions: [
      ["Is there a free checklist app with photo proof?", "Yes. ZAVQERA's Free plan includes photos on every step, the whole team and the client report link. You need no card."],
      ["Can a cleaner add a photo without an account?", "Yes, for a step you send them. They get an email with a “Mark it done” button, add the photo and press Mark done. The link works for 30 days."],
      ["Can I send the photos to a client?", "Yes. One link shows each step, when it was done and the photos, without your team's names."],
      ["Can the list repeat every day?", "Yes, every day, week or month, with the same steps and owners. Free runs one repeating checklist, Plus three, and Pro and Scale up to 100."],
    ],
  },
];

export const needPage = (path) => NEED_PAGES.find((page) => page.path === path);
