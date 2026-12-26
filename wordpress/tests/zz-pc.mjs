import { chromium } from "playwright-core"; import { readFileSync } from "node:fs";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] }); const c = await b.newContext({ viewport: { width: 1280, height: 1400 } }); const p = await c.newPage();
p.on("response", async (r) => { if (r.url().includes("admin-ajax")) console.log("AJAX", r.status(), (r.request().postData()||"").replace(/\s+/g," ").match(/name="action" ([a-z_]+)/)?.[1] || r.url().slice(-60), (await r.text()).replace(/\s+/g," ").slice(0, 700)); });
await p.goto("http://localhost:8088/wp-login.php"); await p.waitForTimeout(1000); await p.fill("#user_login", "tester"); await p.fill("#user_pass", readFileSync("/home/claude/wp/test-login.txt", "utf8").trim()); await p.click("#wp-submit"); await p.waitForURL(/wp-admin/);
await p.goto("http://localhost:8088/wp-admin/plugins.php"); const on = p.locator("#activate-plugin-check"); if (await on.count()) { await on.click(); await p.waitForLoadState(); }
await p.goto("http://localhost:8088/wp-admin/tools.php?page=plugin-check"); console.log(p.url(), (await p.locator("body").innerText()).slice(0, 700));
await p.selectOption("select#plugin-check__plugins-dropdown", { label: "Zavqera Shared Shopping List for Recipes" }).catch((e) => console.log(String(e).slice(0, 200)));
for (const x of await p.locator('#wpbody-content input[type="checkbox"]').all()) if (await x.isVisible()) await x.check().catch(() => {});
await p.waitForTimeout(2500); await p.click("#plugin-check__submit"); await p.waitForTimeout(4000); await p.waitForFunction(() => !document.querySelector("#plugin-check__spinner.is-active, .spinner.is-active"), null, { timeout: 280000 }); await p.waitForTimeout(1500);
console.log("=== RESULT\n" + (await p.locator("#wpbody-content").innerText()).slice(-3500)); await p.screenshot({ path: "/tmp/pc.png", fullPage: true }); await b.close();
