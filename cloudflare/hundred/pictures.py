# Makes public/og-*.png and icon.png with the page's own drawing. Needs the local copy on port 8799.
import base64, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
JS = """async ([lang, kind]) => {
  const { WORDS } = await import('/words.js'), { drawHouse, levels } = await import('/house.js');
  await document.fonts.load('400 60px Bagel');
  const icon = lang === 'icon', c = document.createElement('canvas'); c.width = icon ? 256 : 1200; c.height = icon ? 256 : 630; const p = c.getContext('2d');
  p.fillStyle = icon ? '#a9d6f0' : '#ffc42e'; p.fillRect(0, 0, c.width, c.height);
  if (icon) { p.translate(-8, -22); p.scale(0.68, 0.68); drawHouse(p, { level: 1, spill: 0.5, calm: true }); return c.toDataURL(); }
  p.strokeStyle = '#ffd05a'; p.lineWidth = 4; p.beginPath(); for (let x = 40; x < 1200; x += 90) { p.moveTo(x, 0); p.lineTo(x, 630); } for (let y = 40; y < 630; y += 90) { p.moveTo(0, y); p.lineTo(1200, y); } p.stroke();
  p.save(); p.translate(630, 50); p.scale(1.36, 1.36); drawHouse(p, { ...levels(128), calm: true, number: 128, mood: 'over' }); p.restore();
  // The largest letters that fit, with the lines about equally long.
  p.fillStyle = '#12356b'; const words = WORDS[lang][kind].q.split(' '); let px = 94, lines;
  const wrap = (max) => { const out = ['']; for (const w of words) { const n = out.at(-1) ? out.at(-1) + ' ' + w : w; if (p.measureText(n).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = n; } return out; };
  do { px -= 2; p.font = `400 ${px}px Bagel`; lines = wrap(520); } while ((lines.length * px * 1.08 > 400 || lines.some((l) => p.measureText(l).width > 520)) && px > 40);
  for (let max = 510; max > 150; max -= 10) { const next = wrap(max); if (next.length > lines.length || next.some((l) => p.measureText(l).width > 520)) break; lines = next; }
  const high = lines.length * px * 1.08; lines.forEach((l, i) => p.fillText(l, 56, 262 - high / 2 + px * 0.85 + i * px * 1.08));
  p.font = '400 46px Bagel'; const wide = p.measureText('100.zavqera.com').width; p.beginPath(); p.roundRect(56, 498, wide + 60, 80, 18); p.fill(); p.fillStyle = '#fff'; p.fillText('100.zavqera.com', 86, 554);
  return c.toDataURL();
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); g = b.new_page(); g.goto("http://localhost:8799/?s=test"); g.wait_for_timeout(800)
    for lang, kind, name in [("en","home","og-en"),("es","home","og-es"),("fr","home","og-fr"),("de","home","og-de"),("pt","home","og-pt"),("nb","home","og-nb"),("en","work","og-work"),("icon","","icon")]:
        open(f"{HERE}/public/{name}.png", "wb").write(base64.b64decode(g.evaluate(JS, [lang, kind]).split(",")[1]))
    b.close()
# Then make them small: 128 colours are enough for a flat drawing.
from PIL import Image
for name in ("en", "es", "fr", "de", "pt", "nb", "work"):
    path = f"{HERE}/public/og-{name}.png"; Image.open(path).convert("RGB").quantize(128, method=2, dither=0).save(path)
