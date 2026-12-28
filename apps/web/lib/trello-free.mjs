// @ts-check

// /assign-trello-checklist-items: the answer to a question people keep asking
// in Atlassian's community. Facts about Trello come from its own pages, read on
// CHECKED. Trello released the Power-Up on 28 December 2026. With an empty
// POWER_UP_URL the page says that it is in review instead of showing the button.

export const TRELLO_FREE_PATH = "/assign-trello-checklist-items";
export const POWER_UP_URL = "https://trello.com/power-ups/6b2b887ea17deb9bc05bf4a5/checklist-proof";

export const TRELLO_FREE = {
  metaTitle: "Assign Trello checklist items on the free plan",
  metaDescription: "Trello's free plan has no owner or due date on a checklist item. Three free ways around it, what the paid plan adds, and what each way cannot do.",
  title: "How to assign a Trello checklist item on the free plan",
  answer: "You can't do it in Trello's own checklist. An owner and a due date on a single item are called advanced checklists, and they start with the Standard plan: $5 per user a month paid yearly, or $6 paid monthly. On the free plan you can assign a whole card, so there are three ways around it.",
  checked: "Trello's plans and prices read on trello.com on 24 December 2026.",
  waysTitle: "Three free ways",
  ways: [
    ["Turn the item into a card", "Open the menu beside the item and choose Convert to card. A card can have members and a due date on the free plan. Best for a few big steps. With many small ones the board fills up quickly."],
    ["Write the name and date in the item", "“Order oat milk, Maya, Friday.” It takes a second and works everywhere. Trello sees only text, so it can't show what is late or list one person's items."],
    ["Use a Power-Up that keeps its own steps", "The free plan allows unlimited Power-Ups on a board. We make one for exactly this, called Checklist Proof. It is described below, limits included."],
  ],
  compareTitle: "Side by side",
  columns: ["", "Item to card", "Text in the item", "Checklist Proof", "Trello Standard"],
  rows: [
    ["Price", "Free", "Free", "Free", "$5 per user a month, paid yearly"],
    ["Owner on each step", "Yes, on the new card", "As text", "Yes", "Yes"],
    ["Due date on each step", "Yes, on the new card", "As text", "Yes", "Yes"],
    ["Shows what is late", "Yes, on the new card", "No", "Yes, on the card and in one list", "Yes"],
    ["Note or link as proof", "Yes, as a comment or attachment", "As text", "Yes, on each step", "On the card, not on the item"],
    ["Reminders from Trello", "Yes", "No", "No", "Yes"],
    ["Stays in Trello's own checklist", "No", "Yes", "No, it has its own section", "Yes"],
  ],
  powerTitle: "Checklist Proof, the free Power-Up",
  powerText: "It adds a section to every card. Paste a list, one step on each line. Then choose who does each step and when it is due, and add a note or link when it is done. If someone has no Trello, one link gives them the open steps as a shared list. The board button “Who does what” lists every step on the board, late ones first.",
  review: "Checklist Proof is in Trello's review and can't be installed yet. The link will be here when Trello releases it.",
  install: "Add Checklist Proof to Trello",
  // Public template boards in ZAVQERA's Trello workspace. A copy brings the
  // Power-Up and its steps along (tried on 28 December 2026).
  boardsTitle: "Start from a ready board",
  boardsText: "Free Trello boards with the steps already in place, Checklist Proof included. Press “Create board from template”, then choose who does each step and by when.",
  boards: [
    { name: "Project plan: who does what, by when", url: "https://trello.com/b/5yDMrUl9/project-plan-who-does-what-by-when", text: "Kick-off, plan, results, a weekly check and the handover. 25 steps." },
    { name: "New employee: the first 90 days", url: "https://trello.com/b/g3B7cOMa/new-employee-the-first-90-days", text: "From before day one to the day 90 talk, for the manager, the buddy and the new colleague. 36 steps." },
  ],
  pictures: [
    { src: "/checklist-proof/steps.gif", width: 960, height: 600, alt: "A list is pasted into a card. A step gets an owner and a due date, then it is ticked and a proof is written." },
    { src: "/checklist-proof/board.png", width: 1200, height: 750, alt: "The list Who does what: five steps from three cards, each with its owner and due date, two of them late." },
  ],
  pictureNote: "The Power-Up's own screens, on a demo card.",
  limitsTitle: "What it does not do",
  limits: [
    "It does not change Trello's own checklists. Your steps are in a separate section on the card.",
    "It sends no reminders. You see late steps on the card and in the board's list.",
    "Its steps do not show up in Trello's calendar or under Your Items.",
    "Trello gives a Power-Up limited room on each card, so it suits dozens of short steps, not hundreds.",
  ],
  payTitle: "When paying Trello is the better choice",
  pay: "Choose Standard if you need reminders, want the dates in Trello's own views, or need its other features such as unlimited boards. If an owner and a date on each step is all you are missing, try a free way first.",
  questionsTitle: "Questions",
  questions: [
    ["Why does Trello say the free plan has assignees and due dates?", "It has them, for whole cards. Items inside a checklist are a separate, paid feature."],
    ["Can one checklist item have two people?", "No. Trello allows one person per item, on paid plans too. Checklist Proof also has one owner for each step."],
    ["Where does Checklist Proof keep my steps?", "In Trello, on the card. You need no ZAVQERA account. Step names reach ZAVQERA only if you choose to send them to someone without Trello and make the link there."],
  ],
  sourcesTitle: "Sources",
  sources: [
    ["Trello's plans and prices", "https://trello.com/pricing"],
    ["Trello's help: due dates on checklist items", "https://support.atlassian.com/trello/docs/how-to-use-advanced-checklists-to-set-due-dates/"],
    ["Trello's help: checklists and Convert to card", "https://support.atlassian.com/trello/docs/adding-checklists-to-cards/"],
  ],
  trademark: "We make ZAVQERA and Checklist Proof. Trello is a trademark of Atlassian. ZAVQERA is not affiliated with Atlassian.",
};
