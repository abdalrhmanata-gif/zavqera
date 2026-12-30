"""Tries the extension in Chromium on a page built like To Do's, without To Do itself.

python3 try.py page.html <folder for pictures>
"""
import sys, tempfile, pathlib, urllib.parse
from playwright.sync_api import sync_playwright

SRC = str(pathlib.Path(__file__).resolve().parents[1] / "src")
PAGE = pathlib.Path(sys.argv[1]).read_text().replace("<style>", "<style nonce=t>").replace("<script>", "<script nonce=t>")
OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)

def check(name, ok, seen=""):
    print("ok  " if ok else "FAIL", name, "" if ok else seen)
    check.bad += not ok
check.bad = 0

with sync_playwright() as p:
    for lang in ["en-US", "ar", "de"]:
        ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel="chromium", headless=True, viewport={"width": 1100, "height": 680}, locale=lang,
            color_scheme="dark" if lang == "ar" else "light", args=[f"--disable-extensions-except={SRC}", f"--load-extension={SRC}", f"--lang={lang}"], env={"LANGUAGE": lang.split("-")[0], "HOME": tempfile.mkdtemp()})
        ctx.grant_permissions(["clipboard-read", "clipboard-write"])
        errors = []
        ctx.route("https://to-do.live.com/**", lambda r: r.fulfill(body=PAGE, headers={"content-type": "text/html", "content-security-policy": "default-src 'none'; script-src 'nonce-t'; style-src 'nonce-t'; style-src-attr 'unsafe-inline'"}))
        ctx.route("https://zavqera.com/**", lambda r: r.fulfill(body="<title>z</title>", content_type="text/html"))
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto("https://to-do.live.com/tasks/")
        bar = page.locator("#zavqera-list-mover .bar")
        bar.wait_for(timeout=5000)
        page.screenshot(path=OUT / f"{lang}-bar.png")
        bar.click()
        main = page.locator("#zavqera-list-mover .main")
        main.wait_for(timeout=8000)
        page.screenshot(path=OUT / f"{lang}-panel.png")
        check(f"{lang}: our style survives strict page rules", main.evaluate("e => getComputedStyle(e).backgroundColor") in ("rgb(8, 127, 120)", "rgb(6, 102, 96)"))
        items = page.locator("#zavqera-list-mover li").all_text_contents()
        check(f"{lang}: six open items, no completed one", len(items) == 6 and "Old thing" not in items, items)
        if lang == "en-US":
            with ctx.expect_page() as opened: main.click()
            url = opened.value.url
            q = urllib.parse.parse_qs(url.split("#")[1])
            check("link: name, items, counted source", q["title"] == ["Groceries"] and q["items"][0].split("|") == ["Milk", "Bread / rye", "Olive oil & salt", "قهوة", "Eggs, 12", "<b>Soap</b>"] and "utm_source=todo-mover" in url, url)
            page.bring_to_front()
            page.locator(".also button").first.click(); page.wait_for_timeout(300)
            check("copy", page.evaluate("navigator.clipboard.readText()").startswith("Groceries\n- Milk\n- Bread | rye"), page.evaluate("navigator.clipboard.readText()"))
            with page.expect_download() as d: page.locator(".also button").nth(1).click()
            check("file", d.value.suggested_filename == "Groceries.txt" and "- قهوة" in pathlib.Path(d.value.path()).read_text(), d.value.suggested_filename)
            main.focus(); page.keyboard.press("Escape")
            check("Escape closes, keys stay out of To Do", bar.is_visible() and "Escape" not in (page.evaluate("window.keys||[]")), page.evaluate("window.keys||[]"))
            for n, c, text in [(130, None, "Open items: 130."), (340, None, "end: 40."), (6, 9, "counts 3 more"), (0, None, "no open"), ("130&view=list", None, "Open items: 130."), ("340&view=list", None, "end: 40.")]:
                page.goto(f"https://to-do.live.com/tasks/?n={n}" + (f"&c={c}" if c else ""))
                bar.click(); page.locator("#zavqera-list-mover .panel p").first.wait_for()
                page.wait_for_function("() => !/Reading/.test(document.querySelector('#zavqera-list-mover').shadowRoot.querySelector('.panel').textContent)", timeout=60000)
                seen = page.locator("#zavqera-list-mover .panel").inner_text()
                check(f"{n} items, menu says {c or n}", text in seen, seen[:200])
            page.evaluate("document.querySelector('.listTitle').textContent='Packing'"); page.wait_for_timeout(1200)
            check("another list closes the panel", bar.is_visible())
        check(f"{lang}: no page errors", not errors, errors)
        box = page.locator("#zavqera-list-mover").evaluate("e => [document.documentElement.scrollWidth, innerWidth]")
        check(f"{lang}: page is no wider", box[0] <= box[1], box)
        ctx.close()
    b = p.chromium.launch(); pg = b.new_page()
    svg = (pathlib.Path(SRC).parent / "tool/icon.svg").read_text()
    for s in [16, 32, 48, 128]:
        pg.set_viewport_size({"width": s, "height": s}); pg.set_content(f"<style>body{{margin:0;background:transparent}}svg{{display:block;width:{s}px;height:{s}px}}</style>{svg}")
        pg.screenshot(path=f"{SRC}/icons/icon-{s}.png", omit_background=True)
    b.close()
sys.exit(1 if check.bad else 0)
