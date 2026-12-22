"""Four pins for "Who quits first?" (zavqera.com/who-quits-first), 24 Dec 2026 - 2 Jan 2027.

Each one is worth saving by itself: the rules, twelve small daily habits, playing it in
a group chat, and Quitter's Day. The habits are the game's own list (lib/who-quits-first.mjs).

Run from apps/web:
  python3 tool/pins/make_quits_pins.py > tool/pins/zavqera-quits-pins.csv
Output: public/pins/en/quits-<name>.png and the CSV on stdout.
"""
import csv
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

W, H, M = 1000, 1500, 80
INK, PAPER, SOFT = (16, 32, 29), (243, 240, 230), (201, 214, 208)
GOLD, TEAL, DIM = (255, 184, 77), (95, 208, 190), (61, 82, 77)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
REGULAR = os.path.join(ROOT, "public", "fonts", "NotoSans-Regular.ttf")
OUT = os.path.join(ROOT, "public", "pins", "en")
LINK = "https://zavqera.com/who-quits-first?utm_source=pinterest&utm_medium=social&utm_campaign=quits-2027"
HABITS = re.findall(r'\["[^"]+", "([^"]+)"\]', open(os.path.join(ROOT, "lib", "who-quits-first.mjs"), encoding="utf-8").read().split("QUIT_KINDS")[1].split("].map")[0])
assert len(HABITS) == 12

PINS = [
    ("rules", GOLD, INK, "Who quits first?", "A New Year's resolution game",
     ["Pick one thing to do every day.", "Tap when it's done.", "You have two free passes.", "Miss a third day and you're out.", "Last one in wins."],
     "New Year's Resolution Game 2027: Who Quits First?",
     "A resolution game with four rules. Pick one thing to do every day and tap when it's done. You have two free passes, and the third day you miss puts you out. Play with your friends or in a room of strangers. Free in the browser, no app and no account.",
     "new year resolution game, resolutions 2027, accountability challenge, daily habit challenge, new year challenge", "2026-12-24T18:00:00"),
    ("habits", PAPER, INK, "12 daily habits small enough to keep", "New Year 2027", HABITS,
     "12 Small Daily Habits for 2027 You Can Really Keep",
     "Twelve daily habits that take ten to thirty minutes, from reading 10 pages to no phone in bed. Choose one, not twelve. Then play it as a game: tap each day, two free passes, and see who lasts longest.",
     "daily habits 2027, small habits, new year goals, healthy routine, habit ideas", "2026-12-26T18:00:00"),
    ("group", TEAL, INK, "Dare your group chat", "Resolution challenge with friends",
     ["Open a room and send the link.", "Everyone picks their own thing.", "One tap a day, on the phone.", "Everyone sees who is still in.", "No app. No account."],
     "New Year's Resolution Challenge With Friends (Group Chat Game)",
     "A resolution challenge for a group chat. Send one link, everyone picks their own daily habit, and the page shows who is still in. Miss three days and you're out. Free, no app to install.",
     "accountability partner, challenge with friends, group challenge, new year with friends, resolution challenge", "2026-12-28T18:00:00"),
    ("quitters-day", INK, PAPER, "Still in after January 8?", "Quitter's Day 2027: how to get past it",
     ["Choose one thing, not five.", "Make it small enough for a bad day.", "Plan for two missed days.", "Let someone see your daily tick.", "If you slip, start again tomorrow."],
     "Quitter's Day 2027 Is January 8: How to Get Past It",
     "Quitter's Day is the second Friday of January, when many people give up their New Year's resolutions. In 2027 it is January 8. Five simple ways to still be in on January 9, and a free game that keeps you company.",
     "quitters day 2027, keep new year resolutions, motivation january, habit tips, resolutions 2027", "2027-01-02T18:00:00"),
]


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=font) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line]


def make(name, ground, ink, title, small, rows):
    image = Image.new("RGB", (W, H), ground)
    draw = ImageDraw.Draw(image)
    draw.text((M, 84), small, font=ImageFont.truetype(BOLD, 34), fill=ink)
    font = ImageFont.truetype(BOLD, 104 if len(title) < 24 else 88)
    y = 146
    for line in wrap(draw, title, font, W - 2 * M):
        draw.text((M, y), line, font=font, fill=ink)
        y += int(font.size * 1.08)
    y += 56
    # Ten players, three of them out: the same picture the link shows in a feed.
    size, gap = 62, (W - 2 * M - 620) / 9
    marks = {GOLD: (INK, PAPER), PAPER: ((47, 158, 132), GOLD), TEAL: (INK, GOLD), INK: (TEAL, GOLD)}[ground]
    for k in range(10):
        x = M + k * (size + gap)
        box = (x, y, x + size, y + size)
        if k in (2, 5, 8):
            draw.ellipse(box, outline=ink, width=4)
        else:
            draw.ellipse(box, fill=marks[1] if k == 6 else marks[0])
    y += size + 70
    room = 1340 - y
    step = min(168, room / len(rows))
    points = int(min(46, step * 0.62))
    while max(draw.textlength(text, font=ImageFont.truetype(BOLD, points)) for text in rows) > W - 2 * M - 84:
        points -= 1
    row = ImageFont.truetype(BOLD, points)
    for index, text in enumerate(rows, 1):
        draw.text((M, y), str(index), font=row, fill=ink)
        draw.text((M + 84, y), text, font=row, fill=ink)
        y += step
    draw.line((M, 1378, W - M, 1378), fill=ink, width=3)
    draw.text((M, 1400), "zavqera.com/who-quits-first", font=ImageFont.truetype(BOLD, 36), fill=ink)
    image.save(os.path.join(OUT, f"quits-{name}.png"))


writer = csv.writer(sys.stdout, lineterminator="\n")
writer.writerow(["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"])
for name, ground, ink, title, small, rows, pin_title, text, words, when in PINS:
    assert len(pin_title) <= 100 and len(text) <= 500
    make(name, ground, ink, title, small, rows)
    writer.writerow([pin_title, f"https://zavqera.com/pins/en/quits-{name}.png", "New Year Resolutions 2027", "", text, LINK, when, words])
