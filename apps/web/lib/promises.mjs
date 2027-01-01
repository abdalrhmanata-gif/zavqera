// The Promise Tracker at /promises: dated public delivery promises from
// well-known companies, and what happened to each one.
//
// Rules (also enforced in test/promises.test.mjs):
// - every promise has an explicit date or period, said publicly by the company
//   or its leader, and at least two sources;
// - the status is a fact with a source, never an opinion;
// - companies and products only: no politicians, no governments;
// - "due" is the last day of the promised period (ISO), so counters are
//   computed, never typed by hand.

export const PROMISES_CHECKED = "2027-01-01";

export const PROMISE_STATUSES = ["on_time", "late_delivered", "late", "missed", "cancelled", "open"];

/** @type {import("./promises.d.mts").TrackedPromise[]} */
export const trackedPromises = [
  {
    id: "gta-6",
    company: "Rockstar Games",
    title: "Grand Theft Auto VI release",
    promised: "2025, as shown in the first trailer (December 2023)",
    due: "2025-12-31",
    status: "late_delivered",
    outcome: "Released 19 November 2026, after two delays (to 26 May 2026, then to 19 November 2026).",
    outcomeDate: "2026-11-19",
    note: "Take-Two estimated $3.79 billion in first-day retail sales. Late, then finished: the biggest entertainment launch on record.",
    sources: [
      ["TechRadar: delayed again, still 2026", "https://www.techradar.com/gaming/grand-theft-auto-6-delayed-again-but-itll-still-ship-in-2026"],
      ["The Philadelphia Inquirer (AP): first-day sales", "https://www.inquirer.com/business/grand-theft-auto-vi-sales-record-rockstar-games-20261120.html"],
    ],
  },
  {
    id: "rivian-r2",
    company: "Rivian",
    title: "R2 SUV first customer deliveries in the first half of 2026",
    promised: "First half of 2026",
    due: "2026-06-30",
    status: "on_time",
    outcome: "First R2s handed to paying customers on 9 June 2026.",
    outcomeDate: "2026-06-09",
    sources: [
      ["Electrek: R2 validation units, H1 2026 guidance", "https://electrek.co/2026/01/15/rivian-starts-producing-r2-validation-units-deliveries-follow-soon/"],
      ["TechCrunch: Rivian starts R2 deliveries", "https://techcrunch.com/2026/06/09/rivian-starts-deliveries-of-its-all-important-r2-suv/"],
    ],
  },
  {
    id: "nintendo-switch-2",
    company: "Nintendo",
    title: "Switch 2 launch on 5 June 2025",
    promised: "5 June 2025 (announced 2 April 2025)",
    due: "2025-06-05",
    status: "on_time",
    outcome: "Launched on 5 June 2025, as announced.",
    outcomeDate: "2025-06-05",
    sources: [
      ["Nintendo press release (via Game Developer)", "https://www.gamedeveloper.com/press-release/nintendo-switch-2-launches-june-5-at-449-99-bringing-new-forms-of-game-communication-to-life"],
      ["UPI: Switch 2 released", "https://www.upi.com/Entertainment_News/2025/06/05/nintendo-switch-2-launch-mario-kart/9001749135695/"],
    ],
  },
  {
    id: "silksong",
    company: "Team Cherry",
    title: "Hollow Knight: Silksong release in 2025",
    promised: "2025 (window confirmed 2 April 2025; game first announced 2019)",
    due: "2025-12-31",
    status: "on_time",
    outcome: "Released 4 September 2025, inside the window the studio committed to.",
    outcomeDate: "2025-09-04",
    note: "Six years from announcement to launch, but the studio only gave a date once it could keep it.",
    sources: [
      ["Shacknews: 2025 window confirmed", "https://shacknews.com/article/143738/silksong-gets-2025-release-date"],
      ["TechRadar: release date set for 4 September 2025", "https://www.techradar.com/gaming/i-cant-believe-it-hollow-knight-silksong-finally-has-a-release-date-heres-when-you-can-play-it"],
    ],
  },
  {
    id: "amazon-alexa-plus",
    company: "Amazon",
    title: "Alexa+ early access starting in March 2025",
    promised: "March 2025 (announced 26 February 2025)",
    due: "2025-03-31",
    status: "on_time",
    outcome: "Early access began 31 March 2025, with some announced features still missing. Open to all US users from February 2026.",
    outcomeDate: "2025-03-31",
    sources: [
      ["MacRumors: Alexa+ announced, early access late March", "https://macrumors.com/2025/02/26/amazon-debuts-alexa-plus-generative-ai"],
      ["TechRadar: rollout started 31 March, features missing", "https://www.techradar.com/home/smart-home/alexa-plus-has-started-rolling-out-to-users-but-its-missing-these-5-useful-features"],
    ],
  },
  {
    id: "microsoft-recall",
    company: "Microsoft",
    title: "Recall broadly available on Copilot+ PCs on 18 June 2024",
    promised: "18 June 2024, at the Copilot+ PC launch",
    due: "2024-06-18",
    status: "late_delivered",
    outcome: "Pulled days before launch after security concerns; made available to all Copilot+ PCs on 25 April 2025.",
    outcomeDate: "2025-04-25",
    sources: [
      ["VentureBeat: broad release delayed", "https://venturebeat.com/ai/microsoft-delays-broad-release-of-recall-ai-feature-due-to-security-concerns"],
      ["Axios: Recall now available", "https://www.axios.com/2025/04/25/microsoft-recall-ai-pc"],
    ],
  },
  {
    id: "google-gemini-replaces-assistant",
    company: "Google",
    title: "Gemini replaces Google Assistant on most mobile devices by the end of 2025",
    promised: "End of 2025 (said March 2025)",
    due: "2025-12-31",
    status: "late_delivered",
    outcome: "Moved into 2026 in December 2025; the final switch on Android began 4 September 2026.",
    outcomeDate: "2026-09-04",
    sources: [
      ["Thurrott: full rollout delayed to 2026", "https://www.thurrott.com/mobile/android/330937/google-delays-full-gemini-rollout-on-android-to-2026"],
      ["TechRepublic: Assistant shutdown begins 4 September 2026", "https://www.techrepublic.com/article/news-google-assistant-shutdown-android-gemini/"],
    ],
  },
  {
    id: "tesla-cybertruck",
    company: "Tesla",
    title: "Cybertruck production in late 2021",
    promised: "Late 2021 (at the 2019 reveal)",
    due: "2021-12-31",
    status: "late_delivered",
    outcome: "First deliveries on 30 November 2023.",
    outcomeDate: "2023-11-30",
    sources: [
      ["Fortune: production first promised for 2021", "https://fortune.com/2022/04/08/elon-musk-tesla-cybertruck-2023/"],
      ["NPR: deliveries began after a two-year delay", "https://www.npr.org/2023/11/30/1216083781/tesla-cybertruck-release-musk"],
    ],
  },
  {
    id: "tesla-roadster-2",
    company: "Tesla",
    title: "Second-generation Roadster production in 2020",
    promised: "2020 (at the November 2017 reveal)",
    due: "2020-12-31",
    status: "late",
    outcome: "Production version shown on 15 October 2026; Tesla now says production starts in 2028.",
    sources: [
      ["Electrek: the Roadster's dates since 2017", "https://electrek.co/2026/04/21/tesla-roadster-unveil-imminent-after-years-delays/"],
      ["CNBC: Roadster unveiled, production in 2028", "https://www.cnbc.com/2026/10/15/tesla-roadster-reveal-what-to-know-about-the-delayed-ev.html"],
    ],
  },
  {
    id: "boeing-777x",
    company: "Boeing",
    title: "777X in service in 2020",
    promised: "2020",
    due: "2020-12-31",
    status: "late",
    outcome: "In October 2025 Boeing moved first delivery to 2027 and took a $4.9 billion charge.",
    sources: [
      ["FLYING: delivery delayed to 2027", "https://www.flyingmag.com/boeing-delays-delivery-of-777x-again/"],
      ["BNN Bloomberg: nearly $5 billion charge", "https://www.bnnbloomberg.ca/business/2025/10/29/boeing-takes-near-us5-billion-hit-on-much-delayed-777x-program/"],
    ],
  },
  {
    id: "tesla-million-robotaxis",
    company: "Tesla",
    title: "Over a million robotaxis on the road in 2020",
    promised: "2020 (Autonomy Day, 22 April 2019)",
    due: "2020-12-31",
    status: "missed",
    outcome: "No robotaxi network in 2020. In October 2026, several hundred vehicles were in Tesla's Robotaxi service.",
    sources: [
      ["CNBC: robotaxis next year", "https://www.cnbc.com/2019/04/22/elon-musk-says-tesla-robotaxis-will-hit-the-market-next-year.html"],
      ["The Motley Fool: the 2026 count", "https://fool.com/investing/2026/10/15/elon-musk-promised-a-million-robotaxis-by-2020-non"],
    ],
  },
  {
    id: "apple-airpower",
    company: "Apple",
    title: "AirPower charging mat in 2018",
    promised: "2018 (announced September 2017)",
    due: "2018-12-31",
    status: "cancelled",
    outcome: "Cancelled on 29 March 2019; Apple apologised to customers who were waiting.",
    outcomeDate: "2019-03-29",
    sources: [
      ["MacRumors: Apple cancels AirPower", "https://www.macrumors.com/2019/03/29/apple-officially-cancels-airpower/"],
      ["TechCrunch: cancelled over hardware standards", "https://techcrunch.com/2019/03/29/apple-cancels-AirPower-product-citing-inability-to-meet-its-high-standards-for-hardware"],
    ],
  },
  {
    id: "waymo-1m-rides",
    company: "Waymo",
    title: "One million paid rides per week by the end of 2026",
    promised: "End of 2026",
    due: "2026-12-31",
    status: "late",
    outcome: "Not reached in any figure Waymo had published by 1 January 2027. Its latest, from 22 December: more than 925,000 rides in one week, without saying how many were paid. It was 500,000 paid rides a week in March.",
    sources: [
      ["Learn My EV: just short of the 1 million goal", "https://www.learnmyev.com/post/waymo-2026-year-in-review-15-cities-7000-robotaxis-925000-weekly-rides"],
      ["Waymo: more than 925,000 rides last week", "https://waymo.com/blog/2026/12/2026-year-in-review/"],
      ["TechCrunch: 500,000 paid rides a week in March", "https://techcrunch.com/2026/03/27/waymo-skyrocketing-ridership-in-one-chart/"],
      ["TechCrunch: the 1 million weekly trips goal", "https://techcrunch.com/2025/11/03/waymos-robotaxi-expansion-accelerates-with-3-new-cities"],
      ["AP via Star Tribune: 10 US markets in February 2026", "https://www.startribune.com/waymos-robotaxis-now-being-dispatched-in-10-major-us-markets-with-expansion-in-texas-and-florida/601587703"],
    ],
  },
  {
    id: "spacex-starship-mars-2026",
    company: "SpaceX",
    title: "First uncrewed Starship to Mars at the end of 2026",
    promised: "End of 2026 (Elon Musk, 2024 and May 2025, with 50-50 odds)",
    due: "2026-12-31",
    status: "missed",
    outcome: "No Starship left for Mars in the late-2026 launch window. SpaceX put the Moon first in February 2026, and its Mars page now says cargo flights start no earlier than 2028.",
    sources: [
      ["Space and Sky: no Starship left in the 2026 window", "https://spaceandsky.com/spacex-mars-mission-when-starship-could-go/"],
      ["Al Jazeera: 50-50 chance by late 2026", "https://www.aljazeera.com/news/2025/5/30/musk-says-50-50-chance-of-sending-uncrewed-starship-to-mars-by-late-2026"],
      ["MarketWatch: Mars this year would be a distraction", "https://www.morningstar.com/news/marketwatch/20260107182/why-elon-musk-now-says-it-would-be-a-distraction-for-spacex-to-go-to-mars-this-year"],
    ],
  },
  {
    id: "tesla-semi",
    company: "Tesla",
    title: "Semi truck production in 2019",
    promised: "2019 (at the November 2017 reveal)",
    due: "2019-12-31",
    status: "late_delivered",
    outcome: "First production Semis handed to PepsiCo on 1 December 2022.",
    outcomeDate: "2022-12-01",
    sources: [
      ["Engadget: deliveries were promised for 2019", "https://www.engadget.com/tesla-finally-delivers-its-first-production-semi-to-pepsi-014214184.html"],
      ["TechCrunch: first Semis delivered to Pepsi", "https://techcrunch.com/2022/12/01/tesla-reveals-long-awaited-semi-truck-and-begins-first-deliveries/"],
    ],
  },
  {
    id: "tesla-optimus-factories",
    company: "Tesla",
    title: "A thousand or more Optimus robots working in Tesla factories in 2025",
    promised: "2025 (shareholder meeting, June 2024)",
    due: "2025-12-31",
    status: "missed",
    outcome: "On the January 2026 earnings call, Musk said no Optimus robots were doing useful work in Tesla factories.",
    sources: [
      ["Electrek: the 2024 promise and the 2026 admission", "https://electrek.co/2026/01/28/musk-admits-no-optimus-robots-are-doing-useful-work-at-tesla-after-claiming-otherwise/"],
      ["Fast Company: Cybercab and Optimus timelines", "https://www.fastcompany.com/91479579"],
    ],
  },
  {
    id: "tesla-unsupervised-fsd",
    company: "Tesla",
    title: "Unsupervised Full Self-Driving for personal cars by the end of 2025",
    promised: "End of 2025, in certain areas (earnings call, July 2025)",
    due: "2025-12-31",
    status: "late",
    outcome: "Moved to Q4 2026 at the earliest in April 2026, then to Q2 2027 and only inside Robotaxi zones in October 2026.",
    sources: [
      ["InsideEVs: the end-of-2025 promise", "https://insideevs.com/news/766820/tesla-promises-unsupervised-fsd-again-2025/"],
      ["Electrek: pushed to Q2 2027", "https://electrek.co/2026-10-21/tesla-unsupervised-fsd-q2-2027-robotaxi-fleet/"],
    ],
  },
  {
    id: "tesla-cybercab-production",
    company: "Tesla",
    title: "Cybercab production starting in April 2026",
    promised: "April 2026 (shareholder meeting, November 2025)",
    due: "2026-04-30",
    status: "on_time",
    outcome: "Continuous production began at Giga Texas in April 2026; Musk warned the ramp would be slow.",
    outcomeDate: "2026-04-22",
    sources: [
      ["Automotive World: production to start in April 2026", "https://www.automotiveworld.com/articles/musk-cybercab-will-enter-mass-production-in-2026/"],
      ["Quartz: volume production under way", "https://qz.com/tesla-cybercab-robotaxi-production-giga-texas-042426"],
    ],
  },
  {
    id: "apple-personal-siri",
    company: "Apple",
    title: "A more personal Siri in 2026",
    promised: "2026 (Apple, after delaying it in March 2025; first shown in June 2024)",
    due: "2026-12-31",
    status: "on_time",
    outcome: "Rolled out as Siri AI, in beta, with iOS 27 on 14 September 2026.",
    outcomeDate: "2026-09-14",
    note: "On time against the delayed promise; about two years after the first demo.",
    sources: [
      ["9to5Mac: Apple confirms 2026", "https://9to5mac.com/?p=1005897"],
      ["Apple Newsroom: iOS 27 and Siri AI available", "https://apple.com/newsroom/2026/09/major-updates-for-apples-software-platforms-are-now-available"],
    ],
  },
  {
    id: "apple-vision-pro",
    company: "Apple",
    title: "Vision Pro on sale in early 2024",
    promised: "Early 2024 (WWDC, June 2023)",
    due: "2024-03-31",
    status: "on_time",
    outcome: "On sale in the US from 2 February 2024.",
    outcomeDate: "2024-02-02",
    sources: [
      ["Apple Newsroom: available 2 February", "https://www.apple.com/newsroom/2024/01/apple-vision-pro-available-in-the-us-on-february-2"],
      ["AppleInsider: 'early 2024' kept", "https://appleinsider.com/articles/24/01/08/apple-vision-pro-will-ship-to-customers-on-february-2"],
    ],
  },
  {
    id: "starfield",
    company: "Bethesda (Microsoft)",
    title: "Starfield release on 11 November 2022",
    promised: "11 November 2022 (E3, June 2021)",
    due: "2022-11-11",
    status: "late_delivered",
    outcome: "Delayed to the first half of 2023, then released 6 September 2023.",
    outcomeDate: "2023-09-06",
    sources: [
      ["Axios: delayed to 2023", "https://www.axios.com/2022/05/12/xbox-delays-starfield-redfall-2023"],
      ["GamesRadar: release set for 6 September", "https://www.gamesradar.com/starfield-delayed-to-september"],
    ],
  },
  {
    id: "cyberpunk-2077",
    company: "CD Projekt Red",
    title: "Cyberpunk 2077 release on 16 April 2020",
    promised: "16 April 2020",
    due: "2020-04-16",
    status: "late_delivered",
    outcome: "Delayed three times (to 17 September, 19 November, then 10 December 2020).",
    outcomeDate: "2020-12-10",
    sources: [
      ["Engadget: the three delays", "https://www.engadget.com/cyberpunk-2077-delay-december-10-173917295.html"],
      ["NPR: the wait is over", "https://www.npr.org/2020/12/10/944896579/after-many-delays-the-wait-is-over-for-cyberpunk-2077"],
    ],
  },
  {
    id: "boeing-starliner-crew",
    company: "Boeing",
    title: "First crewed Starliner flight in 2017",
    promised: "2017",
    due: "2017-12-31",
    status: "late_delivered",
    outcome: "First crewed flight launched 5 June 2024.",
    outcomeDate: "2024-06-05",
    sources: [
      ["Engadget (via Yahoo): the 2017 deadline", "https://news.yahoo.com/boeings-starliner-spacecraft-may-finally-take-its-first-crewed-flight-next-week-140056150.html"],
      ["Scientific American: Starliner launches astronauts", "https://www.scientificamerican.com/article/boeings-starliner-launches-astronauts-for-first-time-in-historic-liftoff/"],
    ],
  },
  {
    id: "airbus-a321xlr",
    company: "Airbus",
    title: "A321XLR deliveries in 2023",
    promised: "2023 (Paris Air Show, 2019)",
    due: "2023-12-31",
    status: "late_delivered",
    outcome: "First aircraft delivered to Iberia on 30 October 2024, after certification delays.",
    outcomeDate: "2024-10-30",
    sources: [
      ["Gulf Times: deliveries expected in 2023", "https://www.gulf-times.com/article/677728/business/a321xlr-delayed-slightly-but-airbus-ceo-confident"],
      ["Airbus: first A321XLR delivered", "https://www.airbus.com/en/newsroom/press-releases/2024-10-airbus-delivers-first-a321xlr-to-iberia"],
    ],
  },
  {
    id: "tsmc-n2",
    company: "TSMC",
    title: "2nm (N2) volume production in the second half of 2025",
    promised: "Second half of 2025 (2024 Technology Symposium)",
    due: "2025-12-31",
    status: "on_time",
    outcome: "TSMC says N2 volume production started in Q4 2025 'as planned'.",
    outcomeDate: "2025-12-31",
    sources: [
      ["AnandTech: on track for H2 2025", "https://anandtech.com/print/21413/tsmc-performance-and-yields-of-2nm-on-track-mass-production-to-start-in-2025"],
      ["Tom's Hardware: volume production in Q4 2025", "https://tomshardware.com/tech-industry/semiconductors/tsmc-begins-quietly-volume-production-of-2nm-class-chips-first-gaa-transistor-for-tsmc-claims-up-to-15-percent-improvement-at-iso-power"],
    ],
  },
  {
    id: "intel-18a",
    company: "Intel",
    title: "Intel 18A chips in production in 2025",
    promised: "2025",
    due: "2025-12-31",
    status: "on_time",
    outcome: "Panther Lake, the first 18A product, was in production by 9 October 2025.",
    outcomeDate: "2025-10-09",
    sources: [
      ["Intel Newsroom: on track for 2025", "https://newsroom.intel.com/intel-foundry/intel-foundry-achieves-major-milestones"],
      ["Intel Newsroom: Panther Lake in production", "https://www.intel.com/content/www/us/en/newsroom/news/client-computing/intel-unveils-panther-lake-architecture-first-ai-pc-platform-built-on-18a.html"],
    ],
  },
  {
    id: "openai-device",
    company: "OpenAI",
    title: "First OpenAI device shown in 2026",
    promised: "2026 (May 2025); unveil in the second half of 2026 (January 2026)",
    due: "2026-12-31",
    status: "late",
    outcome: "Not shown in 2026. On 11 December OpenAI told Fortune that the first look moves to 2027.",
    sources: [
      ["Fortune: no reveal in 2026", "https://fortune.com/2026/12/11/openai-will-not-reveal-hardware-device-in-2026-as-planned-ceo-sam-altman-says-leaks-could-start-to-happen/"],
      ["Axios: on track to unveil in H2 2026", "https://axios.com/2026/01/19/openai-device-2026-lehane-jony-ive"],
      ["MacRumors: shipping no earlier than 2027", "https://www.macrumors.com/2026/02/10/openais-jony-ive-designed-device-delayed-to-2027/"],
    ],
  },
  {
    id: "waymo-london",
    company: "Waymo",
    title: "Robotaxi rides in London in 2026",
    promised: "2026 (October 2025)",
    due: "2026-12-31",
    status: "late",
    outcome: "No public rides by 31 December 2026. Waymo has tested in London since April and still needs approval from the UK government and Transport for London.",
    sources: [
      ["AVwhere: no public Waymo rides on 31 December 2026", "https://avwhere.com/cities/gb-england-london/"],
      ["London Robotaxi: status on 8 December 2026", "https://www.londonrobotaxi.co.uk/research/waymo-london-status"],
      ["TechCrunch: London in 2026", "https://techcrunch.com/2025/10/15/waymo-plans-to-launch-a-robotaxi-service-in-london-in-2026"],
      ["TechCrunch: testing begins", "https://techcrunch.com/2026/04/14/london-gets-closer-to-its-first-robotaxi-service-as-waymo-begins-testing/"],
    ],
  },
  {
    id: "skull-and-bones",
    company: "Ubisoft",
    title: "Skull and Bones release in 2018",
    promised: "2018 (E3, 2017)",
    due: "2018-12-31",
    status: "late_delivered",
    outcome: "Released 16 February 2024 after six delays.",
    outcomeDate: "2024-02-16",
    sources: [
      ["VGC: originally due in 2018", "https://videogameschronicle.com/news/skull-bones-finally-gets-a-new-release-date"],
      ["TechRadar: released 16 February 2024", "https://www.techradar.com/news/skull-and-bones-release-date-news-and-trailers"],
    ],
  },
  {
    id: "hogwarts-legacy",
    company: "Warner Bros. Games",
    title: "Hogwarts Legacy release in 2021",
    promised: "2021 (September 2020)",
    due: "2021-12-31",
    status: "late_delivered",
    outcome: "Delayed to 2022, then released 10 February 2023.",
    outcomeDate: "2023-02-10",
    sources: [
      ["Game Informer: originally due in 2021", "https://www.gameinformer.com/2022/08/12/hogwarts-legacy-delayed-to-february-2023"],
      ["PC Gamer: released 10 February 2023", "https://www.pcgamer.com/uk/hogwarts-legacy-harry-potter-RPG-release-date/"],
    ],
  },
  {
    id: "metroid-prime-4",
    company: "Nintendo",
    title: "Metroid Prime 4: Beyond in 2025",
    promised: "2025 (Nintendo Direct, June 2024)",
    due: "2025-12-31",
    status: "on_time",
    outcome: "Released 4 December 2025.",
    outcomeDate: "2025-12-04",
    sources: [
      ["Notebookcheck: 2025 window shared in 2024", "https://www.notebookcheck.net/Metroid-Prime-4-Beyond-finally-gets-a-release-date.1113173.0.html"],
      ["Nintendo Life: launched 4 December 2025", "https://www.nintendolife.com/guides/metroid-prime-4-beyond-release-date-news-everything-we-know-about-the-new-metroid-game"],
    ],
  },
  {
    id: "lucid-gravity",
    company: "Lucid",
    title: "Gravity SUV in late 2024",
    promised: "Late 2024 (November 2023)",
    due: "2024-12-31",
    status: "on_time",
    outcome: "Production started on schedule; first deliveries began at the end of December 2024.",
    outcomeDate: "2024-12-30",
    sources: [
      ["Lucid: 'Gravity lands in late 2024'", "https://ir.lucidmotors.com/news-releases/news-release-details/introducing-lucid-gravity-redefining-electric-suv"],
      ["CleanTechnica: deliveries begin", "https://cleantechnica.com/2024/12/30/lucid-gravity-deliveries-begin/"],
    ],
  },
  {
    id: "nvidia-vera-rubin",
    company: "Nvidia",
    title: "Vera Rubin production shipments in the second half of 2026",
    promised: "Second half of 2026",
    due: "2026-12-31",
    status: "on_time",
    outcome: "Systems shipping to customers from July 2026.",
    outcomeDate: "2026-07-21",
    sources: [
      ["Tom's Hardware: samples shipped, on track for H2 2026", "https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidia-delivers-first-vera-rubin-ai-gpu-samples-to-customers-88-core-vera-cpu-paired-with-rubin-gpus-with-288-gb-of-hbm4-memory-apiece"],
      ["GCN: shipments begin", "https://gcn.com/nvidia-vera-rubin-chips-begin-shipping/20421/"],
    ],
  },
  {
    id: "rog-xbox-ally",
    company: "Microsoft and ASUS",
    title: "ROG Xbox Ally handhelds on 16 October 2025",
    promised: "16 October 2025 (announced 20 August 2025)",
    due: "2025-10-16",
    status: "on_time",
    outcome: "Released 16 October 2025.",
    outcomeDate: "2025-10-16",
    sources: [
      ["Xbox Wire: launch on 16 October", "https://news.xbox.com/en-us/2025/08/20/rog-xbox-ally-handheld-release-date-october-features/"],
      ["TrueAchievements: out today", "https://www.trueachievements.com/news/xbox-ally-released"],
    ],
  },
  {
    id: "neuralink-blindsight",
    company: "Neuralink",
    title: "First Blindsight implant in a human by the end of 2025",
    promised: "End of 2025 (Elon Musk, March 2025)",
    due: "2025-12-31",
    status: "late",
    outcome: "No human implant yet. On 22 December 2026 Musk said Blindsight was ready for its first one and waiting for FDA approval.",
    sources: [
      ["Benzinga: ready, awaiting FDA approval", "https://www.benzinga.com/node/64397270"],
      ["Business Today: first implant by end of 2025", "https://www.businesstoday.in/technology/news/story/elon-musks-neuralink-targets-first-blindsight-implant-in-a-human-by-end-of-2025-470083-2025-04-01"],
      ["Drug Development: status in November 2026", "https://drug-dev.com/neuralinks-blindsight-vision-implant-faces-questions-over-clinical-readiness-and-human-trials/"],
    ],
  },
  {
    id: "samsung-trifold",
    company: "Samsung",
    title: "Tri-fold phone by the end of 2025",
    promised: "End of 2025 (July 2025)",
    due: "2025-12-31",
    status: "on_time",
    outcome: "Galaxy Z TriFold launched 1 December 2025, on sale in Korea that month.",
    outcomeDate: "2025-12-01",
    sources: [
      ["The Korea Times: launch within this year", "https://www.koreatimes.co.kr/business/tech-science/20250710/samsung-seeks-to-roll-out-tri-fold-phone-by-year-end-head-of-smartphone-business-says"],
      ["Samsung Newsroom: Galaxy Z TriFold launched", "https://news.samsung.com/us/samsung-introducing-galaxy-z-trifold-shape-whats-next-mobile-innovation/"],
    ],
  },
  {
    id: "vw-id-buzz-us",
    company: "Volkswagen",
    title: "ID. Buzz on sale in the US in 2024",
    promised: "2024 (March 2022)",
    due: "2024-12-31",
    status: "on_time",
    outcome: "Went on sale in the US in November 2024.",
    outcomeDate: "2024-11-30",
    sources: [
      ["Fortune: US version arrives in 2024", "https://fortune.com/2022/03/09/volkswagen-id-buzz-bus/"],
      ["electrive: US launch in November 2024", "https://www.electrive.com/2026/09/25/vw-postpones-us-return-of-the-id-buzz-to-2028/"],
    ],
  },
  {
    id: "fable",
    company: "Xbox (Microsoft)",
    title: "Fable release in 2025",
    promised: "2025 (Xbox Games Showcase, June 2024)",
    due: "2025-12-31",
    status: "late",
    outcome: "Delayed to 2026 in February 2025, then to February 2027 in May 2026.",
    sources: [
      ["VGC: delayed to 2026", "https://www.videogameschronicle.com/news/xbox-has-officially-delayed-fable-to-2026-its-definitely-worth-the-wait"],
      ["TrueAchievements: delayed to February 2027", "https://www.trueachievements.com/news/fable-delay-2027"],
    ],
  },
  {
    id: "ford-f150-lightning",
    company: "Ford",
    title: "F-150 Lightning deliveries in spring 2022",
    promised: "Spring 2022 (May 2021 reveal)",
    due: "2022-06-20",
    status: "on_time",
    outcome: "First retail delivery on 26 May 2022.",
    outcomeDate: "2022-05-26",
    sources: [
      ["Ford Authority: spring 2022 reaffirmed", "https://fordauthority.com/2021/12/2022-ford-f-150-lightning-deliveries-will-begin-next-spring"],
      ["The Drive: first trucks delivered on schedule", "https://www.thedrive.com/news/first-2022-ford-f-150-lightning-pickups-are-now-being-delivered"],
    ],
  },
  {
    id: "ps5-pro",
    company: "Sony",
    title: "PS5 Pro launch on 7 November 2024",
    promised: "7 November 2024 (announced 10 September 2024)",
    due: "2024-11-07",
    status: "on_time",
    outcome: "Launched worldwide on 7 November 2024.",
    outcomeDate: "2024-11-07",
    sources: [
      ["Sony press release: launches 7 November", "https://sonyinteractive.com/en/press-releases/2024/sony-interactive-entertainment-reveals-playstation-5-pro-the-most-visually-compelling-way-to-play-games/"],
      ["PlayStation Blog: out today", "https://blog.playstation.com/2024/11/07/getting-started-with-playstation-5-pro-out-today/"],
    ],
  },
];

const DAY = 86_400_000;

/** Whole days past the promised date: to the outcome if there is one, else to today. 0 when on time or still open. */
export function daysLate(entry, today = new Date()) {
  if (entry.status === "open") return 0;
  const due = Date.parse(`${entry.due}T00:00:00Z`);
  const end = entry.outcomeDate ? Date.parse(`${entry.outcomeDate}T00:00:00Z`) : today.getTime();
  return Math.max(0, Math.floor((end - due) / DAY));
}

/** Whole days until the promised date, for promises still open. */
export function daysLeft(entry, today = new Date()) {
  const due = Date.parse(`${entry.due}T00:00:00Z`);
  return Math.max(0, Math.ceil((due - today.getTime()) / DAY));
}

/** Headline numbers, computed from the entries: never typed by hand. */
export function promiseSummary(entries = trackedPromises, today = new Date()) {
  const past = entries.filter((entry) => entry.status !== "open");
  const lateDays = entries.filter((entry) => entry.status === "late_delivered").map((entry) => daysLate(entry, today)).sort((a, b) => a - b);
  const mid = Math.floor(lateDays.length / 2);
  const median = lateDays.length === 0 ? 0 : lateDays.length % 2 ? lateDays[mid] : Math.round((lateDays[mid - 1] + lateDays[mid]) / 2);
  const onTime = past.filter((entry) => entry.status === "on_time").length;
  const lateShipped = lateDays.length;
  return { decided: past.length, onTime, lateShipped, notShipped: past.length - onTime - lateShipped, medianLateDays: median, open: entries.length - past.length };
}

/** The promises that came due on the last day of 2026, for the verdict on the page. */
export function verdict2026(entries = trackedPromises) {
  return entries.filter((entry) => entry.due === "2026-12-31" && entry.status !== "open");
}

/** Open promises first (their clocks are running), then the newest promised date first. */
export function sortedPromises(entries = trackedPromises) {
  return [...entries].sort((a, b) => Number(b.status === "open") - Number(a.status === "open") || b.due.localeCompare(a.due));
}

export function promiseCounts(entries = trackedPromises) {
  const counts = Object.fromEntries(PROMISE_STATUSES.map((status) => [status, 0]));
  for (const entry of entries) counts[entry.status] += 1;
  return counts;
}

export const PROMISE_LABELS = {
  eyebrow: "Promise Tracker",
  title: "They promised a date. Did they ship?",
  metaTitle: "Promise Tracker: did big companies ship on the date they promised?",
  metaDescription: "Dated public promises from Tesla, Apple, Google, Microsoft, Nintendo, Boeing and more, each with sources and a day count: on time, late but shipped, still late, missed or cancelled.",
  lead: [
    "Public delivery dates from well-known companies, each with its source and what actually happened.",
    "Late is not the end of the story. Some of the biggest launches on this page were late, then finished. The promises that hurt are the ones that never ship.",
  ],
  method: "How we track: only promises with a stated date or period, said publicly by the company or its leader. Every status has at least two sources. We record what happened, not opinions. No politicians or governments.",
  checked: "Checked on",
  scoreboard: "The scoreboard",
  summary: (s) => `Of ${s.decided} promises whose date has passed, ${s.onTime} shipped on time, ${s.lateShipped} shipped late (a median of ${s.medianLateDays} days late) and ${s.notShipped} have not shipped.${s.open === 0 ? "" : s.open === 1 ? " 1 is still open." : ` ${s.open} are still open.`}`,
  verdictTitle: "The 2026 verdict",
  verdictText: (v) => `${v.length} promises came due on 31 December 2026. ${v.filter((entry) => entry.status === "on_time").length || "None"} of them arrived on time.`,
  verdictFair: "If a company later publishes a figure or a date that changes a result, we correct it within 24 hours.",
  filterAll: "All",
  filterLabel: "Show",
  company: "Company",
  promised: "Promised",
  outcome: "What happened",
  sources: "Sources",
  copyLink: "Copy link",
  copied: "Link copied",
  status: {
    on_time: "On time",
    late_delivered: "Late, then shipped",
    late: "Still late",
    missed: "Missed",
    cancelled: "Cancelled",
    open: "Still open",
  },
  daysLate: "days after the promised date",
  daysLeft: "days left",
  daysOverdue: "days overdue",
  lessonTitle: "Late but finished beats on time but abandoned.",
  lesson: "Most promises slip for the same reason: steps nobody owned, dates nobody checked. ZAVQERA turns any plan into owned steps with dates and proof, so yours ship.",
  ctaButton: "Turn your plan into steps",
  ctaHref: "/try",
  correctionsTitle: "Spotted a mistake or a newer date?",
  corrections: "Email hello@zavqera.com with a source. We check and correct within 24 hours.",
  suggest: "Know a dated public promise we should track? Send it with its source.",
};
