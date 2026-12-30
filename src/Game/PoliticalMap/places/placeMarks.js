/*! Open Historia — the bars, banks and shops, and his own markers, drawn on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Close up on the Atlas each place in the town he is in has its picture and, where there is room, its name. Where many stand together the less important ones are dots in
// the colour of their kind, and none is written over another. Which is which is worked out once for how near he is, and kept while he drags the map.
// His own markers (runtime/ownMarkers.js) are pins, on every map of the Earth and from any height.
import { MARKER_COLOURS } from "../../../runtime/ownMarkers.js";
import { scaleOfZoom } from "../geometry.js";
import { putOn } from "../onBall.js";
import { dot } from "../marks.js";
import { nearTo } from "../round.js";
import { LOOKS, PIN } from "./looks.js";

const FONT = "Figtree, system-ui, sans-serif", INK = "#14181f", GOLD = "#ffc04a", WORDS = "#fff";
// As near as this places show, and from here on the dots of those there is no room for.
export const PLACES_FROM = scaleOfZoom(15);
const DOTS_FROM = scaleOfZoom(15.6);
// Half an icon, half of the one he has open, half the room one takes, and a dot; how big a name is and how long it may be.
const ICON = 12.5, OPEN = 18, ROOM = 17, DOT = 3.5, NAME = 12, LONG = 26, LINE = 16, HIS = 15;
// What comes first where there is no room for all: the map's own word for how much a place counts, and the kinds there are fewest of.
const BEFORE = { bank: 0, hotel: 1, out: 2, gym: 2, bar: 3, shop: 5, food: 6 };
const weigh = (one) => BEFORE[one.kind] * 7 + one.rank;
const short = (name, most = LONG) => (name.length > most ? `${name.slice(0, most - 1).trim()}…` : name);

// Boxes that are taken, looked up by where they are.
const CELL = 64;
const boxes = () => {
  const cells = new Map(), over = (box, each) => { for (let x = Math.floor(box[0] / CELL); x <= Math.floor(box[2] / CELL); x += 1) for (let y = Math.floor(box[1] / CELL); y <= Math.floor(box[3] / CELL); y += 1) if (each(`${x},${y}`)) return true; return false; };
  return {
    add: (box) => { over(box, (at) => { if (cells.has(at)) cells.get(at).push(box); else cells.set(at, [box]); return false; }); },
    clear: (box) => !over(box, (at) => cells.get(at)?.some((one) => one[2] > box[0] && one[0] < box[2] && one[3] > box[1] && one[1] < box[3])),
  };
};
/** What to draw of `places` this near: [{ one, icon, name }], the least important first. `keep`: spots on the map to stay clear of, [x, y] in kilometres, and how many letters are written under it; `here`: the one he is at, which always has its picture, as the one that is open has. */
export const laidOut = (places, k, { keep = [], open = "", here = "" } = {}) => {
  const taken = boxes(), out = [];
  for (const [x, y, letters = 0] of keep) { taken.add([x * k - HIS, y * k - HIS, x * k + HIS, y * k + HIS]); if (letters) { const half = Math.min(letters, LONG) * NAME * 0.28 + 3; taken.add([x * k - half, y * k + ICON, x * k + half, y * k + ICON + LINE]); } }
  const order = places.map((one) => [one.id === open ? -2 : one.id === here ? -1 : weigh(one), one]).sort((a, b) => a[0] - b[0]);
  for (const [, one] of order) {
    const x = one.x * k, y = one.y * k, box = [x - ROOM, y - ROOM, x + ROOM, y + ROOM];
    if (one.id !== open && one.id !== here && !taken.clear(box)) { if (k >= DOTS_FROM) out.push({ one, icon: false, name: "" }); continue; }
    taken.add(box);
    out.push({ one, icon: true, name: "" });
  }
  for (const mark of out) {
    if (!mark.icon) continue;
    const said = short(mark.one.name), x = mark.one.x * k, y = mark.one.y * k + (mark.one.id === open ? OPEN + 2 : ROOM), half = said.length * NAME * 0.28 + 3, box = [x - half, y, x + half, y + LINE];
    if (mark.one.id === open || taken.clear(box)) { taken.add(box); mark.name = said; }
  }
  return out.reverse();
};

// One picture of each kind, drawn once for a screen as fine as his.
const sprites = new Map();
const spriteOf = (kind, big, ratio) => {
  const key = `${kind}|${big}|${ratio}`; if (sprites.has(key)) return sprites.get(key);
  const half = (big ? OPEN : ICON) + 2, canvas = document.createElement("canvas"), g = canvas.getContext("2d"), s = big ? 0.9 : 0.63;
  canvas.width = canvas.height = Math.ceil(half * 2 * ratio);
  g.setTransform(ratio, 0, 0, ratio, half * ratio, half * ratio);
  g.beginPath(); g.arc(0, 0, half - 3, 0, 6.3); g.fillStyle = INK; g.fill(); g.lineWidth = big ? 3 : 2; g.strokeStyle = big ? GOLD : LOOKS[kind].colour; g.stroke();
  g.scale(s, s); g.translate(-12, -12); g.lineCap = g.lineJoin = "round"; g.lineWidth = 2; g.strokeStyle = WORDS;
  for (const path of LOOKS[kind].paths) g.stroke(new Path2D(path));
  sprites.set(key, { canvas, half });
  return sprites.get(key);
};
const write = (g, name, x, y, size = NAME, weight = 600) => { g.font = `${weight} ${size}px ${FONT}`; g.lineWidth = 3.4; g.strokeStyle = INK; g.strokeText(name, x, y); g.fillStyle = WORDS; g.fillText(name, x, y); };
const begin = (g, view) => { g.save(); g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0); g.lineCap = g.lineJoin = "round"; g.textAlign = "center"; g.textBaseline = "middle"; };

/** The places of the town he is in, on one map: laid out, painted, and the one under a press. */
export const createPlaceMarks = () => {
  let kept = null, seen = [];
  return {
    // `shown`: { list, keep, open, here }. Gives nothing; what it drew can be pressed.
    paint: (g, view, { list = [], keep = [], open = "", here = "" }, over = "") => {
      seen = [];
      if (view.k < PLACES_FROM || !list.length) return;
      if (!kept || kept.list !== list || kept.keep !== keep || kept.open !== open || kept.here !== here || kept.k !== view.k) kept = { list, keep, open, here, k: view.k, marks: laidOut(list, view.k, { keep, open, here }) };
      begin(g, view);
      const names = [];
      for (const { one, icon, name } of kept.marks) {
        const x = (nearTo(one.x, view.x) - view.x) * view.k + view.width / 2, y = (one.y - view.y) * view.k + view.height / 2;
        if (x < -90 || x > view.width + 90 || y < -40 || y > view.height + 30) continue;
        const big = one.id === open;
        if (icon) { const { canvas, half } = spriteOf(one.kind, big, view.ratio); g.drawImage(canvas, x - half, y - half, half * 2, half * 2); } else { g.beginPath(); g.arc(x, y, DOT, 0, 6.3); g.fillStyle = LOOKS[one.kind].colour; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); }
        const said = name || (over === one.id ? short(one.name, 60) : ""), r = big ? OPEN : icon ? ICON : DOT;
        seen.push({ one, x, y, r });
        if (over === one.id && !big && icon) { g.beginPath(); g.arc(x, y, ICON - 1, 0, 6.3); g.lineWidth = 2.4; g.strokeStyle = WORDS; g.stroke(); }
        if (said) names.push([said, x, y + r + 9, over === one.id || big]);
      }
      // (The names last, so that no picture lies on one; the one he points at over the rest.)
      for (const [said, x, y] of names.sort((a, b) => a[3] - b[3])) write(g, said, x, y);
      // (He himself beside the one he is at, or its picture would lie on him.)
      const at = here && seen.find(({ one }) => one.id === here);
      if (at) dot(g, at.x + at.r + 5, at.y + 3, { him: true });
      g.restore();
    },
    // `slack`: how far past its edge still counts, more for a finger.
    under: ([px, py], slack = 2) => {
      let best = null;
      for (const { one, x, y, r } of seen) { const far = Math.hypot(x - px, y - py) - r; if (far <= slack && (!best || far < best.far)) best = { one, far }; }
      return best?.one || null;
    },
    clear: () => { seen = []; },
  };
};

// --- His own markers -----------------------------------------------------------------------------------------------------------------
const WIDE = 32, HIGH = 38, S = WIDE / 24;
/** Where each is on the screen: [{ one, x, y, name }], `x`, `y` its foot. */
export const markersAt = (view, markers) => {
  const taken = boxes(), out = [];
  for (const one of markers) { const [x, y] = putOn(view, view.ball ? one.x : nearTo(one.x, view.x), one.y); if (x < -90 || x > view.width + 90 || y < -30 || y > view.height + 50) continue; taken.add([x - WIDE / 2, y - HIGH, x + WIDE / 2, y]); out.push({ one, x, y, name: "" }); }
  for (const mark of out) { const said = short(mark.one.name, 32), half = said.length * 13 * 0.29 + 3, box = [mark.x - half, mark.y + 1, mark.x + half, mark.y + 18]; if (taken.clear(box)) { taken.add(box); mark.name = said; } }
  return out;
};
let pin = null;
export const paintMarkers = (g, view, marks, { open = "", over = "" } = {}) => {
  if (!marks.length) return;
  pin ??= new Path2D(PIN);
  begin(g, view);
  for (const { one, x, y } of [...marks].sort((a, b) => a.y - b.y)) {
    g.save(); g.translate(x - WIDE / 2, y - 27.5 * S); g.scale(S, S);
    g.fillStyle = MARKER_COLOURS[one.colour]; g.fill(pin); g.lineWidth = 1.5; g.strokeStyle = one.id === open || one.id === over ? WORDS : INK; g.stroke(pin);
    g.beginPath(); g.arc(12, 10.8, 3.6, 0, 6.3); g.fillStyle = INK; g.fill();
    g.restore();
  }
  for (const { one, x, y, name } of marks) { const said = name || (one.id === over || one.id === open ? short(one.name, 32) : ""); if (said) write(g, said, x, y + 10, 13, 700); }
  g.restore();
};
export const markerUnder = (marks, [px, py], slack = 2) => [...marks].reverse().find(({ x, y }) => Math.abs(px - x) <= WIDE / 2 - 3 + slack && py <= y + slack && py >= y - HIGH - slack)?.one || null;
