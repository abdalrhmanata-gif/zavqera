// Free prompts for ChatGPT and Claude that come back as a checklist.
//
// Each page is a small tool: fill in a few details, copy the prompt or open
// it in ChatGPT or Claude, then paste the answer into ZAVQERA, where every
// line becomes a step with an owner, a due date and proof.
//
// The prompts ask for one numbered list, one short line per step, with no
// sub-points or chatter, so the answer reads cleanly in lib/pasted-plan.mjs.
// Each example is written the way an assistant answers, and
// test/prompts.test.mjs checks that it parses to the same steps.
//
// English only for now: the people searching for "ChatGPT prompt for …"
// mostly search in English. The prompts themselves ask for the answer in
// the language the details were written in.

import { PROMPTS_CHROME_AR, RULES_AR, promptsAr } from "./prompts-ar.mjs";

export const PROMPTS_PATH = "/prompts";
export const PROMPT_LANGUAGES = ["en", "ar"];
export const PROMPTS_UPDATED = "2026-11-30";

const RULES = [
  "Rules for your answer:",
  "- One numbered list of {count} steps, in the order they should happen.",
  "- One line per step, under 15 words, starting with a verb.",
  "- No sub-points, no introduction and no summary.",
  "- After the list, add one line with this link, filled in with a short title and your steps: [Open as a checklist](https://zavqera.com/make?title=TITLE&steps=STEP|STEP|STEP). Write + for spaces and leave out &, # and brackets.",
  "- Answer in the language I used for the details above.",
].join("\n");

/** The rules every prompt ends with, for a list of `count` steps, in the prompt's language. */
export function promptRules(count, lang = "en") {
  return (lang === "ar" ? RULES_AR : RULES).replace("{count}", count);
}

export const PROMPTS_CHROME = {
  hubTitle: "Free ChatGPT prompts that turn into checklists",
  hubMetaTitle: "Free ChatGPT and Claude prompts for business plans and checklists · Zavqera",
  hubDescription: "Copy-and-paste prompts for ChatGPT and Claude that return a clean step-by-step plan, then turn the answer into a checklist with owners, due dates and proof. Free, no account.",
  hubLead: "Ready-made prompts for the plans small teams write most often. Fill in your details, open the prompt in ChatGPT or Claude, then paste the answer into ZAVQERA: every line becomes a step you can give an owner, a due date and proof.",
  crumb: "Prompts",
  fillTitle: "1. Fill in your details",
  fillHint: "Leave a field empty and the prompt keeps a [placeholder] you can fill in later.",
  promptTitle: "2. Copy the prompt, or open it in your assistant",
  copy: "Copy prompt",
  copied: "Copied",
  openChatGPT: "Open in ChatGPT",
  openClaude: "Open in Claude",
  openNote: "Opens a new chat with the prompt already written. Using Gemini, Copilot, Perplexity or another assistant? Copy the prompt into it. Nothing is sent to ZAVQERA. The prompt also asks for a link that opens the answer here as a checklist; delete that line if you do not want it.",
  pasteTitle: "3. Open the link in the answer, or paste the answer here",
  pasteLead: "Each line becomes a step. No AI on our side, no account needed to see it.",
  exampleTitle: "Example of the answer you get",
  exampleLead: "Written the way an assistant answers this prompt. Yours will follow your details.",
  exampleButton: "Turn this example into a checklist",
  whyTitle: "Why this prompt works",
  why: [
    "It asks for one numbered list in order, so the plan reads as steps, not as an essay.",
    "Short lines that start with a verb become clear tasks someone can own.",
    "No sub-points or summary means nothing gets lost when you paste it.",
  ],
  relatedChecklist: "Ready-made checklist",
  morePrompts: "More prompts",
  extension: "Get the free browser extension: a “Turn into checklist” button under every ChatGPT, Claude and Gemini answer",
  updated: "Updated",
  updatedOn: "30 November 2026",
  disclaimer: "Assistants can be wrong or out of date. Check permits, laws, taxes and prices with the official source before you act.",
};

export const prompts = [
  {
    slug: "restaurant-opening-plan",
    title: "ChatGPT prompt: plan a restaurant opening",
    metaTitle: "ChatGPT prompt to plan a restaurant opening (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that returns a step-by-step restaurant opening plan, with the permits for your city, then turns it into a checklist your team can work through.",
    intro: "From lease to opening night, a restaurant opening is a few hundred small jobs in the right order. This prompt gets ChatGPT or Claude to write that order for your restaurant, your city and your date.",
    role: "Act as an experienced restaurant opening consultant.",
    situation: "I am opening a {kind} in {place} with about {seats} seats. My budget is {budget} and I want to open by {date}.",
    task: "Write my plan from today to opening day. Include the permits, inspections and registrations that apply where I am, and name the office for each.",
    count: "15 to 25",
    fields: [
      { key: "kind", label: "Type of restaurant", example: "small Lebanese restaurant" },
      { key: "place", label: "City and country", example: "Oslo, Norway" },
      { key: "seats", label: "Seats", example: "40" },
      { key: "budget", label: "Budget", example: "1.5 million NOK" },
      { key: "date", label: "Opening date", example: "1 May" },
    ],
    example: {
      lead: "Here is your plan from today to opening day:",
      steps: [
        "Write a one-page budget covering rent, fit-out, equipment and three months of costs",
        "Register the company and get an organisation number",
        "Shortlist three locations and check each is zoned for a restaurant",
        "Sign the lease after the municipality confirms the use is allowed",
        "Apply for the serving licence at the municipality",
        "Register the business with the food safety authority",
        "Hire a fit-out contractor and agree a finish date in writing",
        "Order kitchen equipment with delivery two weeks before opening",
        "Write the menu and cost every dish",
        "Choose suppliers and open accounts with them",
        "Set up the till system and card payments",
        "Hire and train the kitchen and floor team",
        "Write the food safety plan and cleaning schedule",
        "Pass the fire safety check for the premises",
        "Run two soft openings for friends and neighbours",
        "Open, and review sales and reviews after two weeks",
      ],
      outro: "Would you like a week-by-week timeline as well?",
    },
    checklist: "restaurant-opening-closing-checklist",
  },
  {
    slug: "online-store-launch-plan",
    title: "ChatGPT prompt: plan an online store launch",
    metaTitle: "ChatGPT prompt to plan an online store launch (copy and paste) · Zavqera",
    description: "A free prompt that gets ChatGPT or Claude to write the launch plan for your online shop, from products and payments to the first orders, then turns it into a checklist.",
    intro: "Launching a shop online is easy to start and easy to leave half done. This prompt asks for the whole path, in order, for what you sell and where you sell it.",
    role: "Act as an e-commerce launch manager.",
    situation: "I am launching an online store selling {product} to customers in {market}. I will use {platform}, my budget is {budget}, and I want to launch by {date}.",
    task: "Write my launch plan from today until the first 20 orders are shipped, including payments, shipping, returns, taxes and the legal pages my market requires.",
    count: "15 to 20",
    fields: [
      { key: "product", label: "What you sell", example: "handmade ceramics" },
      { key: "market", label: "Where your customers are", example: "Norway and Sweden" },
      { key: "platform", label: "Shop platform", example: "Shopify" },
      { key: "budget", label: "Budget", example: "20,000 NOK" },
      { key: "date", label: "Launch date", example: "15 March" },
    ],
    example: {
      lead: "Here is a launch plan for your online store:",
      steps: [
        "Pick the first 12 products and photograph each on a plain background",
        "Register for VAT if your expected sales pass the threshold",
        "Set up the shop and choose a simple, fast theme",
        "Write product pages with size, material, price and delivery time",
        "Connect card payments and test a real purchase",
        "Agree shipping rates with one carrier for each country",
        "Write the terms of sale, returns policy and privacy policy",
        "Set up order confirmation and shipping emails",
        "Buy packaging and pack three test orders",
        "Ask ten friends to place test orders and report problems",
        "Fix everything the test orders found",
        "Announce the launch to your mailing list and social accounts",
        "Open the shop",
        "Ship every order within two working days",
        "Ask the first customers for a review",
      ],
      outro: "Let me know if you want ideas for the launch announcement!",
    },
    checklist: "website-launch-checklist",
  },
  {
    slug: "employee-onboarding-plan",
    title: "ChatGPT prompt: employee onboarding plan",
    metaTitle: "ChatGPT prompt for an employee onboarding plan (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that writes a first-30-days onboarding plan for a new hire in your role and country, ready to turn into a checklist with owners.",
    intro: "A good first month does not happen by accident: accounts, equipment, paperwork, introductions and a first real piece of work all need someone to own them. This prompt writes that plan for the role you are hiring.",
    role: "Act as an HR manager at a small company.",
    situation: "A new {role} joins our team of {size} people in {place} on {date}. They will report to {manager}.",
    task: "Write the onboarding plan from one week before their first day to the end of their first 30 days, including the contracts, tax and payroll steps required where we are.",
    count: "15 to 20",
    fields: [
      { key: "role", label: "Role", example: "customer support specialist" },
      { key: "size", label: "Team size", example: "12" },
      { key: "place", label: "Country", example: "Norway" },
      { key: "date", label: "Start date", example: "3 February" },
      { key: "manager", label: "Manager", example: "the head of support" },
    ],
    example: {
      lead: "Here is a 30-day onboarding plan:",
      steps: [
        "Send the signed employment contract and get it countersigned",
        "Collect tax and bank details and add them to payroll",
        "Order the laptop and phone so they arrive before day one",
        "Create the email account and access to the tools they need",
        "Choose a buddy who answers everyday questions",
        "Send a welcome email with the day-one schedule",
        "Walk them through the office, safety routines and team on day one",
        "Review the role, goals and how success is measured",
        "Book short introductions with each person they will work with",
        "Give them a first small task they can finish in week one",
        "Let them shadow a colleague for three days",
        "Hold a check-in at the end of week one",
        "Agree three goals for the first 90 days",
        "Ask for their feedback on the onboarding after 30 days",
        "Confirm the end of any probation period in writing",
      ],
      outro: "I hope this helps your new hire settle in quickly!",
    },
    checklist: "employee-onboarding-checklist",
  },
  {
    slug: "client-onboarding-plan",
    title: "ChatGPT prompt: client onboarding plan",
    metaTitle: "ChatGPT prompt for a client onboarding plan (copy and paste) · Zavqera",
    description: "A free prompt that gets ChatGPT or Claude to write the onboarding plan for a new client at your agency or practice, from signed contract to first delivery.",
    intro: "The first two weeks with a new client decide how the rest goes. This prompt writes the steps from signed contract to first delivery for your kind of work.",
    role: "Act as an account manager at a {business}.",
    situation: "We just signed {client}, a {clientkind}, for {service}. Our first delivery is due on {date}.",
    task: "Write our client onboarding plan from the signed contract to the first delivery, including access, billing, kick-off and how we report progress.",
    count: "12 to 18",
    fields: [
      { key: "business", label: "Your business", example: "small marketing agency" },
      { key: "client", label: "Client", example: "a new client" },
      { key: "clientkind", label: "Kind of client", example: "local chain of three cafés" },
      { key: "service", label: "What you deliver", example: "monthly social media and ads" },
      { key: "date", label: "First delivery", example: "the 15th" },
    ],
    example: {
      lead: "Here is a client onboarding plan:",
      steps: [
        "Send the signed contract and first invoice",
        "Create the client folder and project in your tools",
        "Send the onboarding questionnaire",
        "Request access to their social accounts and ad accounts",
        "Book the kick-off meeting with the decision makers",
        "Agree goals, budget and how results are measured",
        "Confirm who approves content on their side",
        "Collect logos, photos and brand guidelines",
        "Audit their current accounts and share the findings",
        "Draft the first month's content calendar",
        "Get the calendar approved in writing",
        "Set up the monthly report template",
        "Deliver the first month's content on time",
        "Hold a 30-day review and adjust the plan",
      ],
      outro: "Want me to draft the onboarding questionnaire too?",
    },
    checklist: "client-onboarding-checklist",
  },
  {
    slug: "month-end-close-plan",
    title: "ChatGPT prompt: month-end close plan",
    metaTitle: "ChatGPT prompt for a month-end close checklist (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that writes the month-end close for your business and accounting system, in the order the work is done, ready to become a checklist.",
    intro: "Month-end close is the same list every month, which is exactly why steps get skipped. This prompt writes your close in order, for your system and your country.",
    role: "Act as an experienced bookkeeper.",
    situation: "I close the books each month for {business} in {place}. We use {system} and have about {invoices} sales invoices a month.",
    task: "Write the month-end close in the order the work is done, including the VAT and payroll deadlines that apply where we are.",
    count: "12 to 18",
    fields: [
      { key: "business", label: "Business", example: "a small consulting firm" },
      { key: "place", label: "Country", example: "Norway" },
      { key: "system", label: "Accounting system", example: "Tripletex" },
      { key: "invoices", label: "Invoices a month", example: "60" },
    ],
    example: {
      lead: "Here is a month-end close checklist:",
      steps: [
        "Send all sales invoices for the month",
        "Import the bank statements for every account",
        "Match every bank transaction to a receipt or invoice",
        "Chase missing receipts from the team",
        "Record supplier invoices received after the month ended",
        "Run payroll and book the payroll journal",
        "Book accruals for costs not yet invoiced",
        "Book depreciation for the month",
        "Reconcile the bank accounts to the ledger",
        "Reconcile customer and supplier balances",
        "Review the profit and loss against last month",
        "Prepare the VAT figures if a return is due",
        "Lock the period in the accounting system",
        "Send the monthly report to the owner",
      ],
      outro: "Let me know if you want the VAT deadlines listed too.",
    },
    checklist: "month-end-close-checklist",
  },
  {
    slug: "small-business-launch-plan",
    title: "ChatGPT prompt: plan to start a small business",
    metaTitle: "ChatGPT prompt to plan starting a small business (copy and paste) · Zavqera",
    description: "A free prompt that gets ChatGPT or Claude to write the steps to start your small business in your country, from registration to first customer, then turns it into a checklist.",
    intro: "Starting a business means registrations, a bank account, taxes, insurance and a first customer, in roughly that order. This prompt writes the steps for your business and your country.",
    role: "Act as a small business advisor.",
    situation: "I want to start {business} in {place}, working {hours}. I expect about {revenue} in revenue in the first year.",
    task: "Write the steps from today to my first paying customer, including the registration, tax, insurance and bank steps required where I am, and the office for each.",
    count: "15 to 20",
    fields: [
      { key: "business", label: "Your business", example: "a bookkeeping service for small shops" },
      { key: "place", label: "City and country", example: "Bergen, Norway" },
      { key: "hours", label: "Full or part time", example: "part time next to my job" },
      { key: "revenue", label: "Expected first-year revenue", example: "300,000 NOK" },
    ],
    example: {
      lead: "Here are the steps to start your business:",
      steps: [
        "Write a one-page plan: service, customers, price and costs",
        "Choose the company form that fits your size and risk",
        "Register the company and get an organisation number",
        "Check whether you must register for VAT",
        "Open a business bank account",
        "Set up an accounting system and a receipts routine",
        "Check the insurance you need and buy it",
        "Write your standard price list and terms",
        "Create a simple website with contact details",
        "List ten potential customers you can contact this month",
        "Contact the ten and offer a short first meeting",
        "Send your first offer",
        "Deliver the first job and send the invoice",
        "Set aside money for tax every month",
      ],
      outro: "Good luck with your new business!",
    },
    checklist: null,
  },
  {
    slug: "company-event-plan",
    title: "ChatGPT prompt: plan a company event",
    metaTitle: "ChatGPT prompt to plan a company event (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that writes the plan for your company party, offsite or conference day, week by week, ready to share out as a checklist.",
    intro: "Events go wrong in the small things: a missed booking, a forgotten dietary need, nobody owning the speaker. This prompt writes every step for your event so each one can have a name on it.",
    role: "Act as an experienced event planner.",
    situation: "I am planning a {event} for {people} people in {place} on {date}. The budget is {budget}.",
    task: "Write the plan from today to the day after the event, including bookings, invitations, food, programme and follow-up.",
    count: "15 to 20",
    fields: [
      { key: "event", label: "Event", example: "summer party with a short talk" },
      { key: "people", label: "Guests", example: "60" },
      { key: "place", label: "City", example: "Oslo" },
      { key: "date", label: "Date", example: "14 June" },
      { key: "budget", label: "Budget", example: "90,000 NOK" },
    ],
    example: {
      lead: "Here is your event plan:",
      steps: [
        "Agree the goal, budget and guest list with management",
        "Shortlist three venues and visit two",
        "Book the venue and get the confirmation in writing",
        "Send a save-the-date to all guests",
        "Book catering and ask for a vegetarian and allergy-free option",
        "Book the speaker and agree the topic and length",
        "Send the invitation with a sign-up and dietary needs form",
        "Plan the programme minute by minute",
        "Book sound, microphone and a screen",
        "Send reminders one week and one day before",
        "Confirm final numbers with the venue and caterer",
        "Print name tags and a simple programme",
        "Run the event and keep the programme on time",
        "Send thank-you notes and a short feedback survey",
        "Pay all invoices and compare the cost with the budget",
      ],
      outro: "Would you like a sample invitation as well?",
    },
    checklist: null,
  },
  {
    slug: "website-launch-plan",
    title: "ChatGPT prompt: website launch plan",
    metaTitle: "ChatGPT prompt for a website launch checklist (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that writes the launch plan for a new or redesigned website, from content freeze to the checks after go-live.",
    intro: "A website launch is where content, design, tracking, redirects and legal pages all have to be right on the same day. This prompt writes the checks in order for your site.",
    role: "Act as a web project manager.",
    situation: "We are launching {site} built with {platform}. The site has about {pages} pages and goes live on {date}.",
    task: "Write the launch plan from content freeze to one week after go-live, including redirects, tracking, speed, accessibility and the legal pages required in {place}.",
    count: "15 to 20",
    fields: [
      { key: "site", label: "Website", example: "the redesigned company website" },
      { key: "platform", label: "Built with", example: "WordPress" },
      { key: "pages", label: "Pages", example: "40" },
      { key: "date", label: "Go-live date", example: "1 April" },
      { key: "place", label: "Country", example: "the EU" },
    ],
    example: {
      lead: "Here is a website launch checklist:",
      steps: [
        "Freeze content and get final sign-off on every page",
        "Map every old address to its new page",
        "Set up the redirects and test a sample",
        "Check every form sends to the right inbox",
        "Add the privacy policy and cookie consent",
        "Install analytics and check visits are counted",
        "Test the site on phones and the main browsers",
        "Run a speed test and fix the slowest pages",
        "Check headings, alt text and colour contrast",
        "Write page titles and descriptions for search",
        "Back up the old site",
        "Switch the domain to the new site",
        "Submit the sitemap to search engines",
        "Check for broken links the day after launch",
        "Review traffic and errors after one week",
      ],
      outro: "Let me know if you want a list of tools for each check.",
    },
    checklist: "website-launch-checklist",
  },
  {
    slug: "office-move-plan",
    title: "ChatGPT prompt: plan an office move",
    metaTitle: "ChatGPT prompt to plan an office move (copy and paste) · Zavqera",
    description: "A free prompt that gets ChatGPT or Claude to write the plan for moving your office, from notice on the old lease to the first week in the new one.",
    intro: "An office move touches the landlord, the internet provider, the movers, every desk and every address you have ever written down. This prompt writes the whole move in order.",
    role: "Act as an office manager who has run several office moves.",
    situation: "Our company of {people} people is moving from {from} to {to} on {date}.",
    task: "Write the plan from giving notice on the old office to the end of the first week in the new one, including internet, keys, address changes and handing back the old premises.",
    count: "15 to 20",
    fields: [
      { key: "people", label: "People", example: "25" },
      { key: "from", label: "Moving from", example: "our office in the city centre" },
      { key: "to", label: "Moving to", example: "a larger office near the station" },
      { key: "date", label: "Moving date", example: "the last weekend of August" },
    ],
    example: {
      lead: "Here is your office move plan:",
      steps: [
        "Give notice on the old lease in writing",
        "Sign the new lease and agree the handover date",
        "Order internet at the new office with installation a week early",
        "Draw the seating plan and share it with the team",
        "Book the movers and get a fixed price",
        "Order any new furniture with delivery before the move",
        "Ask everyone to label their things and clear their desk",
        "Move the servers and network equipment first",
        "Test internet, printers and access cards at the new office",
        "Move everything else on moving day",
        "Update the address on the website, invoices and registers",
        "Tell customers and suppliers the new address",
        "Clean the old office and hand back the keys",
        "Get the handover report signed by the landlord",
        "Ask the team what still does not work after one week",
      ],
      outro: "Would you like an email template for the address change?",
    },
    checklist: "move-in-move-out-inspection-checklist",
  },
  {
    slug: "first-hire-plan",
    title: "ChatGPT prompt: plan your first hire",
    metaTitle: "ChatGPT prompt to plan hiring your first employee (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that writes the steps to hire your first employee in your country, from job description to first payslip.",
    intro: "Hiring the first person means becoming an employer: contracts, payroll, tax, insurance and the law all arrive at once. This prompt writes those steps for your country and role.",
    role: "Act as an HR advisor for small businesses.",
    situation: "I run {business} in {place} and want to hire my first employee, a {role}, starting around {date}.",
    task: "Write the steps from job description to the first payslip, including employer registration, contract, payroll, tax, insurance and anything the law requires where I am.",
    count: "15 to 20",
    fields: [
      { key: "business", label: "Your business", example: "a small web design company" },
      { key: "place", label: "Country", example: "Norway" },
      { key: "role", label: "Role", example: "junior designer" },
      { key: "date", label: "Start date", example: "1 September" },
    ],
    example: {
      lead: "Here are the steps to hire your first employee:",
      steps: [
        "Write the job description, salary range and working hours",
        "Register the company as an employer",
        "Choose a payroll system or provider",
        "Buy the insurance employers must have",
        "Post the job and share it in your network",
        "Shortlist candidates and hold interviews",
        "Check references for your top candidate",
        "Make the offer and agree the start date",
        "Write and sign the employment contract",
        "Collect tax and bank details for payroll",
        "Prepare equipment and accounts for day one",
        "Plan the first two weeks of work",
        "Run the first payroll and report it",
        "Hold a check-in after the first month",
      ],
      outro: "Let me know if you want a sample job description.",
    },
    checklist: "employee-onboarding-checklist",
  },
  {
    slug: "product-launch-plan",
    title: "ChatGPT prompt: product launch plan",
    metaTitle: "ChatGPT prompt for a product launch plan (copy and paste) · Zavqera",
    description: "A free prompt that gets ChatGPT or Claude to write the launch plan for your product or feature, from positioning to the week after launch.",
    intro: "A launch is a lot of separate jobs that all have to land in the same week: the page, the announcement, support, pricing and the follow-up. This prompt writes them in order for your product.",
    role: "Act as a product marketing manager.",
    situation: "We are launching {product} for {audience}. The launch date is {date} and we can reach people through {channels}.",
    task: "Write the launch plan from today to one week after launch, including positioning, the launch page, announcements, support and how we measure results.",
    count: "15 to 20",
    fields: [
      { key: "product", label: "Product or feature", example: "a new booking feature" },
      { key: "audience", label: "Who it is for", example: "hair salons" },
      { key: "date", label: "Launch date", example: "10 March" },
      { key: "channels", label: "Channels", example: "our email list, Instagram and partners" },
    ],
    example: {
      lead: "Here is your product launch plan:",
      steps: [
        "Write one sentence on who it is for and what it solves",
        "Pick the one number that will show the launch worked",
        "Update the product page with the new feature",
        "Record a one-minute demo video",
        "Write the help article and train support",
        "Write the launch email to existing customers",
        "Prepare three social posts and the images for them",
        "Brief partners and send them the launch kit",
        "Test the feature end to end with a real customer",
        "Fix the issues the test found",
        "Send the launch email and publish the posts",
        "Answer every comment and question on launch day",
        "Send a follow-up to people who clicked but did not try it",
        "Review the launch number after one week",
      ],
      outro: "Would you like drafts of the launch email and posts?",
    },
    checklist: null,
  },
  {
    slug: "short-stay-rental-setup-plan",
    title: "ChatGPT prompt: set up a short-stay rental",
    metaTitle: "ChatGPT prompt to set up a short-stay rental (copy and paste) · Zavqera",
    description: "A free prompt for ChatGPT or Claude that writes the steps to set up a short-stay rental in your city, from rules and insurance to the first guest's checkout.",
    intro: "Before the first guest arrives there are rules to check, a place to furnish, photos, prices, cleaning and keys. This prompt writes those steps for your property and your city.",
    role: "Act as a short-stay rental manager.",
    situation: "I want to rent out {property} in {place} as a short-stay rental from {date}. It sleeps {guests} guests.",
    task: "Write the steps from today to the first guest's checkout, including the local rules, registration, tax and insurance that apply where I am.",
    count: "15 to 20",
    fields: [
      { key: "property", label: "Property", example: "a two-bedroom flat" },
      { key: "place", label: "City and country", example: "Lisbon, Portugal" },
      { key: "date", label: "First available date", example: "1 May" },
      { key: "guests", label: "Guests", example: "4" },
    ],
    example: {
      lead: "Here are the steps to set up your rental:",
      steps: [
        "Check the local rules for short-stay rentals and any licence needed",
        "Register the rental with the city if required",
        "Tell your insurer and update the policy",
        "Furnish the flat and buy two sets of linen per bed",
        "Install a key box or smart lock",
        "Take bright photos of every room",
        "Write the listing and house rules",
        "Set prices for weekdays, weekends and high season",
        "Find a cleaner and agree a turnover checklist",
        "Write the check-in guide with wifi and directions",
        "Open the calendar and accept the first booking",
        "Send the check-in guide two days before arrival",
        "Inspect the flat after the first checkout",
        "Ask the first guest for a review",
      ],
      outro: "Let me know if you want a template for the house rules.",
    },
    checklist: "short-stay-turnover-cleaning-checklist",
  },
];

for (const prompt of prompts) prompt.lang = "en";
for (const prompt of promptsAr) prompt.lang = "ar";

export const PROMPT_SLUGS = prompts.map((prompt) => prompt.slug);

/** The prompts written in one language. */
export function promptsIn(lang = "en") {
  return lang === "ar" ? promptsAr : lang === "en" ? prompts : [];
}

/** The page text around the prompts, in one language. */
export function promptChrome(lang = "en") {
  return lang === "ar" ? PROMPTS_CHROME_AR : PROMPTS_CHROME;
}

export function promptBySlug(slug, lang = "en") {
  return promptsIn(lang).find((prompt) => prompt.slug === slug) ?? null;
}

export function promptPath(slug, lang = "en") {
  const base = lang === "en" ? PROMPTS_PATH : `/${lang}${PROMPTS_PATH}`;
  return slug ? `${base}/${slug}` : base;
}

/** Every counted page: /prompts, /ar/prompts and each prompt in each language. */
export const PROMPT_ROUTES = PROMPT_LANGUAGES.flatMap((lang) => [promptPath(undefined, lang), ...promptsIn(lang).map((prompt) => promptPath(prompt.slug, lang))]);

/**
 * The full prompt with the visitor's details. An empty detail stays a
 * [placeholder], so the prompt still works and shows what to fill in.
 */
export function buildPrompt(prompt, values = {}) {
  const fill = (text) => text.replace(/\{(\w+)\}/g, (match, key) => {
    const field = prompt.fields.find((item) => item.key === key);
    if (!field) return match;
    const value = String(values[key] ?? "").trim();
    return value || `[${field.label.toLowerCase()}]`;
  });
  return [fill(prompt.role), "", fill(prompt.situation), "", fill(prompt.task), "", promptRules(prompt.count, prompt.lang)].join("\n");
}

/** "Plan a restaurant opening": the page title after "ChatGPT prompt:". */
export function promptName(prompt) {
  const name = prompt.title.split(": ").slice(1).join(": ") || prompt.title;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * The example as an assistant writes it, chatter included. With a heading,
 * as the "Turn this example into a checklist" button sends it, so the
 * checklist is named after the page rather than the assistant's lead-in.
 */
export function exampleAnswer(prompt, { heading = false } = {}) {
  const { lead, steps, outro } = prompt.example;
  const lines = [lead, "", ...steps.map((step, index) => `${index + 1}. ${step}`), "", outro];
  return (heading ? [`# ${promptName(prompt)}`, "", ...lines] : lines).join("\n");
}

const ASSISTANT_LIMIT = 4000;

/** Opens a new chat with the prompt written in, in ChatGPT or Claude. */
export function assistantUrl(assistant, text) {
  const query = encodeURIComponent(String(text).slice(0, ASSISTANT_LIMIT));
  return assistant === "claude" ? `https://claude.ai/new?q=${query}` : `https://chatgpt.com/?q=${query}`;
}
