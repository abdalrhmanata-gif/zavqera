// @ts-check

// /share-planner-plan-outside-organization: people ask this all year, because
// Planner's own answer is guest access. Facts come from Microsoft's pages,
// read on 25 December 2026.

export const PLANNER_SHARE_PATH = "/share-planner-plan-outside-organization";

export const PLANNER_SHARE = {
  metaTitle: "Share a Planner plan outside your organization",
  metaDescription: "Planner shares with outsiders through guest access. Four ways to give a customer or contractor their tasks, what each one needs, and one without an account.",
  title: "How to share a Microsoft Planner plan with someone outside your organization",
  answer: "Microsoft's way is guest access: your organization has to allow it, and an owner of the plan's Microsoft 365 group has to invite the person. If a customer or contractor only needs to see and tick their tasks, a shared list is quicker. Export the plan to Excel, choose the file below, and send one link.",
  checked: "Microsoft's pages read on December 25, 2026.",
  waysTitle: "Four ways to do it",
  ways: [
    ["Invite them as a guest", "A group owner adds the person to the plan's Microsoft 365 group. Guests can work on tasks, but they can't invite others or delete a plan, and Planner sends them no email when a task is given to them. If guest access is turned off for groups, this way is closed."],
    ["Make a separate plan for the outside work", "Put only the tasks they should see in a new plan with its own group, and invite them there. Your internal plan stays internal. It still needs guest access."],
    ["Send the Excel file", "Open the plan's menu and choose Export as Excel. It takes a minute, but the file is a copy. What they finish doesn't come back to you."],
    ["Turn the export into a shared list", "This is our own tool, above on this page. Buckets become headings, names and dates come along, and finished tasks can stay behind. They tick without an account, and you see it. This is a copy too: your Planner plan is not updated."],
  ],
  compareTitle: "Side by side",
  columns: ["", "Guest", "Separate plan", "Excel file", "Shared list"],
  rows: [
    ["Works when guests are turned off", "No", "No", "Yes", "Yes"],
    ["They have to sign in", "Yes", "Yes", "No", "No"],
    ["They see only what you choose", "No, the whole plan", "Yes", "Yes", "Yes"],
    ["You see what they finish", "Yes", "Yes", "No", "Yes"],
    ["Your own plan stays up to date", "Yes", "Only the separate one", "No", "No"],
    ["Whoever gets the link can open it", "No", "No", "There is no link", "Yes"],
  ],
  toolTitle: "Make a shared list from your plan",
  toolText: "In Planner, open the plan's menu (the three dots) and choose Export as Excel. Then choose that file here, or paste the tasks. The file is read in your browser.",
  payTitle: "When guest access is the better choice",
  pay: "Stay in Planner when the work is confidential, when it goes on for months, or when files and chat belong to it. A link can be forwarded, and whoever has it can open the list. If your organization has turned guests off, ask why before you send work out: the same rule may cover a list like this.",
  questionsTitle: "Questions",
  questions: [
    ["Can I share just one task from a plan?", "Access goes with the group that holds the plan, not with a single task. Copy that task into a shared list, or into a small plan of its own."],
    ["Is my Excel file uploaded?", "No. Your browser reads it. Only the items you see on this page are sent, and only when you press the button."],
    ["What comes along from the file?", "Task names, buckets, the people a task is assigned to, due dates, and whether it is completed. Checklist items come along when the file has them. Descriptions, labels and attachments stay behind."],
    ["What if we are moving from Microsoft To Do?", "Work accounts are pointed to Planner when To Do ends on June 30, 2027. Shared To Do lists and the people on them don't move by themselves. You can paste such a list here too."],
  ],
  sourcesTitle: "Sources",
  sources: [
    ["Microsoft: questions about Planner, including people outside the organization", "https://support.microsoft.com/en-us/planner/frequently-asked-questions-about-microsoft-planner"],
    ["Microsoft: guest access in Planner", "https://support.microsoft.com/en-us/planner/guest-access-in-microsoft-planner"],
    ["Microsoft: export a plan to Excel", "https://support.microsoft.com/en-us/planner/export-a-plan-to-excel"],
    ["Microsoft: To Do is retiring, moving to Planner", "https://support.microsoft.com/en-us/planner/to-do-to-planner"],
  ],
  trademark: "We make ZAVQERA. Microsoft, Planner, To Do and Excel are trademarks of Microsoft. ZAVQERA is not affiliated with Microsoft.",
};
