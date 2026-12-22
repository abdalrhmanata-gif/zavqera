"""Wave 2 of the Resolution Receipts pins (23-28 Dec 2026): a second design per goal type.

Wave 1 (make_resolution_pins.py) shows the 12 monthly steps. This one shows each month's
step together with the proof to keep, the part no other resolution planner gives, and uses
different search titles, so Pinterest treats them as fresh pins for the same pages.

Run from apps/web:
  node tool/pins/export_resolutions.mjs > /tmp/res.json
  python3 tool/pins/make_resolution_pins_v2.py /tmp/res.json 2026-12-23 > tool/pins/zavqera-resolution-pins-wave2.csv
Output: public/pins/en/resolutions-2027-<kind>-proof.png and the CSV on stdout.
"""
import csv
import datetime as dt
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 1000, 1500
TEAL = (8, 127, 120)
TEAL_SOFT = (225, 242, 240)
NAVY = (22, 50, 79)
INK = (23, 33, 43)
MUTED = (101, 113, 124)
PAPER = (255, 253, 247)
LINE = (226, 222, 210)
WHITE = (255, 255, 255)
GOLD = (196, 140, 20)

HERE = os.path.dirname(__file__)
FONTS = os.path.join(HERE, "..", "..", "public", "fonts")
LATIN = os.path.join(FONTS, "NotoSans-Regular.ttf")
# Not shipped with the site: the bold face only exists on the machine that draws the pins.
LATIN_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
ICON = os.path.join(HERE, "..", "..", "public", "brand", "zavqera-icon-512.png")
OUT = os.path.join(HERE, "..", "..", "public", "pins", "en")
SITE = "https://zavqera.com"

# Different searches from wave 1, same pages.
TITLES = {
    "fitness": "Half Marathon Goal for 2027: Monthly Plan With a Training Log",
    "weight": "Lose Weight in 2027: Monthly Check-In Plan That Keeps You Honest",
    "save": "2027 Savings Challenge: One Step a Month, With Proof",
    "debt": "Debt Free in 2027: Monthly Checklist to Pay Off Your Credit Card",
    "career": "Get Promoted in 2027: 12-Month Career Checklist",
    "business": "Side Hustle Ideas to Launch in 2027: Month-by-Month Checklist",
    "learn": "Learn Spanish in 2027: Monthly Study Plan With Check-Ins",
    "read": "2027 Reading Challenge: Monthly Reading Tracker",
    "quit": "Quit Smoking in 2027: Month-by-Month Plan to Stay Quit",
    "wellbeing": "Better Sleep in 2027: Monthly Habit Plan",
    "people": "Stay Close to Family in 2027: Monthly Plan",
    "create": "How to Write a Book in a Year: Monthly Writing Plan",
}
KEYWORDS = {
    "fitness": "half marathon training, running goals 2027, fitness tracker, new year fitness, training log",
    "weight": "weight loss tracker, weight loss goals 2027, healthy habits, monthly check in, new year resolution",
    "save": "savings challenge 2027, money saving challenge, savings tracker, budget goals, save money",
    "debt": "debt free 2027, debt payoff tracker, credit card payoff, budget, money goals",
    "career": "career goals, how to get promoted, career checklist, work goals 2027, professional development",
    "business": "side hustle ideas, start a side business, small business checklist, 2027 goals, entrepreneur",
    "learn": "learn spanish, language learning plan, study plan, 2027 goals, self improvement",
    "read": "reading challenge 2027, reading tracker, book list, reading goals, monthly reading",
    "quit": "quit smoking, stay quit, habit tracker, new year resolution 2027, healthy habits",
    "wellbeing": "sleep better, sleep habits, self care 2027, wellness goals, healthy routine",
    "people": "family goals, quality time, relationship goals 2027, call your parents, new year goals",
    "create": "how to write a book, writing goals 2027, novel writing plan, creative goals, writing tips",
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
    # Title block, dark text on paper
    d.text((60, 52), "2027 · 12 CHECK-INS · PROOF EACH MONTH", font=f(26, True), fill=GOLD)
    y = 96
    for line in wrap(d, item["example"], f(76, True), W - 120)[:2]:
        d.text((60, y), line, font=f(76, True), fill=NAVY)
        y += 88
    d.text((60, y + 6), "Do one step a month. Keep one small proof.", font=f(30), fill=MUTED)
    # Table header
    y = max(y + 70, 300)
    d.rounded_rectangle([60, y, W - 60, y + 50], radius=10, fill=TEAL)
    d.text((84, y + 25), "MONTH", font=f(22, True), fill=WHITE, anchor="lm")
    d.text((200, y + 25), "STEP", font=f(22, True), fill=WHITE, anchor="lm")
    d.text((600, y + 25), "PROOF TO KEEP", font=f(22, True), fill=WHITE, anchor="lm")
    y += 66
    step_font, proof_font, month_font = f(22, True), f(21), f(21, True)
    for i, row in enumerate(item["plan"]):
        s_lines = wrap(d, row["step"], step_font, 380)[:2]
        p_lines = wrap(d, row["proof"], proof_font, 330)[:2]
        h = 30 * max(len(s_lines), len(p_lines)) + 18
        if i % 2 == 0:
            d.rectangle([60, y - 8, W - 60, y + h - 8], fill=TEAL_SOFT)
        d.rounded_rectangle([78, y + 1, 96, y + 19], radius=4, outline=TEAL, width=3)
        d.text((108, y), row["month"][:3].upper(), font=month_font, fill=NAVY)
        for k, line in enumerate(s_lines):
            d.text((200, y - 2 + 30 * k), line, font=step_font, fill=INK)
        for k, line in enumerate(p_lines):
            d.text((600, y - 2 + 30 * k), line, font=proof_font, fill=MUTED)
        y += h
    # Footer
    d.rectangle([0, H - 140, W, H], fill=NAVY)
    icon = Image.open(ICON).convert("RGBA").resize((72, 72))
    img.paste(icon, (60, H - 106), icon)
    d.text((152, H - 104), "Type your own goal: free plan + reminders", font=f(30, True), fill=WHITE)
    d.text((152, H - 62), "zavqera.com/resolutions", font=f(28), fill=(160, 230, 222))
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, f"resolutions-2027-{item['id']}-proof.png"))
    return y


def main():
    data = json.load(open(sys.argv[1], encoding="utf-8"))
    start = dt.datetime.fromisoformat(sys.argv[2])
    for item in data:
        bottom = make(item)
        if bottom > H - 150:
            sys.exit(f"{item['id']}: table runs into the footer ({bottom})")
    w = csv.writer(sys.stdout)
    w.writerow(["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"])
    for i, item in enumerate(data):
        when = start + dt.timedelta(days=i // 2, hours=9 if i % 2 == 0 else 19)
        p = item["plan"]
        desc = (f"\"{item['example']}\" as 12 monthly check-ins. January: {p[0]['step'].rstrip('.')} "
                f"(keep: {p[0]['proof'].lower()}). Each month has one step and one small proof, so in December "
                f"you can see what you really did. Type your own goal for a free plan and calendar reminders.")
        link = f"{SITE}/resolutions?k={item['id']}&utm_source=pinterest&utm_medium=social&utm_campaign=resolutions-2027-w2"
        w.writerow([TITLES[item["id"]], f"{SITE}/pins/en/resolutions-2027-{item['id']}-proof.png", "New Year Resolutions 2027", "",
                    desc[:500], link, when.strftime("%Y-%m-%dT%H:%M:%S"), KEYWORDS[item["id"]]])


if __name__ == "__main__":
    main()
