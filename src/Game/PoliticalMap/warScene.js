/*! Open Historia — armies on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How do we implent the warfronts system wehre we can see actual armies soldiers actually taking over the map when therres a war?"
// (HazePURPLEx, 2026-12-23 03:10; docs/integration/regions/plan.md, "Watching a war"). It draws the days it is told
// (runtime/regions/film.js), and decides nothing: the line where it stands, and each side's soldiers and armour seen from above, by
// companies, the whole length of it (battle.js). Only on ground their own side has; smaller from further off, and from far off none:
// then a war is one mark. While there is fighting there is gunfire, shells and smoke along the line, whether or not days go by.
import { arrowRing, frontArrowRgb } from "../Map/frontGeometry.js";
import { along, companiesOn, eachOf, FILES, groundOf, longOf, RANKS } from "./battle.js";
import { boxOf, counter, eased, fighting, opened, placed, way } from "./counters.js";
import { frontOf } from "./front.js";
import { inside } from "./geometry.js";
import { areaShape } from "./model.js";
import { fire, flash, smoke } from "./marks.js";
import { landPath, mix, nameOver, PALETTE } from "./paint.js";

const ARMOURED = 42, FRESH = 60, BANGS = 110, SHELL_S = 0.9, ROWS = 3;
// How wide the country it is in must be on the screen before its soldiers show, and how wide it is when they are full size.
export const SEEN_FROM = 190;
const FULL_FROM = 620;
const between = (low, value, high) => Math.max(low, Math.min(high, value));
const rgbOf = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
const apart = (a, b) => { const x = rgbOf(a), y = rgbOf(b); return Math.hypot(...x.map((value, at) => value - y[at])); };
// Two sides too alike in colour: the one that attacks takes another of the eight for as long as he is watching.
const ALIKE = 88;
export const coloursOf = (attacker, defender) => [apart(attacker, defender) > ALIKE ? attacker : PALETTE.reduce((best, one) => (apart(one, defender) > apart(best, defender) ? one : best)), defender];
const steady = (seed) => { let at = seed | 0; return () => { at = (Math.imul(at ^ (at >>> 15), 2246822519) + 0x9e3779b9) | 0; return ((at ^ (at >>> 13)) >>> 0) / 4294967296; }; };
const numberOf = (thousands) => (thousands >= 1 ? `${Math.round(thousands).toLocaleString("en-GB")},000` : Math.max(100, Math.round(thousands * 10) * 100).toLocaleString("en-GB"));

export const createWarScene = ({ still = () => false } = {}) => {
  let wars = [], playing = false, bangs = [], shells = [], scale = 0, since = 0;

  // `next`: [{ id, about, leads, going, armies, ours: [Set, Set] (the names on each side), colours: [hex, hex], holderAt, model,
  // colourOf }], a day of each war there is. `play`: whether days are going by.
  const show = (next, { play = false } = {}) => {
    playing = play && !still();
    wars = next.map((war) => {
      const was = wars.find((one) => one.id === war.id), fronts = new Map();
      for (const { area, side, share, province } of war.going) {
        const key = `${area}:${side}`, had = was?.fronts.get(key), same = had?.model === war.model, made = same ? had : frontOf(war.model, area, war.ours[side], war.holderAt);
        if (made) fronts.set(key, Object.assign(made, { side, share, province, model: war.model, shown: had?.shown ?? (play && was ? 0 : share), ground: made.ground || groundOf(war.model.shapes, made) }));
      }
      return { ...war, fronts, each: eachOf(war.armies), companies: was?.companies || [[], []], fresh: !was, stood: "" };
    });
    if (!wars.length) { bangs = []; shells = []; }
  };

  // Whose a place on the ground is: 0, 1, or -1 for neither (somebody else's land, or the sea).
  const sideAt = (war, near, x, y) => {
    for (const front of war.fronts.values()) if (inside(front.ground.rings, x, y)) return front.ground.away(x, y) <= front.shown * front.far ? front.side : 1 - front.side;
    for (const { box, rings, side } of near) if (x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && inside(rings, x, y)) return side;
    return -1;
  };
  // The areas round the fighting, two deep, with whose each is.
  const around = (war) => {
    const next = areasNextTo(war.model), ids = new Set(), fought = new Set([...war.fronts.values()].map(({ area }) => area));
    for (const area of fought) for (const one of next.get(area) || []) { ids.add(one); for (const two of next.get(one) || []) ids.add(two); }
    return [...ids].filter((id) => !fought.has(id)).flatMap((id) => { const shape = areaShape(war.model.shapes, id), holder = war.holderAt(id), side = war.ours.findIndex((names) => names.has(holder)); return shape && side >= 0 ? [{ box: shape.box, rings: shape.near, side }] : []; });
  };

  // Where every company belongs along the line, and its soldiers in it. Worked out again when a day, the line or the zoom has moved.
  const muster = (war, view, phone) => {
    const key = `${view.k.toFixed(4)}:${phone}:${[...war.fronts.values()].map((front) => `${front.area}${front.side}${front.shown.toFixed(3)}`).join()}`;
    if (war.stood === key) return;
    war.stood = key;
    const fronts = [...war.fronts.values()], near = war.near = around(war), lines = fronts.map((front) => front.ground.line(front.shown * front.far));
    war.lines = lines;
    const size = sizeOf(war, view) * (phone ? 0.8 : 1), space = 7.4 * size, wide = FILES * space + 7 * size, deep = RANKS * space * 1.2 + 9 * size;
    // (Both sides drawn to one size, the smaller of what each has room for.)
    const longs = lines.map((line) => longOf(line) * view.k), strength = [0, 1].map((side) => war.armies.filter((army) => army.side === side).reduce((sum, army) => sum + army.thousands, 0)), marksOf = strength.map((thousands) => Math.max(FILES * 2, Math.round(thousands / war.each)));
    const most = Math.min(...marksOf.map((marks) => companiesOn(longs, marks, { wide, rows: ROWS }).size));
    for (const side of [0, 1]) {
      const thousands = strength[side], marks = marksOf[side], { size: tight, places } = companiesOn(longs, marks, { wide, rows: ROWS, most });
      const per = Math.min(FILES * RANKS, Math.max(4, Math.round(marks / Math.max(1, places.length)))), spots = [];
      lines.forEach((line, at) => {
        const rows = new Map();
        for (const place of places) if (place.line === at) rows.set(place.row, (rows.get(place.row) || 0) + 1);
        const ahead = fronts[at].side === side ? 1 : -1;
        for (const [row, count] of rows) for (const { x, y, dx, dy } of along(line, count)) {
          const back = (11 * size + row * deep) * tight + 3 + ((RANKS - 1) / 2) * space * 1.2 * tight;
          const spot = { x: x - (dx * ahead * back) / view.k, y: y - (dy * ahead * back) / view.k, angle: Math.atan2(dy * ahead, dx * ahead), row };
          // (Not on top of another, where one part of the front is close behind the next.)
          if (!spots.some((one) => Math.hypot(one.x - spot.x, one.y - spot.y) * view.k < deep * tight * 0.86)) spots.push(spot);
        }
      });
      // Each company goes on to the nearest place not yet taken, so that a day later the same ones stand beside each other.
      const free = [...spots], stay = war.companies[side].slice(0, spots.length).map((one) => { let best = 0; for (let n = 1; n < free.length; n += 1) if ((free[n].x - one.x) ** 2 + (free[n].y - one.y) ** 2 < (free[best].x - one.x) ** 2 + (free[best].y - one.y) ** 2) best = n; return [one, free.splice(best, 1)[0]]; });
      war.companies[side] = [...stay, ...free.map((spot) => [{ x: spot.x, y: spot.y, angle: spot.angle }, spot])].map(([one, to], n) => {
        const next = steady(n * 131 + side * 5501 + 7), cos = Math.cos(to.angle), sin = Math.sin(to.angle), men = [];
        for (let m = 0; m < per; m += 1) {
          const file = (m % FILES) - (Math.min(FILES, per) - 1) / 2, rank = Math.floor(m / FILES), on = ((RANKS - 1) / 2 - rank) * space * 1.2 * tight + (next() - 0.5) * space * 0.26, aside = file * space * tight + (next() - 0.5) * space * 0.26;
          men.push({ on, aside, sway: next() * 9, tank: rank === 0 && m === Math.floor(FILES / 2) && to.row === 0 && n % 2 === 0, stands: sideAt(war, near, to.x + (cos * on - sin * aside) / view.k, to.y + (sin * on + cos * aside) / view.k) === side });
        }
        return { x: one.x, y: one.y, angle: one.angle, tx: to.x, ty: to.y, turn: to.angle, men };
      });
      Object.assign(war.companies[side], { size: size * tight, thousands });
    }
  };

  // Everything moved on by `dt` seconds: { ground, men }, whether the map under them, and they themselves, have more to move.
  const tick = (dt, view, { land = null, phone = false } = {}) => {
    let ground = false, men = false;
    // (While he zooms, or is taken somewhere, they stand where they belong at that size: only a day going by moves an army.)
    const quick = still() || (scale > 0 && Math.abs(view.k / scale - 1) > 0.002);
    scale = view.k;
    for (const war of wars) {
      for (const front of war.fronts.values()) { const by = front.share - front.shown; if (Math.abs(by) < 0.0005) continue; front.shown += quick || (!playing && war.fresh) || Math.abs(by) < 0.004 ? by : by * Math.min(1, dt * 9); ground = true; }
      if (!near(war, view, land)) { war.fresh = false; continue; }
      muster(war, view, phone);
      for (const side of [0, 1]) for (const one of war.companies[side]) {
        const dx = one.tx - one.x, dy = one.ty - one.y, round = Math.atan2(Math.sin(one.turn - one.angle), Math.cos(one.turn - one.angle)), ease = quick || war.fresh ? 1 : Math.min(1, dt * 3.4);
        one.x += dx * ease; one.y += dy * ease; one.angle += round * ease; one.goes = ease < 1 && Math.hypot(dx, dy) * view.k > 6;
        if (Math.hypot(dx, dy) * view.k > 0.4 || Math.abs(round) > 0.01) men = true;
      }
      war.fresh = false;
    }
    return { ground, men: men || playing };
  };

  const wideOf = (war, view) => { const box = war.model.country.get(war.about)?.main; return box ? Math.max(box[2] - box[0], box[3] - box[1]) * view.k : 0; };
  const sizeOf = (war, view) => between(0.55, Math.sqrt(wideOf(war, view) / FULL_FROM), 1.35);
  // (With a country opened, only the wars it is in.)
  const near = (war, view, land) => !war.over && war.fronts.size > 0 && wideOf(war, view) > SEEN_FROM && (!land || war.about === land || war.ours.some((names) => names.has(land)));
  // The provinces whose soldiers are on show, which then need no stripes and no mark.
  const staged = (view, land) => new Set(wars.flatMap((war) => (near(war, view, land) ? [...war.fronts.values()].map(({ province }) => province) : [])));
  // Whether there is fighting to be seen, which goes on by itself.
  const alive = (view, land) => !still() && (bangs.length > 0 || shells.length > 0 || wars.some((war) => near(war, view, land) && war.lines?.some((line) => line.some(({ x, y }) => Math.abs((x - view.x) * view.k) < view.width / 2 + 40 && Math.abs((y - view.y) * view.k) < view.height / 2 + 40))));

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

  // The armies and the fighting, over everything, in the page's own pixels.
  const troops = (g, view, { land = null, phone = false } = {}) => {
    const X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2, now = performance.now() / 1000, dt = Math.min(0.1, since ? now - since : 0);
    since = now;
    for (const war of wars) {
      if (!near(war, view, land)) continue;
      // (A day just shown has nobody placed yet.)
      muster(war, view, phone);
      const fronts = [...war.fronts.values()];
      // (The way they have come, for the two that have come furthest. Not while days fly by.)
      const ways = playing ? [] : fronts.flatMap((front, at) => { const line = war.lines[at], tip = line[Math.floor(line.length / 2)], long = tip ? Math.hypot(tip.x - front.from[0], tip.y - front.from[1]) * view.k : 0; return long > 60 ? [{ front, tip, long }] : []; }).sort((a, b) => b.long - a.long).slice(0, 2);
      for (const { front, tip } of ways) globalThis.STYLE ? way(g, wayTo(front, tip).map(([x, y]) => [X(x), Y(y)]), mix(war.colours[front.side], "#ffffff", 0.3), 7 * sizeOf(war, view), now) : arrow(g, wayTo(front, tip).map(([x, y]) => [X(x), Y(y), 0]), mix(war.colours[front.side], "#ffffff", 0.16), (phone ? 4 : 7) * sizeOf(war, view));
      if (globalThis.STYLE) {
        const s = sizeOf(war, view) * (phone ? 0.8 : 1) * (globalThis.OPEN ? 0.95 : 1), open = globalThis.OPEN, units = eased(placed(war, view, (side) => globalThis.UNITS(war, side), s, globalThis.STYLE, open), war, view, dt, boxOf(s, globalThis.STYLE, open));
        nameOver(g, view, units.map(({ x, y }) => [x, y]));
        fighting(g, war, view, now, dt, s);
        for (const one of [...units].sort((a, b) => Boolean(b.goes) - Boolean(a.goes) || a.y - b.y)) { g.globalAlpha = one.goes ? 0.6 : 1; (open ? opened : counter)(g, one.x, one.y, s, one, globalThis.STYLE); g.globalAlpha = 1; }
        continue;
      }
      const there = [0, 1].map((side) => soldiersOf(war.companies[side], view, still() ? 0 : now, (x, y) => sideAt(war, war.near, x, y) === side));
      for (const side of [1, 0]) company(g, there[side], { size: war.companies[side].size, X, Y, view, parts: war.armies.filter((army) => army.side === side), colourOf: (army) => (army.lead ? war.colours[side] : war.colourOf(army.who)) });
      nameOver(g, view, there.flat().map(({ x, y }) => [X(x), Y(y)]));
      if (!still()) shoot(war, view, now, dt);
      for (const side of [1, 0]) plate(g, war.companies[side], { X, Y, view, phone, colour: war.colours[side] });
    }
    if (wars.some((war) => near(war, view, land))) burn(g, X, Y, now, phone); else { bangs = []; shells = []; }
  };

  // Gunfire anywhere on the line, thicker while days go by, and now and then a shell from behind one side to the other.
  const shoot = (war, view, now, dt) => {
    const lines = war.lines.filter((line) => line.length), size = sizeOf(war, view);
    if (!lines.length) return;
    const long = lines.reduce((sum, line) => sum + longOf(line) * view.k, 0), chance = dt * between(2, long / 45, 9) * (playing ? 3 : 1);
    if (Math.random() < chance && bangs.length < BANGS) {
      const line = lines[Math.floor(Math.random() * lines.length)], at = line[Math.floor(Math.random() * line.length)], off = ((Math.random() - 0.5) * 22 * size) / view.k;
      bangs.push({ x: at.x + at.dx * off, y: at.y + at.dy * off, at: now, size: (0.45 + Math.random() * 0.8) * size, way: Math.random() < 0.5 ? 1 : -1, dx: at.dx, dy: at.dy });
    }
    if (Math.random() < chance * 0.16 && shells.length < 12) {
      const side = Math.random() < 0.6 ? 0 : 1, any = (list) => list[Math.floor(Math.random() * list.length)], from = any(war.companies[side]), to = from && any(war.companies[1 - side].filter((foe) => Math.hypot(foe.x - from.x, foe.y - from.y) * view.k < 190));
      if (from && to) shells.push({ x: from.x, y: from.y, tx: to.x, ty: to.y, at: now, size });
    }
  };
  const burn = (g, X, Y, now, phone) => {
    if (!bangs.length && !shells.length) return;
    g.save();
    shells = shells.filter((shell) => { if (now - shell.at < SHELL_S) return true; bangs.push({ x: shell.tx, y: shell.ty, at: now, size: 1.5 * shell.size, way: 0, dx: 0, dy: 0 }); return false; });
    for (const { x, y, tx, ty, at, size } of shells) {
      const x0 = X(x), y0 = Y(y), x1 = X(tx), y1 = Y(ty), high = Math.min(46, Math.hypot(x1 - x0, y1 - y0) * 0.35), spot = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 4 * high * t * (1 - t)], t = (now - at) / SHELL_S;
      g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.strokeStyle = "#ffcf87";
      for (let n = 0; n < 6; n += 1) { const a = Math.max(0, t - n * 0.028), b = Math.max(0, t - (n + 1) * 0.028); g.globalAlpha = 0.75 * (1 - n / 6); g.lineWidth = 1.7 * size; g.beginPath(); g.moveTo(...spot(a)); g.lineTo(...spot(b)); g.stroke(); }
    }
    bangs = bangs.filter((bang) => now - bang.at < 1.6);
    for (const bang of bangs) {
      const age = now - bang.at, x = X(bang.x), y = Y(bang.y), size = (phone ? 6 : 9) * bang.size, puff = size * (0.7 + age * 1.5);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.42 * (1 - age / 1.6);
      g.drawImage(smoke(), x - puff + age * 5, y - puff - age * 8, puff * 2, puff * 2);
      if (age < 0.26) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - age / 0.26; const lit = size * (0.8 + age * 3); g.drawImage(fire(), x - lit * 1.5, y - lit * 1.5, lit * 3, lit * 3); g.drawImage(flash(), x - lit * 0.7, y - lit * 0.7, lit * 1.4, lit * 1.4); }
      if (age < 0.14 && bang.way) { const long = (phone ? 12 : 20) * bang.size * bang.way, out = (age / 0.14) * long; g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.8; g.strokeStyle = "#ffdf9a"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + bang.dx * (out - long * 0.4), y + bang.dy * (out - long * 0.4)); g.lineTo(x + bang.dx * out, y + bang.dy * out); g.stroke(); }
    }
    g.restore();
  };
  return { show, tick, ground, troops, staged, alive, get wars() { return wars; } };
};

// Which areas touch which, worked out once for a map as it stands.
const NEXT = new WeakMap();
const areasNextTo = (model) => {
  if (!NEXT.has(model.shapes)) { const map = new Map(), meet = (a, b) => { if (!map.has(a)) map.set(a, new Set()); map.get(a).add(b); }; for (const ids of model.sides.values()) if (ids[1]) { meet(ids[0], ids[1]); meet(ids[1], ids[0]); } NEXT.set(model.shapes, map); }
  return NEXT.get(model.shapes);
};
// The way from the border to the line, a little bowed, as an arrow is drawn.
const wayTo = (front, tip) => { const [x, y] = front.from, dx = (tip.x - x) * 0.82, dy = (tip.y - y) * 0.82; return Array.from({ length: 9 }, (_, n) => { const t = n / 8, bow = Math.sin(Math.PI * t) * 0.1; return [x + dx * t - dy * bow, y + dy * t + dx * bow]; }); };

const lineOf = (arcs) => { const path = new Path2D(); for (const arc of arcs) { path.moveTo(arc[0], arc[1]); for (let at = 2; at < arc.length; at += 2) path.lineTo(arc[at], arc[at + 1]); } return path; };
// The way an army came, as the battlefields draw it: raised a little off the map.
const arrow = (g, way, colour, half) => {
  const ring = arrowRing({ xs: way.map(([x]) => x), ys: way.map(([, y]) => y), days: way.map(([, , day]) => day) }, way[way.length - 1][2], half, FRESH);
  if (!ring) return;
  const lay = (dx, dy, fill, alpha) => { g.globalAlpha = alpha; g.fillStyle = fill; g.beginPath(); ring.forEach(([x, y], at) => g[at ? "lineTo" : "moveTo"](x + dx, y + dy)); g.closePath(); g.fill(); };
  lay(4, 6, "#05080a", 0.35); lay(0, 2.6, mix(colour, "#05080a", 0.5), 0.95); lay(0, 0, `rgb(${frontArrowRgb(rgbOf(colour)).map(Math.round)})`, 0.9);
  g.globalAlpha = 1;
};
// Every soldier of a side where he is, swaying a little; and only those on their own side's ground.
const soldiersOf = (companies, view, now, ours) => companies.flatMap(({ x, y, angle, men, goes }) => {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return men.flatMap((man) => {
    if (!man.stands && !goes) return [];
    const on = man.on + Math.sin(now * (goes ? 9 : 1.7) + man.sway) * (goes ? 1.1 : 0.6), aside = man.aside + Math.cos(now * 1.3 + man.sway * 2) * 0.6;
    const one = { x: x + (cos * on - sin * aside) / view.k, y: y + (sin * on + cos * aside) / view.k, angle, tank: man.tank };
    return goes && !ours(one.x, one.y) ? [] : [one];
  });
});
// One side's soldiers seen from above, a mark for so many thousand (battle.js, eachOf): whoever came to help in their own colour, and
// armour in front of a good army.
const company = (g, men, { X, Y, view, size, parts, colourOf }) => {
  const whole = parts.reduce((sum, part) => sum + part.thousands, 0) || 1, by = new Map(), all = [], tanks = [];
  let so = 0;
  const ends = parts.map((part) => { so += part.thousands / whole; return { until: so * men.length, colour: mix(colourOf(part), "#ffffff", 0.5) }; });
  // (Those who came to help are together, not one here and one there.)
  men.forEach((man, at) => {
    const x = X(man.x), y = Y(man.y);
    if (x < -20 || x > view.width + 20 || y < -20 || y > view.height + 20) return;
    const { colour } = ends.find(({ until }) => at < until) || ends[ends.length - 1] || { colour: "#ffffff" }, one = [x, y, Math.cos(man.angle), Math.sin(man.angle)];
    if (man.tank && parts[0]?.quality >= ARMOURED) { tanks.push([...one, man.angle, colour]); return; }
    all.push(one);
    if (by.has(colour)) by.get(colour).push(one); else by.set(colour, [one]);
  });
  // A soldier from above: shoulders, a helmet, and a rifle held out in front.
  const wide = 4.6 * size, bodies = (list, grow) => { g.beginPath(); for (const [x, y, cos, sin] of list) { g.moveTo(x + sin * wide * 0.36, y - cos * wide * 0.36); g.lineTo(x - sin * wide * 0.36, y + cos * wide * 0.36); } g.lineWidth = 2.1 * size + grow; g.stroke(); };
  const rifles = (grow) => { g.beginPath(); for (const [x, y, cos, sin] of all) { const ax = x - sin * wide * 0.3, ay = y + cos * wide * 0.3; g.moveTo(ax, ay); g.lineTo(ax + cos * wide * 0.95, ay + sin * wide * 0.95); } g.lineWidth = 0.75 * size + grow; g.stroke(); };
  g.lineCap = "round";
  g.strokeStyle = "rgba(6,8,10,.3)"; g.save(); g.translate(1.3 * size, 1.9 * size); bodies(all, 1.2 * size); g.restore();
  g.strokeStyle = "#0a0d10"; bodies(all, 1.3 * size); rifles(0.9 * size);
  if (size > 0.62) { g.strokeStyle = "#c3c9ce"; rifles(0); }
  for (const [colour, list] of by) { g.strokeStyle = colour; bodies(list, 0); }
  if (size > 0.62) for (const [colour, list] of by) { g.fillStyle = mix(colour, "#0a0d10", 0.42); g.beginPath(); for (const [x, y] of list) { g.moveTo(x + 1.15 * size, y); g.arc(x, y, 1.15 * size, 0, 6.3); } g.fill(); }
  for (const [x, y, cos, sin, angle, colour] of tanks) {
    g.save(); g.translate(x + cos * 2 * size, y + sin * 2 * size); g.rotate(angle); g.scale(size, size);
    g.fillStyle = "#07090b"; g.fillRect(-6.2, -4.8, 12.4, 9.6); g.fillStyle = mix(colour, "#07090b", 0.3); g.fillRect(-5, -3.6, 10, 7.2);
    g.strokeStyle = "#07090b"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 0); g.stroke(); g.strokeStyle = colour; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(9.6, 0); g.stroke();
    g.fillStyle = colour; g.beginPath(); g.arc(-0.4, 0, 2.3, 0, 6.3); g.fill(); g.restore();
  }
};
// How many a side has there, on a plate behind the thick of them.
const plate = (g, companies, { X, Y, view, phone, colour }) => {
  const stood = companies.filter(({ men }) => men.some(({ stands }) => stands));
  if (!stood.length) return;
  const x = stood.reduce((sum, one) => sum + one.x, 0) / stood.length, y = stood.reduce((sum, one) => sum + one.y, 0) / stood.length, by = stood.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b)), cos = Math.cos(by.angle), sin = Math.sin(by.angle);
  const deepest = Math.max(...stood.filter((one) => Math.abs((one.x - by.x) * -sin + (one.y - by.y) * cos) * view.k < 60).map((one) => (by.x - one.x) * cos + (by.y - one.y) * sin)) * view.k, behind = deepest + (phone ? 24 : 32);
  const text = numberOf(companies.thousands), high = phone ? 16 : 20;
  g.font = `700 ${phone ? 10.5 : 12.5}px Figtree, system-ui, sans-serif`;
  const long = g.measureText(text).width + 24, lx = between(long / 2 + 6, X(by.x) - cos * (behind + Math.abs(cos) * long * 0.3), view.width - long / 2 - 6), straight = Y(by.y) - sin * behind;
  // (Above or below a name it would cover.)
  const covers = (view.named || []).find((name) => Math.abs(name.x - lx) < name.half + long / 2 + 2 && Math.abs(name.y - straight) < (name.size + high) / 2 + 2), ly = covers ? covers.y + (straight < covers.y ? -1 : 1) * ((covers.size + high) / 2 + 3) : straight;
  if (X(by.x) < -60 || X(by.x) > view.width + 60 || ly < -20 || ly > view.height + 20) return;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(10,13,16,.9)"; g.beginPath(); g.roundRect(lx - long / 2, ly - high / 2, long, high, 5); g.fill();
  g.fillStyle = mix(colour, "#ffffff", 0.25); g.fillRect(lx - long / 2 + 7, ly - 3.5, 7, 7); g.fillStyle = "#f3f1ea"; g.fillText(text, lx + 7, ly + 0.5);
};
