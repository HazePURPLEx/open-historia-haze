/*! Open Historia — armies on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How do we implent the warfronts system wehre we can see actual armies soldiers actually taking over the map when therres a war?"
// (HazePURPLEx, 2026-12-23 03:10; docs/integration/regions/plan.md, "Watching a war"). It draws the days it is told
// (runtime/regions/film.js), and decides nothing: the line where it stands, soldiers and armour seen from above behind it, one mark
// for every 1,000, with the way they came as the battlefields' own arrow, and while it plays gunfire and smoke along it.
// Carried over from the example he saw (docs/integration/regions/screen/source/page.html: tick, troops).
import { arrowRing, frontArrowRgb } from "../Map/frontGeometry.js";
import { frontOf } from "./front.js";
import { areaShape } from "./model.js";
import { fire, flash, smoke } from "./marks.js";
import { landPath, mix, PALETTE } from "./paint.js";

const THRUSTS = 3, ARMOURED = 42, BANGS = 90, FRESH = 60, STEP_KM = 90;
// How big the country it is in must be on the screen before its soldiers show: from further off a war is one mark.
export const SEEN_FROM = 110;
const rgbOf = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
const apart = (a, b) => { const x = rgbOf(a), y = rgbOf(b); return Math.hypot(...x.map((value, at) => value - y[at])); };
// Two sides too alike in colour: the one that attacks takes another of the eight for as long as he is watching.
const ALIKE = 88;
export const coloursOf = (attacker, defender) => [apart(attacker, defender) > ALIKE ? attacker : PALETTE.reduce((best, one) => (apart(one, defender) > apart(best, defender) ? one : best)), defender];
const steady = (seed) => { let at = seed | 0; return () => { at = (Math.imul(at ^ (at >>> 15), 2246822519) + 0x9e3779b9) | 0; return ((at ^ (at >>> 13)) >>> 0) / 4294967296; }; };
const numberOf = (thousands) => (thousands >= 1 ? `${Math.round(thousands).toLocaleString("en-GB")},000` : Math.max(100, Math.round(thousands * 10) * 100).toLocaleString("en-GB"));

export const createWarScene = ({ still = () => false } = {}) => {
  let wars = [], walking = false, turn = 0, bangs = [], scale = 0;

  // `next`: [{ id, going, armies, ours: [Set, Set] (the names on each side), colours: [hex, hex], holderAt, model, colourOf }], a day of
  // each war he is looking at. `play`: whether days are going by.
  const show = (next, { play = false } = {}) => {
    turn += 1; walking = play && !still();
    wars = next.map((war) => {
      const was = wars.find((one) => one.id === war.id), fronts = new Map();
      for (const { area, side, share, province } of war.going) {
        const key = `${area}:${side}`, had = was?.fronts.get(key), made = had && had.model === war.model ? had : frontOf(war.model, area, war.ours[side], war.holderAt);
        if (made) fronts.set(key, Object.assign(had && made !== had ? { ...made, shown: had.shown } : made, { side, share, province, model: war.model, shown: had?.shown ?? (play && was ? 0 : share) }));
      }
      // Up to three armies of each side: one to a province where there is fighting, the first ones kept.
      const places = [...new Set([...fronts.values()].map(({ province }) => province))], kept = (was?.places || []).filter((place) => places.includes(place)), at = [...kept, ...places.filter((place) => !kept.includes(place))].slice(0, THRUSTS);
      return { ...war, fronts, places: at, slots: slotsOf(was, at), groups: was?.groups || [new Map(), new Map()], fresh: !was };
    });
    if (!wars.length) bangs = [];
  };
  // An army that has taken its ground goes on to the next: whoever is free takes the new place, so that nobody jumps about.
  const slotsOf = (was, places) => {
    const slots = new Map(places.flatMap((place) => (was?.slots.has(place) ? [[place, was.slots.get(place)]] : []))), used = new Set(slots.values());
    for (const place of places) if (!slots.has(place)) { const free = [0, 1, 2].find((slot) => !used.has(slot)) ?? 0; slots.set(place, free); used.add(free); }
    return slots;
  };
  // Where the two armies at a place stand: either side of the line.
  const standsAt = (war, place, side, view, phone) => {
    const all = [...war.fronts.values()].filter((front) => front.province === place), main = all.filter((front) => front.side === all[0].side);
    let x = 0, y = 0, dx = 0, dy = 0;
    for (const front of main) { const along = Math.min(front.size, front.shown * front.far); x += front.from[0] + front.dx * along; y += front.from[1] + front.dy * along; dx += front.dx; dy += front.dy; }
    const long = Math.hypot(dx, dy) || 1, ahead = main[0].side === side, off = ((phone ? 15 : 23) / view.k) * (ahead ? -1 : 1);
    return { x: x / main.length + (dx / long) * off, y: y / main.length + (dy / long) * off, dx: (dx / long) * (ahead ? 1 : -1), dy: (dy / long) * (ahead ? 1 : -1), ahead };
  };

  // Everything moved on by `dt` seconds. True while there is more to move.
  const tick = (dt, view, phone) => {
    let moving = walking && wars.some((war) => war.fronts.size);
    // (While he zooms or is taken somewhere, they stand where they belong at that size: only a day going by moves an army.)
    const quick = still() || (scale > 0 && Math.abs(view.k / scale - 1) > 0.002);
    scale = view.k;
    for (const war of wars) {
      for (const front of war.fronts.values()) { const by = front.share - front.shown; front.shown += quick || !walking && war.fresh ? by : by * Math.min(1, dt * 9); if (Math.abs(by) > 0.004) moving = true; }
      for (const side of [0, 1]) for (const place of war.places) {
        const slot = war.slots.get(place), to = standsAt(war, place, side, view, phone);
        let group = war.groups[side].get(slot);
        if (!group) { const back = war.fresh && !walking ? 0 : Math.min(60 / view.k, STEP_KM); group = { x: to.x - to.dx * back, y: to.y - to.dy * back, angle: Math.atan2(to.dy, to.dx), trail: [] }; war.groups[side].set(slot, group); }
        if (group.place !== place) { group.place = place; group.trail = [[group.x, group.y, turn]]; }
        const dx = to.x - group.x, dy = to.y - group.y, ease = quick ? 1 : Math.min(1, dt * 4.5), want = Math.atan2(to.dy, to.dx), round = Math.atan2(Math.sin(want - group.angle), Math.cos(want - group.angle));
        if (quick) group.trail = [[to.x, to.y, turn]];
        group.x += dx * ease; group.y += dy * ease; group.angle += round * (quick ? 1 : Math.min(1, dt * 3)); group.ahead = to.ahead;
        const [lx, ly] = group.trail[group.trail.length - 1];
        if (Math.hypot(group.x - lx, group.y - ly) * view.k > 3) { group.trail.push([group.x, group.y, turn]); if (group.trail.length > 160) group.trail.shift(); }
        if (Math.hypot(dx, dy) * view.k > 0.6 || Math.abs(round) > 0.02) moving = true;
      }
      war.fresh = false;
    }
    return moving || bangs.length > 0;
  };

  const near = (war, view, open) => { const box = war.model.country.get(war.about)?.main; return open || (box ? (box[2] - box[0]) * view.k > SEEN_FROM : false); };
  // The provinces whose soldiers are on show, which then need no stripes and no mark.
  const staged = (view, open) => new Set(wars.flatMap((war) => (near(war, view, open) ? [...war.fronts.values()].map(({ province }) => province) : [])));

  // The ground being crossed, in the attackers' colour up to a burning line. On the map's own scale, under its names.
  const ground = (g, px) => {
    for (const war of wars) for (const front of war.fronts.values()) {
      if (!(front.shown > 0)) continue;
      const wide = front.shown * front.far * 2;
      front.line ??= lineOf(front.arcs);
      g.save(); g.clip(landPath(areaShape(war.model.shapes, front.area)));
      g.lineJoin = "round"; g.lineCap = "round";
      g.globalAlpha = 0.16; g.strokeStyle = "#ff9a3c"; g.lineWidth = wide + 22 * px; g.stroke(front.line);
      g.globalAlpha = 0.3; g.lineWidth = wide + 11 * px; g.stroke(front.line);
      g.globalAlpha = 1; g.strokeStyle = "#ffe2b0"; g.lineWidth = wide + 3.4 * px; g.stroke(front.line);
      g.strokeStyle = war.colours[front.side]; g.lineWidth = wide; g.stroke(front.line);
      g.restore();
    }
  };

  // The armies, over everything, in the page's own pixels.
  const troops = (g, view, { open = false, phone = false } = {}) => {
    const X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2, now = performance.now() / 1000;
    for (const war of wars) {
      if (!near(war, view, open) || war.over) continue;
      const standing = [1, 0].flatMap((side) => war.places.map((place) => ({ side, place, group: war.groups[side].get(war.slots.get(place)) })).filter(({ group }) => group));
      for (const { side, group } of standing) if (group.ahead && group.trail.length > 1) arrow(g, group.trail.map(([x, y, day]) => [X(x), Y(y), day]), war.colours[side], phone ? 4.5 : 7.5);
      for (const { side, place, group } of standing) {
        const x = X(group.x), y = Y(group.y);
        if (x < -120 || x > view.width + 120 || y < -90 || y > view.height + 90) continue;
        const mine = war.armies.filter((army) => army.side === side), parts = Math.max(1, war.places.length);
        rank(g, x, y, group.angle, mine.map((army) => ({ thousands: (army.thousands * army.condition) / 100 / parts, colour: army.lead ? war.colours[side] : war.colourOf(army.who), quality: army.quality })), { seed: war.slots.get(place) * 977 + side * 5501, phone, walk: walking ? now : 0 });
      }
      if (walking) shoot(war, view, phone, X, Y, now);
    }
    burn(g, X, Y, now, phone);
  };

  const shoot = (war, view, phone, X, Y, now) => {
    for (const front of war.fronts.values()) {
      if (Math.random() >= 0.55 || bangs.length >= BANGS) continue;
      const along = Math.min(front.size, front.shown * front.far), across = (Math.random() - 0.5) * (phone ? 46 : 86), ahead = (Math.random() - 0.5) * (phone ? 14 : 24);
      const x = X(front.from[0] + front.dx * along) - front.dy * across + front.dx * ahead, y = Y(front.from[1] + front.dy * along) + front.dx * across + front.dy * ahead;
      bangs.push({ x: (x - view.width / 2) / view.k + view.x, y: (y - view.height / 2) / view.k + view.y, at: now, size: 0.5 + Math.random(), way: Math.random() < 0.5 ? 1 : -1, dx: front.dx, dy: front.dy });
    }
  };
  const burn = (g, X, Y, now, phone) => {
    if (!bangs.length) return;
    g.save();
    bangs = bangs.filter((bang) => now - bang.at < 1.5);
    for (const bang of bangs) {
      const age = now - bang.at, x = X(bang.x), y = Y(bang.y), size = (phone ? 6 : 9) * bang.size, puff = size * (0.7 + age * 1.5);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.42 * (1 - age / 1.5);
      g.drawImage(smoke(), x - puff + age * 5, y - puff - age * 8, puff * 2, puff * 2);
      if (age < 0.26) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - age / 0.26; const lit = size * (0.8 + age * 3); g.drawImage(fire(), x - lit * 1.5, y - lit * 1.5, lit * 3, lit * 3); g.drawImage(flash(), x - lit * 0.7, y - lit * 0.7, lit * 1.4, lit * 1.4); }
      if (age < 0.14) { const long = (phone ? 12 : 22) * bang.way, out = (age / 0.14) * long; g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.8; g.strokeStyle = "#ffdf9a"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + bang.dx * (out - long * 0.4), y + bang.dy * (out - long * 0.4)); g.lineTo(x + bang.dx * out, y + bang.dy * out); g.stroke(); }
    }
    g.restore();
  };
  return { show, tick, ground, troops, staged, get wars() { return wars; } };
};

const lineOf = (arcs) => { const path = new Path2D(); for (const arc of arcs) { path.moveTo(arc[0], arc[1]); for (let at = 2; at < arc.length; at += 2) path.lineTo(arc[at], arc[at + 1]); } return path; };
// The way an army came, as the battlefields draw it: raised a little off the map.
const arrow = (g, way, colour, half) => {
  const ring = arrowRing({ xs: way.map(([x]) => x), ys: way.map(([, y]) => y), days: way.map(([, , day]) => day) }, way[way.length - 1][2], half, FRESH);
  if (!ring) return;
  const lay = (dx, dy, fill, alpha) => { g.globalAlpha = alpha; g.fillStyle = fill; g.beginPath(); ring.forEach(([x, y], at) => g[at ? "lineTo" : "moveTo"](x + dx, y + dy)); g.closePath(); g.fill(); };
  lay(4, 6, "#05080a", 0.35); lay(0, 2.6, mix(colour, "#05080a", 0.5), 0.95); lay(0, 0, `rgb(${frontArrowRgb(rgbOf(colour)).map(Math.round)})`, 0.9);
  g.globalAlpha = 1;
};
// One army in its ranks, seen from above: a mark for every 1,000, whoever came to help behind in their own colour, armour in front
// for a good one, and its number on a plate behind.
const rank = (g, x, y, angle, parts, { seed, phone, walk }) => {
  const thousands = parts.reduce((sum, part) => sum + part.thousands, 0), count = Math.max(4, Math.min(phone ? 80 : 150, Math.round(thousands)));
  const space = phone ? 4.2 : 6, rows = Math.max(2, Math.min(9, Math.round(Math.sqrt(count) / 1.45))), cols = Math.ceil(count / rows), cos = Math.cos(angle), sin = Math.sin(angle), wide = phone ? 2.6 : 3.7, thick = phone ? 1.5 : 2.1;
  const ends = []; let so = 0; for (const part of parts) { so += part.thousands / (thousands || 1); ends.push({ until: so * count, colour: mix(part.colour, "#ffffff", 0.5) }); }
  const men = new Map(), all = [];
  // (Filled rank by rank, so that whoever came to help stands behind.)
  const order = Array.from({ length: count }, (_, at) => at).sort((a, b) => (a % rows) - (b % rows) || a - b);
  order.forEach((n, at) => {
    const next = steady(n * 31 + seed + 3), one = next(), two = next(), three = next(), row = n % rows, col = Math.floor(n / rows) - (cols - 1) / 2;
    const back = -(row * space * 1.15) - col * col * 0.012 * space + (one - 0.5) * space * 0.7 + (walk ? Math.sin(walk * 2.2 + three * 9) * 0.9 : 0), side = col * space + (two - 0.5) * space * 0.7, man = [x + cos * back - sin * side, y + sin * back + cos * side];
    const { colour } = ends.find(({ until }) => at < until) || ends[ends.length - 1];
    all.push(man);
    if (men.has(colour)) men.get(colour).push(man); else men.set(colour, [man]);
  });
  const shoulders = (list) => { g.beginPath(); for (const [px, py] of list) { g.moveTo(px + sin * wide * 0.42, py - cos * wide * 0.42); g.lineTo(px - sin * wide * 0.42, py + cos * wide * 0.42); } };
  g.lineCap = "round";
  g.strokeStyle = "#07090b"; g.lineWidth = thick + 2; shoulders(all); for (const [px, py] of all) { g.moveTo(px, py); g.lineTo(px + cos * wide * 0.95, py + sin * wide * 0.95); } g.stroke();
  g.strokeStyle = "#c9ced2"; g.lineWidth = phone ? 0.7 : 1; g.beginPath(); for (const [px, py] of all) { g.moveTo(px - sin * wide * 0.2, py + cos * wide * 0.2); g.lineTo(px - sin * wide * 0.2 + cos * wide * 1.05, py + cos * wide * 0.2 + sin * wide * 1.05); } g.stroke();
  g.lineWidth = thick; for (const [colour, list] of men) { g.strokeStyle = colour; shoulders(list); g.stroke(); }
  const lead = parts[0], light = mix(lead?.colour || "#7d8b96", "#ffffff", 0.5);
  if (lead?.quality >= ARMOURED) {
    const tanks = Math.min(phone ? 5 : 9, Math.round(count / 16));
    for (let n = 0; n < tanks; n += 1) {
      const side = (n - (tanks - 1) / 2) * space * (cols / Math.max(1, tanks)), on = space * 1.7 - side * side * 0.0024 * (space / 2) + (walk ? Math.sin(walk * 1.6 + n * 2) * 1.1 : 0), size = phone ? 0.72 : 1;
      g.save(); g.translate(x + cos * on - sin * side, y + sin * on + cos * side); g.rotate(angle); g.scale(size, size);
      g.fillStyle = "#07090b"; g.fillRect(-5.6, -4.4, 11.2, 8.8); g.fillStyle = mix(lead.colour, "#ffffff", 0.22); g.fillRect(-4.4, -3.2, 8.8, 6.4);
      g.strokeStyle = "#07090b"; g.lineWidth = 2.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(9, 0); g.stroke(); g.strokeStyle = light; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(8.6, 0); g.stroke();
      g.fillStyle = light; g.beginPath(); g.arc(-0.4, 0, 2.1, 0, 6.3); g.fill(); g.restore();
    }
  }
  const text = numberOf(thousands), behind = rows * space * 1.15 + (phone ? 13 : 17), lx = x - cos * behind, ly = y - sin * behind, high = phone ? 16 : 19;
  g.font = `700 ${phone ? 10.5 : 12}px Figtree, system-ui, sans-serif`;
  const long = g.measureText(text).width + 22;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(10,13,16,.88)"; g.beginPath(); g.roundRect(lx - long / 2, ly - high / 2, long, high, 4); g.fill();
  g.fillStyle = light; g.fillRect(lx - long / 2 + 6, ly - 3, 6, 6); g.fillStyle = "#f3f1ea"; g.fillText(text, lx + 6, ly + 0.5);
};
