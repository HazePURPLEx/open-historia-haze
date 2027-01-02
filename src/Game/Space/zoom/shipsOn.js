/*! Open Historia — everything that flies, over the one zoom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His fleets, his craft and what goes round a world, the roads they are on, a flight he is thinking of, and the star gates: one flat canvas over the
// zoom (zoomView.js), from close to one world out to the whole galaxy. Everything has one spot on the zoom's own ground, in light years, whatever he
// looks at it from: so nothing is drawn twice, a road to a star runs from the world it left, and what stands too close together to be told apart
// from far off is one ship with how many there are. Read off his records by spaceView.js; nothing here is told to the AI.
import { diffGameDays } from "../../../runtime/gameDates.js";
import { shipAt } from "../../../runtime/space/orbits.js";
import { hisStars } from "../../../runtime/space/age/starMap.js";
import { shipWatches } from "../../../runtime/space/age/meetings.js";
import { farPiratesOn } from "../../../runtime/space/age/farPirates.js";
import { longRoads, piratesOn } from "../../../runtime/space/age/pirates.js";
import { fleetsSeen, warsSeen } from "../../../runtime/space/age/powers.js";
import { POWERS } from "../../../runtime/space/age/others.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";
import { REGIONS } from "../../../runtime/space/age/galaxyShape.js";
import { moonPlace, starOf } from "../../../runtime/space/age/stars.js";
import { fleetsOf } from "../../../runtime/space/age/aloft.js";
import { ownAsFleet, OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { byLanes, whereSaid } from "../../../runtime/space/age/roads.js";
import { drawMarks, inkOf } from "../ships/drawFleet.js";
import { alongWay, endsAt, flightOn, glideOfOwn, glidesOf, goneBy, seenAt as seenOn, sentAtOnce, tookBack } from "../ships/glide.js";
import { fewOf, inFormation, seatOn, shareOn, wayOf } from "../ships/formation.js";
import { sized } from "../../../runtime/interfaceSize.js";
import { daySaid, skyOf, spanSaid } from "../spaceView.js";
import { alongLanes, pointsOf } from "./alongLanes.js";
import { clamp, ln, outOf, REACH, smooth, wholeWorld } from "./levels.js";
import { weaponsSeen } from "../weapons/onMap.js";
import { drawWorks, plannedWork, withLinks, worksDrawn, worksNear } from "./worksOn.js";

const TAU = Math.PI * 2, INK = "191,197,203", GOLD = "214,165,75", LIT = "#f0cd8b", GATE = "127,223,227", RED = "224,96,79", FONT = "Figtree, system-ui, sans-serif";
// (The ships are seen from as high as the ground is: levels.js SLANT.)
// Beside a world no ship could be seen at all: a small dart stands for each, `MARK` pixels long, `APART` from the next. (Where he can press is wider than they are.)
const MARK = 11, APART = 12;
// (His own ship is a larger one, to be found at a glance.)
const OWN_MARK = 21;
// How far words stay from the edges of the screen, and from its top, where the date is.
const EDGE = 8, TOP = 72;
const UP = 46, ARRIVES = 1.9, LEAVES = 2.4, PLAN = 1.5, GLIDE = 3;
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const near = (key) => (key === "orbit" ? "earth" : key);

// --- The sums, for the tests too ------------------------------------------------------------------------------------------------------------------
// A road over the ground, as a way from 0 to 1: { x, y } in light years. `spot(key)`: where a place or a star is, `sun` the Sun.
// Among the Sun's planets it is the road it really takes; to a star by the lanes with `lanes`, and without them, and between the worlds of another, straight there.
// `by`: it runs from there, [x, y] in AU, and not from a world.
export const roadOver = ({ from, to, engine, leaves, arrives, craft = false, by = null }, { spot, sun, lanes = false }) => {
  const a = near(from), b = near(to), far = starOf(a) || starOf(b), moon = !by && [a, b].includes("moon") && [a, b].includes("earth");
  if (!far && !moon) {
    const days = Math.max(1, diffGameDays(leaves, arrives)), planet = (key) => (key === "moon" ? "earth" : key), way = craft ? (share) => shipAt({ from: planet(a), to: planet(b), engine, leaves, arrives }, leaves, days * share) : wayOf({ from: a, to: b, engine, left: leaves, due: arrives, by });
    if (!way) return null;
    return (share) => { const p = way(share); if (!p) return null; const au = Math.hypot(p.x, p.y) || 1e-9, out = outOf(au); return { x: sun.x + (p.x / au) * out, y: sun.y + (p.y / au) * out }; };
  }
  const p = spot(a), q = spot(b); if (!p || !q) return null;
  const by_lane = lanes && starOf(a) !== starOf(b) && leaves !== arrives ? alongLanes(starOf(a), starOf(b), { from: p, to: q, spot }) : null; if (by_lane) return by_lane;
  const bow = moon || starOf(a) === starOf(b) ? 0.16 : 0, dx = q.x - p.x, dy = q.y - p.y;
  return (share) => { const off = Math.sin(share * Math.PI) * bow; return { x: p.x + dx * share - dy * off, y: p.y + dy * share + dx * off }; };
};
// Those close together on the screen are one: [{ x, y, all: [...] }] of rows with `x`, `y`.
export const together = (rows, apart = 24) => { const groups = []; for (const row of rows) { const one = groups.find((each) => Math.hypot(each.x - row.x, each.y - row.y) < apart); if (one) one.all.push(row); else groups.push({ x: row.x, y: row.y, all: [row] }); } return groups; };
// A line cut to a box, or null where it is wholly outside: a road to a star is a million times as long as the window.
export const cut = (p, q, [left, top, right, bottom]) => {
  const dx = q.x - p.x, dy = q.y - p.y; let from = 0, to = 1;
  for (const [step, room] of [[-dx, p.x - left], [dx, right - p.x], [-dy, p.y - top], [dy, bottom - p.y]]) { if (step === 0) { if (room < 0) return null; continue; } const t = room / step; if (step < 0) from = Math.max(from, t); else to = Math.min(to, t); if (from > to) return null; }
  return [{ x: p.x + dx * from, y: p.y + dy * from }, { x: p.x + dx * to, y: p.y + dy * to }];
};

// His own ship is never out of sight behind a world: `x`, `y` from the world's middle, moved out to its edge, `r` from there, on the side it is on.
export const toRim = (x, y, r) => { const far = Math.hypot(x, y); return far >= r ? { x, y } : far < 1e-6 ? { x: 0, y: -r } : { x: (x / far) * r, y: (y / far) * r }; };
/** Where a fleet is among what can be pressed, as { x, y, r, ships }. (Its name can be pressed too, but that is a box beside it with no middle of its own.) */
export const whereIn = (hits, id) => { const hit = hits.find(({ what, box }) => !box && (what?.fleet === id || what?.fleets?.includes(id))); return hit ? { x: hit.x, y: hit.y, r: hit.r, ships: hit.ships || null } : null; };
const roadsOf = (world, date) => { const pirates = piratesOn(world, date), unsafe = new Set((pirates?.unsafe || []).map(({ id }) => id)); return { routes: longRoads(world, date).filter(({ fleet }) => !fleet).map((one) => ({ ...one, unsafe: unsafe.has(one.id) })), bases: [pirates?.base, farPiratesOn(world, date)?.base].filter(Boolean) }; };
// The fleets of the great peoples on their way to a star they fight over, and those stars: who waits there, and on which day they fight (powers.js).
const warsOf = (world, date) => {
  const fleets = fleetsSeen(world, date), colour = (id, name) => (name ? POWERS[id].light : "#bfc5cb");
  return { going: fleets.filter(({ due }) => due > date).map((one) => ({ from: one.from, out: starsIn(one.from)[0]?.key || "", star: one.star, share: diffGameDays(one.left, date) / Math.max(1, diffGameDays(one.left, one.due)), ships: one.ships, name: one.name, colour: colour(one.of, one.name) })), stars: warsSeen(world, date).map(({ star }) => ({ star, fights: fleets.find((one) => one.star === star && one.meets > date)?.meets || "", there: fleets.filter((one) => one.star === star && one.due <= date).map((one) => ({ name: one.name, ships: one.ships, colour: colour(one.of, one.name) })) })) };
};
// onPick({ fleet } | { fleets } | { craft } | { base }): what he pressed. onAloft({ id: place }): the fleets that are still seen on their way to where the record has them already.
export const createShipsOn = (canvas, { onPick = () => {}, onAloft = () => {} } = {}) => {
  const g = canvas.getContext("2d");
  let what = null, works = [], far = [], standing = [], parked = new Map(), armedOne = "", sky = null, stars = {}, roads = { routes: [], bases: [] }, wars = { going: [], stars: [] }, plan = null, pick = "", blank = true, watches = false, ratio = 1, hits = [], boxes = [], words = [], texts = new Map(), pose = null, glide = null, flights = new Map(), clock = 0, dayAt = -Infinity, aloft = "{}", kept = new Map(), W = 1, H = 1, own = null, ownSeen = false, inDock = 0;

  // --- The pen -----------------------------------------------------------------------------------------------------------------------------------------
  const say = (text, x, y, { size = 12.5, bold = 600, colour = `rgba(${INK},.95)`, align = "center", alpha = 1, must = false, whole = false } = {}) => {
    if (alpha < 0.03) return false; g.font = `${bold} ${size}px ${FONT}`; const w = g.measureText(text).width; if (whole) x = clamp(x, w / 2 + EDGE, Math.max(w / 2 + EDGE, W - w / 2 - EDGE)); const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x, box = [left, y - size * 0.7, left + w, y + size * 0.7];
    if (!must && boxes.some((one) => box[0] < one[2] + 4 && one[0] < box[2] + 4 && box[1] < one[3] && one[1] < box[3])) return false;
    boxes.push(box); words.push(box); g.globalAlpha = alpha; g.textAlign = align; g.textBaseline = "middle"; g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = "rgba(7,9,12,.85)"; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); g.globalAlpha = 1; return true;
  };
  // (The name of a fleet is pressed as the fleet itself is.)
  // (Where the words of a fleet stand is kept, for its card to keep clear of.)
  const wrote = (id) => { const [l, t, r, b] = words.at(-1), had = texts.get(id) || [l, t, r, b]; texts.set(id, [Math.min(had[0], l), Math.min(had[1], t), Math.max(had[2], r), Math.max(had[3], b)]); return true; };
  const nameIt = (what, ...said) => { const seen = say(...said); if (seen) { hits.push({ box: words.at(-1), what }); for (const id of what.fleet ? [what.fleet] : what.fleets || []) wrote(id); } return seen; };
  const circle = (x, y, r, colour, wide = 1.5, dash = []) => { g.strokeStyle = colour; g.lineWidth = wide; g.setLineDash(dash); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.setLineDash([]); };
  // One of his: a small gold light, and a ring round the one he has picked.
  const light = (x, y, r, { alpha = 1, picked = false } = {}) => { for (const [wide, much] of [[4.2, 0.1], [2.8, 0.17], [1.8, 0.3]]) { g.globalAlpha = alpha * much; g.fillStyle = "#ecba62"; g.beginPath(); g.arc(x, y, r * wide, 0, TAU); g.fill(); } g.globalAlpha = alpha; g.fillStyle = "#fff3da"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; if (picked) circle(x, y, r + 7, `rgba(${GOLD},${alpha})`); };
  const satellite = (x, y, angle, size, alpha) => { light(x, y, 1.6 * size, { alpha: alpha * 0.7 }); g.save(); g.translate(x, y); g.rotate(angle + Math.PI / 2); g.globalAlpha = alpha; g.fillStyle = "#6f94c4"; g.fillRect(-6 * size, -1.1 * size, 4.2 * size, 2.2 * size); g.fillRect(1.8 * size, -1.1 * size, 4.2 * size, 2.2 * size); g.fillStyle = "#fff3da"; g.fillRect(-1.4 * size, -1.6 * size, 2.8 * size, 3.2 * size); g.restore(); g.globalAlpha = 1; };
  // The smallest: a round body between four wings of solar cells, as it is up there.
  const station = (x, y, size, alpha, own) => { g.save(); g.translate(x, y); g.rotate(-0.12); g.globalAlpha = alpha; g.fillStyle = own ? "#6f94c4" : "#aeb8c0"; for (const turn of [0.7, Math.PI - 0.7, Math.PI + 0.7, -0.7]) { g.save(); g.rotate(turn); for (const row of [-1, 1]) g.fillRect(4.2 * size, row * 1.75 * size - 1.35 * size, 7.6 * size, 2.7 * size); g.restore(); } g.fillStyle = own ? "#fff3da" : "#eef1f3"; g.beginPath(); g.arc(0, 0, 3.1 * size, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; };

  // A station that turns: its ring, or both of them, with the spokes and the axis.
  // Both stand upright as they do up there (stations/look.js): a ring round a tower, the larger with a block at each of its four docks.
  // The asteroid pirates live in, with a light in its mouth.
  const rock = (x, y, size, alpha) => { g.save(); g.translate(x, y); g.scale(size, size); g.globalAlpha = alpha; g.fillStyle = "#7d6c5a"; g.beginPath(); for (const [i, j] of [[-9, -2], [-6, -7], [0, -8], [6, -6], [9.5, -1], [7.5, 5], [1.5, 7.5], [-5.5, 6]]) g.lineTo(i, j); g.closePath(); g.fill(); g.fillStyle = "#55483c"; g.beginPath(); for (const [i, j] of [[9.5, -1], [7.5, 5], [1.5, 7.5], [-5.5, 6], [-1, 4], [4.5, 1]]) g.lineTo(i, j); g.closePath(); g.fill(); g.fillStyle = "#ffa94f"; g.beginPath(); g.arc(-2.5, -1.5, 1.7, 0, TAU); g.fill(); g.restore(); };
  const wheel = (x, y, size, alpha, twin) => { const wide = 9.5 * size, flat = 3.3 * size; g.save(); g.translate(x, y); g.globalAlpha = alpha; g.strokeStyle = "#c9cfd3"; g.fillStyle = "#dfe3e6"; g.lineWidth = 1.1 * size; for (const turn of [0.5, 0.5 + TAU / 6, 0.5 + TAU / 3]) { g.beginPath(); g.moveTo(-Math.cos(turn) * wide, -Math.sin(turn) * flat); g.lineTo(Math.cos(turn) * wide, Math.sin(turn) * flat); g.stroke(); } g.fillRect(-1.5 * size, -6.5 * size, 3 * size, 13 * size); g.fillRect(-0.5 * size, -10 * size, size, 21 * size); g.strokeStyle = "#dfe3e6"; g.lineWidth = 2.6 * size; g.beginPath(); g.ellipse(0, 0, wide, flat, 0, 0, TAU); g.stroke(); if (twin) for (const [i, j] of [[-1, 0.25], [1, -0.25], [-0.3, -1.15], [0.3, 1.15]]) g.fillRect(i * wide * 1.12 - 2 * size, j * flat * 1.1 - 1.8 * size, 4 * size, 3.6 * size); g.fillStyle = twin ? "#ffd48a" : "#7fd8f2"; g.fillRect(-wide * 0.45, flat - 0.5 * size, wide * 0.9, size); g.restore(); g.globalAlpha = 1; };

  // The ship that watches: the smallest of the Liss, its sails folded and no engine alight. Its picture is only fetched once it is there.
  let white = null;
  const fetchWhite = () => { if (white || typeof Image === "undefined") return; white = new Image(); white.src = `${import.meta.env?.BASE_URL || "/"}space-age/white-ship.webp`; };
  const watcher = (x, y, long, alpha) => { if (!white?.complete || !white.naturalWidth) return; const high = (long * white.naturalHeight) / white.naturalWidth; g.globalAlpha = alpha; g.drawImage(white, x - long / 2, y - high / 2, long, high); g.globalAlpha = 1; };

  // --- One picture --------------------------------------------------------------------------------------------------------------------------------------
  // `covered`: what lies over the zoom, [[left, top, right, bottom]], so that no name is written under it.
  const draw = ({ view, W: w, H: h, seenAt, spotOf, seconds = null, covered = [], sizes = {}, weapons = [], trips = [], moving = false }) => {
    W = w; H = h; hits = []; words = []; texts = new Map(); boxes = covered.map((one) => [...one]);
    const next = Math.min(2, globalThis.devicePixelRatio || 1), wide = Math.round(W * next), high = Math.round(H * next); if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; blank = true; } ratio = next;
    if (!blank) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, wide, high); blank = true; }
    if (!sky) return;
    g.setTransform(ratio, 0, 0, ratio, 0, 0); g.globalAlpha = 1; blank = false;
    const l = ln(view.far), sun = spotOf("sun"), seen = (p) => seenAt(view, W, H, p.x, p.y), small = W < 900, top = sized(TOP), still = seconds === null;
    if (!sun) return;
    // (A world of a star he isn't at is that star, from here.)
    const spot = (key) => { const one = near(key); return spotOf(one) || spotOf(starOf(one) || "sun"); };
    // (`flights`: each of his fleets on its way, glide.js. With Reduce motion they are there at once. One he has just sent sets off once the map has come to where its road is seen.)
    if (!still) clock = seconds; for (const [id, one] of flights) { if (!moving || !one.waits) one.at ??= clock; if (still || clock - one.at >= one.lasts) flights.delete(id); } tellAloft();
    if (glide) { glide.at ??= seconds; glide.t = still ? 1 : (seconds - glide.at) / GLIDE; if (glide.t >= 1) glide = null; }
    const gliding = (id, of = "fleets") => { if (of === "fleets") { const one = flights.get(id); return one ? seenOn(one, clock) : null; } const way = glide?.craft.get(id)?.way; return way ? alongWay(way, smooth(0, 1, glide.t)) : null; }, room = [-40, -40, W + 40, H + 40], inside = (p, more = 40) => p.deep > 0.08 && p.x > -more && p.y > -more && p.x < W + more && p.y < H + more;
    // How much shows of what is among one star's planets, and of what is between the stars. Neither is over the ground of a world.
    const among = smooth(ln(1.1), ln(0.35), l) * smooth(ln(0.005), ln(0.022), l), apart = smooth(ln(0.005), ln(0.022), l), rest = plan && !plan.aim ? 0.25 : 1;
    // A line over the ground, cut where it goes behind him or out of the window.
    const line = (points, colour, thick, dash = []) => {
      g.strokeStyle = colour; g.lineWidth = thick; g.setLineDash(dash); g.beginPath(); let end = null;
      for (let n = 1; n < points.length; n += 1) {
        let [a, b] = [points[n - 1], points[n]]; const da = seen(a).deep, db = seen(b).deep; if (da < 0.1 && db < 0.1) { end = null; continue; }
        if (da < 0.1 || db < 0.1) { const t = (0.1 - da) / (db - da), mid = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; if (da < 0.1) a = mid; else b = mid; }
        const part = cut(seen(a), seen(b), room); if (!part) { end = null; continue; }
        if (!end || Math.hypot(end.x - part[0].x, end.y - part[0].y) > 0.5) g.moveTo(part[0].x, part[0].y); g.lineTo(part[1].x, part[1].y); end = part[1];
      }
      g.stroke(); g.setLineDash([]);
    };
    // Each road is worked out once, and again when what it goes between has moved on the ground (he has come to another star).
    const lanes = byLanes(what.world), roadOfOne = (id, trip) => { const a = spot(trip.from), b = spot(trip.to), as = `${trip.from}|${trip.to}|${trip.leaves}|${trip.arrives}|${trip.by || ""}|${a?.x}|${b?.x}|${lanes && !trip.free}`, had = kept.get(id); if (had?.as === as) return had; const way = roadOver(trip, { spot, sun, lanes: lanes && !trip.free && !trip.craft }), points = way ? pointsOf(way, 48) : [], one = { as, way, points, far: Boolean((starOf(trip.from) || "") !== (starOf(trip.to) || "")) }; kept.set(id, one); return one; };
    // (From one world to another beside it, seen from close by, as the Earth and its Moon are: too near for a road round the Sun, so a trip there has one of its own.)
    const beside = ({ from, to, leaves, arrives, free }) => { if (among > 0.5 || (lanes && !free && leaves !== arrives && (starOf(from) || "") !== (starOf(to) || ""))) return false; const [a, b] = [from, to].map((key) => { const p = spotOf(near(key)); return p && seen(p); }); return Boolean(a && b && inside(a) && inside(b) && Math.hypot(a.x - b.x, a.y - b.y) > 34); };
    const longOf = (road) => { const a = seen(road.points[0]), b = seen(road.points.at(-1)); return a.deep < 0.1 || b.deep < 0.1 ? Infinity : Math.hypot(a.x - b.x, a.y - b.y); };
    const split = (road, share, one, { before, after, thick = 1.4, dash = [3, 5] }) => { const at = road.way(share); line([...road.points.filter((p) => p.share < share), at], before, thick); line([at, ...road.points.filter((p) => p.share >= share)], after, Math.max(1, thick - 0.3), dash); };

    // --- The great works, and the one he is thinking of.
    { const plan = plannedWork(), all = plan ? [...works, withLinks(what.world, plan)] : works; if (all.length) for (const { star, ...at } of drawWorks(all, { g, view, seen, spotOf, H, inside, say, seconds, rest, sizes })) hits.push({ ...at, what: { star, level: 2 } }); }

    // --- The gates: with one at the Sun every other is one step from it; without it they are one step from each other.
    const gates = Object.entries(stars).filter(([, one]) => one.gate).map(([key, one]) => { const at = spotOf(key); return at && { key, open: one.gate <= what.date, on: one.gate, x: at.x + REACH * 1.12 * Math.cos(2.45), y: at.y + REACH * 1.12 * Math.sin(2.45), star: at }; }).filter(Boolean), hub = gates.find((one) => one.key === "sun" && one.open) || gates.find((one) => one.open);
    if (apart > 0.02) {
      const close = smooth(ln(0.7), ln(0.25), l), drawn = [], much = apart * rest * (1 - 0.6 * close);
      for (const one of gates) if (one.open && one !== hub) { line([hub, one], `rgba(${GATE},${0.13 * much})`, 6); line([hub, one], `rgba(${GATE},${0.75 * much})`, 1.6); }
      for (const one of gates) {
        const at = seen(one), it = seen(one.star), dash = one.open ? [] : [4, 4];
        if (close > 0.02 && inside(at)) { const high = clamp((0.0021 / view.far) * at.k, 5, H * 0.3), alpha = close * apart * rest; for (const [grow, thick, much] of [[1, 6, 0.16], [1, 2, 0.95], [0.86, 1, 0.4]]) { g.strokeStyle = `rgba(${GATE},${much * alpha})`; g.lineWidth = thick; g.setLineDash(dash); g.beginPath(); g.ellipse(at.x, at.y, high * 0.56 * grow, high * grow, 0, 0, TAU); g.stroke(); } g.setLineDash([]); if (high > 14) say(one.open ? "Star gate" : `Star gate, opens on ${daySaid(one.on)}`, at.x, at.y + high + 13, { colour: `rgb(${GATE})`, alpha }); }
        if (close < 0.98 && inside(it) && !drawn.some((p) => Math.hypot(p.x - it.x, p.y - it.y) < 12)) { drawn.push(it); circle(it.x, it.y, 14, `rgba(${GATE},${(1 - close) * rest})`, 1.6, dash); }
      }
      // (A gold ring round every star where people of his live.)
      if (close < 0.98) for (const [key, one] of Object.entries(stars)) { if (!one.colonies.length) continue; const p = spotOf(key), it = p && seen(p); if (it && inside(it)) circle(it.x, it.y, 10.5, `rgba(${GOLD},${(1 - close) * rest})`, 1.8); }
    }

    // --- The routes between his stars (a fleet that trades is on its own road), red where pirates can get at them; and the star those live at.
    if (apart > 0.02) {
      const close = smooth(ln(0.7), ln(0.25), l), much = apart * rest * (1 - 0.6 * close);
      for (const one of roads.routes) { const a = spotOf(one.from), b = spotOf(one.to); if (a && b) { const ink = one.unsafe ? RED : GOLD, way = lanes && alongLanes(one.from, one.to, { from: a, to: b, spot: spotOf }), all = way ? pointsOf(way, 1) : [a, b]; line(all, `rgba(${ink},${0.12 * much})`, 5); line(all, `rgba(${ink},${0.8 * much})`, 1.4, [2, 5]); } }
      for (const base of roads.bases) { const p = spotOf(base), at = p && seen(p); if (!at || !inside(at) || close >= 0.98) continue; const alpha = (1 - close) * rest; circle(at.x, at.y, 10.5, `rgba(${RED},${alpha})`, 2); say("Pirates", at.x, at.y - 21, { colour: "#f0a497", bold: 700, size: 13, alpha }); hits.push({ x: at.x, y: at.y, r: 15, what: { star: base, level: 2 } }); }
      // (What the great peoples fight over: a ring, those who are there, and the day they fight. From far off there is only room for the ring and the ships.)
      const counts = view.far < 26000;
      for (const one of wars.stars) { const p = spotOf(one.star), at = p && seen(p); if (!at || !inside(at) || close >= 0.98) continue; const alpha = (1 - close) * rest; circle(at.x, at.y, 11, `rgba(${RED},${alpha})`, 2); one.there.forEach(({ colour, name, ships: here }, n) => { const x = at.x + (n ? 1 : -1) * 20; g.globalAlpha = alpha; g.fillStyle = colour; for (let k = 0; k < Math.min(5, Math.ceil(here / 40)); k += 1) { g.beginPath(); g.moveTo(x - (n ? -1 : 1) * k * 7, at.y - 4); g.lineTo(x - (n ? -1 : 1) * k * 7 + 3.5, at.y + 4); g.lineTo(x - (n ? -1 : 1) * k * 7 - 3.5, at.y + 4); g.fill(); } g.globalAlpha = 1; if (name && counts) say(`${here.toLocaleString("en-GB")} of ${name.replace("The", "the")}`, x, at.y + 18, { size: 11.5, colour, alpha, align: n ? "left" : "right" }); }); if (counts) say(one.fights ? `They fight on ${daySaid(one.fights)}` : "They fight over this star", at.x, at.y - 21, { colour: "#f0a497", bold: 700, size: 12.5, alpha }); hits.push({ x: at.x, y: at.y, r: 15, what: { star: one.star, level: 2 } }); }
      for (const one of wars.going) { const b = spotOf(one.star), a = REGIONS[one.from - 1]; if (!a || !b) continue; const way = (lanes && one.out && alongLanes(one.out, one.star, { from: a, to: b, spot: spotOf })) || ((share) => ({ x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share })), now = way(one.share), at = seen(now), next = seen(way(Math.min(1, one.share + 0.01))); g.globalAlpha = 0.6 * much; line([now, ...pointsOf(way, 1).filter((p) => p.share > one.share)], one.colour, 1.4, [3, 5]); g.globalAlpha = 1; if (!inside(at) || close >= 0.98) continue; const turn = Math.atan2(next.y - at.y, next.x - at.x), alpha = (1 - close) * rest; g.save(); g.translate(at.x, at.y); g.rotate(turn); g.globalAlpha = alpha; g.fillStyle = one.colour; for (const [x, y] of [[6, 0], [-3, -6], [-3, 6]]) { g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x - 5, y - 3.6); g.lineTo(x - 5, y + 3.6); g.fill(); } g.restore(); g.globalAlpha = 1; if (counts) say(`${one.ships.toLocaleString("en-GB")} warships${one.name ? ` of ${one.name.replace("The", "the")}` : ""}`, at.x, at.y + 19, { size: 12, colour: one.colour, alpha }); hits.push({ x: at.x, y: at.y, r: 14, what: { star: one.star, level: 2 } }); }
    }

    // --- The fleets of the great peoples that have come to a star, among its worlds: one flock to each, on either side.
    if (among > 0.02) for (const one of wars.stars) {
      const p = spotOf(one.star), much = among * rest; if (!p || !inside(seen(p), 400)) continue;
      one.there.forEach(({ colour, name, ships: here }, n) => {
        const turn = n ? 0.35 : Math.PI - 0.35, at = seen({ x: p.x + REACH * 0.92 * Math.cos(turn), y: p.y + REACH * 0.92 * Math.sin(turn) }), way = n ? -1 : 1, rows = Math.min(5, 1 + Math.ceil(here / 25)); if (!inside(at)) return;
        g.globalAlpha = much; g.fillStyle = colour; for (let row = 0; row < rows; row += 1) for (let k = 0; k <= row; k += 1) { const x = at.x - way * row * 13, y = at.y + (k - row / 2) * 13; g.beginPath(); g.moveTo(x + way * 6, y); g.lineTo(x - way * 4, y - 4); g.lineTo(x - way * 4, y + 4); g.fill(); } g.globalAlpha = 1;
        say(`${here.toLocaleString("en-GB")} warships${name ? ` of ${name.replace("The", "the")}` : ""}`, at.x - way * rows * 5, at.y + rows * 7 + 14, { size: small ? 11.5 : 13, bold: 700, colour, alpha: much });
      });
    }

    // --- The white ship that watches, past the last planet, and on the far side of the Sun: there it is seen as soon as the solar system is, also between the news and the card.
    if (watches && among > 0.02) {
      const at = seen({ x: sun.x + REACH * 1.06 * Math.cos(1.15), y: sun.y + REACH * 1.06 * Math.sin(1.15) }), much = among * rest;
      if (inside(at)) { const long = small ? 40 : 60; watcher(at.x, at.y, long, much); boxes.push([at.x - long / 2, at.y - long / 4, at.x + long / 2, at.y + long / 4]); say("Nobody knows whose", at.x, at.y + long * 0.45, { size: small ? 11.5 : 13, bold: 700, alpha: much }); hits.push({ x: at.x, y: at.y, r: long * 0.6, what: { star: "sun", level: 2 } }); }
    }

    // --- His craft and their supplies, among the Sun's planets, and to the Moon.
    const lights = [];
    const fly = [...sky.supplies, ...sky.craft], flown = glide ? [...glide.craft.values()].map(({ one }) => one).filter(({ id }) => !fly.some((each) => each.id === id)) : [];
    for (const one of [...fly, ...flown]) {
      const on = gliding(one.id, "craft"), trip = on ? on.trip : one.trip; if (!trip) continue; const { leaves, arrives } = trip, share = on ? on.share : diffGameDays(leaves, what.date) / Math.max(1, diffGameDays(leaves, arrives)); if (share < 0) continue;
      const moon = [trip.from, trip.to].some((key) => ["moon", "orbit"].includes(key)), much = moon ? smooth(ln(0.14), ln(0.06), l) * smooth(ln(0.002), ln(0.0045), l) : among; if (much < 0.02) continue;
      const road = roadOfOne(`craft:${one.id}`, { ...trip, craft: true }); if (!road.way) continue; const strong = much * rest * (pick === one.id ? 1 : one.quiet ? 0.35 : 0.7), at = Math.min(1, share);
      split(road, at, one, { before: `rgba(${GOLD},${0.85 * strong})`, after: `rgba(${GOLD},${0.45 * strong})`, thick: one.quiet ? 1 : 1.6 }); if (share < 1) lights.push({ one, at: seen(road.way(at)), much: much * rest });
    }

    // --- A flight he is thinking of.
    if (plan) {
      // (A superweapon sets off from where it lies, which may be beside the star. Close to the very world it goes to, a giant above all, nothing of the road is seen but its end, which says nothing there: SeeWay.jsx goes out to it.)
      const close = !plan.weapon && plan.aim && beside(plan), its = close ? spot(plan.from) : plan.weapon && weapons.find(({ id }) => id === plan.weapon)?.ground, goal = its && spot(plan.to), curve = goal && ((t) => { const dx = goal.x - its.x, dy = goal.y - its.y, bow = Math.sin(t * Math.PI) * 0.14; return { x: its.x + dx * t - dy * bow, y: its.y + dy * t + dx * bow }; }), road = curve ? { way: curve, points: pointsOf(curve, 48), far: Boolean((starOf(plan.from) || "") !== (starOf(plan.to) || "")) } : roadOfOne("plan", plan), by = plan.aim || plan.weapon ? 0 : spot(plan.to)?.size || 0, much = close ? 1 : Math.max(road.far ? apart : among, 0) * (by ? smooth(ln(wholeWorld(by) * 1.6), ln(wholeWorld(by) * 2.6), l) : 1);
      if (road.way && much > 0.02) {
        plan.begun ??= seconds; const t = still || plan.aim ? 1 : clamp((seconds - plan.begun) / PLAN, 0, 1), upTo = Math.max(0.02, ease(t));
        line([...road.points.filter((p) => p.share < upTo), road.way(upTo)], `rgba(${GOLD},${much})`, 2, [6, 5]); if (t >= 1 && !still) { const p = seen(road.way((seconds / 2.6) % 1)); if (inside(p)) light(p.x, p.y, 1.8, { alpha: much }); }
        const ends = [[road.points[0], plan.leavesSaid, near(plan.from)], ...(t >= 1 ? [[road.points.at(-1), plan.arrivesSaid, near(plan.to)]] : [])].map(([p, text, key]) => ({ ...seen(p), text, r: clamp(((spotOf(key)?.size || 0) / view.far) * seen(p).k, 5, close ? H : 60) + 5 })), beside = ends.length > 1 && Math.hypot(ends[0].x - ends[1].x, ends[0].y - ends[1].y) < 70;
        ends.forEach((one, k) => { if (!inside(one) || (plan.aim && !k)) return; const low = beside && k === 1 && !plan.aim; circle(one.x, one.y, one.r, `rgba(${GOLD},${much})`); if (one.text) say(one.text, low ? one.x - one.r - 8 : one.x, low ? one.y : one.y - one.r - 12, { colour: LIT, must: true, bold: 700, size: 13, align: low ? "right" : "center", alpha: much }); });
      }
    }

    // --- The superweapons (weapons/onMap.js), pressed on themselves or on their names: the name of each that stands at this star, over it (under it is that of the world it is aimed at), or under one so large that it would lie on its hull, and those on their way to another.
    for (const { road, much } of weapons) if (road) { const n = Math.max(1, Math.round(road.share * 32)); line(road.points.slice(0, n + 1), `rgba(${GOLD},${0.5 * much})`, 1.6); line(road.points.slice(n), `rgba(${GOLD},${0.75 * much})`, 1.4, [3, 5]); }
    for (const one of weapons) { if (!inside(one)) continue; const picked = one.id === armedOne; if (picked) circle(one.x, one.y, one.r + 6, `rgba(${GOLD},${one.much})`, 1.8); if (!one.name) continue; const top = one.below ? one.y + one.r * 1.6 + 18 : one.y - one.r - (picked ? 15 : 7); say(one.name, one.x, top, { colour: LIT, bold: 700, size: 13, alpha: one.much * (one.below ? 1 : rest), must: picked }); for (const off of [null, -2, -1, 0, 1, 2]) hits.push({ x: one.x + (off || 0) * one.name.length * 1.5, y: off === null ? one.y : top - 4, r: off === null ? one.r : 11, what: { weapon: one.id } }); }
    // (`trips`: those seen to fly there though no days go by, zoomView.js. The others by the stars they stand at. Under his own ship where that stands there too: it lay over them.)
    if (apart > 0.02) { const much = apart * rest * (1 - smooth(ln(0.7), ln(0.25), l)); if (much > 0.02) for (const [key, all] of parked) { const p = spotOf(key), at = p && seen(p); if (!at || !inside(at)) continue; const one = all.find(({ id }) => id === armedOne) || all[0], [x, y] = own?.at && (starOf(own.at) || "sun") === key ? [at.x - 18, at.y + 5] : [at.x - 15, at.y - 13]; if (all.every(({ id }) => trips.some((trip) => trip.id === id))) continue; light(x, y, 2.2, { alpha: much, picked: one.id === armedOne }); say(all.length > 1 ? `${all.length} superweapons` : one.name, x - 10, y - 3, { align: "right", colour: LIT, bold: 700, size: 12.5, alpha: much, must: one.id === armedOne }); hits.push({ x, y, r: 11, what: all.length > 1 ? { star: key, level: 2 } : { weapon: one.id } }); } }
    for (const one of [...far, ...trips.map(({ from, to, ...trip }) => ({ ...trip, leg: { from, to, left: what.date, due: what.date, engine: "" } }))]) {
      const share = one.share ?? shareOn(one.leg, what.date), road = share === null || apart < 0.02 ? null : roadOfOne(`weapon:${one.id}`, { from: moonPlace(one.leg.from), to: moonPlace(one.leg.to), engine: one.leg.engine, leaves: one.leg.left, arrives: one.leg.due }); if (!road?.way) continue;
      const at = seen(road.way(share)), much = apart * rest; if (longOf(road) > 34) split(road, share, one, { before: `rgba(${GOLD},${0.6 * much})`, after: `rgba(${GOLD},${0.7 * much})`, thick: 1.8 }); if (!inside(at)) continue;
      light(at.x, at.y, one.kind === "moon" ? 3.6 : 2.6, { alpha: much }); say(one.name, at.x, at.y + 16, { colour: LIT, bold: 700, size: 13, alpha: much }); hits.push({ x: at.x, y: at.y, r: 16, what: { weapon: one.id } });
    }

    // --- His fleets: on their roads, or where they are, the picked one last and over the others.
    const waiting = [], flying = [];
    ownSeen = false; inDock = 0;
    for (const one of own ? [...sky.fleets, own] : sky.fleets) {
      const on = gliding(one.id), leg = on ? on.leg : one.leg, share = on ? on.share : shareOn(leg, what.date), road = share === null ? null : roadOfOne(`fleet:${one.id}`, { from: leg.from, to: leg.to, engine: leg.engine, leaves: leg.left, arrives: leg.due, by: leg.by, free: one.own });
      // (A road too short to see from here is a spot.)
      if (road?.way && longOf(road) > 34) { const at = road.way(share), much = road.far ? apart : among; if (much > 0.02 && one.own) ownSeen = true; if (much > 0.02) flying.push({ one, says: one.flying && leg.left === one.leg?.left && leg.to === one.leg.to ? one.says : on ? `To ${whereSaid(what.world, leg.to)}` : "", road, share, at: seen(at), ground: at, much: much * rest }); continue; }
      // (His own ship at a world, or too far off for its road to be seen, is zoomView.js's: pinShip.)
      if (one.own) continue;
      const key = one.at || (share === null ? one.leg?.from : "") || "earth", p = road?.way ? road.way(share) : spot(key), at = p && seen(p); if (!at || !inside(at, 200)) continue;
      waiting.push({ one, x: at.x, y: at.y, r: road?.way ? 0 : ((p.size || 0) / view.far) * at.k });
    }
    flying.sort((a, b) => Number(a.one.id === pick) - Number(b.one.id === pick));
    for (const { one, road, share, much } of flying) { const strong = (one.id === pick ? 1 : pick ? 0.4 : 0.75) * much, ink = inkOf(one.colour); split(road, share, one, { before: `rgba(${ink},${0.55 * strong})`, after: `rgba(${ink},${0.65 * strong})`, thick: one.id === pick ? 1.8 : 1.4 }); }
    const crowd = clamp(1.25 - flying.length / 40, 0.6, 1), names = [], had = new Set();
    // (Those that set off from one place on one day are one ship and a name each, in rows, until their roads part.)
    for (const first of flying) { if (had.has(first)) continue; const row = flying.filter((each) => !had.has(each) && Math.hypot(each.at.x - first.at.x, each.at.y - first.at.y) < 24); if (row.length < 2) continue; const { x, y } = first.at; row.forEach((each, n) => { had.add(each); each.row = n + 1; each.at = { ...each.at, x: x + 20, y: y + 20 + n * (small ? 17 : 23) }; }); }
    for (const { one, says, road, share, at, much, row } of flying) {
      if (!inside(at, 60)) continue; const picked = one.id === pick, a = road.way(Math.max(0, share - 0.01)), b = road.way(Math.min(1, share + 0.01)), way = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, size = one.own ? OWN_MARK : MARK * (picked ? 1.2 : crowd), few = (one.few ??= fewOf(one.ships)).slice(0, row ? 1 : crowd < 0.8 && !picked ? 2 : 3);
      const box = drawMarks(g, few, { x: at.x, y: at.y, way, up: UP, size, apart: APART, ink: inkOf(one.colour), burn: 1, alpha: much }); if (!box) light(at.x, at.y, 2.4, { alpha: much, picked }); else { boxes.push(box); if (picked) circle(at.x, at.y, one.own ? 22 : 17, `rgba(${GOLD},${much})`); }
      names.push({ one, says, x: at.x, y: at.y, box, much, row, picked }); hits.push({ x: at.x, y: at.y, r: row ? 13 : one.own ? 26 : 20, what: { fleet: one.id } });
    }
    // (The one that sets off is seen to go from the world it stood over, though its road has begun.)
    if (pose?.leaves) { pose.at ??= seconds; const p = still || seconds - pose.at >= LEAVES ? null : spotOf(near(pose.fleet.at)), at = p && seen(p); if (at && inside(at, 200)) waiting.push({ one: pose.fleet, x: at.x, y: at.y, r: ((p.size || 0) / view.far) * at.k }); else pose = null; }
    // Round the world he has come close to; from further off, one ship beside it, with its name or how many they are. Over its ground, nothing.
    const byWorld = new Map(); for (const row of waiting) { const near_ = smooth(34, 74, row.r) * (1 - smooth(0.42, 0.62, row.r / H)); if (row.r > 34) { const id = `${Math.round(row.x)}:${Math.round(row.y)}`; if (!byWorld.has(id)) byWorld.set(id, { ...row, near: near_, all: [] }); byWorld.get(id).all.push(row.one); } }
    const over = (1 - smooth(34, 74, Math.max(0, ...waiting.map((row) => row.r))));
    for (const { all, x, y } of together(waiting.filter((row) => row.r <= 34))) {
      const one = all.find((row) => row.one.id === pick)?.one || all.at(-1).one, picked = one.id === pick, r = Math.max(8, ...all.map((row) => row.r)), px = x + r * 0.75 + 9, py = y - r * 0.75 - 9, alpha = rest * (byWorld.size ? Math.max(0.35, over) : 1);
      const box = drawMarks(g, (one.few ??= fewOf(one.ships)).slice(0, 1), { x: px, y: py, way: 12, up: UP, size: MARK, ink: inkOf(one.colour), alpha }); if (!box) light(px, py, 2, { alpha, picked }); else if (picked) circle(px, py, 11, `rgba(${GOLD},${alpha})`);
      nameIt(all.length > 1 ? { fleets: all.map((row) => row.one.id) } : { fleet: one.id }, picked || all.length < 2 ? one.name : `${all.length} fleets`, px + MARK, py - 3, { align: "left", size: 12.5, bold: 700, colour: `rgb(${inkOf(all.length > 1 && !picked ? "gold" : one.colour)})`, alpha, must: picked }); if (box) boxes.push(box); hits.push({ x: px, y: py, r: 19, what: all.length > 1 ? { fleets: all.map((row) => row.one.id) } : { fleet: one.id } });
    }
    // (The Earth and its Moon are often seen at once, and the fleet he has picked is at one of them.)
    if (pose && !pose.leaves && ![...byWorld.values()].some(({ all }) => all.some(({ id }) => id === pose.id))) pose = null;
    for (const one of byWorld.values()) roundIt(one, seconds, rest);
    names.reverse().forEach(({ one, says, x, y, box, much, row, picked }) => {
      const look = { size: small ? 11.5 : 13, bold: 700, colour: `rgb(${inkOf(one.colour)})`, alpha: much, must: picked };
      if (row) { nameIt({ fleet: one.id }, picked && !small && says ? `${one.name}: ${says}` : one.name, x + MARK * 1.4, y, { ...look, align: "left" }); return; }
      // (Never half off the screen, nor behind the date at its top.)
      const whole = inside({ x, y }, 0), low = (box ? box[3] : y) + 14, under = whole ? clamp(low, top, Math.max(top, H - 30)) : low, above = (box ? box[1] : y - 8) - (small ? 6 : 23), at = nameIt({ fleet: one.id }, one.name, x, under, { ...look, whole }) ? under : above >= top && nameIt({ fleet: one.id }, one.name, x, above, { ...look, whole }) ? above : null; if (at !== null && !small && says && say(says, x, at + 19, { alpha: much * 0.9, must: picked, whole })) wrote(one.id);
    });

    // --- What goes round each world: satellites and stations over the Earth, and his craft where they have come to.
    const orbits = new Map(); const put = (key, add) => { const p = spotOf(key); if (!p?.size) return; const at = seen(p), r = (p.size / view.far) * at.k; if (!inside(at, r * 2)) return; if (!orbits.has(key)) orbits.set(key, { key, at, r, craft: [], wheels: [] }); add?.(orbits.get(key)); };
    if (sky.satellites.length || sky.others.length || sky.stations.length) put("earth"); for (const one of sky.craft) if (one.at && !gliding(one.id, "craft")) put(near(one.at), (each) => each.craft.push(one)); for (const one of sky.wheels || []) put(near(one.place), (each) => each.wheels.push(one));
    for (const each of orbits.values()) orbiting(each, seconds, still, rest, among);
    // (A light by every planet where something of his is, craft or base, from further off.)
    if (among > 0.05) for (const key of new Set([...sky.craft.map((one) => near(one.at)), ...sky.bases.map((one) => near(one.place))].filter(Boolean))) { const p = spotOf(key); if (!p) continue; const at = seen(p), r = ((p.size || 0) / view.far) * at.k; if (r < 34 && inside(at)) light(at.x - r * 0.8 - 4, at.y - r * 0.8 - 3, 1.7, { alpha: among * rest }); }
    for (const { one, at, much } of lights) { if (!inside(at)) continue; light(at.x, at.y, one.quiet ? 1.3 : 2.2, { alpha: much * (one.quiet ? 0.6 : 1), picked: pick === one.id }); if (one.quiet) continue; hits.push({ x: at.x, y: at.y, r: 14, what: { craft: one.id } }); say(one.name, at.x + 10, at.y - 9, { align: "left", colour: LIT, alpha: much, bold: 700, must: pick === one.id }); }
  };

  // His fleets at the world he is over: the one he has picked in formation before it, or a few ships for each, round it.
  const ROUND = [[-1.42, -0.8], [1.42, -0.86], [-1.5, 0.62], [1.5, 0.56], [0.05, -1.45]];
  const roundIt = ({ x, y, r, near: much, all }, seconds, rest) => {
    const alpha = much * rest; if (alpha < 0.02) return; const still = seconds === null, led = pose?.leaves ? pose.fleet : all.find((one) => one.id === pick);
    if (led) {
      if (pose?.id !== led.id) pose = { id: led.id, fleet: led, at: seconds };
      const seats = (led.whole ??= inFormation(led.ships)), across = seats.map((seat) => seatOn(seat, 7, 17).x), low = Math.min(...across), high = Math.max(...across), apart = Math.min(APART * 1.5, (r * 1.2) / Math.max(1, high - low)), t = still ? 1 : clamp((seconds - pose.at) / (pose.leaves ? LEAVES : ARRIVES), 0, 1), off = pose.leaves ? ease(t) * t : (1 - t) ** 3, px = x - (apart * (low + high)) / 2 + (pose.leaves ? off * W * 0.7 : -off * W * 0.7), py = y + r * 0.34 - (pose.leaves ? off * H * 0.45 : off * H * 0.16);
      const box = drawMarks(g, seats, { x: px, y: py, way: 7, up: 17, size: MARK, apart, ink: inkOf(led.colour), burn: pose.leaves || t < 1 ? 1 : 0, alpha: alpha * (pose.leaves ? 1 - Math.max(0, (t - 0.8) * 5) : 1) });
      if (!box) light(px, py, 4, { alpha, picked: true }); else if (t >= 1) { boxes.push(box); nameIt({ fleet: led.id }, led.name, (box[0] + box[2]) / 2, Math.min(H - 40, box[3] + 16), { bold: 700, size: 14, colour: `rgb(${inkOf(led.colour)})`, alpha, must: true }); if (say(led.says, (box[0] + box[2]) / 2, Math.min(H - 22, box[3] + 34), { alpha, must: true })) wrote(led.id); }
      hits.push({ x: px, y: py, r: Math.max(20, apart * (high - low) * 0.6), what: { fleet: led.id }, ships: box }); return;
    }
    all.slice(0, ROUND.length).forEach((one, n) => { const px = x + ROUND[n][0] * r, py = y + ROUND[n][1] * r, box = drawMarks(g, (one.few ??= fewOf(one.ships)), { x: px, y: py, way: 10, up: 24, size: MARK, apart: APART, ink: inkOf(one.colour), alpha }); if (!box) light(px, py, 2.6, { alpha }); else boxes.push(box); const under = (box ? box[3] : py) + 14; nameIt({ fleet: one.id }, one.name, px, under, { bold: 700, size: 13, colour: `rgb(${inkOf(one.colour)})`, alpha, must: true }); say(one.says, px, under + 19, { alpha: alpha * 0.9 }); hits.push({ x: px, y: py, r: 24, what: { fleet: one.id } }); });
    if (all.length > ROUND.length) { say(`and ${all.length - ROUND.length} more fleets`, x, y + r * 1.32, { alpha, bold: 700, must: true }); hits.push({ x, y: y + r * 1.32, r: 26, what: { fleets: all.map((one) => one.id) } }); }
  };
  // What goes round one world. (What is behind it isn't seen.)
  const turning = (at, out, r, turn, tilt, node) => { const x = Math.cos(turn) * out * r, y = Math.sin(turn) * out * r * tilt, c = Math.cos(node), s = Math.sin(node), px = x * c - y * s, py = x * s + y * c; return { x: at.x + px, y: at.y + py, hid: Math.sin(turn) < 0 && Math.hypot(px, py) < r }; };
  const orbiting = ({ key, at, r, craft, wheels }, seconds, still, rest) => {
    const alpha = smooth(26, 70, r) * (1 - smooth(0.42, 0.62, r / H)) * rest, run = still ? 0 : seconds; if (wheels.some(({ docked }) => docked)) inDock = smooth(26, 70, r); if (alpha < 0.02) return;
    if (key === "earth") {
      sky.satellites.forEach((_, n) => {
        const tilt = 0.12 + hash(n + 3) * 0.55, node = (hash(n + 21) - 0.5) * 2.4, out = 1.09 + hash(n + 77) * 0.17, turn = hash(n + 60) * TAU + (run * TAU) / (26 + hash(n + 5) * 16), p = turning(at, out, r, turn, tilt, node);
        if (n < 9) { g.strokeStyle = `rgba(${GOLD},${0.13 * alpha})`; g.lineWidth = 1; g.beginPath(); let up = true; for (let s = 0; s <= 60; s += 1) { const q = turning(at, out, r, (s / 60) * TAU, tilt, node); if (q.hid) { up = true; continue; } if (up) g.moveTo(q.x, q.y); else g.lineTo(q.x, q.y); up = false; } g.stroke(); }
        if (p.hid) return; const ahead = turning(at, out, r, turn + 0.05, tilt, node); satellite(p.x, p.y, Math.atan2(ahead.y - p.y, ahead.x - p.x), clamp(r / 170, 0.7, 1.8), alpha);
      });
      sky.others.forEach((one, n) => { const p = turning(at, 1.22 + n * 0.05, r, n * 1.3 + 0.3 + (run * TAU) / 58, 0.42, 0.55); if (p.hid) return; station(p.x, p.y, clamp(r / 260, 0.6, 1.2), alpha, false); say(one.name, p.x + 14, p.y - 9, { align: "left", colour: "#dfe4e8", alpha }); });
      sky.stations.forEach((one, n) => { const p = turning(at, 1.34, r, n * 2 + 0.6 + (run * TAU) / 46, 0.34, -0.35); if (p.hid) return; light(p.x, p.y, 3, { alpha: alpha * 0.6 }); station(p.x, p.y, clamp(r / 150, 0.8, 1.8), alpha, true); say(one.name, p.x + 18, p.y - 12, { align: "left", colour: LIT, alpha }); hits.push({ x: p.x, y: p.y, r: 18, what: { base: one.id } }); });
    }
    wheels.forEach((one, n) => { const p = turning(at, 1.44 + (n % 3) * 0.12, r, n * 2.4 + 5.4 + (run * TAU) / 90, 0.3, 0.25 - (n % 3) * 0.3); if (p.hid && !one.docked) return; if (p.hid) { const edge = toRim(p.x - at.x, p.y - at.y, r); p.x = at.x + edge.x; p.y = at.y + edge.y; } if (one.docked && pick === OWN_SHIP) circle(p.x, p.y, 22, `rgba(${GOLD},${alpha})`); if (one.his) light(p.x, p.y, 3, { alpha: alpha * 0.6 }); const size = clamp(r / 150, 0.8, 1.8); if (one.size === "lair") rock(p.x, p.y, size, alpha); else if (one.size === "outpost") station(p.x, p.y, size, alpha, one.his); else wheel(p.x, p.y, size * (one.size === "twin" ? 1.3 : 1), alpha, one.size === "twin"); const named = (hand) => { const look = { align: hand > 0 ? "left" : "right", alpha }, x = p.x + hand * 20 * size, own = one.docked && nameIt({ fleet: OWN_SHIP }, "Your ship is here", x, p.y + 7, { ...look, colour: LIT }); if (one.docked && !own) return false; say(one.name, x, p.y - 12, { ...look, colour: one.his ? LIT : "#dfe4e8" }); return true; }; /* (His ship there is named on the other side where a card lies over this one.) */ if (!named(1)) named(-1); hits.push({ x: p.x, y: p.y, r: 20, what: { station: one.id, place: one.place } }); });
    craft.forEach((one, n) => { const p = turning(at, 1.22 + n * 0.09, r, n * 1.7 + 0.5 + (run * TAU) / 34, 0.36, 0.3 - n * 0.2); if (p.hid) return; satellite(p.x, p.y, 0.4, clamp(r / 150, 0.8, 1.8), alpha); say(one.name, p.x + 12, p.y - 11, { align: "left", colour: LIT, alpha }); hits.push({ x: p.x, y: p.y, r: 16, what: { craft: one.id } }); });
  };

  const tellAloft = () => { const now = JSON.stringify(Object.fromEntries([...flights].filter(([id]) => !sky?.fleets.find((one) => one.id === id)?.flying).map(([id, { way }]) => [id, way.at(-1).leg.to]))); if (now !== aloft) { aloft = now; onAloft(JSON.parse(now)); } };
  const hitAt = (x, y) => { let best = null, least = Infinity; for (const one of hits) { const d = one.box ? (x >= one.box[0] && x <= one.box[2] && y >= one.box[1] && y <= one.box[3] ? 12 : Infinity) : Math.hypot(one.x - x, one.y - y); if (d <= (one.r ?? 12) && d < least) { best = one; least = d; } } return best; };

  return {
    // `rests`: he plays something himself and the map lies under it, so his own ship isn't seen to fly where he has flown it.
    // `plan`: { from, to, engine, leaves, arrives, leavesSaid, arrivesSaid }, or null. `pick`: the id of a fleet or a craft.
    show: ({ world, player, date, plan: next = null, pick: one = "", weapon = "", rests = false }) => {
      armedOne = weapon; if (!world || !date) return;
      if (what?.world !== world || what.date !== date || what.player !== player) {
        const was = sky?.fleets.find((each) => each.id === pick), going = skyOf(world, player, date), it = going.fleets.find((each) => each.id === pick);
        const had = what && { ...what, sky }, next_ = { world, player, date, sky: going }, by = had && goneBy(had, next_) ? glidesOf(had, next_) : null, atOnce = had ? sentAtOnce(had, next_) : new Map();
        // (The fleet he is looking at has been sent off: it is seen to go.)
        if (pose && !pose.leaves && was && !was.flying && one === pick && (it?.flying || atOnce.has(pick))) pose = { id: it.id, fleet: was, at: undefined, leaves: true };
        // (Days have gone by while he looks: each ship goes along its road to where it is now. One he has told something else, and all of them where he went back, are there at once.)
        if (by?.craft.size) glide = by; else if (glide && had && !by && date !== had.date) glide = null;
        const since = clock - dayAt; if (by && date !== had.date) dayAt = clock;
        for (const [id, way] of [...(by?.fleets || []), ...atOnce]) flights.set(id, { ...flightOn(flights.get(id), way, clock, atOnce.has(id) ? Infinity : since), waits: atOnce.has(id) });
        const its = ownAsFleet(world, date), gone = had && !rests && !tookBack(had, next_) ? glideOfOwn(own, had.date, its, date, Boolean(by)) : []; own = its && { ...its, flying: Boolean(its.leg), says: its.leg ? `To ${whereSaid(world, its.leg.to)}, there in ${spanSaid(Math.max(0, diffGameDays(date, its.leg.due)))}` : "" }; if (gone.length) flights.set(OWN_SHIP, { ...flightOn(flights.get(OWN_SHIP), gone, clock, by ? since : Infinity), waits: !by }); else if (rests) flights.delete(OWN_SHIP);
        const fleets = new Map([...fleetsOf(world), ...(own ? [own] : [])].map((each) => [each.id, each])); for (const [id, flight] of flights) if (!fleets.has(id) || !endsAt(flight, fleets.get(id), date)) flights.delete(id);
        what = { world, player, date }; sky = going; ({ roads: far, ships: standing } = weaponsSeen(world, date)); parked = new Map(); for (const each of standing) parked.set(each.star, [...(parked.get(each.star) || []), each]); stars = hisStars(world, date); roads = roadsOf(world, date); wars = warsOf(world, date); watches = shipWatches(world, date); if (watches) fetchWhite(); works = worksDrawn(world, date); kept = new Map();
      }
      if (!next || next.near) plan = null; else if (!plan || ["from", "to", "engine", "leaves"].some((key) => plan[key] !== next[key])) plan = { ...next }; else plan = { ...next, begun: plan.begun };
      if (pose && one !== pose.id) pose = null; pick = one;
    },
    draw,
    // The great works at a star, for sky.js to draw: worksNear's rows.
    works: ({ key, x, y }, { view, W: w, H: h, seenAt }) => worksNear(works, key, { x, y }, { view, H: h, seen: (p) => seenAt(view, w, h, p.x, p.y) }),
    // What is under the pointer, { fleet } | { fleets } | { craft } | { base }, or null; and a press there, true where it was on something of his.
    at: (x, y) => hitAt(x, y)?.what || null,
    press: (x, y) => { const hit = hitAt(x, y); if (hit) onPick(hit.what); return Boolean(hit); },
    // Where names were written in the last picture, [[left, top, right, bottom]], for the zoom's own to keep clear of. (Those may lie over a ship.)
    covers: () => words,
    // Where a fleet of his is in the last picture, or null where it isn't in it. `ships`: [left, top, right, bottom] of all its ships, where they are seen one by one; `name`: the same of its words.
    where: (id) => { const at = whereIn(hits, id); return at && { ...at, name: texts.get(id) || null }; },
    // Whether his own ship was drawn on its road in the last picture.
    ownFlies: () => ownSeen,
    // How much it is seen there in the station it lies in, 0 to 1, and not by the world.
    ownInDock: () => inDock,
    // How far a fleet of his is seen to have come: { from, to, share }, also on a road that took no time (glide.js), or null where it is in port.
    onWay: (id) => { const one = id === OWN_SHIP ? own : sky?.fleets.find((each) => each.id === id), flight = flights.get(id), on = flight ? seenOn(flight, clock) : null, share = on ? on.share : shareOn(one?.leg, what?.date), leg = on ? on.leg : one?.leg; return one && share !== null ? { from: leg.from, to: leg.to, share } : null; },
    destroy: () => { sky = null; hits = []; boxes = []; kept.clear(); },
  };
};
