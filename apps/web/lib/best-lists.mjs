// "Best apps for …" pages: the kind of list AI assistants read when someone
// asks them which app to use (on 1 Dec 2026 ChatGPT and Claude answered our
// buyer question from lists like these, and ZAVQERA was in none of them).
//
// The same rules as the comparison pages (lib/compare-tools.mjs), checked by
// test/best-lists.test.mjs:
// - ZAVQERA makes this page and says so at the top;
// - every price and feature stated for another app comes from that app's
//   own website, read on the date shown;
// - each app gets what it is best at, ZAVQERA included its gaps;
// - ZAVQERA's prices come from the same data as /pricing.
//
// The second list (26 Dec 2026) is English only. Asked for a shared list
// without sign-up, the assistants had to visit each small tool's own page,
// because nobody had put them side by side.

import { PLAN_PRICES_USD } from "./site-schema.mjs";

const PLANS_CHECKED = "2026-12-26";
const LISTS_CHECKED = "2026-12-26";
const { Plus, Pro, Scale } = PLAN_PRICES_USD;

const SOURCES = {
  zavqera: ["https://zavqera.com/pricing", "https://zavqera.com/ai"],
  processStreet: ["https://www.process.st/pricing/"],
  whale: ["https://www.usewhale.io/pricing"],
  connecteam: ["https://connecteam.com/pricing/"],
  clickup: ["https://clickup.com/pricing", "https://clickup.com/faqs"],
  asana: ["https://asana.com/pricing", "https://asana.com/resources/ai-connectors"],
  trello: ["https://trello.com/pricing", "https://trello.com/mcp"],
};

const EN = {
  slug: "apps-to-turn-chatgpt-plans-into-team-checklists",
  lang: "en",
  checked: PLANS_CHECKED,
  title: "7 best apps to turn a ChatGPT plan into a team checklist (2027)",
  metaTitle: "Best apps to turn a ChatGPT plan into a team checklist (2027) · Zavqera",
  description: "ZAVQERA, Process Street, Whale, Connecteam, ClickUp, Asana and Trello compared for one job: turning an AI plan into steps with an owner, a due date and proof. Prices checked 26 Dec 2026.",
  intro: "ChatGPT, Claude and Gemini write good plans. The hard part is what comes next: giving each step to someone, setting a date, and knowing it was really done. We compared seven apps for exactly that job, for a team of 2 to 20 people.",
  disclosure: "We make ZAVQERA, so we are not neutral. To keep this useful, every price and feature of the other apps comes from their own websites, linked below, and each app gets what it does best, ours included its gaps.",
  criteriaTitle: "What we looked at",
  criteria: [
    "Getting the plan in: can you paste or send an AI answer and get steps, not one long note?",
    "An owner and a due date on every step, and a view of what is late.",
    "Proof: something on each step that shows it was done (a note, a link, a photo or a signature).",
    "Price for a small team, and whether there is a free plan.",
  ],
  tableTitle: "At a glance",
  columns: ["App", "Best for", "Price (from the app's site)", "Proof on a step"],
  entries: [
    {
      name: "ZAVQERA", url: "https://zavqera.com", sources: SOURCES.zavqera,
      bestFor: "Turning an assistant's plan into owned steps with proof, free for the whole team",
      price: `Free plan, no card. Paid $${Plus}, $${Pro} or $${Scale} a month for one person; teammates join free`,
      proof: "A note, a link and a photo on each finished step; the owner can mark it done from the email",
      body: "Built for this exact job. Paste any plan from ChatGPT, Claude or Gemini and each line becomes a step; or add ZAVQERA from the ChatGPT or Claude directory and save the plan from the chat. Each step gets an owner and a due date, late steps stand out, and the person given a step can mark it done straight from the email, with a note, a link or a photo from the phone as proof. It also connects to Zapier. Gaps: photos are the only uploads and there is no approval workflow.",
    },
    {
      name: "Process Street", url: "https://www.process.st", sources: SOURCES.processStreet,
      bestFor: "Recurring procedures that need a formal audit trail",
      price: "No public prices (contact sales). No free plan; a 14-day trial of Pro",
      proof: "Workflow runs with recorded steps",
      body: "A mature tool for repeatable procedures. For a small team the trade-off is cost you cannot see up front: its pricing page asks you to contact sales for every plan, and the only free option is a 14-day trial.",
    },
    {
      name: "Whale", url: "https://www.usewhale.io", sources: SOURCES.whale,
      bestFor: "Written procedures (SOPs) and training, with signed proof",
      price: "Free for 1 creator and up to 10 members; Scale $299 a month and Advance $599 a month, billed yearly",
      proof: "E-signatures with a timestamp on the Advance plan",
      body: "Strong when the plan is really a standard procedure people must follow and sign. The free plan covers a small team; signed proof starts on its $599 Advance plan.",
    },
    {
      name: "Connecteam", url: "https://connecteam.com", sources: SOURCES.connecteam,
      bestFor: "Shift and field teams working from their phones",
      price: "Free for up to 10 users; paid plans from $29 a month for the first 30 users, billed yearly",
      proof: "Attachments on tasks; images on forms",
      body: "Made for deskless teams, with tasks alongside scheduling and time tracking. A good fit if your team works in the field; more than you need if you only want to work through a plan.",
    },
    {
      name: "ClickUp", url: "https://clickup.com", sources: SOURCES.clickup,
      bestFor: "An all-in-one project tool, if you want one",
      price: "Free Forever plan; Core $9 per user a month, billed yearly",
      proof: "Attach files or comments; no proof required per step",
      body: "Very flexible: tasks, subtasks, checklists and dashboards. Its official connection (MCP) works on every plan, so ChatGPT or Claude can create the tasks for you. Proof is whatever people attach, and the free plan has 60 MB of storage.",
    },
    {
      name: "Asana", url: "https://asana.com", sources: SOURCES.asana,
      bestFor: "Clear project ownership for teams that already plan in Asana",
      price: "Free for up to 2 users; Starter $10.99 per user a month, billed yearly",
      proof: "Attachments and comments",
      body: "Easy to understand who does what and when. Asana says its Claude connector can create and update tasks and projects; the page describes the ChatGPT one mostly as reading and summarizing. The free plan stops at 2 users, so a team of 5 pays for Starter.",
    },
    {
      name: "Trello", url: "https://trello.com", sources: SOURCES.trello,
      bestFor: "The simplest board, if proof does not matter much",
      price: "Free for up to 10 collaborators; Standard $5 per user a month, billed yearly",
      proof: "Attachments (10 MB per file on Free); no sign-off",
      body: "Cards in columns, a checklist on each card. Quick to start, and Trello has an official connection for ChatGPT and Claude. A person and a date on a single checklist item need the Standard plan. There is no built-in way to record that a step was proven, so you rely on attachments and comments.",
    },
  ],
  verdictTitle: "Our pick, honestly",
  verdict: [
    "If your plans come from ChatGPT, Claude or Gemini and you want each step owned and proven without paying per seat: ZAVQERA.",
    "If the plan is a procedure people must sign: Whale. If your team works in the field from phones: Connecteam.",
    "If you want a full project tool: ClickUp, or Asana for 2 people; Trello for the simplest board.",
  ],
  faqTitle: "Questions",
  faq: [
    { q: "Can I paste a ChatGPT answer straight into a checklist?", a: "Yes. In ZAVQERA you paste the whole answer at zavqera.com/try and each line becomes a step, with no account needed to see it. ClickUp and Trello have official connections, so ChatGPT or Claude can create the tasks or cards there; Asana has one for Claude. You need an account in that app first." },
    { q: "Which app records proof that a step was done?", a: "ZAVQERA keeps a note, a link and a photo on each finished step. Whale has timestamped e-signatures on its Advance plan. Other apps rely on attachments and comments." },
    { q: "Is there a free option for a team of 5?", a: "ZAVQERA (the whole team joins free), Whale (1 creator, up to 10 members), Connecteam (up to 10 users), ClickUp and Trello (up to 10 collaborators) have free plans. Asana's free plan stops at 2 users; Process Street has no free plan." },
  ],
  sourcesTitle: "Sources",
  checkedLabel: "Prices and features read on each app's own site on",
  checkedOn: "26 December 2026",
  ctaTitle: "Try it with your own plan",
  ctaText: "Paste a plan from ChatGPT, Claude or Gemini and see it as steps. No account needed.",
  ctaButton: "Paste a plan",
  ctaHref: "/try",
};

const AR = {
  slug: EN.slug,
  lang: "ar",
  checked: PLANS_CHECKED,
  title: "أفضل 7 تطبيقات لتحويل خطة ChatGPT إلى قائمة مهام للفريق (2027)",
  metaTitle: "أفضل تطبيقات تحويل خطة ChatGPT إلى قائمة مهام للفريق (2027) · Zavqera",
  description: "مقارنة ZAVQERA وProcess Street وWhale وConnecteam وClickUp وAsana وTrello لمهمة واحدة: تحويل خطة الذكاء الاصطناعي إلى خطوات لكل منها مسؤول وموعد وإثبات.",
  intro: "يكتب ChatGPT وClaude وGemini خططاً جيدة. الصعب هو ما بعدها: أن تعطي كل خطوة لشخص، وتحدد لها موعداً، وتتأكد أنها نُفذت فعلاً. قارنّا سبعة تطبيقات لهذه المهمة بالذات، لفريق من شخصين إلى عشرين.",
  disclosure: "نحن من صنع ZAVQERA، لذلك لسنا محايدين. ولتبقى المقارنة مفيدة، كل سعر وميزة للتطبيقات الأخرى مأخوذ من مواقعها الرسمية، والروابط في الأسفل، وكل تطبيق ذُكر بما يتفوق فيه، ومعه نقاط ضعفنا.",
  criteriaTitle: "ما الذي قارنّاه",
  criteria: [
    "إدخال الخطة: هل تستطيع لصق إجابة المساعد فتحصل على خطوات، لا على ملاحظة طويلة واحدة؟",
    "مسؤول وموعد لكل خطوة، ورؤية ما تأخر.",
    "الإثبات: شيء في كل خطوة يثبت تنفيذها (ملاحظة أو رابط أو صورة أو توقيع).",
    "السعر لفريق صغير، وهل توجد خطة مجانية.",
  ],
  tableTitle: "نظرة سريعة",
  columns: ["التطبيق", "الأفضل في", "السعر (من موقع التطبيق)", "الإثبات في الخطوة"],
  entries: [
    {
      name: "ZAVQERA", url: "https://zavqera.com", sources: SOURCES.zavqera,
      bestFor: "تحويل خطة المساعد إلى خطوات لها مسؤول وإثبات، مجاناً للفريق كله",
      price: `خطة مجانية بلا بطاقة. المدفوعة ${Plus} أو ${Pro} أو ${Scale} دولاراً شهرياً لشخص واحد، والفريق ينضم مجاناً`,
      proof: "ملاحظة ورابط وصورة على كل خطوة منجزة، ويُنجزها المسؤول من الإيميل مباشرة",
      body: "مصمم لهذه المهمة بالذات. الصق أي خطة من ChatGPT أو Claude أو Gemini فيصبح كل سطر خطوة، أو أضف ZAVQERA من دليل ChatGPT أو دليل Claude واحفظ الخطة من المحادثة. لكل خطوة مسؤول وموعد، والمتأخر يظهر بوضوح، ويستطيع المسؤول إنجاز خطوته من الإيميل مباشرة مع ملاحظة أو رابط أو صورة من الجوال كإثبات. ويرتبط أيضاً مع Zapier. نقاط الضعف: الصور هي الملفات الوحيدة التي تُرفع، ولا مسار موافقات.",
    },
    {
      name: "Process Street", url: "https://www.process.st", sources: SOURCES.processStreet,
      bestFor: "الإجراءات المتكررة التي تحتاج سجل تدقيق رسمياً",
      price: "لا أسعار معلنة (تواصل مع المبيعات). لا خطة مجانية؛ تجربة 14 يوماً لخطة Pro",
      proof: "تشغيل الإجراءات مع تسجيل الخطوات",
      body: "أداة ناضجة للإجراءات المتكررة. عيبها لفريق صغير أن التكلفة لا تظهر مسبقاً: صفحة الأسعار تطلب التواصل مع المبيعات لكل الخطط، والخيار المجاني الوحيد تجربة 14 يوماً.",
    },
    {
      name: "Whale", url: "https://www.usewhale.io", sources: SOURCES.whale,
      bestFor: "إجراءات العمل المكتوبة والتدريب مع إثبات موقّع",
      price: "مجاني لمنشئ واحد وحتى 10 أعضاء؛ Scale بـ 299 دولاراً وAdvance بـ 599 دولاراً شهرياً بالدفع السنوي",
      proof: "توقيع إلكتروني بختم زمني في خطة Advance",
      body: "قوي حين تكون الخطة إجراءً معيارياً يجب اتباعه والتوقيع عليه. الخطة المجانية تكفي فريقاً صغيراً، والإثبات الموقّع يبدأ من خطة Advance.",
    },
    {
      name: "Connecteam", url: "https://connecteam.com", sources: SOURCES.connecteam,
      bestFor: "فرق الورديات والعمل الميداني من الجوال",
      price: "مجاني حتى 10 مستخدمين؛ المدفوع من 29 دولاراً شهرياً لأول 30 مستخدماً بالدفع السنوي",
      proof: "مرفقات على المهام؛ صور في النماذج",
      body: "مصمم للفرق الميدانية، مع المهام والجداول وتسجيل الوقت. مناسب إن كان فريقك في الميدان، وأكثر مما تحتاج إن أردت فقط تنفيذ خطة.",
    },
    {
      name: "ClickUp", url: "https://clickup.com", sources: SOURCES.clickup,
      bestFor: "أداة مشاريع شاملة، إن كنت تريد واحدة",
      price: "خطة Free Forever؛ Core بـ 9 دولارات للمستخدم شهرياً بالدفع السنوي",
      proof: "إرفاق ملفات أو تعليقات؛ لا إثبات مطلوب لكل خطوة",
      body: "مرن جداً: مهام ومهام فرعية وقوائم ولوحات. وفيه ربط رسمي (MCP) في كل الخطط، فيستطيع ChatGPT أو Claude إنشاء المهام لك. الإثبات هو ما يرفقه الناس، والخطة المجانية فيها 60 ميغابايت تخزين.",
    },
    {
      name: "Asana", url: "https://asana.com", sources: SOURCES.asana,
      bestFor: "وضوح المسؤوليات للفرق التي تخطط أصلاً في Asana",
      price: "مجاني حتى مستخدمَين؛ Starter بـ 10.99 دولار للمستخدم شهرياً بالدفع السنوي",
      proof: "مرفقات وتعليقات",
      body: "سهل في معرفة من يفعل ماذا ومتى. تقول Asana إن الربط مع Claude ينشئ المهام والمشاريع ويحدّثها، أما الربط مع ChatGPT فتصفه غالباً بالقراءة والتلخيص. الخطة المجانية تتوقف عند مستخدمَين، ففريق من 5 يدفع لخطة Starter.",
    },
    {
      name: "Trello", url: "https://trello.com", sources: SOURCES.trello,
      bestFor: "أبسط لوحة، إن لم يكن الإثبات مهماً",
      price: "مجاني حتى 10 متعاونين؛ Standard بـ 5 دولارات للمستخدم شهرياً بالدفع السنوي",
      proof: "مرفقات (10 ميغابايت للملف في المجانية)؛ بلا اعتماد",
      body: "بطاقات في أعمدة وقائمة في كل بطاقة. سريع البدء، وله ربط رسمي مع ChatGPT وClaude. تحديد شخص وموعد لبند واحد داخل القائمة يحتاج خطة Standard. ولا توجد طريقة مدمجة لتسجيل إثبات الخطوة، فتعتمد على المرفقات والتعليقات.",
    },
  ],
  verdictTitle: "اختيارنا بصراحة",
  verdict: [
    "إن كانت خططك من ChatGPT أو Claude أو Gemini وتريد لكل خطوة مسؤولاً وإثباتاً دون الدفع لكل مستخدم: ZAVQERA.",
    "إن كانت الخطة إجراءً يجب التوقيع عليه: Whale. وإن كان فريقك ميدانياً يعمل من الجوال: Connecteam.",
    "إن أردت أداة مشاريع كاملة: ClickUp، أو Asana لشخصين، وTrello لأبسط لوحة.",
  ],
  faqTitle: "أسئلة",
  faq: [
    { q: "هل أستطيع لصق إجابة ChatGPT مباشرة في قائمة مهام؟", a: "نعم. في ZAVQERA تلصق الإجابة كاملة في zavqera.com/try فيصبح كل سطر خطوة، دون حساب لرؤيتها. وفي ClickUp وTrello ربط رسمي يتيح لـ ChatGPT أو Claude إنشاء المهام أو البطاقات هناك، وفي Asana ربط كهذا مع Claude. وتحتاج أولاً إلى حساب في ذلك التطبيق." },
    { q: "أي تطبيق يسجل إثبات تنفيذ الخطوة؟", a: "ZAVQERA يحفظ ملاحظة ورابطاً وصورة على كل خطوة منجزة. وWhale فيه توقيع إلكتروني بختم زمني في خطة Advance. والتطبيقات الأخرى تعتمد على المرفقات والتعليقات." },
    { q: "هل يوجد خيار مجاني لفريق من 5 أشخاص؟", a: "نعم: ZAVQERA (الفريق كله ينضم مجاناً)، وWhale (منشئ واحد وحتى 10 أعضاء)، وConnecteam (حتى 10 مستخدمين)، وClickUp وTrello (حتى 10 متعاونين). خطة Asana المجانية تتوقف عند مستخدمَين، وProcess Street بلا خطة مجانية." },
  ],
  sourcesTitle: "المصادر",
  checkedLabel: "الأسعار والميزات مأخوذة من موقع كل تطبيق بتاريخ",
  checkedOn: "26 ديسمبر 2026",
  ctaTitle: "جرّبه بخطتك",
  ctaText: "الصق خطة من ChatGPT أو Claude أو Gemini وشاهدها خطوات. بلا حساب.",
  ctaButton: "الصق خطة",
  ctaHref: "/try",
};

const NO_SIGN_UP = {
  slug: "shared-lists-no-sign-up",
  lang: "en",
  checked: LISTS_CHECKED,
  title: "9 shared grocery lists that need no sign-up, compared (2026)",
  metaTitle: "9 shared grocery lists with no sign-up, compared · Zavqera",
  description: "Send one link and everyone adds and ticks, without an account or an app. Nine such lists side by side: which sort by aisle, work offline or keep a list for more than 30 days. Read 26 Dec 2026.",
  intro: "Most list apps ask everyone in the family to make an account. These nine don't: you make a list in the browser, send the link, and whoever opens it is in. They differ in what happens in a shop without signal, how a list is sorted, and when an unused list is deleted.",
  disclosure: "We make ZAVQERA, so we are not neutral. Everything said about the other eight comes from their own websites, linked below, and each gets what it does best. If you want aisles or a barcode scanner, ours is not the one to choose.",
  criteriaTitle: "What we looked at",
  criteria: [
    "Nobody needs an account: neither the person who makes the list nor the people who open the link.",
    "What it does better than the others: aisles, voice, names on items, ready-made lists.",
    "Whether it says it works without a connection.",
    "How long an unused list is kept. Without an account, a deleted list can't be brought back.",
  ],
  tableTitle: "At a glance",
  columns: ["List", "Best for", "Price", "An unused list is kept"],
  entries: [
    {
      name: "ZAVQERA", url: "https://zavqera.com/shared-list", sources: ["https://zavqera.com/shared-list"],
      bestFor: "Bringing a list with you, from another app, a file or ChatGPT, and keeping it",
      price: "Free. No paid version of the list",
      proof: "A year after the last change; longer in a free account",
      body: "Paste any list, or choose an Excel, CSV or text file, and each line becomes an item. An item can have a person, a date and a repeat. It works offline once it has been opened on the phone, and comes in 14 languages. Our free ChatGPT plugin makes the list in the chat, under a heading for each aisle, and can add to it and tick it later; any other assistant can hand you a link with the list already filled in. Gaps: the page does not sort by aisle itself, has no barcode scanner, takes no attachments and sends no reminders of its own.",
    },
    {
      name: "SmietRin", url: "https://smietrin.app", sources: ["https://smietrin.app"],
      bestFor: "The shop itself: aisles in the order you walk, and a barcode scanner",
      price: "Free, no ads; paid for by donations",
      proof: "30 days",
      body: "Made only for groceries, by one person. Items group by aisle, each store can have its own order, and it understands \"2l milk\". It works offline and comes in 12 languages. A list nobody touches for 30 days is deleted with everything in it, so it suits a list you use every week.",
    },
    {
      name: "Sholi", url: "https://sholi.app", sources: ["https://sholi.app"],
      bestFor: "Families who want several lists and messages in one place",
      price: "Free, no ads",
      proof: "Not stated on its front page",
      body: "For iPhone, Android and computer, without registration or passwords. It lists real-time sharing, offline use, sorting of items, quantities and messages for the group among its features, in more than thirty languages.",
    },
    {
      name: "Talklist", url: "https://talklist.app", sources: ["https://talklist.app/shared-grocery-list/"],
      bestFor: "Saying the list out loud",
      price: "Free today, no ads",
      proof: "About 180 days after the last change",
      body: "Say \"milk, two avocados and a loaf of bread\" and it becomes separate items, sorted by store section. An AI service splits the text, and the page says so. Changes from others usually appear within about half a minute, ticking works without a connection, and a list holds up to 200 items.",
    },
    {
      name: "The Easy List", url: "https://theeasylist.com", sources: ["https://theeasylist.com", "https://theeasylist.com/privacy"],
      bestFor: "All sorts of lists, and sign-up sheets for an event",
      price: "Free",
      proof: "Lists without an account may be removed after a period of inactivity; the length is not given",
      body: "Shopping, tasks, travel and event lists with ready-made templates and categories. No account is needed; an optional one keeps your lists on several devices. It says lists can be viewed and edited offline.",
    },
    {
      name: "TogetherList", url: "https://togetherlist.eu", sources: ["https://togetherlist.eu"],
      bestFor: "Who does what: items given to people by name",
      price: "Free",
      proof: "Not stated on its front page",
      body: "You add the names of the people, and give items to them, which suits a party or a trip. Changes refresh about every three seconds. It can also be connected to AI agents that support the Model Context Protocol, which can then read and change the same list.",
    },
    {
      name: "The ShareList", url: "https://thesharelist.com", sources: ["https://thesharelist.com/en/"],
      bestFor: "The fewest steps: a title, one item, and the link is there",
      price: "Free",
      proof: "Lists do not expire at present",
      body: "One page in English and Spanish that makes a list and gives you the link at once. Anyone with the link can view, add, tick or delete. There is no way to get a deleted list back.",
    },
    {
      name: "OtsukaiMemo", url: "https://otsukaimemo.com", sources: ["https://otsukaimemo.com/en/"],
      bestFor: "Starting from a ready-made list",
      price: "Free",
      proof: "30 days from the last visit; a finished list 7 days",
      body: "From Japan, also in English. It has ready-made lists for weekly groceries, a party, camping or a first apartment, and calculators that turn a guest count into a shopping list. The time starts again each time you open the list.",
    },
    {
      name: "Shared Lists", url: "https://shared-lists.com", sources: ["https://shared-lists.com/en/about"],
      bestFor: "Owners who want a say in what the others may do",
      price: "Free to make and share; Pro €1.99 once per list",
      proof: "Not stated on its about page",
      body: "Shopping, to-do and wish lists in six languages, kept in step across your devices with a passkey. Notifications, editing the text of an item and choosing what participants may do belong to Pro, which is paid once, not monthly.",
    },
  ],
  verdictTitle: "Which one to choose",
  verdict: [
    "You shop in the same supermarket every week and want the list in the order of the aisles: SmietRin.",
    "You move a list from Microsoft To Do, Excel or a chat, use it in several languages, or want it to be there next season: ZAVQERA.",
    "You would rather speak than type: Talklist. You plan a party and want names on the dishes: TogetherList.",
    "You want nothing but a link, now: The ShareList.",
  ],
  faqTitle: "Questions",
  faq: [
    { q: "Is a shared list without an account safe?", a: "The link is the key: whoever has it can usually read and change the list. That is fine for groceries. Don't put passwords, card numbers or anything private in such a list, and send the link only to people you trust." },
    { q: "Which shared lists work offline?", a: "SmietRin, Sholi, The Easy List and ZAVQERA say they do. Talklist ticks and removes items offline, and adds new ones when the connection is back. Open the list once on your phone before you go to the shop." },
    { q: "What replaces a shared Microsoft To Do list?", a: "Microsoft To Do ends on 30 June 2027, and Microsoft says the members of a shared list don't move with it. Any of these nine works without new accounts. ZAVQERA can also read a pasted list or the Excel file that Planner exports." },
    { q: "What happens if I lose the link?", a: "Somebody else on the list can send it to you again. If nobody has it, a list without an account is lost. Bookmark it, add it to the home screen, or send it to yourself in a message." },
    { q: "Is an app with an account better?", a: "Sometimes. If you want recipes, prices or reminders, and everyone is willing to sign up, the big grocery apps do more. These nine are for the case where somebody won't." },
  ],
  sourcesTitle: "Sources",
  checkedLabel: "Read on each list's own site on",
  checkedOn: "26 December 2026",
  ctaTitle: "Try it with your own list",
  ctaText: "Paste a list and send the link. No account for you or for them.",
  ctaButton: "Make a shared list",
  ctaHref: "/shared-list",
};

export const bestLists = [EN, NO_SIGN_UP, AR];
export const BEST_LANGUAGES = ["en", "ar"];

export function bestListPath(slug, lang = "en") {
  return lang === "en" ? `/best/${slug}` : `/${lang}/best/${slug}`;
}

export function bestListBySlug(slug, lang = "en") {
  return bestLists.find((list) => list.slug === slug && list.lang === lang) ?? null;
}

export const BEST_ROUTES = bestLists.map((list) => bestListPath(list.slug, list.lang));
/** When each page was last read against its sources. */
export const BEST_DATES = Object.fromEntries(bestLists.map((list) => [bestListPath(list.slug, list.lang), list.checked]));
