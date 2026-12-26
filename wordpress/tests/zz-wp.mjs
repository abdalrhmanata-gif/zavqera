import { chromium } from "playwright-core"; import { readFileSync } from "node:fs"; import { listInLink } from "./lib/shared-list.mjs"; import { readImport, listsFrom } from "./lib/shared-list-import.mjs";
const want = {
  wprm: ["Lemon & Honey Cake: # For the cake; 3 cups flour (all purpose / sifted); ½ cup butter, softened; # Icing; 2 tbsp honey; 1 lemon; 1 pinch salt & love"],
  plain: ["Plain page’s & title: 500 g beef; 8 tortillas; # Salsa; 2 tomatoes; 1 lime"], jet: ["Jet page’s & title: 1 onion; 1 l stock"], hidden: ["Bread: 500 g flour; 7 g yeast"],
  two: ["Pancakes: 2 eggs; 1 cup milk", "Syrup: 100 g sugar; 1 lemon, juiced"], manual: ["Party & more: Water b; Lemonade 50% / sweet"], short: ["Pasta: 400 g spaghetti; 2 cloves garlic"],
  chosen: ["Lemon & Honey Cake: # For the cake; 1 1/2 cups flour (all purpose / sifted); ½ cup butter, softened; # Icing; 2 tbsp honey; 1 lemon; 1 pinch salt & love"], none: [],
  zoom: ["Pie: # For the dough; 300 g flour; 1 egg; # Filling; 200 g cheese; 1 onion"], table: ["Suppe: 500 g Kartoffeln; 1 Bund Suppengrün; 1 l Brühe"],
  packed: ["Tortilla: 4-5 mittelgroße Kartoffeln; 4 Eier (L); 1/2 Zwiebel, fein gewürfelt; Salz, Pfeffer; 120-240ml Olivenöl zum Frittieren"], bold: ["Bold: Salt; Bread; Butter"],
  notes: ["Mousse: 3 eggs; 100 g sugar; 2 dl cream"], same: ["Cake: # Cake; 1 cup sugar; 2 cups flour; 1 tsp vanilla; # Cream; 1/2 cup sugar; 1 cup butter; 1 tsp vanilla"], ar: ["Ar: ٢ كوب طحين; ملح"],
  pour4: ["Poulet au citron: 8 pilons de poulet; 6 CS de jus de citron; Sel et poivre"], liste: ["Quiche lorraine: 200 g de lardons; 3 œufs"], typed: ["Bizcocho casero: 6 huevos; 200 gramos de azúcar; ralladura de 1/2 limón"],
  tabs: ["Apfelkuchen: 150 g Butter; 125 g Zucker; 5 Ei(er)"], steps: ["Kartoffelsuppe: 1 kg Kartoffeln; 1 Zwiebel"], comment: [],
};
const ids = JSON.parse(readFileSync("/home/claude/wp/ids.json")); const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const c = await b.newContext({ viewport: { width: 390, height: 900 } }); const p = await c.newPage(); let bad = 0; p.on("pageerror", (e) => { bad++; console.log("PAGEERROR", e.message); });
const other = new Set(); p.on("request", (r) => { const h = new URL(r.url()).host; if (h !== "localhost:8088") other.add(h); });
for (const [name, id] of Object.entries(ids)) {
  await p.goto("http://localhost:8088/?p=" + id);
  if (name === "wprm") await p.evaluate(() => { document.getElementById("amt").textContent = "3"; });
  const got = []; for (const a of await p.locator(".zavqera-list-button").all()) { await a.dispatchEvent("pointerdown"); const g = listInLink(new URL(await a.getAttribute("href")).hash); const l = listsFrom(readImport(g.items.join("\n")), g.title)[0]; got.push(g.title + ": " + l.items.map((x) => (x.head ? "# " : "") + x.text).join("; ")); }
  const ok = JSON.stringify(got) === JSON.stringify(want[name]); if (!ok) { bad++; console.log("BAD", name, JSON.stringify(got)); }
  await p.screenshot({ path: `/tmp/wp-${name}.png`, fullPage: true });
}
console.log(Object.keys(ids).length, "pages,", bad, "bad; other hosts:", [...other].join(" ") || "none"); await b.close();
