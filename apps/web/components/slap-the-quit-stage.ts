import { GRAB_TIME, LAST_DAY, SLAP_LABELS as L, createGame, dateParts } from "../lib/slap-the-quit.mjs";
import type { SlapGame, SlapHand } from "../lib/slap-the-quit.mjs";

// Everything that is seen and heard. The rules are in lib/slap-the-quit.mjs;
// this file turns slot numbers and progress into pictures on one canvas, and
// taps on the canvas into slaps. Pictures: public/slap-the-quit, two sheets
// drawn from the characters of our own cartoon.

export type StageEnd = { day: number; won: boolean; slaps: number; best: number; lastLost: number };
type Options = { onStart: () => void; onEnd: (end: StageEnd) => void; calm: boolean };
type Box = { x: number; y: number };
type Bit = { x: number; y: number; vx: number; vy: number; life: number; full: number; size: number; colour: string; spin: number; kind: "dot" | "line" | "paper" };
type Word = { text: string; x: number; y: number; time: number; size: number; colour: string; turn: number; hold: number };
type Falling = { slot: number; x: number; y: number; time: number; fromX: number; fromY: number };

const INK = "#33200f";
const CELL = { w: 200, h: 225 };
const HAND = { w: 225, h: 688, wristY: 187.5 };
const LOOK = { calm: 0, blink: 1, left: 2, right: 3, scream: 4, glad: 5 };
const PALMS = { open: 0, fist: 1, slapped: 2, friend: 3, glove: 4 };
const SEASONS = [
  { wall: ["#ffe0b0", "#ffbe86"], sky: ["#5b78b8", "#c9dcf4"], ground: "#f4f8ff" },
  { wall: ["#e6f4c6", "#a9dcae"], sky: ["#7fd0ff", "#dff5ff"], ground: "#8fd672" },
  { wall: ["#fff0a8", "#ffca5c"], sky: ["#38b6ff", "#aee6ff"], ground: "#5fbf57" },
  { wall: ["#ffd9a8", "#f39a6b"], sky: ["#8c86c9", "#ffc39a"], ground: "#c9813f" },
];
const seasonOf = (month: number) => (month < 2 || month === 11 ? 0 : month < 5 ? 1 : month < 8 ? 2 : 3);
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const pop = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const mixColour = (a: string, b: string, t: number) => `rgb(${[1, 3, 5].map((k) => Math.round(mix(parseInt(a.slice(k, k + 2), 16), parseInt(b.slice(k, k + 2), 16), t))).join(",")})`;

/** Short sounds made on the spot: no files, no music. */
function makeSounds() {
  let context: AudioContext | null = null;
  let on = true;
  let noise: AudioBuffer | null = null;
  const ready = () => {
    if (!on) return null;
    if (!context) {
      try { context = new AudioContext(); } catch { return null; }
      noise = context.createBuffer(1, context.sampleRate * 0.3, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let k = 0; k < data.length; k += 1) data[k] = Math.random() * 2 - 1;
    }
    if (context.state === "suspended") void context.resume();
    return context;
  };
  const tone = (from: number, to: number, long: number, loud: number, type: OscillatorType = "sine", late = 0) => {
    const audio = ready();
    if (!audio) return;
    const start = audio.currentTime + late;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + long);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(loud, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + long);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + long + 0.02);
  };
  const hiss = (centre: number, long: number, loud: number, late = 0) => {
    const audio = ready();
    if (!audio || !noise) return;
    const start = audio.currentTime + late;
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = noise;
    source.playbackRate.value = 0.9 + Math.random() * 0.2;
    filter.type = "bandpass";
    filter.frequency.value = centre;
    filter.Q.value = 0.7;
    gain.gain.setValueAtTime(loud, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + long);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start(start);
    source.stop(start + long + 0.02);
  };
  return {
    set: (value: boolean) => { on = value; },
    wake: () => { ready(); },
    slap: (streak: number) => { const lift = 1 + Math.min(streak, 24) * 0.022; hiss(1900 * lift, 0.09, 0.55); hiss(700, 0.05, 0.4); tone(230 * lift, 70, 0.1, 0.35, "triangle"); },
    save: () => { hiss(2100, 0.1, 0.6); tone(520, 880, 0.12, 0.2, "triangle", 0.03); tone(780, 1320, 0.16, 0.18, "triangle", 0.1); },
    dent: () => { hiss(420, 0.1, 0.6); tone(150, 80, 0.13, 0.35, "sine"); },
    air: () => hiss(3200, 0.07, 0.1),
    grab: () => { tone(620, 980, 0.14, 0.16, "square"); },
    lost: () => { tone(420, 110, 0.42, 0.26, "sawtooth"); hiss(260, 0.2, 0.6, 0.34); tone(95, 50, 0.2, 0.5, "sine", 0.34); },
    friend: () => { tone(660, 660, 0.1, 0.16, "triangle"); tone(990, 990, 0.2, 0.16, "triangle", 0.09); },
    oops: () => { tone(330, 220, 0.2, 0.2, "square"); tone(240, 150, 0.28, 0.2, "square", 0.16); },
    month: () => { hiss(4200, 0.12, 0.16); tone(880, 880, 0.07, 0.07, "triangle", 0.04); },
    over: () => { [392, 370, 349, 262].forEach((note, k) => tone(note, note * 0.985, k === 3 ? 0.7 : 0.22, 0.2, "sawtooth", 0.35 + k * 0.24)); },
    won: () => { [523, 659, 784, 1047, 1319].forEach((note, k) => tone(note, note, 0.3, 0.2, "triangle", k * 0.11)); },
    close: () => { void context?.close(); context = null; },
  };
}

export function createStage(canvas: HTMLCanvasElement, options: Options) {
  const pen = canvas.getContext("2d")!;
  const sounds = makeSounds();
  const things = new Image();
  const hands = new Image();
  const back = document.createElement("canvas");
  const font = getComputedStyle(canvas).fontFamily || "sans-serif";
  let game: SlapGame = createGame();
  let mode: "wait" | "play" | "end" = "wait";
  let width = 0;
  let height = 0;
  let ratio = 1;
  let places: Box[] = [];
  let planks: Array<{ x: number; y: number; w: number }> = [];
  let glass = { x: 0, y: 0, w: 0, h: 0 };
  let thing = 100;
  let drawerY = 0;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let freeze = 0;
  let shake = 0;
  let red = 0;
  let page = 0;
  let drawerJump = 0;
  let season = 0;
  let seasonFrom = 0;
  let seasonMix = 1;
  let endIn = 0;
  let bits: Bit[] = [];
  let words: Word[] = [];
  let falling: Falling[] = [];
  let weather: Array<{ x: number; y: number; s: number; p: number }> = [];
  let teaser: SlapHand = tease();

  function tease(): SlapHand {
    return { id: -1, kind: "thief", slot: 1, phase: "in", time: 0, reach: 0, style: "sneak", length: 1, hits: 1, side: 0.2, tilt: 0.5 };
  }

  things.src = "/slap-the-quit/things.webp";
  hands.src = "/slap-the-quit/hands.webp";

  function measure() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    drawerY = height - clamp(height * 0.13, 54, 96);
    const tall = width / height < 0.95;
    const top = mode === "wait" ? clamp(height * 0.2, 92, 150) : clamp(height * 0.15, 78, 118);
    const area = Math.min(width, tall ? 560 : 1060);
    const left = (width - area) / 2;
    const rows = tall ? 3 : 2;
    const columns = tall ? 3 : 5;
    const rowHeight = (drawerY - top - 10) / rows;
    const columnWidth = area / columns;
    thing = Math.min(columnWidth * 0.98, (rowHeight - 20) * 0.93, 200);
    places = [];
    planks = [];
    for (let row = 0; row < rows; row += 1) {
      const y = top + rowHeight * (row + 1) - 16;
      planks.push({ x: left + 8, y, w: area - 16 });
      for (let column = 0; column < columns; column += 1) {
        // The window stands where a ninth thing would be.
        if (tall ? row === 1 && column === 1 : column === 2) continue;
        places.push({ x: left + columnWidth * (column + 0.5), y });
      }
    }
    const centre = width / 2;
    glass = tall
      ? { w: columnWidth * 0.8, h: rowHeight * 0.72, x: centre - columnWidth * 0.4, y: planks[1].y - rowHeight * 0.84 }
      : { w: columnWidth * 0.8, h: rowHeight * 1.15, x: centre - columnWidth * 0.4, y: top + rowHeight * 0.2 };
    weather = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), p: Math.random() * 6 }));
    paintBack();
  }

  function rounded(target: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    target.beginPath();
    target.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  }

  /** The room, drawn once per size and season and then only copied. */
  function paintBack() {
    back.width = canvas.width;
    back.height = canvas.height;
    const p = back.getContext("2d")!;
    p.setTransform(ratio, 0, 0, ratio, 0, 0);
    const from = SEASONS[seasonFrom];
    const to = SEASONS[season];
    const wall = p.createLinearGradient(0, 0, 0, height);
    wall.addColorStop(0, mixColour(from.wall[0], to.wall[0], seasonMix));
    wall.addColorStop(1, mixColour(from.wall[1], to.wall[1], seasonMix));
    p.fillStyle = wall;
    p.fillRect(0, 0, width, height);
    p.fillStyle = "rgba(255,255,255,.14)";
    for (let x = -10; x < width; x += 58) p.fillRect(x, 0, 26, height);
    const glow = p.createRadialGradient(width / 2, height * 0.42, 20, width / 2, height * 0.42, Math.max(width, height) * 0.7);
    glow.addColorStop(0, "rgba(255,255,255,.35)");
    glow.addColorStop(0.6, "rgba(255,255,255,0)");
    glow.addColorStop(1, "rgba(80,30,0,.22)");
    p.fillStyle = glow;
    p.fillRect(0, 0, width, height);
    for (const plank of planks) {
      p.fillStyle = "rgba(70,30,5,.16)";
      p.fillRect(plank.x + 10, plank.y + 14, plank.w - 20, 16);
      for (const x of [plank.x + 26, plank.x + plank.w - 40]) {
        p.fillStyle = "#8a5227";
        rounded(p, x, plank.y + 8, 14, 20, 4);
        p.fill();
        p.lineWidth = 3;
        p.strokeStyle = INK;
        p.stroke();
      }
      const wood = p.createLinearGradient(0, plank.y - 4, 0, plank.y + 14);
      wood.addColorStop(0, "#e9ac6c");
      wood.addColorStop(1, "#a96534");
      p.fillStyle = wood;
      rounded(p, plank.x, plank.y - 4, plank.w, 17, 7);
      p.fill();
      p.lineWidth = 3.5;
      p.strokeStyle = INK;
      p.stroke();
      p.strokeStyle = "rgba(255,255,255,.4)";
      p.lineWidth = 2;
      p.beginPath();
      p.moveTo(plank.x + 10, plank.y + 0.5);
      p.lineTo(plank.x + plank.w - 10, plank.y + 0.5);
      p.stroke();
    }
    p.font = `800 10px ${font}`;
    p.textAlign = "center";
    p.fillStyle = "rgba(51,32,15,.75)";
    p.letterSpacing = "3px";
    p.fillText("ZAVQERA", width / height < 0.95 ? width / 2 : planks[0].x + planks[0].w * 0.2, planks[0].y + 9.5);
    p.letterSpacing = "0px";
  }

  function paintWindow() {
    const { x, y, w, h } = glass;
    const now = SEASONS[season];
    pen.save();
    pen.fillStyle = "rgba(70,30,5,.16)";
    rounded(pen, x + 5, y + 8, w, h, 12);
    pen.fill();
    rounded(pen, x, y, w, h, 12);
    pen.save();
    pen.clip();
    const sky = pen.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, now.sky[0]);
    sky.addColorStop(1, now.sky[1]);
    pen.fillStyle = sky;
    pen.fillRect(x, y, w, h);
    if (season === 2 || season === 1) {
      pen.fillStyle = "#ffe25c";
      pen.beginPath();
      pen.arc(x + w * 0.74, y + h * 0.26, Math.min(w, h) * 0.13, 0, 7);
      pen.fill();
    }
    pen.fillStyle = now.ground;
    pen.beginPath();
    pen.ellipse(x + w * 0.3, y + h * 1.02, w * 0.6, h * 0.26, 0, 0, 7);
    pen.ellipse(x + w * 0.9, y + h * 1.05, w * 0.5, h * 0.2, 0, 0, 7);
    pen.fill();
    if (season !== 2) for (const item of weather) {
      const fall = (item.y + clock * (season === 0 ? 0.11 : 0.09) * item.s) % 1.1;
      const dx = Math.sin(clock * 1.4 + item.p) * 0.05;
      pen.fillStyle = season === 0 ? "#fff" : season === 1 ? "#ffb3cf" : "#e8743b";
      pen.save();
      pen.translate(x + (item.x + dx) * w, y + (fall - 0.05) * h);
      pen.rotate(clock * item.s + item.p);
      pen.beginPath();
      if (season === 0) pen.arc(0, 0, 1.6 + item.s, 0, 7);
      else pen.ellipse(0, 0, 3 + item.s, 1.6 + item.s * 0.6, 0, 0, 7);
      pen.fill();
      pen.restore();
    }
    pen.restore();
    rounded(pen, x, y, w, h, 12);
    pen.lineWidth = 7;
    pen.strokeStyle = INK;
    pen.stroke();
    pen.lineWidth = 3;
    pen.strokeStyle = "#fff4e2";
    pen.stroke();
    pen.beginPath();
    pen.moveTo(x + w / 2, y);
    pen.lineTo(x + w / 2, y + h);
    pen.moveTo(x, y + h * 0.5);
    pen.lineTo(x + w, y + h * 0.5);
    pen.lineWidth = 6;
    pen.strokeStyle = INK;
    pen.stroke();
    pen.lineWidth = 3;
    pen.strokeStyle = "#fff4e2";
    pen.stroke();
    pen.restore();
  }

  function paintThing(slot: number, look: number, x: number, y: number, size: number, turn = 0, sx = 1, sy = 1, fade = 1) {
    if (!things.complete || !things.naturalWidth) return;
    pen.save();
    pen.globalAlpha = fade;
    pen.translate(x, y);
    pen.rotate(turn);
    pen.scale(sx, sy);
    const w = size;
    const h = (size * CELL.h) / CELL.w;
    pen.drawImage(things, look * CELL.w, slot * CELL.h, CELL.w, CELL.h, -w / 2, -h + h * 0.03, w, h);
    pen.restore();
  }

  /** Which way a hand comes, the same for its whole life. */
  function wayOf(hand: SlapHand) {
    const place = places[hand.slot];
    const middle = clamp(place.x / width);
    const fromRight = hand.side < 0.12 ? middle < 0.5 : hand.side > 0.88 ? middle > 0.5 : middle > 0.5 || (Math.abs(middle - 0.5) < 0.06 && hand.side > 0.5);
    // Things near an edge are also reached from above and below, or only fingertips would show.
    const lean = (hand.tilt - 0.5) * (Math.abs(middle - 0.5) > 0.22 ? 1.5 : 0.7);
    const angle = fromRight ? Math.PI - lean : lean;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const target = { x: place.x, y: place.y - thing * 0.52 };
    const travel = (fromRight ? width - target.x : target.x) / Math.abs(dx) + thing * 0.45;
    return { dx, dy, target, travel };
  }
  const handScale = () => (thing * 0.86) / (HAND.w * 0.62);

  /** Where the palm is now. */
  function palmOf(hand: SlapHand) {
    const way = wayOf(hand);
    let reach = hand.reach;
    let off = 0;
    if (hand.phase === "hit") {
      const t = hand.time / 0.55;
      reach -= easeOut(clamp(t * 1.15)) * 1.2;
      off = Math.sin(t * Math.PI) * thing * 0.18;
    } else if (hand.phase === "back") reach -= (hand.time / 0.55) ** 2 * 1.2;
    const gap = way.travel * (1 - reach) + thing * 0.26;
    const wobble = hand.phase === "in" ? Math.sin(clock * 9 + hand.id) * thing * 0.018 : 0;
    return { x: way.target.x - way.dx * gap - way.dy * (wobble + off), y: way.target.y - way.dy * gap + way.dx * (wobble + off), way };
  }

  function paintHand(hand: SlapHand) {
    const palm = palmOf(hand);
    const scale = handScale();
    if (hand.kind === "friend" && hand.phase === "in") {
      const x = palm.x + palm.way.dx * thing * 0.3;
      const y = palm.y + palm.way.dy * thing * 0.3 + thing * 0.5;
      paintThing(hand.slot, LOOK.glad, x, y, thing * 0.92, Math.sin(clock * 6) * 0.05);
    }
    if (hand.phase === "pull" || hand.phase === "grab") {
      const place = places[hand.slot];
      const t = hand.phase === "pull" ? hand.time : 0;
      const x = hand.phase === "pull" ? palm.x + palm.way.dx * thing * 0.26 : place.x;
      const y = hand.phase === "pull" ? palm.y + palm.way.dy * thing * 0.26 + thing * 0.52 : place.y;
      paintThing(hand.slot, LOOK.scream, x + Math.sin(clock * 60) * 2, y - Math.sin(clamp(t * 3) * Math.PI) * 8, thing, Math.sin(clock * 34) * 0.07 - palm.way.dx * t * 0.35);
    }
    if (!hands.complete || !hands.naturalWidth) return;
    const pose = hand.kind === "glove" ? PALMS.glove : hand.kind === "friend" ? PALMS.friend : hand.phase === "hit" ? PALMS.slapped : hand.phase === "grab" || hand.phase === "pull" ? PALMS.fist : PALMS.open;
    pen.save();
    pen.translate(palm.x, palm.y);
    pen.rotate(Math.atan2(palm.way.dy, palm.way.dx) + Math.PI / 2 + (hand.phase === "hit" ? Math.sin(hand.time * 30) * 0.16 * (1 - hand.time / 0.55) : hand.phase === "in" ? Math.sin(clock * 5 + hand.id) * 0.05 : 0));
    const flip = palm.way.dx < 0 ? -1 : 1;
    const squash = hand.phase === "grab" ? 1 + Math.sin(clamp(hand.time / GRAB_TIME) * Math.PI) * 0.16 : 1;
    pen.scale(scale * flip * squash, scale / squash);
    // The palm sits 52 units above the wrist on the sheet.
    pen.drawImage(hands, pose * HAND.w, 0, HAND.w, HAND.h, -HAND.w / 2, -HAND.wristY + 52, HAND.w, HAND.h);
    // One picture of a sleeve is long enough for a phone, not for a wide screen.
    if (width > HAND.h * scale * 0.8) for (let k = 1; k * 480 * scale < width + 200; k += 1) pen.drawImage(hands, pose * HAND.w, 260, HAND.w, 420, -HAND.w / 2, -HAND.wristY + 52 + 260 + k * 415, HAND.w, 420);
    pen.restore();
  }

  function paintCalendar() {
    const size = clamp(height * 0.115, 58, 88);
    const x = width / 2 - size / 2;
    const y = 10;
    const date = dateParts(game.day);
    const flip = page > 0 ? page / 0.35 : 0;
    pen.save();
    pen.translate(width / 2, y);
    if (page > 0 && !options.calm) pen.scale(1 + Math.sin(flip * Math.PI) * 0.16, 1 + Math.sin(flip * Math.PI) * 0.16);
    pen.translate(-width / 2, -y);
    pen.fillStyle = "rgba(70,30,5,.25)";
    rounded(pen, x + 3, y + 5, size, size, 12);
    pen.fill();
    pen.fillStyle = "#fffaf0";
    rounded(pen, x, y, size, size, 12);
    pen.fill();
    pen.save();
    pen.clip();
    pen.fillStyle = "#e5484d";
    pen.fillRect(x, y, size, size * 0.31);
    pen.restore();
    pen.lineWidth = 3.5;
    pen.strokeStyle = INK;
    rounded(pen, x, y, size, size, 12);
    pen.stroke();
    pen.textAlign = "center";
    pen.fillStyle = "#fff";
    pen.font = `800 ${size * 0.2}px ${font}`;
    pen.fillText(date.name.slice(0, 3).toUpperCase(), width / 2, y + size * 0.235);
    pen.fillStyle = INK;
    pen.font = `800 ${size * 0.54}px ${font}`;
    pen.fillText(String(date.day), width / 2, y + size * 0.83);
    pen.restore();
    if (game.streak >= 5) {
      const pulse = 1 + 0.05 * Math.sin(clock * 10);
      outlined(`×${game.streak}`, width / 2 + size * 0.5 + 34, y + size * 0.62, 22 * pulse, "#ffd84d");
    }
  }

  function outlined(text: string, x: number, y: number, size: number, colour: string, turn = 0) {
    pen.save();
    pen.translate(x, y);
    pen.rotate(turn);
    pen.textAlign = "center";
    pen.lineJoin = "round";
    pen.font = `900 ${size}px ${font}`;
    pen.lineWidth = Math.max(5, size * 0.24);
    pen.strokeStyle = INK;
    pen.strokeText(text, 0, 0);
    pen.fillStyle = colour;
    pen.fillText(text, 0, 0);
    pen.restore();
  }

  function paintDrawer() {
    const jump = drawerJump > 0 && !options.calm ? Math.sin((drawerJump / 0.3) * Math.PI) * 9 : 0;
    const w = Math.min(width - 16, 720);
    const x = (width - w) / 2;
    const y = drawerY + jump;
    const h = height - drawerY + 30;
    const inside = game.slots.map((slot, k) => (slot.state === "lost" && !falling.some((item) => item.slot === k) ? k : -1)).filter((k) => k >= 0);
    pen.fillStyle = "#1c0d05";
    rounded(pen, x + 14, y - 6, w - 28, 40, 8);
    pen.fill();
    const size = Math.min(thing * 0.6, w / 9, 74);
    inside.forEach((slot, k) => {
      const gx = width / 2 + (k - (inside.length - 1) / 2) * Math.min(size * 1.05, (w - 60) / Math.max(inside.length, 1));
      paintThing(slot, Math.sin(clock * 1.3 + slot * 2) > 0.94 ? LOOK.blink : clock % 6 < 3 ? LOOK.left : LOOK.right, gx, y + size * 0.5 + Math.sin(clock * 2 + slot) * 2, size);
    });
    const front = pen.createLinearGradient(0, y + 14, 0, y + h);
    front.addColorStop(0, "#d7914f");
    front.addColorStop(1, "#8d5027");
    pen.fillStyle = front;
    rounded(pen, x, y + 16, w, h, 12);
    pen.fill();
    pen.lineWidth = 4;
    pen.strokeStyle = INK;
    pen.stroke();
    pen.strokeStyle = "rgba(255,255,255,.35)";
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(x + 14, y + 21);
    pen.lineTo(x + w - 14, y + 21);
    pen.stroke();
    const labelSize = clamp((height - drawerY) * 0.2, 10, 15);
    pen.font = `800 ${labelSize}px ${font}`;
    pen.textAlign = "center";
    pen.letterSpacing = "1.5px";
    const wide = pen.measureText(L.drawer).width + 30;
    const ly = y + 16 + (height - drawerY - 16) / 2;
    pen.fillStyle = "#ffe7b8";
    rounded(pen, width / 2 - wide / 2, ly - labelSize, wide, labelSize * 2, labelSize);
    pen.fill();
    pen.lineWidth = 2.5;
    pen.strokeStyle = INK;
    pen.stroke();
    pen.fillStyle = INK;
    pen.fillText(L.drawer, width / 2, ly + labelSize * 0.36);
    pen.letterSpacing = "0px";
  }

  const throwWord = (text: string, x: number, y: number, size: number, colour: string, hold = 0.5) => words.push({ text, x: clamp(x, size * text.length * 0.36 + 10, width - size * text.length * 0.36 - 10), y: Math.max(y, 116), time: 0, size, colour, turn: options.calm ? 0 : (Math.random() - 0.5) * 0.3, hold });

  function burst(x: number, y: number, count: number, colours: string[], kind: Bit["kind"], speed: number) {
    for (let k = 0; k < count; k += 1) {
      const angle = (k / count) * Math.PI * 2 + Math.random() * 0.5;
      const force = speed * (0.6 + Math.random() * 0.7);
      const life = kind === "paper" ? 1.4 + Math.random() : 0.28 + Math.random() * 0.25;
      bits.push({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - (kind === "paper" ? 160 : 0), life, full: life, size: kind === "paper" ? 7 + Math.random() * 6 : kind === "line" ? 14 + Math.random() * 12 : 4 + Math.random() * 5, colour: colours[k % colours.length], spin: Math.random() * 6, kind });
    }
  }

  function hear() {
    for (const event of game.takeEvents()) {
      const place = event.slot === undefined ? null : places[event.slot];
      if (event.type === "grab") sounds.grab();
      else if (event.type === "lost" && place) {
        sounds.lost();
        const right = place.x > width / 2;
        falling.push({ slot: event.slot!, x: 0, y: 0, time: 0, fromX: right ? width + thing * 0.2 : -thing * 0.2, fromY: place.y });
        shake = 0.35;
        red = 0.4;
        if (event.left === 1) throwWord(L.lastOne, width / 2, height * 0.42, Math.min(58, width * 0.12), "#ff6b6b", 1);
      } else if (event.type === "returned" && place) {
        sounds.friend();
        burst(place.x, place.y - thing * 0.5, 12, ["#8af0b8", "#fff", "#ffd84d"], "dot", 220);
        throwWord(L.welcomeBack, place.x, place.y - thing * 1.05, 24, "#8af0b8", 0.8);
      } else if (event.type === "month") {
        sounds.month();
        page = 0.35;
        const next = seasonOf(event.month!);
        if (next !== season) { seasonFrom = season; season = next; seasonMix = 0; }
      } else if (event.type === "quitters-day") {
        throwWord(L.quittersDay, width / 2, height * 0.4, Math.min(46, width * 0.095), "#ffd84d", 1.1);
        page = 0.35;
      } else if (event.type === "won") {
        sounds.won();
        for (let k = 0; k < 5; k += 1) burst(width * (0.15 + 0.175 * k), height * 0.35, 26, ["#ff5d8a", "#ffd84d", "#5fd0be", "#6d8cf0", "#fff"], "paper", 340);
        endIn = 2.2;
      } else if (event.type === "over") { sounds.over(); endIn = 1.15; }
    }
  }

  function begin() {
    game = createGame();
    bits = [];
    words = [];
    falling = [];
    if (season !== 0) { season = 0; seasonFrom = 0; seasonMix = 1; }
    red = 0;
    mode = "play";
    measure();
    options.onStart();
  }

  function hitFeel(x: number, y: number, clutch: boolean) {
    burst(x, y, 9, ["#fff", "#ffd84d"], "line", 520);
    burst(x, y, 7, ["#ffd84d", "#ff8f5a", "#fff"], "dot", 300);
    if (!options.calm) { freeze = clutch ? 0.075 : 0.045; shake = Math.max(shake, clutch ? 0.22 : 0.14); }
  }

  function slapHand(hand: SlapHand) {
    const palm = palmOf(hand);
    const did = game.slap(hand.id);
    game.takeEvents().forEach(() => {});
    if (did === "slap" || did === "save") {
      if (did === "save") sounds.save(); else sounds.slap(game.streak);
      hitFeel(palm.x, palm.y, did === "save");
      throwWord(did === "save" ? L.saved : L.slaps[Math.floor(Math.random() * L.slaps.length)], palm.x, palm.y - thing * 0.45, did === "save" ? 34 : 26, did === "save" ? "#8af0b8" : "#ffd84d");
      navigator.vibrate?.(did === "save" ? 30 : 14);
    } else if (did === "dent") {
      sounds.dent();
      burst(palm.x, palm.y, 6, ["#fff", "#cfd6ff"], "line", 360);
      if (!options.calm) shake = Math.max(shake, 0.1);
    } else if (did === "friend") {
      sounds.oops();
      falling.push({ slot: hand.slot, x: 0, y: 0, time: 0, fromX: palm.x, fromY: palm.y + thing * 0.5 });
      throwWord(L.wasFriend, palm.x, palm.y - thing * 0.5, 22, "#ff8f7d", 0.9);
    }
    return did !== "nothing";
  }

  function tap(x: number, y: number) {
    sounds.wake();
    if (mode === "end") return;
    if (mode === "wait") {
      const palm = palmOf(teaser);
      sounds.slap(0);
      hitFeel(palm.x, palm.y, false);
      begin();
      hitFeel(palm.x, palm.y, false);
      throwWord(L.slaps[0], palm.x, palm.y - thing * 0.5, 34, "#ffd84d");
      return;
    }
    // The palm, or the arm behind it, whichever hand is nearest to the finger.
    const near = Math.max(thing * 0.62, 46);
    let found: SlapHand | null = null;
    let best = 1;
    for (const hand of game.hands) {
      if (hand.phase === "hit" || hand.phase === "back" || hand.phase === "done") continue;
      const palm = palmOf(hand);
      const px = x - palm.x;
      const py = y - palm.y;
      const along = px * palm.way.dx + py * palm.way.dy;
      const across = Math.abs(px * -palm.way.dy + py * palm.way.dx);
      const score = along > -thing * 0.2 ? Math.hypot(px, py) / near : Math.max(across / (near * 0.7), 0.55);
      // A thief that already holds something goes first; a friend goes last.
      const rank = score + (hand.kind === "friend" ? 0.25 : hand.phase === "in" ? 0 : -0.3);
      if (score < 1 && rank < best) { best = rank; found = hand; }
    }
    if (!found || !slapHand(found)) {
      sounds.air();
      burst(x, y, 5, ["rgba(255,255,255,.85)"], "dot", 120);
    }
  }

  function key(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const number = Number(event.key);
    if (mode !== "play" || !(number >= 1 && number <= places.length)) return;
    const hand = game.hands.filter((item) => item.slot === number - 1 && item.phase !== "hit" && item.phase !== "back").sort((a, b) => b.reach - a.reach)[0];
    if (hand) slapHand(hand); else sounds.air();
  }

  function draw() {
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (shake > 0 && !options.calm) pen.translate((Math.random() - 0.5) * shake * 34, (Math.random() - 0.5) * shake * 34);
    pen.drawImage(back, 0, 0, width, height);
    paintWindow();
    const after = mode === "wait" ? [teaser] : game.hands;
    places.forEach((place, k) => {
      const slot = game.slots[k];
      const threat = after.filter((hand) => hand.slot === k && hand.kind !== "friend" && hand.phase === "in" && hand.reach > 0.12).sort((a, b) => b.reach - a.reach)[0];
      if (slot.state !== "home") {
        if (slot.state === "lost") {
          pen.fillStyle = "rgba(70,30,5,.16)";
          pen.beginPath();
          pen.ellipse(place.x, place.y - 5, thing * 0.32, 5, 0, 0, 7);
          pen.fill();
        }
        return;
      }
      pen.fillStyle = "rgba(60,25,5,.28)";
      pen.beginPath();
      pen.ellipse(place.x, place.y - 4, thing * 0.4, 6, 0, 0, 7);
      pen.fill();
      let look = LOOK.calm;
      let turn = Math.sin(clock * 1.8 + k * 1.7) * 0.014;
      let stretch = 1 + Math.sin(clock * 2.6 + k * 2.1) * 0.012;
      let lift = 0;
      if (Math.sin(clock * 0.9 + k * 2.4) > 0.985) look = LOOK.blink;
      if (slot.glad > game.time) { look = LOOK.glad; lift = Math.abs(Math.sin((slot.glad - game.time) * 9)) * thing * 0.09; }
      else if (threat) {
        const way = wayOf(threat);
        look = threat.reach > 0.8 ? LOOK.scream : way.dx > 0 ? LOOK.left : LOOK.right;
        turn = way.dx * 0.13 * threat.reach + Math.sin(clock * 38 + k) * 0.03 * threat.reach;
        stretch = 1 - 0.09 * threat.reach;
      }
      paintThing(k, look, place.x + (threat ? wayOf(threat).dx * thing * 0.05 * threat.reach : 0), place.y - lift, thing, turn, 2 - stretch, stretch);
    });
    for (const item of falling) {
      const t = clamp(item.time / 0.5);
      item.x = mix(item.fromX, width / 2, t);
      item.y = mix(item.fromY, drawerY + thing * 0.4, t) - Math.sin(t * Math.PI) * height * 0.16;
      paintThing(item.slot, LOOK.scream, item.x, item.y, mix(thing, thing * 0.6, t), t * 7 * (item.fromX > width / 2 ? -1 : 1));
    }
    if (mode === "play" || mode === "end") for (const hand of game.hands) paintHand(hand);
    if (mode === "wait") {
      paintHand(teaser);
      const palm = palmOf(teaser);
      const beat = 1 + 0.09 * Math.sin(clock * 6);
      pen.lineWidth = 6;
      pen.strokeStyle = "#fff";
      pen.setLineDash([16, 10]);
      pen.lineDashOffset = -clock * 30;
      pen.beginPath();
      pen.arc(palm.x, palm.y, thing * 0.6 * beat, 0, 7);
      pen.stroke();
      pen.setLineDash([]);
      outlined(L.slapIt, clamp(palm.x, 90, width - 90), palm.y + thing * 0.6 + 34, 32 * beat, "#ffd84d", -0.05);
    }
    paintDrawer();
    if (mode !== "wait") paintCalendar();
    for (const bit of bits) {
      const t = bit.life / bit.full;
      pen.save();
      pen.translate(bit.x, bit.y);
      pen.globalAlpha = clamp(t * 1.6);
      pen.fillStyle = bit.colour;
      if (bit.kind === "line") {
        pen.rotate(Math.atan2(bit.vy, bit.vx));
        rounded(pen, 0, -2.5, bit.size * t + 4, 5, 2.5);
        pen.fill();
      } else if (bit.kind === "paper") {
        pen.rotate(bit.spin + bit.life * 5);
        pen.fillRect(-bit.size / 2, -bit.size / 4, bit.size, bit.size / 2);
      } else {
        pen.beginPath();
        pen.arc(0, 0, bit.size * t, 0, 7);
        pen.fill();
      }
      pen.restore();
    }
    for (const word of words) {
      const inn = clamp(word.time / 0.14);
      pen.globalAlpha = 1 - clamp((word.time - word.hold) / 0.2);
      outlined(word.text, word.x, word.y - easeOut(clamp(word.time / 0.6)) * 22, word.size * (options.calm ? 1 : Math.max(0.01, pop(inn))), word.colour, word.turn);
      pen.globalAlpha = 1;
    }
    const alarm = mode === "play" && game.left() === 1 ? 0.16 + 0.1 * Math.sin(clock * 7) : 0;
    if (red > 0 || alarm > 0) {
      const edge = pen.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.35, width / 2, height / 2, Math.max(width, height) * 0.72);
      edge.addColorStop(0, "rgba(220,30,30,0)");
      edge.addColorStop(1, `rgba(220,30,30,${Math.max(red, alarm)})`);
      pen.fillStyle = edge;
      pen.fillRect(-20, -20, width + 40, height + 40);
    }
  }

  function step(dt: number) {
    clock += dt;
    shake = Math.max(0, shake - dt);
    red = Math.max(0, red - dt);
    page = Math.max(0, page - dt);
    drawerJump = Math.max(0, drawerJump - dt);
    if (seasonMix < 1) { seasonMix = Math.min(1, seasonMix + dt * 1.6); paintBack(); }
    if (mode === "wait") {
      const t = (clock % 3.4) / 3.4;
      teaser.reach = t < 0.45 ? 0.32 + 0.4 * easeOut(t / 0.45) : t < 0.8 ? 0.72 + Math.sin(clock * 12) * 0.012 : mix(0.72, 0.32, easeOut((t - 0.8) / 0.2));
    }
    if (mode === "play") { game.step(dt); hear(); }
    for (const item of falling) { const before = item.time; item.time += dt; if (before < 0.5 && item.time >= 0.5) drawerJump = 0.3; }
    falling = falling.filter((item) => item.time < 0.5);
    for (const bit of bits) { bit.life -= dt; bit.x += bit.vx * dt; bit.y += bit.vy * dt; if (bit.kind === "paper") { bit.vy += 420 * dt; bit.vx *= 0.985; } else { bit.vx *= 0.9; bit.vy *= 0.9; } }
    bits = bits.filter((bit) => bit.life > 0);
    for (const word of words) word.time += dt;
    words = words.filter((word) => word.time < word.hold + 0.2);
    if (mode === "play" && game.over) {
      endIn -= dt;
      if (endIn <= 0) { mode = "end"; options.onEnd({ day: Math.floor(game.won ? LAST_DAY : game.day), won: game.won, slaps: game.slaps, best: game.best, lastLost: game.lastLost }); }
    }
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    // A tab that was away comes back where it was, not a month later.
    let dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!width) { measure(); return; }
    if (freeze > 0) { freeze -= dt; dt = 0; }
    step(dt);
    draw();
  }

  const press = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    const box = canvas.getBoundingClientRect();
    tap(event.clientX - box.left, event.clientY - box.top);
  };
  const watcher = new ResizeObserver(measure);
  watcher.observe(canvas);
  canvas.addEventListener("pointerdown", press);
  window.addEventListener("keydown", key);
  measure();
  frame = requestAnimationFrame(loop);

  return {
    again: () => { sounds.wake(); begin(); },
    sound: (value: boolean) => sounds.set(value),
    // For our own tests only: where the hands are, in pixels on the canvas.
    look: () => ({ mode, day: game.day, left: game.left(), hands: (mode === "wait" ? [teaser] : game.hands).map((hand) => { const palm = palmOf(hand); return { x: palm.x, y: palm.y, kind: hand.kind, phase: hand.phase, reach: hand.reach }; }) }),
    stop: () => { cancelAnimationFrame(frame); watcher.disconnect(); canvas.removeEventListener("pointerdown", press); window.removeEventListener("keydown", key); sounds.close(); },
  };
}
