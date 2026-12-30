/*! Open Historia — armies on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How do we implent the warfronts system wehre we can see actual armies soldiers actually taking over the map when therres a war?"
// (HazePURPLEx, 2026-12-23 03:10; docs/integration/regions/plan.md, "Watching a war"). It draws the days it is told
// (runtime/regions/film.js), and decides nothing: the line where it stands, and each side's units along it as counters (counters.js),
// only on ground their own side has. Fewer of them from further off, and from far off none: then a war is one mark. Close up each opens
// into a card, as does the one under the pointer. While there is fighting there is fire across the line, whether or not days go by.
import { folded, unitsOf } from "./armyUnits.js";
import { groundOf, longOf } from "./battle.js";
import { apart, CARD, card, createFire, placed, roomFor, TAG, tag, way } from "./counters.js";
import { frontOf } from "./front.js";
import { band, formationsIn, together } from "./inShape.js";
import { inside } from "./geometry.js";
import { areaShape } from "./model.js";
import { landPath, mix, PALETTE } from "./paint.js";
import { viewAt } from "./onBall.js";

// How wide the country it is in must be on the screen before its counters show (one for each army), before an army is more than one,
// before they are full size, and before they open into cards.
export const SEEN_FROM = 190;
const PARTS_FROM = 430, FULL_FROM = 620, OPEN_FROM = 1900;
const HIS = "#3fc9b0"; // his own, on somebody else's side
const LEAP = 40; // days on, or any back: he has moved to another part of the war, and nobody marches there
const FAR = 1.6; // how many counters' heights from its place one has far to go
const between = (low, value, high) => Math.max(low, Math.min(high, value));
const rgbOf = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
const unlike = (a, b) => { const x = rgbOf(a), y = rgbOf(b); return Math.hypot(...x.map((value, at) => value - y[at])); };
// Two sides too alike in colour: the one that attacks takes another of the eight for as long as he is watching.
const ALIKE = 88;
export const coloursOf = (attacker, defender) => [unlike(attacker, defender) > ALIKE ? attacker : PALETTE.reduce((best, one) => (unlike(one, defender) > unlike(best, defender) ? one : best)), defender];

export const createWarScene = ({ still = () => false } = {}) => {
  let wars = [], playing = false, since = 0, pointed = "", pointedOn = 0;
  const fire = createFire();

  // `next`: [{ id, about, leads, going, armies, ours: [Set, Set] (the names on each side), colours: [hex, hex], holderAt, model,
  // colourOf }], a day of each war there is. `play`: whether days are going by.
  const show = (next, { play = false } = {}) => {
    playing = play && !still();
    wars = next.map((war) => {
      const had = wars.find((one) => one.id === war.id), gone = had && (war.day < had.day || war.day > had.day + LEAP), was = gone ? null : had, fronts = new Map();
      for (const { area, side, share, province } of war.going) {
        const key = `${area}:${side}`, old = had?.fronts.get(key), made = old?.model === war.model ? old : frontOf(war.model, area, war.ours[side], war.holderAt);
        if (made) fronts.set(key, Object.assign(made, { side, share, province, model: war.model, shown: (was && old?.shown) ?? (play && was ? 0 : share), ground: made.ground || groundOf(war.model.shapes, made) }));
      }
      const attacks = [0, 1].map((side) => war.going.some((one) => one.side === side));
      return { ...war, fronts, turn: (had?.turn || 0) + 1, most: was?.most || 0, all: unitsOf(war.armies, attacks), units: was?.units || [], at: was?.at || new Map(), fresh: !was, stood: "" };
    });
    if (!wars.length) fire.stop();
  };

  // --- Whose ground a place is ---------------------------------------------------------------------------------------------------
  // The areas round the fighting, two deep, with whose each is: 0, 1, or -2 for somebody who isn't in it.
  const around = (war) => {
    const next = areasNextTo(war.model), ids = new Set(), fought = new Set([...war.fronts.values()].map(({ area }) => area));
    for (const area of fought) for (const one of next.get(area) || []) { ids.add(one); for (const two of next.get(one) || []) ids.add(two); }
    return [...ids].filter((id) => !fought.has(id)).flatMap((id) => { const shape = areaShape(war.model.shapes, id), holder = war.holderAt(id), side = war.ours.findIndex((names) => names.has(holder)); return shape ? [{ box: shape.box, rings: shape.near, side: side < 0 ? -2 : side }] : []; });
  };
  // As it is at the end of the day shown: 0, 1, -1 for the sea, -2 for somebody else's.
  const sideAt = (war, near, x, y) => {
    for (const front of war.fronts.values()) if (inside(front.ground.rings, x, y)) return front.ground.away(x, y) <= front.share * front.far ? front.side : 1 - front.side;
    for (const { box, rings, side } of near) if (x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && inside(rings, x, y)) return side;
    return -1;
  };

  // Each war is seen by the flat view round the country it is about: on the flat map the view itself, on the Globe its own (onBall.js).
  const from = (war, view) => { const box = view.ball && war.model.country.get(war.about)?.main; return box ? viewAt(view, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2) : view; };

  // --- Who stands where ------------------------------------------------------------------------------------------------------------
  const wideOf = (war, view) => { const box = war.model.country.get(war.about)?.main; return box ? Math.max(box[2] - box[0], box[3] - box[1]) * view.k : 0; };
  const sizeOf = (war, view, phone) => between(0.62, Math.sqrt(wideOf(war, view) / FULL_FROM), 1.3) * (phone ? 0.8 : 1);
  const opens = (war, view) => wideOf(war, view) > OPEN_FROM;
  const boxOf = (war, view, phone) => { const s = sizeOf(war, view, phone); return (opens(war, view) ? CARD : TAG).map((px) => px * s); };
  // (With a country opened, only the wars it is in.)
  const near = (war, view, land) => !war.over && war.fronts.size > 0 && wideOf(war, view) > SEEN_FROM && (!land || war.about === land || war.ours.some((names) => names.has(land)));
  // Every unit's place, worked out again for a new day, and when he has zoomed far enough for it to matter; on the map, in kilometres.
  const STEPS = Math.log(1.09);
  const muster = (war, view, phone) => {
    const key = `${war.turn}:${Math.round(Math.log(view.k) / STEPS)}:${phone}:${view.named?.length || 0}`;
    if (war.stood === key) return;
    war.stood = key;
    const X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2, mapX = (x) => (x - view.width / 2) / view.k + view.x, mapY = (y) => (y - view.height / 2) / view.k + view.y;
    const fronts = [...war.fronts.values()], lines = war.lines = fronts.map((front) => front.ground.line(front.share * front.far)), box = boxOf(war, view, phone), around_ = around(war), seen = new Map();
    const whose = (x, y) => { const cell = `${Math.round(x / 5)}:${Math.round(y / 5)}`; if (!seen.has(cell)) seen.set(cell, sideAt(war, around_, mapX(x), mapY(y))); return seen.get(cell); };
    const room = roomFor(lines.reduce((sum, line) => sum + longOf(line), 0) * view.k, box), most = war.most = wideOf(war, view) < PARTS_FROM ? 1 : war.most > 1 ? between(war.most - 1, room, war.most + 1) : room, units = [0, 1].flatMap((side) => { const mine = war.all.filter((one) => one.side === side); return folded(most > 1 ? mine : together(mine), most); });
    const at = war.at, was = (id) => { const one = at.get(id); return one ? { x: X(one.x), y: Y(one.y) } : null; };
    war.units = placed(units, { lines, heads: fronts.map((front) => front.side), X, Y, k: view.k, box, whose, names: (view.named || []).map((name) => ({ ...name, x: X(name.x), y: Y(name.y) })), was })
      .map(({ x, y, ...unit }) => ({ ...unit, tx: mapX(x), ty: mapY(y), colour: unit.who === war.leads[unit.side] ? war.colours[unit.side] : unit.his ? HIS : war.colourOf(unit.who) }));
    const here = new Set(war.units.map((one) => one.id)), formed = (one) => one.formation && `${one.side}:${one.formation.id}`;
    // (A formation opens out of its one counter, and closes into it.)
    const outOf = (one) => { if (!one.formation) return null; if (!one.many) return at.get(formed(one)); const parts = war.all.filter((two) => formed(two) === formed(one)).map((two) => at.get(two.id)).filter(Boolean); return parts.length ? { x: parts.reduce((sum, two) => sum + two.x, 0) / parts.length, y: parts.reduce((sum, two) => sum + two.y, 0) / parts.length } : null; };
    for (const one of war.units) if (!at.has(one.id)) { const from = outOf(one); at.set(one.id, { x: from?.x ?? one.tx, y: from?.y ?? one.ty }); }
    for (const id of at.keys()) if (!here.has(id)) at.delete(id);
  };

  // Everything moved on by `dt` seconds: { ground, men }, whether the map under them, and they themselves, have more to move.
  const tick = (dt, whole, { land = null, phone = false } = {}) => {
    let ground = false, men = false;
    for (const war of wars) {
      for (const front of war.fronts.values()) { const by = front.share - front.shown; if (Math.abs(by) < 0.0005) continue; front.shown += still() || (!playing && war.fresh) || Math.abs(by) < 0.004 ? by : by * Math.min(1, dt * 9); ground = true; }
      const view = from(war, whole);
      if (!near(war, view, land)) { war.fresh = false; continue; }
      muster(war, view, phone);
      const [w, h] = boxOf(war, view, phone), ease = still() || war.fresh ? 1 : 1 - Math.exp(-dt * (playing ? 6 : 5)), now = [];
      for (const unit of war.units) {
        const one = war.at.get(unit.id), far = Math.hypot(unit.tx - one.x, unit.ty - one.y) * view.k;
        one.goes = far * (1 - ease) > h * FAR;
        now.push({ one, x: (one.x + (unit.tx - one.x) * ease) * view.k, y: (one.y + (unit.ty - one.y) * ease) * view.k, goes: one.goes });
        if (far > 0.5) men = true;
      }
      if (!still()) apart(now, [w, h]);
      for (const { one, x, y } of now) { one.x = x / view.k; one.y = y / view.k; }
      war.fresh = false;
    }
    return { ground, men: men || playing };
  };

  // The provinces whose fighting is on show, which then need no stripes and no mark.
  const staged = (view, land) => new Set(wars.flatMap((war) => (near(war, from(war, view), land) ? [...war.fronts.values()].map(({ province }) => province) : [])));
  // Whether there is fighting to be seen, which goes on by itself.
  const alive = (whole, land) => !still() && (fire.any() || wars.some((war) => { const view = from(war, whole); return near(war, view, land) && war.lines?.some((line) => line.some(({ x, y }) => Math.abs((x - view.x) * view.k) < view.width / 2 + 40 && Math.abs((y - view.y) * view.k) < view.height / 2 + 40)); }));

  // The ground being crossed, in the attackers' colour up to a burning line. On the map's own scale, under its names.
  // `held`: how thick that colour lies (on the Globe the land shows through it; `borders()` then draws the lines it lay over once more).
  const ground = (g, px, { held = 1, borders = null } = {}) => {
    for (const war of wars) for (const front of war.fronts.values()) {
      if (!(front.shown > 0)) continue;
      const wide = front.shown * front.far * 2;
      front.line ??= lineOf(front.arcs);
      g.save(); g.clip(landPath(areaShape(war.model.shapes, front.area)));
      g.lineJoin = "round"; g.lineCap = "round";
      g.globalAlpha = 0.16; g.strokeStyle = "#ff9a3c"; g.lineWidth = wide + 22 * px; g.stroke(front.line);
      g.globalAlpha = 0.3; g.lineWidth = wide + 11 * px; g.stroke(front.line);
      // (Where they have got to is the front, drawn like the rest of it below.)
      g.globalAlpha = 0.75; g.strokeStyle = LINE_EDGE; g.lineWidth = wide + 10.5 * px; g.stroke(front.line);
      g.globalAlpha = 1; g.strokeStyle = LINE; g.lineWidth = wide + 7.2 * px; g.stroke(front.line);
      if (held < 1) { g.lineWidth = wide; g.globalCompositeOperation = "destination-out"; g.stroke(front.line); g.globalCompositeOperation = "source-over"; borders?.(); g.globalAlpha = held; }
      g.strokeStyle = war.colours[front.side]; g.lineWidth = wide; g.stroke(front.line);
      g.restore();
    }
    // The front itself: wherever land of one side meets land of the other, one line that is plain from far off too. Its teeth point the way the
    // attack goes. (Where ground is being crossed, the line is where they have got to, drawn above.)
    for (const war of wars) {
      // (Again when they leave a border behind them, or come back to it.)
      const past = [...war.fronts.values()].map(leftBehind).join();
      if (war.front?.past !== past) war.front = { past, lines: frontLineOf(war) };
      for (const { path, teeth } of war.front.lines) {
        g.save(); g.lineJoin = "round"; g.lineCap = "round";
        g.strokeStyle = LINE_EDGE; g.globalAlpha = 0.75; g.lineWidth = 7 * px; g.stroke(path);
        g.strokeStyle = LINE; g.globalAlpha = 1; g.lineWidth = 3.6 * px; g.stroke(path);
        g.fillStyle = LINE; g.strokeStyle = LINE_EDGE; g.lineWidth = 1.2 * px;
        for (const { x, y, dx, dy } of teethAt(teeth, 26 * px)) { const w = 5.5 * px, h = 10 * px; g.beginPath(); g.moveTo(x - dy * w, y + dx * w); g.lineTo(x + dx * h, y + dy * h); g.lineTo(x + dy * w, y - dx * w); g.closePath(); g.stroke(); g.fill(); }
        g.restore();
      }
    }
  };

  // The armies and the fighting, over everything, in the page's own pixels.
  const troops = (g, whole, { land = null, phone = false } = {}) => {
    const now = still() ? 0 : performance.now() / 1000, dt = Math.min(0.1, since ? Math.max(0, now - since) : 0);
    since = now;
    let open = null;
    for (const war of wars) {
      const view = from(war, whole), X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2;
      if (!near(war, view, land)) continue;
      // (A day just shown has nobody placed yet.)
      muster(war, view, phone);
      const s = sizeOf(war, view, phone), fronts = [...war.fronts.values()], cards = opens(war, view);
      // (The way they have come, for the two that have come furthest. Not while days fly by.)
      const ways = playing ? [] : fronts.flatMap((front, at) => { const line = war.lines[at], tip = line[Math.floor(line.length / 2)], long = tip ? Math.hypot(tip.x - front.from[0], tip.y - front.from[1]) * view.k : 0; return long > 60 ? [{ front, tip, long }] : []; }).sort((a, b) => b.long - a.long).slice(0, 2);
      for (const { front, tip } of ways) way(g, wayTo(front, tip).map(([x, y]) => [X(x), Y(y)]), mix(war.colours[front.side], "#ffffff", 0.3), 7 * s, now);
      if (!still()) fire.fire(g, war.lines, { X, Y, k: view.k, now, dt, s, busy: playing });
      const units = war.units.map((unit) => { const one = war.at.get(unit.id); return { ...unit, x: X(one.x), y: Y(one.y), goes: one.goes }; }).filter(({ x, y }) => x > -100 && x < view.width + 100 && y > -40 && y < view.height + 40);
      // (A formation's shape goes under its counters once they are all where they go.)
      for (const [, mine] of formationsIn(units.filter((one) => one.nx !== undefined))) if (!mine.some((one) => one.goes)) band(g, mine, s, { box: (cards ? CARD : TAG).map((px) => px * s), ...mine[0].formation });
      for (const unit of units.sort((a, b) => Boolean(b.goes) - Boolean(a.goes) || a.y - b.y)) {
        g.globalAlpha = unit.goes ? 0.65 : 1;
        (cards ? card : tag)(g, unit.x, unit.y, s, unit);
        if (!cards && unit.id === pointed && (view.turn || 0) === pointedOn) open = { unit, s };
      }
      g.globalAlpha = 1;
    }
    // (The one under the pointer, open, and whole on the screen.)
    if (open) { const s = Math.max(1, open.s), [w, h] = CARD.map((px) => (px * s) / 2 + 6); card(g, between(w, open.unit.x, whole.width - w), between(h, open.unit.y, whole.height - h), s, open.unit); }
  };
  // The pointer is at a place on the screen, or off it: whether that opens another unit, or none. `slack`: px round one for a finger.
  // `turns`: the turns of the world on the screen (round.js), each a view.
  const point = (at, turns, { land = null, phone = false, slack = 0 } = {}) => {
    let found = "", least = Infinity, on = 0;
    if (at) for (const turn of turns) for (const [war, view] of wars.map((one) => [one, from(one, turn)])) if (near(war, view, land) && !opens(war, view)) { const [w, h] = boxOf(war, view, phone); for (const { id } of war.units) { const one = war.at.get(id); if (!one) continue; const dx = Math.abs((one.x - view.x) * view.k + view.width / 2 - at[0]), dy = Math.abs((one.y - view.y) * view.k + view.height / 2 - at[1]); if (dx < w / 2 + slack && dy < h / 2 + slack && dx + dy < least) { least = dx + dy; found = id; on = view.turn || 0; } } }
    if (found === pointed && on === pointedOn) return false;
    pointed = found; pointedOn = on;
    return true;
  };
  return { show, tick, ground, troops, staged, alive, point, get pointed() { return pointed; }, get wars() { return wars; } };
};

// The border the two sides of a war meet along, as it is drawn: [{ path, teeth: [{ line, dx }] }], `teeth` the stretches somebody attacks over, each with
// the side of the line their attack goes to (1 to the left of the way the line runs, -1 to the right).
const LINE = "#ffb45c", LINE_EDGE = "#14100c";
const leftBehind = (front) => front.shown > 0.02;
const frontLineOf = (war) => {
  const { shapes, sides } = war.model, sideOf = (area) => { const holder = war.holderAt(area); return war.ours.findIndex((names) => names.has(holder)); };
  const crossed = new Map([...war.fronts.values()].map((front) => [front.area, front])), path = new Path2D(), teeth = [];
  let any = false;
  for (const [key, [a, b]] of sides) {
    if (!b) continue;
    const x = sideOf(a);
    if (x < 0) continue;
    const y = sideOf(b);
    if (y < 0 || x === y) continue;
    const into = crossed.get(a) || crossed.get(b);
    // (They have left this border behind them.)
    if (into && leftBehind(into)) continue;
    const arc = shapes.near[key];
    path.moveTo(arc[0], arc[1]); for (let at = 2; at < arc.length; at += 2) path.lineTo(arc[at], arc[at + 1]);
    any = true;
    if (into) teeth.push({ arc, turn: towards(arc, areaShape(shapes, into.area).near) });
  }
  return any ? [{ path, teeth }] : [];
};
// Which side of a line an area lies on, asked a little way off it in a few places.
const OFF = 2; // km
const towards = (arc, rings) => {
  let sum = 0;
  for (const part of [0.2, 0.35, 0.5, 0.65, 0.8]) {
    const at = Math.min(arc.length - 4, Math.floor(((arc.length / 2) - 1) * part) * 2), dx = arc[at + 2] - arc[at], dy = arc[at + 3] - arc[at + 1], long = Math.hypot(dx, dy) || 1, x = arc[at] + dx / 2, y = arc[at + 1] + dy / 2;
    sum += Number(inside(rings, x - (dy / long) * OFF, y + (dx / long) * OFF)) - Number(inside(rings, x + (dy / long) * OFF, y - (dx / long) * OFF));
  }
  return sum < 0 ? -1 : 1;
};
// Teeth every `gap` km along them.
const teethAt = (teeth, gap) => teeth.flatMap(({ arc, turn }) => {
  const out = [];
  let left = gap / 2;
  for (let at = 0; at + 2 < arc.length; at += 2) {
    const dx = arc[at + 2] - arc[at], dy = arc[at + 3] - arc[at + 1], long = Math.hypot(dx, dy);
    if (!long) continue;
    for (; left <= long; left += gap) out.push({ x: arc[at] + (dx * left) / long, y: arc[at + 1] + (dy * left) / long, dx: (-dy / long) * turn, dy: (dx / long) * turn });
    left -= long;
  }
  return out;
});

// Which areas touch which, worked out once for a map as it stands.
const NEXT = new WeakMap();
const areasNextTo = (model) => {
  if (!NEXT.has(model.shapes)) { const map = new Map(), meet = (a, b) => { if (!map.has(a)) map.set(a, new Set()); map.get(a).add(b); }; for (const ids of model.sides.values()) if (ids[1]) { meet(ids[0], ids[1]); meet(ids[1], ids[0]); } NEXT.set(model.shapes, map); }
  return NEXT.get(model.shapes);
};
// The way from the border to the line, a little bowed, as an arrow is drawn.
const wayTo = (front, tip) => { const [x, y] = front.from, dx = (tip.x - x) * 0.82, dy = (tip.y - y) * 0.82; return Array.from({ length: 9 }, (_, n) => { const t = n / 8, bow = Math.sin(Math.PI * t) * 0.1; return [x + dx * t - dy * bow, y + dy * t + dx * bow]; }); };
const lineOf = (arcs) => { const path = new Path2D(); for (const arc of arcs) { path.moveTo(arc[0], arc[1]); for (let at = 2; at < arc.length; at += 2) path.lineTo(arc[at], arc[at + 1]); } return path; };
