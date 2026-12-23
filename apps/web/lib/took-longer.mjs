// Took Longer (/took-longer, /ar/took-longer): seven pairs a day, one
// question: which took longer? Same pairs for everyone on the same date.
//
// Rules (also enforced in test/took-longer.test.mjs):
//  - every duration has two sources that were read, not guessed;
//  - no wars, disasters with victims as the joke, or politicians;
//  - never edit the dates of an item to make a pair work, and never change an
//    item's `since`: past and present days are computed from it. Add new
//    items with `since` set to a day that has not started yet.
//
// Dates: "2023-11-30" is exact. "2017-06" is known to the month and "2012" to
// the year; those two are counted from the middle and shown as "about". Use
// `days` for a length that is not a pair of dates, with `about` if it varies.

/** The first day of the game. It is number 1. */
export const TOOK_LONGER_START = "2026-12-22";
export const PAIRS_PER_DAY = 7;
export const SECONDS_PER_PAIR = 10;
export const TOOK_LONGER_LANGUAGES = ["en", "ar"];

const FIRST = TOOK_LONGER_START;
const BUILD = { en: "building it", ar: "بناؤه" };
const BUILD_F = { en: "building it", ar: "بناؤها" };
const RELEASE = { en: "from announcement to release", ar: "من الإعلان إلى الإصدار" };
const DELIVERY = { en: "from the reveal to the first delivery", ar: "من الكشف عنها إلى أول تسليم" };

/** @type {[string, string][]} */
const PLANETS = [["NASA Space Place", "https://spaceplace.nasa.gov/years-on-other-planets/"], ["WorldAtlas", "https://www.worldatlas.com/space/what-is-the-length-of-a-year-on-each-planet.html"]];

/** @type {import("./took-longer.d.mts").TimedThing[]} */
export const timedThings = [
  { id: "empire-state", since: FIRST, kind: "build", emoji: "🏙️", name: { en: "Empire State Building", ar: "مبنى إمباير ستيت" }, what: BUILD, days: 410,
    sources: [["Engineering News-Record", "https://www.enr.com/articles/60722-the-race-into-the-sky-that-built-the-empire-state-building"], ["Smithsonian", "https://www.smithsonianmag.com/smithsonian-institution/history-birthday-card-180957195/"]] },
  { id: "eiffel-tower", since: FIRST, kind: "build", emoji: "🗼", name: { en: "Eiffel Tower", ar: "برج إيفل" }, what: BUILD, from: "1887-01-26", to: "1889-03-31",
    sources: [["Eiffel Tower, official site", "https://toureiffel.paris/en/the-monument/history"], ["Hagley Museum", "https://www.hagley.org/librarynews/start-something-big-constructing-eiffel-tower"]] },
  { id: "titanic", since: FIRST, kind: "build", emoji: "🚢", name: { en: "The Titanic", ar: "سفينة تايتانيك" }, what: BUILD_F, from: "1909-03-31", to: "1912-04-02",
    sources: [["Royal Museums Greenwich", "https://www.rmg.co.uk/discover/explore/rms-titanic-fact-sheet"], ["Titanic Belfast", "https://titanicbelfast.com/history-of-titanic/on-this-day/31st-march-1909"]] },
  { id: "golden-gate", since: FIRST, kind: "build", emoji: "🌉", name: { en: "Golden Gate Bridge", ar: "جسر البوابة الذهبية" }, what: BUILD, from: "1933-01-05", to: "1937-05-27",
    sources: [["ABC7 News", "https://abc7news.com/post/construction-began-on-golden-gate-bridge-on-this-day-in-1933/1147143/"], ["Hagley Museum", "https://hagley.org/node/2648"]] },
  { id: "burj-khalifa", since: FIRST, kind: "build", emoji: "🏗️", name: { en: "Burj Khalifa", ar: "برج خليفة" }, what: BUILD, from: "2004-01", to: "2010-01-04",
    sources: [["Gulf News", "https://gulfnews.com/uae/year-of-the-50th/burj-khalifa-how-the-worlds-tallest-building-became-a-major-milestone-for-the-uae-1.1622451437426"], ["Go Construct", "https://www.goconstruct.org/news-and-features/iconic-construction-projects-burj-khalifa"]] },
  { id: "sydney-opera", since: FIRST, kind: "build", emoji: "🎭", name: { en: "Sydney Opera House", ar: "دار أوبرا سيدني" }, what: BUILD_F, from: "1959-03-02", to: "1973-10-20",
    sources: [["Qantas Travel Insider", "https://qantas.com/travelinsider/en/trending/sydney-opera-house-facts.html"], ["Museums of History NSW", "https://mhnsw.au/stories/general/2-march-1959/"]] },
  { id: "suez-canal", since: FIRST, kind: "build", emoji: "🐪", name: { en: "Suez Canal", ar: "قناة السويس" }, what: { en: "digging it", ar: "حفرها" }, from: "1859-04-25", to: "1869-11-17",
    sources: [["TheCollector", "https://www.thecollector.com/construction-suez-canal/"], ["History.com", "https://www.history.com/this-day-in-history/suez-canal-opens"]] },
  { id: "panama-canal", since: FIRST, kind: "build", emoji: "⚓", name: { en: "Panama Canal", ar: "قناة بنما" }, what: { en: "the American dig", ar: "الحفر الأمريكي" }, from: "1904-05-04", to: "1914-08-15",
    sources: [["History.com", "https://www.history.com/this-day-in-history/construction-begins-on-panama-canal"], ["PBS NewsHour", "https://www.pbs.org/newshour/world/100-years-panama-canal-10-photos"]] },
  { id: "channel-tunnel", since: FIRST, kind: "build", emoji: "🚄", name: { en: "Channel Tunnel, UK to France", ar: "نفق المانش بين بريطانيا وفرنسا" }, what: { en: "digging it to opening day", ar: "من بدء الحفر إلى الافتتاح" }, from: "1987-12", to: "1994-05-06",
    sources: [["Vinci, one of the builders", "https://www.vinci.com/en/actions-and-missions/our-missions/imagining-sustainable-mobility/rail-infrastructure/channel-tunnel"], ["Malay Mail (AFP)", "https://www.malaymail.com/news/travel/2014/05/05/chunnel-tunnel-timeline-the-chunnel-is-20-years-old/663257"]] },
  { id: "berlin-airport", since: FIRST, kind: "build", emoji: "🛫", name: { en: "Berlin’s new airport", ar: "مطار برلين الجديد" }, what: BUILD, from: "2006-09-05", to: "2020-10-31",
    sources: [["Airport Technology", "https://www.airport-technology.com/features/berlin-brandenburg-construction-timeline/"], ["Wikipedia", "https://en.wikipedia.org/wiki/Construction_of_Berlin_Brandenburg_Airport"]] },

  { id: "moon-landing", since: FIRST, kind: "space", emoji: "🌕", name: { en: "Landing on the Moon", ar: "الهبوط على القمر" }, what: { en: "from setting the goal in 1961 to landing", ar: "من إعلان الهدف عام 1961 إلى الهبوط" }, from: "1961-05-25", to: "1969-07-20",
    sources: [["NASA", "https://www.nasa.gov/history/moondec.html"], ["Space.com", "https://www.space.com/11772-president-kennedy-historic-speech-moon-space.html"]] },
  { id: "pluto-trip", since: FIRST, kind: "space", emoji: "🛰️", name: { en: "Flying to Pluto", ar: "الرحلة إلى بلوتو" }, what: { en: "New Horizons, launch to flyby", ar: "مركبة نيو هورايزنز، من الإطلاق إلى الوصول" }, from: "2006-01-19", to: "2015-07-14",
    sources: [["NASA", "https://www.nasa.gov/history/15-years-ago-new-horizons-launched-to-pluto-and-beyond/"], ["The Planetary Society", "https://www.planetary.org/explore/space-topics/space-missions/new-horizons.html"]] },
  { id: "mars-trip", since: FIRST, kind: "space", emoji: "🚀", name: { en: "Flying to Mars", ar: "الرحلة إلى المريخ" }, what: { en: "the Perseverance rover, launch to landing", ar: "مركبة بيرسيفيرنس، من الإطلاق إلى الهبوط" }, from: "2020-07-30", to: "2021-02-18",
    sources: [["Space.com", "https://www.space.com/nasa-mars-perseverance-rover-mission-photos.html"], ["Wikipedia", "https://en.wikipedia.org/wiki/Mars_2020"]] },
  { id: "webb-images", since: FIRST, kind: "space", emoji: "🔭", name: { en: "Webb telescope’s first images", ar: "أولى صور تلسكوب جيمس ويب" }, what: { en: "after launch", ar: "بعد الإطلاق" }, from: "2021-12-25", to: "2022-07-12",
    sources: [["NASA JPL", "https://www.jpl.nasa.gov/news/nasa-reveals-webb-telescopes-first-images-of-unseen-universe"], ["Space.com", "https://www.space.com/james-webb-space-telescope-1st-photos"]] },

  { id: "first-circumnavigation", since: FIRST, kind: "trip", emoji: "🧭", name: { en: "First sail around the world", ar: "أول إبحار حول العالم" }, what: { en: "Magellan’s fleet, 1519", ar: "أسطول ماجلان، 1519" }, from: "1519-09-20", to: "1522-09-06",
    sources: [["Ohio State University", "https://origins.osu.edu/index.php/milestones/magellan-circumnavigation-earth"], ["EBSCO", "https://www.ebsco.com/research-starters/history/ferdinand-magellan-expedition"]] },
  { id: "nellie-bly", since: FIRST, kind: "trip", emoji: "🧳", name: { en: "Nellie Bly’s trip around the world", ar: "رحلة نيلي بلاي حول العالم" }, what: { en: "by ship and train, 1889", ar: "بالسفن والقطارات، 1889" }, from: "1889-11-14", to: "1890-01-25",
    sources: [["Mental Floss", "https://www.mentalfloss.com/history/nellie-blys-72-day-trip-around-world"], ["Smithsonian", "https://www.smithsonianmag.com/smart-news/nellie-blys-record-breaking-trip-around-world-was-to-her-surprise-race-180957910/"]] },

  { id: "eras-tour", since: FIRST, kind: "screen", emoji: "🎤", name: { en: "Taylor Swift’s Eras Tour", ar: "جولة تايلور سويفت «إيراس»" }, what: { en: "first show to last", ar: "من أول حفل إلى آخر حفل" }, from: "2023-03-17", to: "2024-12-08",
    sources: [["AOL", "https://www.aol.com/entertainment/taylor-swifts-eras-tour-comes-180628176.html"], ["NBC News", "https://www.nbcnews.com/pop-culture/pop-culture-news/end-era-taylor-swifts-eras-tour-coming-close-vancouver-rcna183279"]] },
  { id: "friends", since: FIRST, kind: "screen", emoji: "☕", name: { en: "Friends, the series", ar: "مسلسل فريندز" }, what: { en: "first episode to last", ar: "من أول حلقة إلى آخر حلقة" }, from: "1994-09-22", to: "2004-05-06",
    sources: [["History.com", "https://www.history.com/this-day-in-history/may-6/final-episode-of-friends-airs-on-nbc"], ["NZ Herald", "https://nzherald.co.nz/entertainment/opinion-thirty-years-of-friends-how-the-us-sitcom-became-an-enduring-global-sensation/AHGBCQHDCBAEHPLUKCCXKSM6BA"]] },
  { id: "harry-potter-films", since: FIRST, kind: "screen", emoji: "⚡", name: { en: "The Harry Potter films", ar: "أفلام هاري بوتر" }, what: { en: "first release to last", ar: "من أول فيلم إلى آخر فيلم" }, from: "2001-11-16", to: "2011-07-15",
    sources: [["MovieWeb", "https://movieweb.com/harry-potter-movies-in-order/"], ["Fandango", "https://www.fandango.com/movies/harry-potter"]] },
  { id: "avatar-2", since: FIRST, kind: "screen", emoji: "🎬", name: { en: "The second Avatar film", ar: "فيلم أفاتار الثاني" }, what: { en: "after the first one", ar: "بعد الفيلم الأول" }, from: "2009-12-18", to: "2022-12-16",
    sources: [["Box Office Mojo", "https://www.boxofficemojo.com/showdown/sd725218820"], ["Inverse", "https://inverse.com/entertainment/avatar-2-release-date-cast-trailer-plot-the-way-of-water"]] },

  { id: "gta-6", since: FIRST, kind: "game", emoji: "🎮", name: { en: "GTA VI", ar: "لعبة GTA VI" }, what: { en: "from first trailer to release", ar: "من أول إعلان مصوّر إلى الإصدار" }, from: "2023-12", to: "2026-11-19",
    sources: [["Tech Insider", "https://tech-insider.org/gta-6-release-date-november-2026/"], ["The Philadelphia Inquirer (AP)", "https://www.inquirer.com/business/grand-theft-auto-vi-sales-record-rockstar-games-20261120.html"]] },
  { id: "skull-and-bones", since: FIRST, kind: "game", emoji: "🏴‍☠️", name: { en: "Skull and Bones, the game", ar: "لعبة Skull and Bones" }, what: RELEASE, from: "2017-06", to: "2024-02-16",
    sources: [["TheGamer", "https://www.thegamer.com/old-announced-games-still-in-development/"], ["TechRadar", "https://www.techradar.com/news/skull-and-bones-release-date-news-and-trailers"]] },
  { id: "metroid-prime-4", since: FIRST, kind: "game", emoji: "👾", name: { en: "Metroid Prime 4, the game", ar: "لعبة Metroid Prime 4" }, what: RELEASE, from: "2017-06", to: "2025-12-04",
    sources: [["Canaltech", "https://canaltech.com.br/games/muito-cedo-jogos-anunciados-que-vao-demorar-para-chegar-224473/"], ["Nintendo Life", "https://www.nintendolife.com/guides/metroid-prime-4-beyond-release-date-news-everything-we-know-about-the-new-metroid-game"]] },
  { id: "starfield", since: FIRST, kind: "game", emoji: "🌌", name: { en: "Starfield, the game", ar: "لعبة Starfield" }, what: RELEASE, from: "2018-06", to: "2023-09-06",
    sources: [["Twinfinite", "https://twinfinite.net/features/5-games-that-were-announced-way-too-early/"], ["GamesRadar", "https://www.gamesradar.com/starfield-delayed-to-september"]] },
  { id: "cyberpunk-2077", since: FIRST, kind: "game", emoji: "🌃", name: { en: "Cyberpunk 2077, the game", ar: "لعبة Cyberpunk 2077" }, what: RELEASE, from: "2012", to: "2020-12-10",
    sources: [["Twinfinite", "https://twinfinite.net/features/5-games-that-were-announced-way-too-early/"], ["NPR", "https://www.npr.org/2020/12/10/944896579/after-many-delays-the-wait-is-over-for-cyberpunk-2077"]] },
  { id: "silksong", since: FIRST, kind: "game", emoji: "🪲", name: { en: "Hollow Knight: Silksong, the game", ar: "لعبة Hollow Knight: Silksong" }, what: RELEASE, from: "2019", to: "2025-09-04",
    sources: [["WatchMojo", "https://www.watchmojo.com/articles/games-weve-been-waiting-forever-for"], ["TechRadar", "https://www.techradar.com/gaming/i-cant-believe-it-hollow-knight-silksong-finally-has-a-release-date-heres-when-you-can-play-it"]] },
  { id: "hogwarts-legacy", since: FIRST, kind: "game", emoji: "🪄", name: { en: "Hogwarts Legacy, the game", ar: "لعبة Hogwarts Legacy" }, what: RELEASE, from: "2020-09", to: "2023-02-10",
    sources: [["Game Informer", "https://www.gameinformer.com/2022/08/12/hogwarts-legacy-delayed-to-february-2023"], ["PC Gamer", "https://www.pcgamer.com/uk/hogwarts-legacy-harry-potter-RPG-release-date/"]] },

  { id: "tesla-semi", since: FIRST, kind: "product", emoji: "🚛", name: { en: "Tesla’s Semi truck", ar: "شاحنة تسلا Semi" }, what: DELIVERY, from: "2017-11", to: "2022-12-01",
    sources: [["Engadget", "https://www.engadget.com/tesla-finally-delivers-its-first-production-semi-to-pepsi-014214184.html"], ["TechCrunch", "https://techcrunch.com/2022/12/01/tesla-reveals-long-awaited-semi-truck-and-begins-first-deliveries/"]] },
  { id: "cybertruck", since: FIRST, kind: "product", emoji: "🛻", name: { en: "Tesla’s Cybertruck", ar: "شاحنة تسلا Cybertruck" }, what: DELIVERY, from: "2019", to: "2023-11-30",
    sources: [["Fortune", "https://fortune.com/2022/04/08/elon-musk-tesla-cybertruck-2023/"], ["NPR", "https://www.npr.org/2023/11/30/1216083781/tesla-cybertruck-release-musk"]] },
  { id: "vision-pro", since: FIRST, kind: "product", emoji: "🥽", name: { en: "Apple Vision Pro", ar: "نظارة Apple Vision Pro" }, what: { en: "from the reveal to the shops", ar: "من الكشف عنها إلى المتاجر" }, from: "2023-06", to: "2024-02-02",
    sources: [["Apple", "https://www.apple.com/newsroom/2024/01/apple-vision-pro-available-in-the-us-on-february-2"], ["AppleInsider", "https://appleinsider.com/articles/24/01/08/apple-vision-pro-will-ship-to-customers-on-february-2"]] },
  { id: "airpower", since: FIRST, kind: "product", emoji: "🔋", name: { en: "Apple’s AirPower charger", ar: "شاحن آبل AirPower" }, what: { en: "from announcement to cancellation", ar: "من الإعلان إلى الإلغاء" }, from: "2017-09", to: "2019-03-29",
    sources: [["MacRumors", "https://www.macrumors.com/2019/03/29/apple-officially-cancels-airpower/"], ["TechCrunch", "https://techcrunch.com/2019/03/29/apple-cancels-AirPower-product-citing-inability-to-meet-its-high-standards-for-hardware"]] },
  { id: "ps5-pro", since: FIRST, kind: "product", emoji: "🕹️", name: { en: "PlayStation 5 Pro", ar: "جهاز PlayStation 5 Pro" }, what: { en: "from the reveal to the shops", ar: "من الكشف عنه إلى المتاجر" }, from: "2024-09-10", to: "2024-11-07",
    sources: [["Sony", "https://sonyinteractive.com/en/press-releases/2024/sony-interactive-entertainment-reveals-playstation-5-pro-the-most-visually-compelling-way-to-play-games/"], ["PlayStation Blog", "https://blog.playstation.com/2024/11/07/getting-started-with-playstation-5-pro-out-today/"]] },

  { id: "grand-egyptian-museum", since: FIRST, kind: "build", emoji: "🏺", name: { en: "Grand Egyptian Museum", ar: "المتحف المصري الكبير" }, what: { en: "foundation stone to opening", ar: "من حجر الأساس إلى الافتتاح" }, from: "2002", to: "2025-11-01",
    sources: [["Anadolu Agency", "https://www.aa.com.tr/en/middle-east/egypt-opens-vast-museum-by-the-pyramids-dedicated-to-ancient-civilization/3732856"], ["Deccan Herald", "https://www.deccanherald.com/features/art-and-culture/grand-egyptian-museum-a-museum-thats-worth-the-wait-3930483"]] },
  { id: "notre-dame", since: FIRST, kind: "build", emoji: "⛪", name: { en: "Repairing Notre-Dame", ar: "ترميم كاتدرائية نوتردام" }, what: { en: "from the fire to the reopening", ar: "من الحريق إلى إعادة الافتتاح" }, from: "2019-04-15", to: "2024-12-07",
    sources: [["NBC News", "https://www.nbcnews.com/news/world/paris-notre-dame-cathedral-reopens-emmanuel-macron-france-rcna182138"], ["Wikiwand", "https://www.wikiwand.com/en/articles/Reopening_of_Notre-Dame_de_Paris"]] },
  { id: "elizabeth-line", since: FIRST, kind: "build", emoji: "🚇", name: { en: "London’s Elizabeth line", ar: "خط إليزابيث في مترو لندن" }, what: BUILD, from: "2009-05-15", to: "2022-05-24",
    sources: [["Transport for London", "https://tfl.gov.uk/info-for/media/press-releases/2022/may/elizabeth-line-to-open-on-24-may-2022"], ["UK government blog", "https://ipa.blog.gov.uk/2022/06/20/reflecting-on-the-new-elizabeth-line-by-alex-milbank/"]] },
  { id: "mount-rushmore", since: FIRST, kind: "build", emoji: "🗿", name: { en: "Mount Rushmore", ar: "نصب جبل راشمور" }, what: { en: "carving it", ar: "نحته" }, from: "1927-10-04", to: "1941-10-31",
    sources: [["US National Park Service", "https://www.nps.gov/moru/learn/historyculture/carving-history.htm"], ["Fox News", "https://www.foxnews.com/lifestyle/this-day-history-oct-4-1927-mount-rushmore-moment-creation-south-dakota"]] },
  { id: "gotthard-tunnel", since: FIRST, kind: "build", emoji: "⛰️", name: { en: "Gotthard Base Tunnel, under the Alps", ar: "نفق غوتهارد تحت جبال الألب" }, what: BUILD, from: "1999-11-04", to: "2016-06-01",
    sources: [["Structurae", "https://structurae.net/en/structures/gotthard-base-tunnel"], ["Phys.org (AP)", "https://phys.org/news/2016-06-swiss-inaugurate-billion-rail-tunnel.pdf"]] },
  { id: "sistine-ceiling", since: FIRST, kind: "build", emoji: "🎨", name: { en: "The Sistine Chapel ceiling", ar: "سقف كنيسة سيستينا" }, what: { en: "Michelangelo painting it", ar: "رسم مايكل أنجلو له" }, from: "1508-05-08", to: "1512-10-31",
    sources: [["Vatican Museums", "https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina/volta.html"], ["National Geographic", "https://www.nationalgeographic.com/history/history-magazine/article/michelangelo-renaissance-art-sistine-chapel"]] },

  { id: "mercury-year", since: FIRST, kind: "space", emoji: "🌑", name: { en: "A year on Mercury", ar: "سنة على عطارد" }, what: { en: "one trip around the Sun", ar: "دورة واحدة حول الشمس" }, days: 88, sources: PLANETS },
  { id: "venus-year", since: FIRST, kind: "space", emoji: "🌕", name: { en: "A year on Venus", ar: "سنة على الزهرة" }, what: { en: "one trip around the Sun", ar: "دورة واحدة حول الشمس" }, days: 225, sources: PLANETS },
  { id: "mars-year", since: FIRST, kind: "space", emoji: "🔴", name: { en: "A year on Mars", ar: "سنة على المريخ" }, what: { en: "one trip around the Sun", ar: "دورة واحدة حول الشمس" }, days: 687, sources: PLANETS },
  { id: "jupiter-year", since: FIRST, kind: "space", emoji: "🟠", name: { en: "A year on Jupiter", ar: "سنة على المشتري" }, what: { en: "one trip around the Sun", ar: "دورة واحدة حول الشمس" }, days: 4333, sources: PLANETS },
  { id: "saturn-year", since: FIRST, kind: "space", emoji: "🪐", name: { en: "A year on Saturn", ar: "سنة على زحل" }, what: { en: "one trip around the Sun", ar: "دورة واحدة حول الشمس" }, days: 10759, sources: PLANETS },
  { id: "eight-day-mission", since: FIRST, kind: "space", emoji: "👩‍🚀", name: { en: "The “eight-day” space mission", ar: "مهمة فضائية خُطط لها 8 أيام" }, what: { en: "Butch Wilmore and Suni Williams, 2024", ar: "بوتش ويلمور وسوني ويليامز، 2024" }, days: 286,
    sources: [["CBS News", "https://www.cbsnews.com/news/crew-9-astronauts-return-earth"], ["Scientific American", "https://www.scientificamerican.com/article/after-286-days-in-space-nasa-astronauts-return-to-earth-with-a-splash/"]] },

  { id: "elephant-pregnancy", since: FIRST, kind: "nature", emoji: "🐘", name: { en: "An elephant’s pregnancy", ar: "حمل أنثى الفيل" }, what: { en: "African elephant", ar: "الفيل الأفريقي" }, days: 670, about: true,
    sources: [["IFAW", "https://www.ifaw.org/journal/animals-with-long-gestations"], ["PrepScholar", "https://blog.prepscholar.com/how-long-are-elephants-pregnant"]] },
  { id: "human-pregnancy", since: FIRST, kind: "nature", emoji: "👶", name: { en: "A human pregnancy", ar: "حمل الإنسان" }, what: { en: "on average", ar: "في المتوسط" }, days: 280, about: true,
    sources: [["Live Science", "https://www.livescience.com/33086-what-animal-has-the-longest-pregnancy.html"], ["A-Z Animals", "https://a-z-animals.com/animals/elephant/elephant-facts/elephant-pregnancy/"]] },

  { id: "game-of-thrones", since: FIRST, kind: "screen", emoji: "🐉", name: { en: "Game of Thrones", ar: "مسلسل صراع العروش" }, what: { en: "first episode to last", ar: "من أول حلقة إلى آخر حلقة" }, from: "2011-04-17", to: "2019-05-19",
    sources: [["Wiki of Thrones", "https://wikiofthrones.com/game-of-thrones-turns-15-today-a-look-back-at-the-hbos-greatest-fantasy-epic"], ["OtakuKart", "https://otakukart.com/db/tv-show/game-of-thrones/"]] },
  { id: "stranger-things", since: FIRST, kind: "screen", emoji: "🚲", name: { en: "Stranger Things", ar: "مسلسل Stranger Things" }, what: { en: "first episode to last", ar: "من أول حلقة إلى آخر حلقة" }, from: "2016-07-15", to: "2025-12-31",
    sources: [["Guinness World Records", "https://guinnessworldrecords.de/world-records/660088-most-in-demand-drama-tv-show"], ["ComicBook.com", "https://comicbook.com/tv-shows/feature/10-years-ago-netflix-released-a-groundbreaking-fantasy-series-that-crashed-streaming-servers-multiple-times/"]] },
  { id: "top-gun-2", since: FIRST, kind: "screen", emoji: "🕶️", name: { en: "The second Top Gun film", ar: "فيلم Top Gun الثاني" }, what: { en: "after the first one", ar: "بعد الفيلم الأول" }, from: "1986-05-16", to: "2022-05-27",
    sources: [["CinemaBlend", "https://cinemablend.com/movies/tom-cruise-shared-sweet-photos-to-celebrate-top-gun-day-one-from-the-original-movie-and-another-from-maverick"], ["Yahoo", "https://www.yahoo.com/now/36-years-ago-top-gun-170054818.html"]] },

  { id: "duke-nukem-forever", since: FIRST, kind: "game", emoji: "🚬", name: { en: "Duke Nukem Forever, the game", ar: "لعبة Duke Nukem Forever" }, what: RELEASE, from: "1997-04", to: "2011-06-10",
    sources: [["Guinness World Records", "https://www.guinnessworldrecords.jp/world-records/most-protracted-game-development"], ["Twinfinite", "https://twinfinite.net/features/10-way-gaming-world-changed-since-ffxv-announced/4/"]] },
  { id: "concorde", since: FIRST, kind: "product", emoji: "✈️", name: { en: "Concorde’s passenger years", ar: "رحلات كونكورد مع الركاب" }, what: { en: "first commercial flight to last", ar: "من أول رحلة تجارية إلى آخرها" }, from: "1976-01-21", to: "2003-10-24",
    sources: [["Flightradar24", "https://www.flightradar24.com/blog/aircraft-stories/need-for-speed-the-concorde-story/"], ["The Register", "https://www.theregister.com/2026/01/21/50_years_concorde/"]] },

  // Added 23 Dec 2026, in play from the 25th.
  { id: "voyager-interstellar", since: "2026-12-25", kind: "space", emoji: "📡", name: { en: "Voyager 1 leaving for the stars", ar: "وصول فوياجر 1 إلى ما بين النجوم" }, what: { en: "from launch to interstellar space", ar: "من الإطلاق إلى الفضاء بين النجوم" }, from: "1977-09-05", to: "2012-08-25",
    sources: [["NASA", "https://www.nasa.gov/technology/45-years-ago-voyager-1-begins-its-epic-journey-to-the-outer-planets-and-beyond"], ["Space.com", "https://www.space.com/17688-voyager-1.html"]] },
  { id: "jupiter-trip", since: "2026-12-25", kind: "space", emoji: "🛸", name: { en: "Flying to Jupiter", ar: "الرحلة إلى المشتري" }, what: { en: "the Juno spacecraft, launch to arrival", ar: "مركبة جونو، من الإطلاق إلى الوصول" }, from: "2011-08-05", to: "2016-07-04",
    sources: [["NASA", "https://www.nasa.gov/image-article/this-week-nasa-history-juno-arrives-jupiter-july-4-2016"], ["Smithsonian Air and Space Museum", "https://www.airandspace.si.edu/stories/editorial/day-juno-begins-journey-jupiter"]] },
  { id: "minecraft", since: "2026-12-25", kind: "game", emoji: "⛏️", name: { en: "Minecraft, the game", ar: "لعبة Minecraft" }, what: { en: "from first public version to version 1.0", ar: "من أول نسخة عامة إلى الإصدار 1.0" }, from: "2009-05-17", to: "2011-11-18",
    sources: [["Beebom", "https://beebom.com/when-did-minecraft-come-out/"], ["GAMES.GG", "https://games.gg/minecraft/guides/when-was-minecraft-made-release-date-and-age/"]] },
  { id: "breaking-bad", since: "2026-12-25", kind: "screen", emoji: "🧪", name: { en: "Breaking Bad", ar: "مسلسل Breaking Bad" }, what: { en: "first episode to last", ar: "من أول حلقة إلى آخر حلقة" }, from: "2008-01-20", to: "2013-09-29",
    sources: [["Television Academy", "https://interviews.televisionacademy.com/shows/breaking-bad"], ["Wikipedia", "https://en.wikipedia.org/wiki/Breaking_Bad"]] },
  { id: "brooklyn-bridge", since: "2026-12-25", kind: "build", emoji: "🌁", name: { en: "Brooklyn Bridge", ar: "جسر بروكلين" }, what: BUILD, from: "1870-01", to: "1883-05-24",
    sources: [["Untapped Cities", "https://www.untappedcities.com/vintage-photos-brooklyn-bridge/"], ["Structurae", "https://structurae.net/structures/brooklyn-bridge"]] },
];

const DAY = 86_400_000;
const MONTH = 30.4375;

function pointInTime(text) {
  const [year, month, day] = text.split("-").map(Number);
  if (!month) return Date.UTC(year, 6, 1);
  return Date.UTC(year, month - 1, day || 15);
}

/** Whether the length rests on a date known only to the month or the year. */
export function isApproximate(thing) {
  return Boolean(thing.about) || (!thing.days && (thing.from.length < 10 || thing.to.length < 10));
}

/** How long it took, in days. */
export function daysTaken(thing) {
  return thing.days ?? Math.round((pointInTime(thing.to) - pointInTime(thing.from)) / DAY);
}

/** Whole years and months. Below 100 days the length is shown in days. */
export function lengthParts(thing) {
  const days = daysTaken(thing);
  if (days < 100) return { years: 0, months: 0, days };
  // A year-only start says nothing about months, so only years are claimed.
  if (!thing.days && thing.from.length === 4) return { years: Math.round(days / 365.25), months: 0, days: 0 };
  const months = Math.floor(days / MONTH + 0.02);
  return { years: Math.floor(months / 12), months: months % 12, days: 0 };
}

function arabicCount(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  const rest = n % 100;
  return `${n} ${rest >= 3 && rest <= 10 ? few : many}`;
}

export function lengthText(thing, lang = "en") {
  const { years, months, days } = lengthParts(thing);
  const parts = lang === "ar"
    ? [years && arabicCount(years, "سنة", "سنتان", "سنوات", "سنة"), months && arabicCount(months, "شهر", "شهران", "أشهر", "شهرًا"), days && arabicCount(days, "يوم", "يومان", "أيام", "يومًا")]
    : [years && `${years} ${years === 1 ? "year" : "years"}`, months && `${months} ${months === 1 ? "month" : "months"}`, days && `${days} ${days === 1 ? "day" : "days"}`];
  const text = parts.filter(Boolean).join(lang === "ar" ? " و" : ", ");
  if (!isApproximate(thing)) return text;
  return lang === "ar" ? `المدة التقريبية: ${text}` : `about ${text}`;
}

/** A fair pair: a clear winner even where a date is approximate, and not a giveaway. */
export function isFairPair(a, b) {
  if (a.id === b.id) return false;
  const [short, long] = [daysTaken(a), daysTaken(b)].sort((x, y) => x - y);
  // Two "about" lengths can each be half a year out.
  const slack = [a, b].reduce((sum, t) => sum + (t.days ? (t.about ? 20 : 0) : t.from.length === 4 ? 190 : t.from.length === 7 ? 20 : 0), 0);
  return long - short > slack + 25 && long / short >= 1.12 && long / short <= 5;
}

export const pairKey = (a, b) => [a.id, b.id].sort().join("+");

function seededRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Days a pair rests before it may come back. */
export const PAIR_REST_DAYS = 14;

function pairsFor(number, resting) {
  const date = dateOfNumber(number);
  const pool = timedThings.filter((thing) => thing.since <= date);
  let best = [];
  for (let attempt = 0; attempt < 60 && best.length < PAIRS_PER_DAY; attempt += 1) {
    const random = seededRandom(number * 1000 + attempt);
    const left = shuffled(pool, random);
    const pairs = [];
    while (left.length > 1 && pairs.length < PAIRS_PER_DAY) {
      const a = left.shift();
      const open = left.filter((b) => isFairPair(a, b) && !resting.has(pairKey(a, b)));
      // A bridge against a video game is the fun of it; two bridges are the fallback.
      const b = open.find((other) => other.kind !== a.kind) ?? open[0];
      if (!b) continue;
      left.splice(left.indexOf(b), 1);
      pairs.push([a, b]);
    }
    if (pairs.length > best.length) best = pairs;
  }
  return best;
}

/** The seven pairs of game `number`, the same for everyone. */
export function pairsOfDay(number) {
  const recent = [];
  let pairs = [];
  // Walk up from game 1, so a pair that was just played is left to rest.
  for (let n = 1; n <= number; n += 1) {
    pairs = pairsFor(n, new Set(recent.flat()));
    recent.push(pairs.map(([a, b]) => pairKey(a, b)));
    if (recent.length > PAIR_REST_DAYS) recent.shift();
  }
  return pairs;
}

export function dateOfNumber(number) {
  return new Date(Date.parse(`${TOOK_LONGER_START}T00:00:00Z`) + (number - 1) * DAY).toISOString().slice(0, 10);
}

/** The game number on the player's own calendar date. Before launch day it is 1. */
export function gameNumber(now = new Date()) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.round((today - Date.parse(`${TOOK_LONGER_START}T00:00:00Z`)) / DAY) + 1);
}

/** 0 when the first thing took longer, 1 when the second did. */
export function longerIndex([a, b]) {
  return daysTaken(a) > daysTaken(b) ? 0 : 1;
}

export const tookLongerPath = (lang = "en") => (lang === "ar" ? "/ar/took-longer" : "/took-longer");

/** What a player sends to friends: no spoilers, and their score to beat. */
export function shareMessage({ number, results, lang = "en", origin = "https://zavqera.com" }) {
  const score = results.filter(Boolean).length;
  const L = TOOK_LONGER_LABELS[lang];
  return `${L.title} #${number} ${score}/${results.length}\n${results.map((ok) => (ok ? "✅" : "❌")).join("")}\n${origin}${tookLongerPath(lang)}?f=${score}&utm_source=took-longer`;
}

/** A friend's score from a shared link, or null. */
export function friendScore(value) {
  return typeof value === "string" && /^[0-7]$/.test(value) ? Number(value) : null;
}

export const TOOK_LONGER_LABELS = {
  en: {
    title: "Took Longer",
    metaTitle: "Took Longer: the daily game of how long things take",
    metaDescription: "Which took longer: the Eiffel Tower or GTA VI? Seven pairs a day, ten seconds each. Free, no account, and every answer has its sources.",
    question: "Which took longer?",
    lead: "Seven pairs a day. Ten seconds each. Tap the one that took longer.",
    friend: (score) => `Your friend got ${score}/7. Beat that.`,
    start: (n) => (n ? `Play #${n}` : "Play"), untimed: "Play without the clock", next: "Next", finish: "See my score",
    right: "Right!", wrong: "Nope.", timeout: "Time’s up.",
    longer: "took longer", progress: (n) => `Pair ${n} of ${PAIRS_PER_DAY}`,
    results: ["Impressive. Were you even trying?", "You plan like an airport.", "You plan like an airport.", "A perfectly normal project manager.", "A perfectly normal project manager.", "You know how long things take.", "You know how long things take.", "Perfect. Nobody likes you."],
    share: "Share my score", copied: "Copied", copyFailed: "Copy this:", again: "Play again",
    tomorrow: "Seven new pairs at midnight.",
    answers: "Today’s answers and sources",
    pitch: "Your own work takes longer than planned too. ZAVQERA gives every step an owner, a date and proof.",
    pitchLink: "Turn a plan into a checklist",
    note: "Lengths marked “about” start from a date known only to the month or the year, or are averages. Found a mistake? Write to hello@zavqera.com.",
    other: "العربية",
  },
  ar: {
    title: "أيهما أطول؟",
    metaTitle: "أيهما أطول؟ لعبة يومية عن المدة التي تستغرقها الأشياء",
    metaDescription: "أيهما استغرق وقتًا أطول: برج إيفل أم لعبة GTA VI؟ سبعة أسئلة كل يوم، وعشر ثوانٍ لكل سؤال. مجانية وبلا حساب، ولكل إجابة مصادرها.",
    question: "أيهما استغرق وقتًا أطول؟",
    lead: "سبعة أسئلة كل يوم، وعشر ثوانٍ لكل سؤال. اضغط على ما استغرق وقتًا أطول.",
    friend: (score) => `نتيجة صديقك ${score}/7. هل تتفوق عليه؟`,
    start: (n) => (n ? `ابدأ اللعبة ${n}` : "ابدأ"), untimed: "العب بلا مؤقت", next: "التالي", finish: "نتيجتي",
    right: "صحيح!", wrong: "خطأ.", timeout: "انتهى الوقت.",
    longer: "استغرق وقتًا أطول", progress: (n) => `السؤال ${n} من ${PAIRS_PER_DAY}`,
    results: ["صفر كامل. هذا إنجاز أيضًا.", "أنت تخطط مثل مطار برلين.", "أنت تخطط مثل مطار برلين.", "ستكون مدير مشاريع عاديًا جدًا.", "ستكون مدير مشاريع عاديًا جدًا.", "أنت تعرف كم تستغرق الأشياء.", "أنت تعرف كم تستغرق الأشياء.", "نتيجة كاملة. لن يحبك أحد."],
    share: "شارك نتيجتي", copied: "نُسخت", copyFailed: "انسخ هذا:", again: "العب مرة أخرى",
    tomorrow: "سبعة أسئلة جديدة عند منتصف الليل.",
    answers: "إجابات اليوم ومصادرها",
    pitch: "عملك أيضًا يستغرق وقتًا أطول مما خططت له. ZAVQERA يعطي كل خطوة مسؤولًا وموعدًا وإثباتًا.",
    pitchLink: "حوّل خطتك إلى قائمة مهام",
    note: "المدة «التقريبية» تبدأ من تاريخ معروف بالشهر أو بالسنة فقط، أو هي متوسط. وجدت خطأ؟ اكتب إلى hello@zavqera.com.",
    other: "English",
  },
};
