// @ts-check

// /assign-planner-checklist-items: the same question as in trello-free.mjs,
// asked about Microsoft Planner since 2020. More people meet it now, because
// Microsoft retires To Do on 30 June 2027 and sends work accounts to Planner.
// Facts come from Microsoft's own pages, read on 24 December 2026.

export const PLANNER_STEPS_PATH = "/assign-planner-checklist-items";

export const PLANNER_STEPS = {
  metaTitle: "Assign checklist items in Microsoft Planner",
  metaDescription: "Planner can't give a checklist item its own person or due date. Four ways around it, what each one costs, and what changes when Microsoft To Do retires.",
  title: "How to assign checklist items in Microsoft Planner",
  answer: "You can't. In Planner the whole task has the people and the due date. The items in its checklist have neither, and a task takes 20 items at most. People have asked Microsoft for this since at least 2020. Until it comes, there are four ways around it.",
  checked: "Microsoft's pages read on 24 December 2026.",
  waysTitle: "Four ways around it",
  ways: [
    ["Promote the item to a task", "Open the task, point to the item and choose Promote item. It becomes a task of its own, with people and a due date. Best for one or two big items. With ten, the board fills up and the steps lose their place."],
    ["Write the name in the item", "“Order the laptop, Maya.” It is quick, but only text. Planner tells Maya nothing and can't show what is late."],
    ["Use a Loop task list", "In a Loop task list every line can have a person and a date, and Loop can sync assigned tasks with Planner. You need Loop in your Microsoft 365, and the list lives in Loop, not in the Planner task."],
    ["Keep that checklist in ZAVQERA", "This is our own app. Every step has one owner, a due date and a place for proof. It suits a list that comes back, such as onboarding or month-end. Try it below with your own list."],
  ],
  compareTitle: "Side by side",
  columns: ["", "Promote to task", "Name in the item", "Loop task list", "ZAVQERA"],
  rows: [
    ["Price", "Included in Planner", "Included in Planner", "Needs Loop in Microsoft 365", "Free plan, team joins free"],
    ["Person on each step", "Yes", "As text", "Yes", "Yes, one owner"],
    ["Due date on each step", "Yes", "As text", "Yes", "Yes"],
    ["Steps stay together in one list", "No, separate tasks", "Yes, up to 20", "Yes", "Yes"],
    ["Proof on each step", "Attachment on the new task", "As text", "Text or link in Loop", "Note, link or photo"],
    ["Stays inside Microsoft 365", "Yes", "Yes", "Yes", "No, a separate app"],
  ],
  toolTitle: "Try it with your list",
  toolText: "Copy the checklist out of Planner, To Do or Excel and paste it here, one step on each line. Columns named Task, Owner and Due come along too. You see the steps without an account. After you save them for free, you give each step to a person on your team and set its date.",
  todoTitle: "If you are moving from Microsoft To Do",
  todo: [
    "Microsoft retires the To Do apps on 30 June 2027. Work and school accounts are pointed to Planner. Personal accounts have to choose another app.",
    "Who shares a To Do list, and who each task was given to, will not move to Planner. Write that down before you switch.",
    "Microsoft promises an export before that date, but has not said what it will hold. To Do's own Print list and Email list give you a copy today.",
  ],
  payTitle: "When Planner is still the better choice",
  pay: "Stay in Planner if each piece of work is a task of its own, or if everything has to stay in Teams. Planner Plan 1, at $10 per user a month paid yearly, adds subtasks that can have their own people and dates. ZAVQERA does not replace a project plan, and it has no Teams app.",
  questionsTitle: "Questions",
  questions: [
    ["Does a paid Planner plan let me assign checklist items?", "Not the checklist items. Paid plans have subtasks, which are tasks and can be assigned."],
    ["Can a Planner checklist have more than 20 items?", "No. Microsoft's limit is 20 for each task. People split longer lists over several tasks."],
    ["What happens to my list when I paste it here?", "The table is made in your browser. If you press the button to turn it into a checklist, the text is sent to ZAVQERA to be read, and the steps are part of the next page's address. They are stored only if you save them to an account."],
  ],
  sourcesTitle: "Sources",
  sources: [
    ["Microsoft: add a checklist to a task, and Promote item", "https://support.microsoft.com/en-us/planner/add-a-checklist-to-a-task"],
    ["Microsoft: To Do is retiring, moving to Planner", "https://support.microsoft.com/en-us/planner/to-do-to-planner"],
    ["Microsoft: Planner plans and prices", "https://www.microsoft.com/en-us/microsoft-365/planner/microsoft-planner-plans-and-pricing"],
    ["Microsoft Q&A, March 2020: assign items to individuals in a checklist", "https://learn.microsoft.com/en-us/answers/questions/4402423/assign-items-to-individuals-in-a-checklist-in-plan"],
    ["Microsoft Q&A, September 2026: the same answer, and Loop", "https://learn.microsoft.com/en-us/answers/questions/6013743/planner-assigning-checklist-items-using-loop-in-no"],
  ],
  trademark: "We make ZAVQERA. Microsoft, Planner, To Do, Loop and Teams are trademarks of Microsoft. ZAVQERA is not affiliated with Microsoft.",
};
