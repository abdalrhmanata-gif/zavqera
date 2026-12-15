"""Make one tall Pinterest image (1000x1500) per Resolution Receipts goal type,
plus the bulk-create CSV for them.

Input: JSON from tool/pins/export_resolutions.mjs.
Output: public/pins/en/resolutions-2027-<kind>.png and the CSV on stdout.

Run from apps/web:
  node tool/pins/export_resolutions.mjs > /tmp/res.json
  python3 tool/pins/make_resolution_pins.py /tmp/res.json 2026-12-16 > tool/pins/zavqera-resolution-pins.csv
"""
import csv
import datetime as dt
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 1000, 1500
TEAL = (8, 127, 120)
NAVY = (22, 50, 79)
INK = (23, 33, 43)
MUTED = (101, 113, 124)
PAPER = (246, 248, 250)
LINE = (219, 226, 232)
WHITE = (255, 255, 255)
GOLD = (245, 196, 81)

HERE = os.path.dirname(__file__)
FONTS = os.path.join(HERE, "..", "..", "public", "fonts")
LATIN = os.path.join(FONTS, "NotoSans-Regular.ttf")
# Not shipped with the site: the bold face only exists on the machine that draws the pins.
LATIN_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
ICON = os.path.join(HERE, "..", "..", "public", "brand", "zavqera-icon-512.png")
OUT = os.path.join(HERE, "..", "..", "public", "pins", "en")
SITE = "https://zavqera.com"

# Pinterest titles: what people type in December and January.
TITLES = {
    "fitness": "2027 Fitness Goals: a 12-Month Plan You Can Actually Keep",
    "weight": "Weight Loss Resolution 2027: Month-by-Month Plan",
    "save": "How to Save $5,000 in 2027: 12-Month Savings Plan",
    "debt": "Pay Off Debt in 2027: 12-Month Debt Payoff Plan",
    "career": "Career Goals 2027: a Month-by-Month Plan to Get Promoted",
    "business": "Start a Side Business in 2027: 12-Month Plan",
    "learn": "Learn a Language in 2027: 12-Month Study Plan",
    "read": "Read 24 Books in 2027: Monthly Reading Plan",
    "quit": "Break a Bad Habit in 2027: 12-Month Plan",
    "wellbeing": "Sleep Better in 2027: 12-Month Self-Care Plan",
    "people": "Family Goals 2027: Stay Close, Month by Month",
    "create": "Write a Book in 2027: 12-Month Plan",
}
KEYWORDS = {
    "fitness": "2027 fitness goals, new year resolution, workout plan, half marathon plan, goal planner",
    "weight": "weight loss plan, new year resolution 2027, healthy habits, goal tracker, monthly plan",
    "save": "save money plan, savings challenge 2027, budget, money goals, new year resolution",
    "debt": "debt payoff plan, pay off credit card, debt free 2027, budget, money goals",
    "career": "career goals 2027, get promoted, career planning, new year goals, work goals",
    "business": "side hustle, start a business 2027, small business plan, new year goals, entrepreneur",
    "learn": "learn a language, learn spanish, study plan 2027, new year resolution, self improvement",
    "read": "reading goals 2027, reading challenge, books to read, reading plan, new year resolution",
    "quit": "break bad habits, quit smoking plan, habit tracker, new year resolution 2027, self improvement",
    "wellbeing": "sleep better, self care plan 2027, wellness goals, healthy habits, new year resolution",
    "people": "family goals, relationship goals 2027, new year resolution, quality time, monthly plan",
    "create": "write a book, writing goals 2027, creative goals, new year resolution, monthly plan",
}


def f(size, bold=False):
    return ImageFont.truetype(LATIN_BOLD if bold and os.path.exists(LATIN_BOLD) else LATIN, size)


def wrap(draw, text, font, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if draw.textlength(trial, font=font) <= width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def make(item):
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    # Header band
    d.rectangle([0, 0, W, 330], fill=TEAL)
    d.text((60, 46), "2027 RESOLUTION PLAN", font=f(30, True), fill=GOLD)
    y = 96
    for line in wrap(d, item["example"] + " in 2027", f(70, True), W - 120)[:2]:
        d.text((60, y), line, font=f(70, True), fill=WHITE)
        y += 84
    d.text((60, max(y + 8, 270)), "12 months · one step a month · proof you did it", font=f(28), fill=WHITE)
    # Month rows
    y = 370
    step_font, month_font = f(29), f(26, True)
    for row in item["plan"]:
        lines = wrap(d, row["step"], step_font, W - 230)[:2]
        h = 44 + 36 * (len(lines) - 1)
        d.rounded_rectangle([60, y - 8, 160, y + 34], radius=10, fill=NAVY)
        d.text((110, y + 13), row["month"][:3].upper(), font=month_font, fill=WHITE, anchor="mm")
        for i, line in enumerate(lines):
            d.text((185, y - 2 + 36 * i), line, font=step_font, fill=INK)
        y += h + 30
        d.line([185, y - 17, W - 60, y - 17], fill=LINE, width=2)
    # Footer
    d.rectangle([0, H - 140, W, H], fill=WHITE)
    d.line([0, H - 140, W, H - 140], fill=LINE, width=2)
    icon = Image.open(ICON).convert("RGBA").resize((72, 72))
    img.paste(icon, (60, H - 106), icon)
    d.text((152, H - 104), "Free plan, receipt and calendar file", font=f(30, True), fill=INK)
    d.text((152, H - 62), "zavqera.com/resolutions", font=f(28), fill=TEAL)
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, f"resolutions-2027-{item['id']}.png"))


def main():
    data = json.load(open(sys.argv[1], encoding="utf-8"))
    start = dt.datetime.fromisoformat(sys.argv[2])
    for item in data:
        make(item)
    w = csv.writer(sys.stdout)
    w.writerow(["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"])
    for i, item in enumerate(data):
        when = start + dt.timedelta(days=i // 2, hours=9 if i % 2 == 0 else 19)
        first = item["plan"][0]["step"]
        desc = (f"A 12-month plan for \"{item['example']}\": one small step a month, starting with \"{first}\", "
                f"and the proof to keep each time. Type your own resolution and get a free receipt and calendar reminders.")
        link = f"{SITE}/resolutions?k={item['id']}&utm_source=pinterest&utm_medium=social&utm_campaign=resolutions-2027"
        w.writerow([TITLES[item["id"]], f"{SITE}/pins/en/resolutions-2027-{item['id']}.png", "New Year Resolutions 2027", "",
                    desc[:500], link, when.strftime("%Y-%m-%dT%H:%M:%S"), KEYWORDS[item["id"]]])


if __name__ == "__main__":
    main()
