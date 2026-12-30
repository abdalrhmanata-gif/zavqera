"""Tries the packed extension in Chromium on a page built like Copilot's.

python3 try.py <folder for pictures and files>
"""
import base64, sys, tempfile, pathlib, zipfile
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
SRC = str(HERE.parent / "src")
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
bad = 0
def check(name, ok, seen=""):
    global bad
    print("ok  " if ok else "FAIL", name, "" if ok else seen); bad += not ok

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel="chromium", headless=True, viewport={"width": 900, "height": 640},
        args=[f"--disable-extensions-except={SRC}", f"--load-extension={SRC}"])
    ctx.route("https://copilot.com/**", lambda r: r.fulfill(body=(HERE / "copilot.html").read_text(), content_type="text/html"))
    ctx.route("https://zavqera.com/**", lambda r: r.fulfill(body="<title>z</title>", content_type="text/html"))
    worker = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker")
    ident = worker.url.split("/")[2]
    page = ctx.new_page(); errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("https://copilot.com/chat?n=12")
    row = page.locator(".zavqera-turn-row").first
    row.wait_for(timeout=6000)
    check("one row under each answer on the page", page.locator(".zavqera-turn-row").count() == page.locator("[data-testid=markdown-reply]").count())
    page.screenshot(path=OUT / "row.png")
    with page.expect_download() as d: row.get_by_text("Word").click()
    d.value.save_as(OUT / "answer.docx")
    text = zipfile.ZipFile(OUT / "answer.docx").read("word/document.xml").decode()
    check("Word: code once, no button words", text.count("rent = 1500") == 1 and "Copy" not in text and "Python" not in text and "End of 0" in text)
    with page.expect_download() as d: row.get_by_text("Excel").click()
    d.value.save_as(OUT / "answer.xlsx")
    check("Excel: the table has a sheet", "1500" in zipfile.ZipFile(OUT / "answer.xlsx").read("xl/worksheets/sheet2.xml").decode())
    with ctx.expect_page() as opened: row.locator(".zavqera-turn").click()
    url = opened.value.url; code = url.split("#t=")[-1]
    sent = base64.urlsafe_b64decode(code + "=" * (-len(code) % 4)).decode()
    check("checklist: source, steps, table words apart", "utm_medium=copilot#t=" in url and "1. Research your market" in sent and "Rent 1500" in sent and sent.count("rent = 1500") == 1, sent); opened.value.close()
    with ctx.expect_page() as opened: row.get_by_text("PDF").click()
    pdf = opened.value; pdf.wait_for_selector("#page h1, #page h2", timeout=6000)
    check("PDF page has the answer", "End of 0" in pdf.locator("#page").inner_text()); pdf.close()
    # The toolbar window cannot be pressed in a test, so its two messages are sent from an extension page.
    page.evaluate("document.querySelector('[role=feed]').scrollTop = 4000"); page.wait_for_timeout(300)
    home = ctx.new_page(); home.goto(f"chrome-extension://{ident}/popup.html")
    ask = "async (m) => { const t = (await chrome.tabs.query({})).find((t) => t.index === %d); return chrome.tabs.sendMessage(t.id, { zavqera: m }); }"
    index = home.evaluate("async () => { for (const t of await chrome.tabs.query({})) { const a = await chrome.tabs.sendMessage(t.id, { zavqera: 'answers' }).catch(() => null); if (a) return [t.index, a.answers]; } }")
    check("the window sees answers", index and index[1] > 0, index)
    page.bring_to_front()
    doc = home.evaluate(ask % index[0], "chat")
    ends = [r["t"] for b in doc["blocks"] for r in b.get("runs", []) if r["t"].startswith("End of")]
    asked = [r["t"] for b in doc["blocks"] for r in b.get("runs", []) if r["t"].startswith("Question")]
    check("whole chat: all 12 turns in order, once", ends == [f"End of {i}" for i in range(12)] and asked == [f"Question {i}" for i in range(12)], (ends, asked))
    check("the page is back where it was", abs(page.evaluate("document.querySelector('[role=feed]').scrollTop") - 4000) < 2)
    check("the first question names the file", doc["title"] == "Question 0", doc["title"])
    check("no page errors", not errors, errors)
    ctx.close()
print("bad:", bad); sys.exit(bool(bad))
