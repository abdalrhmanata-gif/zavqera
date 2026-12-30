"""Store pictures from three screenshots: python3 store-pictures.py button.jpg panel.jpg list.jpg"""
import base64, pathlib, sys
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parents[1]
uri = lambda p: "data:image/jpeg;base64," + base64.b64encode(pathlib.Path(p).read_bytes()).decode()
icon = (here / "tool/icon.svg").read_text()
CSS = """*{box-sizing:border-box;margin:0}body{width:1280px;height:800px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;background:#0b4f4b}
.head{height:225px;padding:0 64px;display:flex;flex-direction:column;justify-content:center}h1{font-size:50px;line-height:1.12;letter-spacing:-.02em;font-weight:700}p{margin-top:12px;font-size:25px;color:#cfe9e6}
.shot{position:relative;width:1280px;height:575px}.shot img{width:1280px;height:575px;display:block}.hide{position:absolute;right:0;top:0;width:96px;height:47px;background:#2564cf}"""
def wide(title, sub, img): return f"<style>{CSS}</style><div class=head><h1>{title}</h1><p>{sub}</p></div><div class=shot><img src='{uri(img)}'><div class=hide></div></div>"
third = f"""<style>{CSS} body{{display:flex;align-items:center;padding:0 72px;gap:64px}} .phone{{flex:none;width:430px;height:720px;border-radius:44px;border:12px solid #10292b;background:#f3f7fc;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);padding-top:18px}} .phone img{{width:418px;margin-inline-start:0;display:block}} .words h1{{font-size:62px}} .words p{{font-size:28px;line-height:1.4;margin-top:22px}}</style>
<div class=words><h1>Everyone opens the same list</h1><p>They tap your link and can tick, add and change items. No app and no account, on any phone.</p></div><div class=phone><img src='{uri(sys.argv[3])}'></div>"""
tile = f"""<style>*{{box-sizing:border-box;margin:0}}body{{width:440px;height:280px;background:#0b4f4b;color:#fff;font-family:Inter,sans-serif;padding:34px 32px;display:flex;flex-direction:column;justify-content:space-between}}svg{{width:84px;height:84px}}h1{{font-size:35px;line-height:1.15;letter-spacing:-.02em}}</style>{icon}<h1>Take your shared list along. Keep everyone on it.</h1>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size, html in [("screenshot-1-button", (1280, 800), wide("One button on your shared list", "To Do retires on June 30, 2027. Your list doesn't have to.", sys.argv[1])),
        ("screenshot-2-panel", (1280, 800), wide("See the list, then open it as one link", "Or copy it as text, or save it as a file.", sys.argv[2])),
        ("screenshot-3-everyone", (1280, 800), third), ("small-promo-tile-440x280", (440, 280), tile)]:
        page = b.new_page(viewport={"width": size[0], "height": size[1]}); page.set_content(html); page.wait_for_timeout(300)
        page.screenshot(path=here / f"store/{name}.png"); page.close()
    b.close()
