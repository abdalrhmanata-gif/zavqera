import { chromium } from "playwright-core"; import { readFileSync } from "node:fs"; import { listInLink } from "./lib/shared-list.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] }); const c = await b.newContext({ viewport: { width: 390, height: 900 } }); const p = await c.newPage(); let bad = 0; p.on("pageerror", (e) => { bad++; console.log("PAGEERROR", e.message); });
await p.route("https://zavqera.com/recipe-button.js", (r) => r.fulfill({ contentType: "text/javascript", body: readFileSync("public/recipe-button.js", "utf8") }));
const S = (d = "") => `<script src="https://zavqera.com/recipe-button.js" ${d} defer></script>`;
const read = async () => { const out = []; for (const a of await p.locator(".zavqera-list-button").all()) { const g = listInLink(new URL(await a.getAttribute("href")).hash); out.push(`${g.title}: ${g.items.join("; ")}`); } return out; };
const open = async (body, wait = 250) => { await p.unroute("http://blog.test/**"); await p.route("http://blog.test/**", (r) => r.fulfill({ contentType: "text/html", body: `<html lang="en"><meta charset="utf-8"><title>Doc</title><body>${body}${S()}</body></html>` })); await p.goto("http://blog.test/x"); await p.waitForTimeout(wait); };
const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { bad++; console.log("BAD", name, JSON.stringify(got)); } };
const typed = [
  ["br", `<h1>My blog</h1><div class="post hentry"><h3 class="post-title">Liquorice Cupcakes</h3><div>I love them.<br><b>Ingredients</b><br>2 eggs<br>75g caster sugar<br><span>110g</span> butter<br>Icing sugar for decoration<br><br><b>Method</b><br>Preheat the oven.</div></div>`, ["Liquorice Cupcakes: 2 eggs; 75g caster sugar; 110g butter; Icing sugar for decoration"]],
  ["p", `<article><h1>Cookies</h1><p><strong>Ingredients</strong> (for 15 cookies)</p><p>100 gr dark chocolate</p><p>1 egg</p><p>Salt</p><p>Preheat the oven to 160°C.</p></article>`, ["Cookies: 100 gr dark chocolate; 1 egg; Salt"]],
  ["same line", `<article><h1>Butter cookies</h1><div>Ingredients : 110g Superfine Flour (sieved)</div><div>25g Potato Flour</div><div>Pinch of Salt</div><div>1. Beat butter</div></article>`, ["Butter cookies: 110g Superfine Flour (sieved); 25g Potato Flour; Pinch of Salt"]],
  ["groups", `<article><h1>Banana pie</h1><p>Ingredients for pie crust:<br>125 gm. Butter<br>1 no. egg<br>Fillings:<br>3 Bananas</p><p>method:</p><p>Beat.</p></article>`, ["Banana pie: 125 gm. Butter; 1 no. egg; Fillings:; 3 Bananas"]],
  ["line ends", `<article><h1>Orange</h1><p>Ingredients :</p><p style="white-space:break-spaces"><span>85g Butter</span><span>\n</span><span>60g Sugar</span><span>\n</span><span>1pc Egg Yolk\nPinch of Salt</span></p><p>Step by Step:</p></article>`, ["Orange: 85g Butter; 60g Sugar; 1pc Egg Yolk; Pinch of Salt"]],
  ["only talk", `<article><h1>Labels</h1><p>Ingredients</p><p>They matter</p><p>More than you think</p><p>Really</p></article>`, []],
  ["two parts", `<article><h1>Cake</h1><h2>Ingredient notes</h2><ul><li>Butter: any</li></ul><h2>Ingredients for the cake</h2><ul><li>2 eggs</li><li>100 g sugar</li></ul><h2>Ingredients for the icing</h2><ul><li>1 lemon</li><li>50 g butter</li></ul><h2>Steps</h2></article>`, ["Cake: Ingredients for the cake:; 2 eggs; 100 g sugar; Ingredients for the icing:; 1 lemon; 50 g butter"]],
  ["two recipes", `<article><h1>Two sauces</h1><h2>Mint sauce</h2><h3>Ingredients</h3><ul><li>Mint</li><li>Vinegar</li></ul><h2>Apple sauce</h2><h3>Ingredients</h3><ul><li>3 apples</li><li>Sugar</li></ul></article>`, ["Mint sauce: Mint; Vinegar", "Apple sauce: 3 apples; Sugar"]],
];
for (const [name, body, want] of typed) { await open(body); is(name, await read(), want); }
const pie = "<article><h1>Pie</h1><h2>Ingredients</h2><ul><li>2 eggs</li><li>1 cup milk</li></ul></article>"; const soup = "<article><h1>Soup</h1><h2>Ingredients</h2><ul><li>1 onion</li><li>1 l stock</li></ul></article>";
await open(`<div id="r"></div><script>setTimeout(()=>{r.innerHTML='${pie}'},1500)</script>`, 3000); is("written late", await read(), ["Pie: 2 eggs; 1 cup milk"]);
await open(`<div id="r">${pie}</div><script>setTimeout(()=>{r.innerHTML='${pie}'},3500)</script>`, 4400); is("wiped and written again", await read(), ["Pie: 2 eggs; 1 cup milk"]);
await open(`<div id="r">${pie}</div>`, 6500); await p.evaluate((h) => { history.pushState({}, "", "/y"); document.getElementById("r").innerHTML = h; }, soup); await p.waitForTimeout(900); is("next page without loading", await read(), ["Soup: 1 onion; 1 l stock"]);
await open(`<div id="r">${pie}</div>${S()}`, 7000); is("twice", await read(), ["Pie: 2 eggs; 1 cup milk"]);
console.log(bad, "bad"); await b.close();
