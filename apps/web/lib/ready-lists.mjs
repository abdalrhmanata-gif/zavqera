// Ready lists: written once here, taken as a shared list of one's own with one
// press. English only. The names are the words people search for (Bing's
// keyword tool, 26 Sept to 23 Dec 2026). Four have a page of their own: the
// ones that come back every week, which is what the shared list does and a
// printed chart does not. The other four stand on /ready-lists.

export const READY_PATH = "/ready-lists";
/** The day the texts were last read through. */
export const READY_UPDATED = "2026-12-26";

export const READY_WORDS = Object.freeze({
  metaTitle: "Free ready-made lists to share and tick together",
  metaDescription: "Cleaning schedule, chore chart, grocery, moving, packing and wedding lists. Take your own copy with one press and send one link. Free, no app, no account.",
  title: "Ready lists to take and share",
  lead: "Press once, and the list is yours. Change it, send one link, and everyone ticks on their own phone.",
  all: "See all {count} items",
  list: "The list: {count} items",
  questions: "Questions",
  more: "More ready lists",
  none: "None of these?",
  names: "Names, with commas between them (you can also do this later)",
  own: "Make your own list: write or paste it, and send one link.",
  work: "For a team at work: checklists with an owner and proof on every step",
  turnover: "Short-stay turnover checklist with photos",
  whoSees: "Everyone who has the link of your copy can see it and change it. A copy is deleted a year after its last change, unless someone keeps it in an account.",
  fromList: "Ready lists to take: cleaning, chores, groceries, moving, packing, wedding",
});

/** Items are plain words; `every` on a section or an item makes them come back. */
export const READY_LISTS = Object.freeze([
  {
    slug: "house-cleaning-schedule",
    title: "House cleaning schedule",
    text: "Daily, weekly and monthly tasks that come back by themselves.",
    page: {
      metaTitle: "House cleaning schedule to share: daily, weekly, monthly",
      metaDescription: "A ready cleaning schedule for everyone you live with. Take your own copy and send one link. Each task comes back on its next day. Free, no app, no account.",
      title: "A house cleaning schedule that comes back by itself",
      lead: "Everyone you live with opens the same link and ticks what they did. The daily tasks are back tomorrow, the weekly ones next week.",
      parts: [
        { title: "How it works", points: ["Press “Get my own copy”. You get a list of your own, and this page stays as it is.", "Remove what you don't have, and add what is missing.", "Press “⋯” beside a task to put a name on it, or to change its date and how often it comes back.", "Send the link. Whoever opens it can tick, and the others see who did it if a name was typed."] },
        { title: "Sharing the work without an argument", points: ["Count minutes, not tasks. The bathroom is more work than the trash.", "Put one name on each weekly task. A task with two names easily becomes nobody's.", "Agree on what “done” means for the two rooms you disagree about most. One sentence is enough.", "Start with the daily and weekly parts. Add the monthly part when the first weeks have worked."] },
        { title: "Spread the week", points: ["In a new copy, every task starts today. Give the weekly tasks different dates, for example floors on Saturday and bed sheets on Sunday.", "A weekly task keeps its weekday: do it two days late, and it is still due on its usual day next time."] },
      ],
      questions: [
        ["What happens when I tick a weekly task?", "It moves down to the done ones and comes back on its next date, a week after the date it had. A daily task comes back tomorrow, and a monthly one next month."],
        ["Does it remind us?", "No. It shows what is due today and what is late, but it sends no messages. A task with a date can go into your phone's calendar, which can remind you."],
        ["Does it take turns between people?", "Yes, if you write names. Put them in the field above, or open “Take turns” under your list. When a task is ticked, the next name is on. With one name on a task, it stays with that person."],
        ["How often should each room be cleaned?", "No single answer fits every home. This schedule is a starting point: a home with children, pets or shared bathrooms needs more, a small flat for one needs less."],
        ["Can we print it?", "Yes. “Print” is under the list. A printed page doesn't come back by itself, though."],
      ],
    },
    sections: [
      { name: "Every day", every: "day", items: ["Wash the dishes and wipe the kitchen counters", "Ten minutes: put things back where they live", "Take out the trash if it is full"] },
      { name: "Every week", every: "week", items: ["Clean the toilet, sink and shower", "Vacuum all floors", "Mop the kitchen and bathroom", "Change the sheets", "Change the towels", "Dust the surfaces", "Throw out old food and wipe the fridge shelves"] },
      { name: "Every month", every: "month", items: ["Clean the oven and the hood filter", "Descale the coffee maker and shower head", "Clean the washing machine filter and door seal", "Wipe doors, handles and light switches", "Test the smoke alarms"] },
      { name: "Once a year", every: "year", items: ["Clean behind the fridge, stove and washing machine", "Wash curtains, pillows and comforters", "Clean the windows outside"] },
    ],
  },
  {
    slug: "house-share-cleaning-rota",
    title: "House share cleaning rota",
    text: "Five weekly jobs that go round the house, each with whose turn it is.",
    page: {
      metaTitle: "House share cleaning rota that knows whose turn it is",
      metaDescription: "A free cleaning rota for housemates on one link. Write your names once. When a job is ticked, the next person is on. No app, no account for anyone.",
      title: "A cleaning rota that knows whose turn it is",
      lead: "Write the names of the house once. When Sam ticks the bathroom, Alex is next. Everyone opens the same link, and everyone can see who did it last.",
      parts: [
        { title: "How it works", points: ["Write your names above and press “Get my own copy”. Every job goes round the house, and each one starts with a different person.", "Send the link to the group chat. Nobody needs an app or an account.", "Tick your job when it is done. It shows who did it, and it comes back next week with the next name on it.", "Somebody moves in or out? Open “Take turns” under the list and write the names again."] },
        { title: "A rota that lasts longer than October", points: ["Agree on what “done” means. The jobs here say what belongs to them. Change the words until everybody agrees.", "Give the bins the date of your collection day. A weekly job keeps its weekday.", "Five jobs are enough to start with. Add the oven or the washing machine filter later, press “⋯” and let them repeat every month.", "Bedrooms stay off the rota, and so does washing up. Everyone washes up after themselves, every day.", "A week with exams? Swap: press “⋯” beside the job and change the order of the names."] },
        { title: "If somebody doesn't do their turn", points: ["The job stays with them and is shown as late. Nobody is skipped, and it doesn't move on until somebody ticks it.", "It is a list and not a judge. Talk first, and look at the list together."] },
      ],
      questions: [
        ["How many people can share it?", "Two or more. With names of ordinary length there is room for about fifteen."],
        ["Does it remind us?", "No. It shows what is due and what is late, but it sends no messages. A job with a date can go into your phone's calendar, which can remind you every week, whoever's turn it is."],
        ["Can someone do a job when it isn't their turn?", "Yes, anyone can tick it. The name they typed is shown, and the turn moves on as usual."],
        ["Who can see it?", "Everyone who has the link, and they can also change it. First names or nicknames are enough."],
        ["Can we print it?", "Yes, “Print” is under the list. On paper it shows this week's turns only."],
        ["What does it cost?", "Nothing. ZAVQERA earns from paid plans for teams."],
      ],
    },
    sections: [
      { name: "Every week", every: "week", items: ["Kitchen: worktops, hob, sink and floor", "Bathroom: toilet, shower, sink, mirror and floor", "Bins and recycling: out, back in, new bags", "Living room and hallway: tidy, dust and vacuum", "Fridge and supplies: old food out, shelves wiped, what is missing bought"] },
    ],
  },
  {
    slug: "family-chore-chart",
    title: "Family chore chart",
    text: "A name on each chore, and it starts over tomorrow or next week.",
    page: {
      metaTitle: "Family chore chart online: shared, free, no account",
      metaDescription: "A ready chore chart for the whole family on one link. Put a name on each chore, tick it on any phone, and it comes back tomorrow or next week. Free, no app.",
      title: "A family chore chart that starts over by itself",
      lead: "One link for the whole family. Chores can stay with one person or take turns. What was ticked today is open again tomorrow or next week, so nobody has to draw a new chart.",
      parts: [
        { title: "How it works", points: ["Press “Get my own copy”. You get a chart of your own, and this page stays as it is.", "Write the names above first, and the chores take turns. Or press “⋯” beside a chore and write one name under “For whom”, and it stays with that person.", "Send the link to the family, or open it on the tablet in the kitchen.", "Press a name at the top to see only that person's chores."] },
        { title: "Chores that get done", points: ["Let the children choose two of theirs. A chore you picked is easier to do.", "Write what you can see when it is finished: “clothes in the drawer”, not “tidy up”.", "Keep it to two or three a day for each child, and fewer for the youngest.", "Do the first week together, then let the chart do the asking."] },
        { title: "Which chores fit which child?", points: ["Children differ more than ages do, so take this as a rough guide and go by your own child.", "Small children: put toys in a box, carry their plate, feed a pet with you.", "School children: set the table, make the bed, water plants, pack the bag.", "Teenagers: cook one dinner, do their own laundry, vacuum, clean the bathroom sink."] },
      ],
      questions: [
        ["Does every child need a phone?", "No. One shared phone or tablet is enough. Everything also works in a browser on a computer."],
        ["Does the chart start over every week?", "Each chore does so by itself. A daily chore is open again the next day, a school-day chore skips the weekend, and a weekly one comes back a week after its date."],
        ["Are there points, stars or money?", "No. It shows what is done and who did it. If you use rewards, count them your own way."],
        ["Who can see it?", "Everyone who has the link, and they can also change it. First names or nicknames are enough. Don't write anything on it that you wouldn't put on the fridge."],
        ["Can we print it?", "Yes. “Print” is under the list."],
      ],
    },
    sections: [
      { name: "Every day", every: "day", items: ["Make your bed", "Clear the table", "Load or empty the dishwasher", "Feed the pets", { text: "Pack the bag for tomorrow", every: "weekday" }] },
      { name: "Every week", every: "week", items: ["Take out the trash and recycling", "Tidy your room", "Vacuum the living room", "Clean the bathroom sink and mirror", "Water the plants", "Put your clean clothes away", "Help cook one dinner", "Write what we need on the grocery list"] },
    ],
  },
  {
    slug: "weekly-grocery-list",
    title: "Weekly grocery list",
    text: "In sections, for the whole household, to use again every week.",
    page: {
      metaTitle: "Weekly grocery list to share and use again",
      metaDescription: "A ready grocery list in sections, for the whole household. Take your own copy, send one link, tick in the store, and use it again next week. Free, no account.",
      title: "A weekly grocery list you use again",
      lead: "Most of what you buy is the same every week. Start from a list that is already written, share it with one link, and open it again next week.",
      parts: [
        { title: "How it works", points: ["Press “Get my own copy”. You get a list of your own, and this page stays as it is.", "Remove what you never buy. Add your own brands and amounts.", "Send the link to everyone who shops or eats. What somebody adds at home shows up in the store within seconds.", "When everything is ticked, press “Use this list again”. All items are open for the next week."] },
        { title: "Make it faster in the store", points: ["Look in the fridge first, and tick what you still have. What is left is your shopping list.", "Write the amount in the item: “Milk, 2”, “Onions, 1 kg”.", "Two people shopping? One takes the top half of the list, the other the bottom half.", "Open the list once before you leave. After that it works without a signal too."] },
      ],
      questions: [
        ["Is it sorted by aisle?", "It is in sections: fruit and vegetables, bread, dairy, meat and fish, pantry, frozen and household. What you add yourself goes to the end, and you can move it up."],
        ["Can two people tick at the same time?", "Yes. Both see the change within seconds."],
        ["Does it show prices or plan meals?", "No. It is a list."],
        ["Can ChatGPT, Claude or Gemini write one for us?", "Yes. Ask for your list as a link like this: zavqera.com/shared-list#title=Breakfast&items=milk|eggs|bread. It opens filled in, and you press one button."],
        ["What does it cost?", "Nothing. ZAVQERA earns from paid plans for teams."],
      ],
    },
    sections: [
      { name: "Fruit and vegetables", items: ["Bananas", "Apples", "Lemons", "Onions", "Garlic", "Potatoes", "Carrots", "Tomatoes", "Cucumber", "Salad", "Broccoli"] },
      { name: "Bread and breakfast", items: ["Bread", "Oats or cereal", "Jam or peanut butter", "Coffee and tea"] },
      { name: "Dairy and eggs", items: ["Milk", "Butter", "Cheese", "Yogurt", "Eggs"] },
      { name: "Meat, fish and plant-based", items: ["Chicken", "Ground beef", "Fish", "Tofu or beans"] },
      { name: "Pantry", items: ["Rice", "Pasta", "Canned tomatoes", "Lentils or chickpeas", "Broth", "Olive oil", "Flour", "Sugar and salt"] },
      { name: "Frozen", items: ["Peas or mixed vegetables", "Berries"] },
      { name: "Household", items: ["Toilet paper", "Dish soap", "Laundry detergent", "Trash bags", "Soap and toothpaste"] },
    ],
  },
  {
    slug: "moving-checklist",
    title: "Moving checklist, with move-out cleaning",
    text: "From a month before to the last day, with the cleaning room by room.",
    sections: [
      { name: "A month before", items: ["Read your lease for the notice period and what must be cleaned", "Give notice in writing and keep a copy", "Book the truck or the movers", "Collect boxes, tape and a marker"] },
      { name: "Two weeks before", items: ["Change your address: bank, employer, doctor, mail, subscriptions", "Tell the power, gas, water and internet companies", "Sell or give away what is not coming with you", "Eat what is in the freezer"] },
      { name: "Cleaning: kitchen", items: ["Oven, racks and stovetop", "Range hood and filter", "Fridge and freezer, emptied, defrosted and dry", "Inside and on top of the cabinets", "Sink, faucet and tiles"] },
      { name: "Cleaning: bathroom", items: ["Hard-water marks on faucets, shower head and glass", "Toilet, also behind and under the rim", "Drains, with the hair taken out", "Mold on caulk and tiles"] },
      { name: "Cleaning: every room", items: ["Dust on baseboards, door frames and light switches", "Windows inside, frames and sills", "Marks on walls and doors", "Behind and under the furniture", "Vacuum, then mop"] },
      { name: "The last day", items: ["Compare each room with your move-in report", "Photograph every room and every meter", "Look in the attic, storage, washing machine and mailbox", "Hand over all keys and ask for a receipt", "Pack one bag to open first: toilet paper, chargers, bedding, coffee"] },
    ],
  },
  {
    slug: "travel-packing-list",
    title: "Travel packing list",
    text: "For everyone on the trip, with what is easy to forget.",
    sections: [
      { name: "Do this first", items: ["Check that your passport is valid long enough", "Check visa and entry rules for every country", "Check your airline's bag size and power bank rules"] },
      { name: "In your carry-on bag", items: ["Passport or ID", "Tickets, bookings and insurance, also saved offline", "Bank cards, and a little cash", "Phone, charger and power bank", "Medicines in their own packaging", "Glasses or contact lenses", "Headphones", "One change of clothes", "House keys"] },
      { name: "Clothes", items: ["Underwear and socks for each day, plus one", "Tops", "Pants, skirts or shorts", "Something warm", "Rain jacket", "Sleepwear", "Comfortable shoes", "Swimwear"] },
      { name: "Toiletries", items: ["Toothbrush and toothpaste", "Deodorant", "Shampoo and soap", "Hairbrush", "Razor", "Sunscreen"] },
      { name: "Easy to forget", items: ["Plug adapter", "Sunglasses", "Bag for dirty clothes", "Reusable water bottle"] },
      { name: "Before you lock the door", items: ["Windows closed, thermostat down", "Empty the fridge and the trash", "Someone knows where you are and when you are back"] },
    ],
  },
  {
    slug: "wedding-planning-checklist",
    title: "Wedding planning checklist",
    text: "From a year before to the thank-you cards. Put a name on each task.",
    sections: [
      { name: "A year before, or as early as you can", items: ["Agree on a budget, and who pays for what", "Write the first guest list", "Choose a date and book the venue", "Find out which papers you need to marry, and how long they take"] },
      { name: "Nine to six months before", items: ["Photographer", "Food and cake", "Music", "Send the save-the-dates", "Outfits, with time for alterations", "Someone to lead the ceremony"] },
      { name: "Four to two months before", items: ["Send the invitations with a reply date", "Rings", "Flowers and decorations", "Transport and rooms for guests who travel", "Hair and makeup, with a trial", "Write the vows and ask who will speak"] },
      { name: "The last month", items: ["Chase the missing replies", "Ask about allergies and tell the kitchen", "Make the seating plan", "Write the plan for the day, hour by hour", "Confirm times with everyone you booked", "Pay what is due, and put tips in envelopes"] },
      { name: "The day before", items: ["Give the rings and papers to someone you trust", "Pack a small kit: band-aids, safety pins, tissues, charger", "Give one person the phone numbers, so nobody calls you", "Eat, and go to bed early"] },
      { name: "Afterwards", items: ["Return what was rented or borrowed", "Thank-you cards", "Change names on papers, if you want to"] },
    ],
  },
  {
    slug: "airbnb-turnover-cleaning",
    title: "Airbnb turnover cleaning",
    text: "For host and cleaner, from the open window to the message at the end.",
    sections: [
      { name: "When you arrive", items: ["Open the windows", "Look for damage and things left behind, and take photos", "Start the laundry: sheets, covers, towels"] },
      { name: "Kitchen", items: ["Empty and wipe the fridge", "Wash the dishes, and check the ones in the cabinets", "Stovetop, microwave, coffee maker and counters", "Photos of the microwave, coffee maker and oven, with the doors open", "Empty the trash and put in new bags"] },
      { name: "Bathroom", items: ["Toilet, shower and sink", "Hair out of the drains and off the floor", "Mirror and faucets without marks", "Fresh towels"] },
      { name: "Bedrooms", items: ["Check mattress protectors and pillows for stains", "Make the beds with fresh linen", "Look under the beds and in the drawers"] },
      { name: "Every room", items: ["Dust, also lamps, remote controls and light switches", "Vacuum and mop, also under the sofa"] },
      { name: "Restock", items: ["Toilet paper, soap and shampoo", "Coffee, tea, dish soap and dishwasher tablets", "Trash bags"] },
      { name: "Before you lock up", items: ["Thermostat and lights as the host wants them", "Windows closed, keys in their place", "A photo of every room", "On the way out: a photo of the locked door and the thermostat", "Send the host a few photos, keep the rest by property and date", "Tell the host: done, what is broken, what is running low"] },
    ],
  },
]);

export const READY_PAGES = Object.freeze(READY_LISTS.filter((list) => list.page));
export const readyListPath = (list) => (list.page ? `${READY_PATH}/${list.slug}` : `${READY_PATH}#${list.slug}`);
export const readyPageBySlug = (slug) => READY_PAGES.find((list) => list.slug === slug) ?? null;
export const readyItems = (list) => list.sections.flatMap(({ name, every, items }) => [{ text: name, head: true }, ...items.map((item) => ({ every, ...(typeof item === "string" ? { text: item } : item) }))]);
export const readyCount = (list) => list.sections.reduce((sum, { items }) => sum + items.length, 0);
