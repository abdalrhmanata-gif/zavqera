// The house that fills with foam. One drawing for the page, the shared picture and the preview pictures.
// Drawn in a space of 400 by 420: the ground is at 384, the tip of the roof at 62.
const NAVY = "#12356b", WALL = "#e8f3fb", TILE = "#cfe3f2", YELLOW = "#ffc42e", PINK = "#ff7d9c", GREEN = "#2e9e6b", FOAM = "#ffffff", EDGE = "#a9cde8";
const TOP = 62, FLOOR = 384;
function noise(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const round = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const bubble = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); };

// Where the foam goes when there is more than the house can hold: first the chimney, then the roof, then the garden.
const SPILL = (() => {
  const random = noise(77), list = [];
  for (let i = 0; i < 22; i++) list.push({ at: i / 90, x: 275 + (random() - 0.5) * 58, y: 82 - i * 2.1 + random() * 12, r: 13 + random() * 12 });
  for (let i = 0; i < 26; i++) { const down = i / 25; list.push({ at: 0.12 + down * 0.26, x: 288 + down * 62 + random() * 10, y: 106 + down * 80 + random() * 8, r: 11 + random() * 10 }); }
  for (let i = 0; i < 12; i++) { const back = i / 11; list.push({ at: 0.12 + back * 0.1, x: 258 - back * 58, y: 78 - back * 22 + random() * 6, r: 12 + random() * 8 }); }
  for (let i = 0; i < 30; i++) { const down = i / 29; list.push({ at: 0.22 + down * 0.3, x: 200 - down * 146 + (random() - 0.5) * 8, y: 58 + down * 128 + (random() - 0.5) * 8, r: 11 + random() * 10 }); }
  for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, high = random() ** 1.5, far = random() * (1 - high * 0.8); list.push({ garden: true, at: 0.16 + high * 0.7, x: side < 0 ? 70 - far * 84 : 330 + far * 84, y: 378 - high * 176, r: 13 + random() * 12 }); }
  return list.sort((a, b) => a.at - b.at);
})();
const SURFACE = (() => { const random = noise(5); return Array.from({ length: 24 }, (_, i) => ({ x: 62 + i * 12.2, r: 11 + random() * 9, p: random() * 7 })); })();
const INSIDE = (() => { const random = noise(23); return Array.from({ length: 60 }, () => ({ x: 84 + random() * 232, y: random(), r: 3 + random() * 8 })); })();

const shell = (c) => { c.beginPath(); c.moveTo(80, FLOOR); c.lineTo(80, 180); c.lineTo(200, 72); c.lineTo(320, 180); c.lineTo(320, FLOOR); c.closePath(); };

function rooms(c) {
  c.fillStyle = WALL; c.fillRect(60, 60, 280, 330);
  c.strokeStyle = TILE; c.lineWidth = 1.5; c.beginPath();
  for (let y = 296; y < 384; y += 18) { c.moveTo(80, y); c.lineTo(320, y); }
  for (let x = 98; x < 320; x += 18) { c.moveTo(x, 280); c.lineTo(x, 384); }
  c.stroke();
  // Cobweb under the roof, where nobody goes.
  c.strokeStyle = "#8fb2cd"; c.lineWidth = 1.4; c.beginPath();
  for (const [x, y] of [[172, 116], [186, 122], [200, 124], [214, 122], [228, 116]]) { c.moveTo(200, 74); c.lineTo(x, y); }
  for (const s of [0.45, 0.75, 1]) { c.moveTo(200 - 28 * s, 74 + 42 * s); c.quadraticCurveTo(200, 74 + 40 * s, 200 + 28 * s, 74 + 42 * s); }
  c.stroke();
  // Washing line upstairs.
  c.strokeStyle = NAVY; c.lineWidth = 2; c.beginPath(); c.moveTo(80, 186); c.quadraticCurveTo(200, 204, 320, 186); c.stroke();
  const hang = (x, y, colour, draw) => { c.save(); c.translate(x, y); c.fillStyle = colour; c.strokeStyle = NAVY; c.lineWidth = 2; draw(); c.fill(); c.stroke(); c.restore(); };
  hang(112, 191, PINK, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(14, 0); c.lineTo(14, 26); c.quadraticCurveTo(26, 28, 26, 36); c.lineTo(6, 38); c.quadraticCurveTo(0, 36, 0, 28); c.closePath(); });
  hang(162, 195, YELLOW, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(44, 0); c.lineTo(54, 14); c.lineTo(44, 20); c.lineTo(42, 48); c.lineTo(2, 48); c.lineTo(0, 20); c.lineTo(-10, 14); c.closePath(); });
  hang(238, 194, GREEN, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(34, -2); c.lineTo(36, 46); c.lineTo(21, 46); c.lineTo(17, 18); c.lineTo(13, 46); c.lineTo(-2, 46); c.closePath(); });
  hang(288, 190, "#fff", () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(13, -1); c.lineTo(13, 24); c.quadraticCurveTo(22, 26, 21, 33); c.lineTo(5, 35); c.quadraticCurveTo(0, 33, 0, 26); c.closePath(); });
  // The floor between the rooms.
  c.fillStyle = NAVY; c.fillRect(80, 268, 240, 5);
  // Washing machine.
  c.lineWidth = 3; c.strokeStyle = NAVY; c.fillStyle = "#fff"; round(c, 94, 314, 62, 70, 6); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(94, 328); c.lineTo(156, 328); c.stroke();
  c.fillStyle = PINK; bubble(c, 103, 321, 3); c.fill(); c.fillStyle = TILE; bubble(c, 125, 355, 19); c.fill(); c.stroke();
  // Sink with everything that is waiting in it.
  c.fillStyle = YELLOW; c.fillRect(186, 336, 116, 48); c.strokeRect(186, 336, 116, 48); c.beginPath(); c.moveTo(244, 336); c.lineTo(244, 384); c.stroke();
  c.fillStyle = "#fff"; round(c, 180, 326, 128, 11, 4); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(286, 326); c.lineTo(286, 300); c.quadraticCurveTo(286, 292, 276, 292); c.quadraticCurveTo(266, 292, 266, 302); c.stroke();
  for (const [x, y, w, colour] of [[196, 318, 56, "#fff"], [201, 311, 48, PINK], [194, 304, 60, "#fff"], [204, 297, 42, GREEN]]) { c.fillStyle = colour; round(c, x, y, w, 7, 3); c.fill(); c.lineWidth = 2; c.stroke(); }
  c.fillStyle = "#fff"; round(c, 212, 280, 22, 17, 3); c.fill(); c.stroke(); c.beginPath(); c.arc(236, 288, 5, -1.4, 1.4); c.stroke();
}

function foam(c, level, t, calm) {
  const y = FLOOR - (FLOOR - TOP) * level, wave = calm ? 0 : 1;
  c.fillStyle = FOAM; c.fillRect(60, y, 280, FLOOR - y + 4);
  for (const s of SURFACE) { bubble(c, s.x + Math.sin(t / 900 + s.p) * 2 * wave, y + 2 + Math.sin(t / 700 + s.p * 2) * 2 * wave, s.r); c.fillStyle = FOAM; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 1.6; c.stroke(); }
  c.fillStyle = FOAM; c.fillRect(60, y + 8, 280, FLOOR - y);
  c.strokeStyle = EDGE; c.lineWidth = 1.3;
  for (const b of INSIDE) { const by = y + 22 + b.y * 320; if (by < FLOOR - 4) { bubble(c, b.x, by, b.r); c.stroke(); } }
}

/** One toothbrush of the two who live here. look -1 to 1, wide 0 to 1 (startled), lid 0 to 1 (shut), brow -1 to 1. */
function brush(c, x, y, turn, colour, { look = 0, up = 0, wide = 0, lid = 0, brow = 0.3 } = {}) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(0.35, 0.35); c.lineJoin = c.lineCap = "round"; c.strokeStyle = NAVY; c.lineWidth = 10;
  c.fillStyle = "#fff"; round(c, -46, -760, 92, 86, 10); c.fill(); c.stroke();
  c.strokeStyle = EDGE; c.lineWidth = 6; c.beginPath(); for (let i = -26; i <= 26; i += 17) { c.moveTo(i, -748); c.lineTo(i, -684); } c.stroke();
  c.strokeStyle = NAVY; c.lineWidth = 10; c.fillStyle = colour; c.beginPath(); c.moveTo(-60, -678); c.lineTo(60, -678); c.quadraticCurveTo(74, -678, 74, -660); c.lineTo(70, -500); c.quadraticCurveTo(64, -440, 34, -420); c.lineTo(30, 0); c.lineTo(-30, 0); c.lineTo(-34, -420); c.quadraticCurveTo(-64, -440, -70, -500); c.lineTo(-74, -660); c.quadraticCurveTo(-74, -678, -60, -678); c.closePath(); c.fill(); c.stroke();
  for (const s of [-1, 1]) {
    const r = 27 + wide * 9; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(s * 32, -592, r, r * (1 - lid * 0.92), 0, 0, 7); c.fill(); c.lineWidth = 7; c.stroke();
    if (lid < 0.8) { c.fillStyle = NAVY; bubble(c, s * 32 + look * 13, -592 - up * 12 * (1 - lid), 12 - wide * 2); c.fill(); }
    c.lineWidth = 8; c.beginPath(); c.moveTo(s * 32 - 20, -642 - wide * 14 + brow * s * 8); c.lineTo(s * 32 + 20, -642 - wide * 14 - brow * s * 8); c.stroke();
  }
  c.beginPath(); if (wide > 0.5) { c.ellipse(0, -522, 15, 20, 0, 0, 7); c.fillStyle = NAVY; c.fill(); } else { c.moveTo(-18, -524); c.quadraticCurveTo(0, -518 + brow * 10, 18, -524); c.stroke(); }
  c.restore();
}
/** How the two feel: watch (follow the foam), wait (look away, peek), over, exact, under. */
function residents(c, mood, level, t, calm) {
  const beat = (length, at, long) => !calm && (t % length) > at && (t % length) < at + long, sway = calm ? 0 : Math.sin(t / 600) * 0.02;
  const face = {
    watch: (s) => ({ look: -s * 0.9, up: level * 2 - 1, brow: 0.3, lid: beat(4300, s < 0 ? 3000 : 3300, 130) ? 1 : 0 }),
    wait: (s) => { const peek = beat(4200, s < 0 ? 600 : 2600, 900); return { look: peek ? -s : s * 0.8, up: peek ? 0 : 0.8, brow: peek ? 0.6 : 0.1 }; },
    over: (s) => ({ look: -s, up: 0, wide: 1, brow: -1 }),
    exact: (s) => ({ look: -s, up: 0, lid: 0.5, brow: 0.9 }),
    under: (s) => ({ look: beat(3600, 1800, 1300) ? s : -s * 0.6, up: -0.7, brow: -0.8 }),
  }[mood];
  const jump = mood === "over" && !calm ? Math.abs(Math.sin(t / 190)) * 5 : 0;
  brush(c, 27, FLOOR - jump, -0.035 + sway, YELLOW, face(-1)); brush(c, 373, FLOOR - (jump ? 5 - jump : 0), 0.035 - sway, PINK, face(1));
}
/** The sealed answer: nobody can look inside. */
function envelope(c, t, calm) {
  c.save(); c.translate(200, 262); c.rotate(calm ? -0.05 : -0.05 + Math.sin(t / 500) * 0.03); c.strokeStyle = NAVY; c.lineWidth = 5; c.fillStyle = YELLOW;
  round(c, -84, -54, 168, 112, 9); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-82, -50); c.lineTo(0, 16); c.lineTo(82, -50); c.stroke();
  c.fillStyle = PINK; bubble(c, 0, 14, 25); c.fill(); c.stroke(); c.font = "400 32px Bagel, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = NAVY; c.fillText("?", 0, 16); c.restore();
}
/** The knob on the foam that says: pull me. */
function knob(c, y, t, calm) {
  c.save(); c.translate(200, y); c.strokeStyle = NAVY; c.lineWidth = 4; c.fillStyle = YELLOW; bubble(c, 0, 0, 27); c.fill(); c.stroke();
  c.lineWidth = 6; const lift = calm ? 0 : Math.max(0, Math.sin(t / 380)) * 4; for (const d of [-8 - lift, 5 - lift]) { c.beginPath(); c.moveTo(-10, d + 5); c.lineTo(0, d - 5); c.lineTo(10, d + 5); c.stroke(); } c.restore();
}

/** level: 0 to 1 inside the house. spill: 0 to 1 outside it. */
export function drawHouse(c, { level = 0, spill = 0, t = 0, calm = false, number = null, font = "Bagel", mood = null, sealed = false, pull = false }) {
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  // Chimney first, the roof covers its foot.
  c.fillStyle = PINK; c.strokeStyle = NAVY; c.lineWidth = 4; c.fillRect(260, 88, 30, 60); c.strokeRect(260, 88, 30, 60); c.fillStyle = "#fff"; round(c, 254, 80, 42, 12, 3); c.fill(); c.stroke();
  c.save(); shell(c); c.clip(); rooms(c); if (level > 0) foam(c, level, t, calm); c.restore();
  shell(c); c.strokeStyle = NAVY; c.lineWidth = 6; c.stroke();
  // Roof.
  c.beginPath(); c.moveTo(58, 194); c.lineTo(200, 66); c.lineTo(342, 194); c.strokeStyle = NAVY; c.lineWidth = 16; c.stroke(); c.strokeStyle = GREEN; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.moveTo(-40, FLOOR + 2); c.lineTo(440, FLOOR + 2); c.strokeStyle = NAVY; c.lineWidth = 5; c.stroke();
  const out = SPILL.filter((b) => b.at < spill * 1.02);
  if (mood && !out.length) residents(c, mood, level, t, calm);
  for (const garden of [false, true]) { for (const pass of [0, 1]) for (const b of out) {
    if (Boolean(b.garden) !== garden) continue;
    const r = b.r * Math.min(1, (spill - b.at) * 9 + 0.15), move = calm ? 0 : Math.sin(t / 800 + b.x) * 1.4;
    bubble(c, b.x + move, b.y, r + (pass ? 0 : 1.8)); c.fillStyle = pass ? FOAM : EDGE; c.fill();
    if (pass && r > 9) { c.beginPath(); c.arc(b.x + move, b.y, r * 0.62, 3.5, 4.6); c.strokeStyle = EDGE; c.lineWidth = 1.6; c.stroke(); }
  }
  // The two stand in the garden foam up to their necks.
  if (mood && !garden && out.length) residents(c, mood, level, t, calm); }
  const ride = (at, x, y, turn, draw) => { if (spill <= at) return; c.save(); c.translate(x, y + (calm ? 0 : Math.sin(t / 700 + x) * 2)); c.rotate(turn); const grow = Math.min(1, (spill - at) * 8); c.scale(grow, grow); c.strokeStyle = NAVY; c.lineWidth = 2.5; draw(); c.restore(); };
  ride(0.12, 262, 26, -0.35, () => { c.fillStyle = PINK; c.beginPath(); c.moveTo(-8, -24); c.lineTo(8, -24); c.lineTo(8, 2); c.quadraticCurveTo(22, 4, 22, 13); c.lineTo(0, 15); c.quadraticCurveTo(-8, 13, -8, 4); c.closePath(); c.fill(); c.stroke(); });
  if (!mood) ride(0.36, 352, 168, 0.5, () => { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(0, 0, 21, 7, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 0, 11, 3, 0, 0, 7); c.stroke(); });
  if (!mood) ride(0.55, 60, 168, -0.7, () => { c.fillStyle = GREEN; c.fillRect(-15, -10, 30, 20); c.strokeRect(-15, -10, 30, 20); c.fillStyle = YELLOW; c.fillRect(-15, -10, 30, 11); c.strokeRect(-15, -10, 30, 11); });
  if (sealed) envelope(c, t, calm);
  if (pull) knob(c, FLOOR - (FLOOR - TOP) * level, t, calm);
  if (number !== null) {
    c.font = `400 ${String(number).length > 3 ? 88 : 104}px ${font}, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.strokeStyle = "#fff"; c.lineWidth = 18; const text = number === "?" ? "?" : `${number}%`; c.strokeText(text, 200, 246); c.fillStyle = NAVY; c.fillText(text, 200, 246);
  }
  c.restore();
}
export const levels = (total) => ({ level: Math.min(1, total / 100), spill: total > 100 ? Math.min(1, 0.2 + (total - 100) / 85) : 0 });
