/*! Open Historia — the people and places in his life on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "on atlas you see icons, on poltical you see nothing" (HazePURPLEx, 2026-12-25; BUGS.md B-125). "icons for things you bought / own ... i don't
// however want it to be clogging" (2026-12-25; docs/integration/one-map/plan.md): how near he is decides what is shown.
//   the whole world   nothing (his influence is the gold edge, paint.js)
//   a country         one small label a region: up to three kinds of what he owns there, most first, with how many
//   close by          each thing on its own spot with its own icon; those too near to part are one gold number, and a press lists them (LifeHere.jsx)
//   down in a city    the people he knows as well
// The list is runtime/lifeOnMap.js's, and the icons Map/lifeIcons.js's.
import { LIFE_ICONS } from "../Map/lifeIcons.js";
import { placeOf } from "./geometry.js";
import { provinceAt } from "./model.js";
import { PROVINCE_LINES } from "./paint.js";
import { putOn, spotOn } from "./onBall.js";

const FONT = "Figtree, system-ui, sans-serif", INK = "#14181f", GOLD = "#ffc04a";
// Pixels to a kilometre. (A country he opens is never flown to nearer than 2.2, flatMap.js: it opens with its labels.)
export const CLOSE = 2.4, CITY = 5;
export const LIFE_SIZE = 11;
const TOUCH = 25, NAME = 11.5, LONG = 24, KINDS = 3;
const NEAREST_SPOTS = [[0, 0], [20, -16], [-20, -16], [20, 16], [-20, 16], [27, 0], [-27, 0], [0, -27], [0, 27], [34, -28], [-34, -28], [34, 28], [-34, 28]];
// Not things he owns: who he knows, and where he works and studies.
export const PEOPLE = new Set(["circle", "friend", "agent", "people"]);
const NOT_HIS = new Set([...PEOPLE, "job", "study"]);
// (A supplier he has met is shown from as far off as what he owns: they are the only thing of his in that town.)
const isSupplier = (one) => one.look === "supplier";
// Its icon: by its look where the record has one. (Without one a vehicle has the car's picture and is counted with the cars.)
const PLAIN = { vehicle: "car", robot: "robots", structure: "office" };
export const lookOf = ({ look, kind }) => (LIFE_ICONS[look] ? look : PLAIN[kind] || (LIFE_ICONS[kind] ? kind : "people"));
const manyIn = (rows) => rows.reduce((sum, row) => sum + (row.count || 1), 0);
// His robots stand here as a badge of their own (squads.js), which is only drawn from this near.
export const lifeClose = (view) => view.k >= CLOSE;
// The list as the map draws it: each thing where it is in kilometres, and the region it is in.
export const lifeOn = (things, model) => things.map((one) => {
  const [x, y] = placeOf(one.lng, one.lat), province = provinceAt(model, x, y, 25);
  return { x, y, kind: one.kind, look: one.look || "", id: one.id || "", venture: Boolean(one.venture), name: one.name, where: one.where, detail: one.detail, count: one.count || 1, spot: one.spot !== false, region: province ? { id: province.id, holder: province.holder, at: province.shape.name } : null };
});
const nameOf = (name) => (name.length > LONG ? `${name.slice(0, LONG - 1).trim()}…` : name);

// `far`: what he owns is there from the whole world too, those near each other as one label, and stays there while a country is open (the living map, alive/).
// `life`: what `lifeOn` gives. `off`: boxes on the screen to keep clear of. Gives [{ x, y, w, h, rows, name, kinds }], on the screen, the middle of each: `rows` who and what it is; `name`
// written under it, where it is one alone and nothing else is there; `kinds` on a region's label only: [[look, how many], …].
export const lifeAt = (view, { life = [], land: open = null, him = null, off = [], far = false } = {}) => {
  const land = far ? null : open, afar = !land && view.k <= PROVINCE_LINES;
  if (afar && !far) return [];
  const put = (x, y) => putOn(view, x, y);
  const full = [...(view.named || []).map(({ x, y, half, size, up = 0 }) => { const [px, py] = put(x, y); return [px - half, py - up - size / 2, px + half, py - up + size / 2]; }), ...off];
  if (him) { const [x, y] = put(him.x, him.y); full.push([x - 8, y - 8, x + 8, y + 8]); }
  const clear = (left, top, right, bottom) => full.every((one) => one[2] <= left || one[0] >= right || one[3] <= top || one[1] >= bottom);
  const here = land ? life.filter((one) => one.region?.holder === land) : life;
  if (afar) return labels(together(here, put), { view, put, full, clear, low: STANDS, first: true });
  if (!lifeClose(view)) return labels(here, { view, put, full, clear });

  // Close by. (His robots have their badge.)
  const r = LIFE_SIZE, groups = [];
  for (const one of here) {
    if (one.kind === "robot" || (PEOPLE.has(one.kind) && !isSupplier(one) && view.k < CITY)) continue;
    const [x, y] = put(one.x, one.y), near = groups.map((group) => [Math.hypot(group.x - x, group.y - y), group]).filter(([far]) => far < TOUCH).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (near) { near.rows.push(one); near.x += (x - near.x) / near.rows.length; near.y += (y - near.y) / near.rows.length; } else groups.push({ x, y, rows: [one] });
  }
  const out = groups.filter((one) => one.x > -40 && one.x < view.width + 40 && one.y > -40 && one.y < view.height + 40).map((group) => {
    // On its own spot, or as near it as is clear of him, a name and the others.
    const [dx, dy] = NEAREST_SPOTS.find(([a, b]) => clear(group.x + a - r, group.y + b - r, group.x + a + r, group.y + b + r)) || NEAREST_SPOTS[0], x = group.x + dx, y = group.y + dy;
    full.push([x - r - 1, y - r - 1, x + r + 1, y + r + 1]);
    return { x, y, w: r * 2, h: r * 2, rows: group.rows, name: "" };
  });
  for (const one of out) {
    if (one.rows.length > 1) continue;
    const name = nameOf(one.rows[0].name), half = name.length * NAME * 0.29 + 2, box = [one.x - half, one.y + r + 2, one.x + half, one.y + r + 2 + NAME + 3];
    if (clear(...box)) { one.name = name; one.under = box; full.push(box); }
  }
  return out;
};
// A region's label: under its name, or as near it as is clear. Where there is no room by its own name it goes into the label next to it, so that they never lie on each other.
const ICON = 14, HIGH = 20, PART = 5;
const wideOf = (kinds) => 12 + kinds.reduce((sum, [, many]) => sum + ICON + (many > 1 ? 3 + String(many).length * 7 : 0), PART * (kinds.length - 1));
// `first`: his businesses are never among the ones left out.
const kindsOf = (rows, first = false) => {
  const by = new Map();
  for (const row of rows) by.set(lookOf(row), (by.get(lookOf(row)) || 0) + (row.count || 1));
  const business = new Set(rows.filter((row) => first && row.kind === "business").map(lookOf));
  return [...by].sort((a, b) => business.has(b[0]) - business.has(a[0]) || b[1] - a[1]).slice(0, KINDS);
};
// (Under the foot of a face that stands there.)
const STANDS = 15, GATHER = 46;
// From far off: what is within so many pixels of each other counts as in one place, that of the first of them.
const together = (life, put) => {
  const places = [];
  return life.filter((one) => !NOT_HIS.has(one.kind) || isSupplier(one)).map((one) => {
    const [x, y] = put(one.x, one.y); let place = places.find((at) => Math.hypot(at.x - x, at.y - y) < GATHER);
    if (!place) { place = { x, y, region: { id: `far:${places.length}`, holder: "", at: [one.x, one.y] } }; places.push(place); }
    return { ...one, region: place.region };
  });
};
const labels = (life, { view, put, full, clear, low = 0, first = false }) => {
  const by = new Map(), out = [];
  // (A boat out at sea is in no region: it has a label where it is.)
  for (const one of life) if (!NOT_HIS.has(one.kind) || isSupplier(one)) { const { id, at, holder } = one.region || { id: `${one.x},${one.y}`, at: [one.x, one.y], holder: "" }; by.set(id, { at, holder, rows: [...(by.get(id)?.rows || []), one] }); }
  for (const { at, holder, rows } of [...by.values()].sort((a, b) => manyIn(b.rows) - manyIn(a.rows))) {
    const [x, y] = put(...at);
    if (x < -40 || x > view.width + 40 || y < -40 || y > view.height + 40) continue;
    const kinds = kindsOf(rows, first), w = wideOf(kinds), h = HIGH, name = (view.named || []).find((one) => one.x === at[0] && one.y === at[1]), down = name ? name.size / 2 + h / 2 + 2 : low;
    const spot = [[0, down], [-12, down], [12, down], [0, down + 10], [-24, down], [24, down], [0, -(down || h + 2)], [w / 2 + (name?.half || 0) + 4, 0], [-w / 2 - (name?.half || 0) - 4, 0], [0, down + h + 2]].find(([a, b]) => clear(x + a - w / 2, y + b - h / 2, x + a + w / 2, y + b + h / 2));
    const next = spot ? null : out.filter((one) => one.holder === holder).map((one) => [Math.hypot(one.x - x, one.y - y), one]).sort((a, b) => a[0] - b[0])[0];
    if (next && next[0] < 90) {
      const [, one] = next;
      one.rows = [...one.rows, ...rows]; one.kinds = kindsOf(one.rows, first); one.w = wideOf(one.kinds);
      one.box.splice(0, 4, one.x - one.w / 2 - 1, one.y - h / 2 - 1, one.x + one.w / 2 + 1, one.y + h / 2 + 1);
      continue;
    }
    const [a, b] = spot || [0, down], box = [x + a - w / 2 - 1, y + b - h / 2 - 1, x + a + w / 2 + 1, y + b + h / 2 + 1];
    full.push(box);
    out.push({ x: x + a, y: y + b, w, h, holder, rows, kinds, name: "", box });
  }
  return out;
};
export const lifeUnder = (marks, [x, y], slack = 2) => [...marks].reverse().find((one) => Math.abs(one.x - x) <= one.w / 2 + slack && Math.abs(one.y - y) <= one.h / 2 + slack) || null;
// The boxes they cover, their names too, for whatever is put on the map after them.
export const lifeBoxes = (marks) => marks.flatMap(({ x, y, w, h, under }) => [[x - w / 2, y - h / 2, x + w / 2, y + h / 2], ...(under ? [under] : [])]);

const drawIcon = (g, look, x, y, size) => {
  const s = size / 24;
  g.save(); g.translate(x - 12 * s, y - 12 * s); g.scale(s, s); g.lineWidth = 2.1; g.strokeStyle = "#fff";
  for (const path of LIFE_ICONS[look].paths) g.stroke(new Path2D(path));
  g.restore();
};
export const paintLife = (g, marks, view, over = null) => {
  g.save();
  g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  g.lineCap = g.lineJoin = "round"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const one of marks) {
    if (one.kinds) {
      g.beginPath(); g.roundRect(one.x - one.w / 2, one.y - one.h / 2, one.w, one.h, one.h / 2); g.fillStyle = INK; g.fill();
      g.lineWidth = one === over ? 2.4 : 1.6; g.strokeStyle = one === over ? "#fff" : GOLD; g.stroke();
      let x = one.x - one.w / 2 + 6;
      g.textAlign = "left"; g.fillStyle = GOLD; g.font = `700 12px ${FONT}`;
      for (const [look, many] of one.kinds) { drawIcon(g, look, x + ICON / 2, one.y, ICON); x += ICON; if (many > 1) { g.fillText(String(many), x + 3, one.y + 0.5); x += 3 + String(many).length * 7; } x += PART; }
      g.textAlign = "center";
      continue;
    }
    const alone = one.rows.length === 1, look = lookOf(one.rows[0]), r = one.w / 2;
    g.beginPath(); g.arc(one.x, one.y, r, 0, 6.3); g.fillStyle = INK; g.fill();
    g.lineWidth = one === over ? 2.6 : 1.8; g.strokeStyle = one === over ? "#fff" : alone ? LIFE_ICONS[look].colour : GOLD; g.stroke();
    if (alone) drawIcon(g, look, one.x, one.y, 13); else { g.fillStyle = GOLD; g.font = `700 12.5px ${FONT}`; g.fillText(String(manyIn(one.rows)), one.x, one.y + 0.5); }
    if (one.name) { g.font = `600 ${NAME}px ${FONT}`; g.lineWidth = 3; g.strokeStyle = INK; const y = one.y + r + 3 + NAME / 2; g.strokeText(one.name, one.x, y); g.fillStyle = "#fff"; g.fillText(one.name, one.x, y); }
  }
  // Under the pointer: who and what it is.
  if (over) {
    const lines = over.rows.slice(0, 6).map((row) => `${row.name}${row.count > 1 ? ` ×${row.count}` : ""}${row.detail ? `: ${row.detail}` : ""}`).map((line) => (line.length > 54 ? `${line.slice(0, 53).trim()}…` : line));
    if (over.rows.length > 6) lines.push(`+${over.rows.length - 6}`);
    g.font = `600 13px ${FONT}`; g.textAlign = "left";
    const wide = Math.max(...lines.map((line) => g.measureText(line).width)) + 20, high = lines.length * 18 + 12, x = Math.max(4, Math.min(view.width - wide - 4, over.x - wide / 2)), above = over.y - over.h / 2 - high - 6, y = above > 4 ? above : over.y + over.h / 2 + 6;
    g.fillStyle = "rgba(10,13,16,.94)"; g.beginPath(); g.roundRect(x, y, wide, high, 8); g.fill();
    g.fillStyle = "#f3f1ea"; lines.forEach((line, at) => g.fillText(line, x + 10, y + 15 + at * 18));
  }
  g.restore();
};
