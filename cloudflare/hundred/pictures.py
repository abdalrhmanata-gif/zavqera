# Makes public/og-*.png and icon.png with the page's own drawing. Needs the local copy on port 8799.
import base64, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
JS = """async ([lang, kind]) => {
  const { WORDS } = await import('/words.js'), { drawHouse, levels } = await import('/house.js');
  await document.fonts.load('400 60px Bagel');
  const icon = lang === 'icon', c = document.createElement('canvas'); c.width = icon ? 256 : 1200; c.height = icon ? 256 : 630; const p = c.getContext('2d');
  p.fillStyle = '#a9d6f0'; p.fillRect(0, 0, c.width, c.height);
  if (icon) { p.translate(-8, -22); p.scale(0.68, 0.68); drawHouse(p, { level: 1, spill: 0.5, calm: true }); return c.toDataURL(); }
  p.strokeStyle = '#bfe1f4'; p.lineWidth = 4; p.beginPath(); for (let x = 40; x < 1200; x += 90) { p.moveTo(x, 0); p.lineTo(x, 630); } for (let y = 40; y < 630; y += 90) { p.moveTo(0, y); p.lineTo(1200, y); } p.stroke();
  p.save(); p.translate(628, 26); p.scale(1.4, 1.4); drawHouse(p, { ...levels(128), calm: true, number: 128 }); p.restore();
  p.fillStyle = '#12356b'; const words = WORDS[lang][kind].q.split(' '); let px = 84, lines;
  do { px -= 2; p.font = `400 ${px}px Bagel`; lines = ['']; for (const w of words) { const n = lines.at(-1) ? lines.at(-1) + ' ' + w : w; if (p.measureText(n).width > 560 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = n; } } while ((lines.length * px * 1.1 > 440 || lines.some((l) => p.measureText(l).width > 560)) && px > 40);
  const high = lines.length * px * 1.1; lines.forEach((l, i) => p.fillText(l, 64, 315 - 40 - high / 2 + px * 0.85 + i * px * 1.1));
  p.fillStyle = '#12356b'; p.beginPath(); p.roundRect(64, 520, 400, 66, 16); p.fill(); p.fillStyle = '#ffc42e'; p.font = '400 40px Bagel'; p.fillText('100.zavqera.com', 92, 566);
  return c.toDataURL();
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); g = b.new_page(); g.goto("http://localhost:8799/?s=test"); g.wait_for_timeout(800)
    for lang, kind, name in [("en","home","og-en"),("es","home","og-es"),("fr","home","og-fr"),("de","home","og-de"),("pt","home","og-pt"),("nb","home","og-nb"),("en","work","og-work"),("icon","","icon")]:
        open(f"{HERE}/public/{name}.png", "wb").write(base64.b64decode(g.evaluate(JS, [lang, kind]).split(",")[1]))
    b.close()
