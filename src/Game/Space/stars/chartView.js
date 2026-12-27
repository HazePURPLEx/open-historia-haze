/*! Open Historia — the near stars, drawn, turned and gone closer to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The lower half of docs/integration/space-age/galaxy-and-near-stars.webp: forty stars on their stems over rings of light years, his in gold, his
// fleets on their roads, his gates in blue. Drag to turn it, the wheel to come closer; a star pressed comes close with its worlds round it. What is
// not known yet of a world is not drawn: until a ship of his has been to its star it is a dark ball. One flat canvas, drawn again only as something moves.
import { diffGameDays } from "../../../runtime/gameDates.js";
import { isFar, starNamed, worldsRound } from "../../../runtime/space/age/stars.js";
import { glowOf } from "../globes.js";
import { drawFleet, inkOf } from "../ships/drawFleet.js";
import { fewOf } from "../ships/formation.js";
import { apart, namesPlaced, onScreen, RINGS, farSaid, spotOf, starsShown, wholeScale, worldsAt } from "./chart.js";
import { worldBall } from "./worldBall.js";

const TAU = Math.PI * 2, FONT = "Figtree, system-ui, sans-serif", GOLD = "214,165,75", GATE = "#7fdfe3", INK = "191,197,203";
const COLOURS = Object.freeze({ red: [240, 116, 74], orange: [244, 164, 92], yellow: [255, 219, 134], white: [205, 222, 255], dead: [236, 240, 248], sun: [255, 238, 190] });
const SIZES = Object.freeze({ red: 4.2, orange: 5.6, yellow: 6.8, white: 7.4, dead: 4, sun: 9 });
const TILT = 0.45, CLOSE = 15, NEAREST = 40;
const hash = (n) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
const sheet = (size) => { const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size; return canvas; };

// onPick({ star, world, fleet }): what he pressed, all of it "" for nothing. onNear(star): he has come close to one with the wheel, "" for having left it.
export const createChart = (canvas, { onPick = () => {}, onNear = () => {}, room = () => [0, 0, 0, 0], still = () => false } = {}) => {
  const g = canvas.getContext("2d"), glows = new Map(), balls = new Map();
  // view: { date, his: hisStars, fleets: [{ id, name, colour, ships, from, to, part, flying, says }], barsOf: (place) => bars, star, world }
  // `KEYS`: the stars on it, the Sun and then the others, always in one order.
  let KEYS = starsShown(), view = null, width = 1, height = 1, ratio = 1, frame = 0, gone = false, last = 0, clock = 0, ships = null, hover = null, hits = [], sky = null;
  let cam = { x: 0, y: 0, z: 0, turn: 0, tilt: TILT, zoom: 1 }, aim = { ...cam };

  const glow = (key) => { if (!glows.has(key)) { const { size, data } = glowOf(128, COLOURS[key], { heart: 0.1, fall: 2.6, strength: 0.8 }), one = sheet(size); one.getContext("2d").putImageData(new ImageData(data, size, size), 0, 0); glows.set(key, one); } return glows.get(key); };
  const middle = () => { const [top, right, bottom, left] = room(); return { x: left + (width - left - right) / 2, y: top + (height - top - bottom) / 2, w: Math.max(80, width - left - right), h: Math.max(80, height - top - bottom), box: [left, top, width - right, height - bottom] }; };
  const whole = (mid) => wholeScale(mid.w - 90, mid.h - 70, { turn: 0, tilt: TILT }, starsShown(view?.his));

  // --- Drawing ------------------------------------------------------------------------------------------------------------------------------------------
  const line = (a, b, colour, wide, dash = []) => { g.strokeStyle = colour; g.lineWidth = wide; g.setLineDash(dash); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]); };
  const write = (text, x, y, { size = 13, bold = 600, colour = `rgba(${INK},.9)`, align = "left", alpha = 1 } = {}) => { g.globalAlpha = alpha; g.font = `${bold} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 3; g.strokeStyle = "rgba(7,9,12,.85)"; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); g.globalAlpha = 1; };
  const widthOf = (text, size, bold) => { g.font = `${bold} ${size}px ${FONT}`; return g.measureText(text).width; };
  // (Far stars behind it all, always the same ones.)
  const behind = () => {
    if (!sky || sky.width !== canvas.width || sky.height !== canvas.height) { sky = document.createElement("canvas"); sky.width = canvas.width; sky.height = canvas.height; const s = sky.getContext("2d"); s.fillStyle = "#06080b"; s.fillRect(0, 0, sky.width, sky.height); s.fillStyle = "#cfd8e6"; for (let n = 0; n < 260; n += 1) { s.globalAlpha = 0.08 + 0.3 * hash(n + 0.7) ** 3; s.beginPath(); s.arc(hash(n) * sky.width, hash(n + 0.3) * sky.height, (0.5 + 0.7 * hash(n + 0.5)) * ratio, 0, TAU); s.fill(); } }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(sky, 0, 0); g.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const ball = (place, r) => {
    const bars = view.barsOf(place), id = `${Math.round(r * ratio)}:${bars.map(Math.round).join()}`, had = balls.get(place); if (had?.id === id) return had.canvas;
    const made = worldBall(place, bars, r * ratio, () => { balls.delete(place); wake(); }), one = made && sheet(made.size); if (!one) return null;
    one.getContext("2d").putImageData(new ImageData(made.data, made.size, made.size), 0, 0); balls.set(place, { id, canvas: one }); return one;
  };

  const draw = () => {
    const mid = middle(), base = whole(mid), zoom = cam.zoom, scale = base * zoom, lens = { ...cam, scale }, at = (point) => onScreen(point, lens, mid), small = mid.w < 1000, names = [], flying = [];
    // (How much of what is close shows, and how much of the whole map: one gives way to the other.)
    const close = view.star && view.star !== "sun" ? smooth(CLOSE * 0.35, CLOSE * 0.85, zoom) : 0, far = 1 - 0.75 * close, seconds = still() ? null : clock / 1000;
    hits = []; behind();
    // The plane: its rings, and how far each is.
    const sun = at(spotOf("sun"));
    if (KEYS[0] === "sun") for (const ring of RINGS) { const r = ring * scale; if (r > 6 * width) continue; g.strokeStyle = `rgba(${INK},${0.17 * far})`; g.lineWidth = 1; g.beginPath(); g.ellipse(sun.x, sun.y, r, r * Math.sin(cam.tilt), 0, 0, TAU); g.stroke(); }
    const spots = apart(KEYS.map((key) => at(spotOf(key))), small ? 12 : 16), where = new Map(KEYS.map((key, n) => [key, spots[n]]));
    KEYS.filter((key) => key !== "sun").forEach((key) => { const spot = where.get(key), foot = at({ ...spotOf(key), z: 0 }), his = view.his[key], mine = his.colonies.length || his.gate; if (Math.abs(foot.y - spot.y) < 6) return; g.globalAlpha = far; line({ x: spot.x, y: spot.y }, { x: spot.x, y: foot.y }, mine ? `rgba(${GOLD},.38)` : `rgba(${INK},.2)`, 1); g.fillStyle = `rgba(${INK},.35)`; g.beginPath(); g.ellipse(spot.x, foot.y, 2.4, 1.2, 0, 0, TAU); g.fill(); g.globalAlpha = 1; });
    // The gates: with one at the Sun every other is one step from it; without it they are one step from each other.
    const open = KEYS.filter((key) => view.his[key].gate && view.his[key].gate <= view.date), hub = open.includes("sun") ? "sun" : open[0];
    for (const key of open) if (key !== hub) { const a = where.get(hub), b = where.get(key); g.globalAlpha = far; line(a, b, "rgba(127,223,227,.16)", 7); line(a, b, GATE, 2); g.globalAlpha = 1; }
    // Their roads, under the stars.
    for (const one of view.fleets) if (one.flying) { const picked = one.id === view.fleet, a = where.get(one.from), b = where.get(one.to); line(a, b, `rgba(${inkOf(one.colour)},${picked ? 0.95 : 0.6 * far})`, picked ? 2 : 1.5, [7, 6]); flying.push(one); }
    // The stars, the far ones first.
    for (const key of [...KEYS].sort((a, b) => where.get(a).near - where.get(b).near)) {
      const { x, y } = where.get(key), look = key === "sun" ? "sun" : starNamed(key).look, his = view.his[key], picked = key === view.star, mine = key === "sun" || his.colonies.length > 0, r = SIZES[look] * (small ? 0.85 : 1) * (picked ? 1 + 3 * close : 1), alpha = picked ? 1 : far; if (x < -60 || y < -60 || x > width + 60 || y > height + 60) continue;
      g.globalAlpha = alpha; g.drawImage(glow(look), x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); g.fillStyle = `rgb(${COLOURS[look].join()})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (look !== "red") { g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.fill(); }
      const ring = r + 5; if (mine) { g.strokeStyle = `rgb(${GOLD})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, ring, 0, TAU); g.stroke(); }
      if (his.gate) { g.strokeStyle = GATE; g.lineWidth = 1.6; g.setLineDash(his.gate <= view.date ? [] : [3, 4]); g.beginPath(); g.arc(x, y, ring + 3.5, 0, TAU); g.stroke(); g.setLineDash([]); }
      if ((picked && close < 0.5) || hover?.star === key) { g.strokeStyle = "rgba(244,241,234,.9)"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, ring + (his.gate ? 7 : 3.5), 0, TAU); g.stroke(); }
      g.globalAlpha = 1; hits.push({ x, y, r: Math.max(15, ring + 5), star: key });
      const about = key === "sun" ? "" : his.colonies.length && close < 0.5 ? (his.colonies.length > 1 ? `${his.colonies.length} colonies, ${view.people(his.people)}` : `${his.colonies[0].name}, ${view.people(his.people)}`) : hover?.star === key || picked ? farSaid(key) : "", bold = mine || picked || hover?.star === key ? 700 : his.seen ? 700 : 600, size = mine || his.seen || picked ? 14 : 12.5, name = key === "sun" ? "The Sun" : starNamed(key).name;
      names.push({ x, y, r: ring + (his.gate ? 4 : 0), wide: Math.max(widthOf(name, size, bold), about ? widthOf(about, 12, 600) : 0), high: about ? 32 : 17, name, about, size, bold, colour: mine ? "#f0cd8b" : his.seen || picked || hover?.star === key ? "#f4f1ea" : `rgba(${INK},.72)`, alpha: key === view.star ? 1 : far * (1 - close), rank: hover?.star === key ? 0 : picked ? 1 : mine ? 2 : his.fleets.length || his.seen ? 3 : 4 + Math.hypot(x - sun.x, y - sun.y) / 1e4, must: mine || picked || hover?.star === key });
    }
    // His ships: on their road, or beside the star where they wait.
    const taken = [];
    const put = (one, x, y, way, long, burn) => { const few = (one.few ??= fewOf(one.ships)), box = drawFleet(g, ships, few, { x, y, way, up: 38, long, burn, seconds, ratio }); if (!box) { g.fillStyle = `rgb(${inkOf(one.colour)})`; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } hits.push({ x, y, r: Math.max(16, long * 0.6), fleet: one.id }); const own = box || [x - 6, y - 6, x + 6, y + 6]; taken.push(own); return own; };
    for (const one of flying) {
      const a = where.get(one.from), b = where.get(one.to), spot = { x: a.x + (b.x - a.x) * one.part, y: a.y + (b.y - a.y) * one.part }, way = (Math.atan2(-(b.y - a.y) / Math.sin(cam.tilt), b.x - a.x) * 180) / Math.PI, picked = one.id === view.fleet;
      const box = put(one, spot.x, spot.y, way, small ? 28 : picked ? 52 : 38, 1), named = picked || hover?.fleet === one.id || flying.length <= 6; if (named && far > 0.5) names.push({ x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, r: (box[3] - box[1]) / 2, wide: Math.max(widthOf(one.name, 13, 700), widthOf(one.says, 12, 600)), high: 32, name: one.name, about: one.says, size: 13, bold: 700, colour: `rgb(${inkOf(one.colour)})`, alpha: 1 - close, rank: picked ? 1.5 : 2.5, must: true });
    }
    for (const key of KEYS) { const here = view.fleets.filter((one) => !one.flying && one.from === key); if (!here.length || (key === view.star && close > 0.5)) continue; const { x, y } = where.get(key), r = SIZES[key === "sun" ? "sun" : starNamed(key).look]; here.slice(0, 2).forEach((one, n) => put({ ...one, few: fewOf(one.ships).slice(0, 1) }, x + r + 17 + n * 9, y - r - 13 - n * 12, 18, small ? 20 : 26, 0.35)); }
    if (close > 0.02) closeUp(where.get(view.star), mid, close, seconds, put);
    // The names, those that matter most first. (Close to one star there are only its worlds': its own stands over the page.)
    const order = names.filter((one) => one.alpha > 0.05).sort((a, b) => a.rank - b.rank), seats = namesPlaced(order, taken, mid.box);
    seats.forEach((seat, n) => { const one = order[n]; if (!seat || close > 0.5) return; const align = seat.side < 0 ? "right" : seat.side > 0 ? "left" : "center", x = seat.side < 0 ? seat.left + one.wide : seat.side > 0 ? seat.left : seat.left + one.wide / 2; write(one.name, x, seat.top + 8.5, { ...one, align }); if (one.about) write(one.about, x, seat.top + 24, { size: 12, colour: `rgba(${INK},.95)`, align, alpha: one.alpha }); });
    // How far the rings are, where no name of a star is in the way.
    if (close < 0.5 && KEYS[0] === "sun") { const free = RINGS.map((ring) => { const x = sun.x - ring * scale * 0.74, y = sun.y - ring * scale * 0.672 * Math.sin(cam.tilt), wide = widthOf(`${ring} light years`, 11.5, 600); return { x, y, r: 0, wide, high: 14 }; }), boxes = [...taken, ...seats.map((seat, n) => seat && [seat.left, seat.top, seat.left + order[n].wide, seat.top + order[n].high]).filter(Boolean), ...hits.filter((one) => one.star).map((one) => [one.x - 9, one.y - 9, one.x + 9, one.y + 9])]; namesPlaced(free, boxes, mid.box).forEach((seat, n) => { if (seat) write(`${RINGS[n]} light years`, seat.left, seat.top + 7, { size: 11.5, colour: `rgba(${INK},.5)`, alpha: 1 - close * 2 }); }); }
  };
  // One star with its worlds round it, and his fleets in port over the world they came to.
  const closeUp = (spot, mid, alpha, seconds, put) => {
    const worlds = worldsRound(view.star), { seen, colonies } = view.his[view.star], reach = Math.min(mid.w * 0.43, mid.h * 0.8), rows = worldsAt(worlds, diffGameDays("2000-01-01", view.date) || 0, reach, TILT), short = mid.w < 1000;
    g.globalAlpha = alpha; for (const { key, ring } of rows) { g.strokeStyle = key === view.world ? `rgba(${GOLD},.8)` : `rgba(${INK},.22)`; g.lineWidth = key === view.world ? 1.5 : 1; g.beginPath(); g.ellipse(spot.x, spot.y, ring, ring * Math.sin(TILT), 0, 0, TAU); g.stroke(); }
    const labels = rows.sort((a, b) => a.near - b.near).map((row) => {
      const there = worlds.find((one) => one.key === row.key), x = spot.x + row.x, y = spot.y + row.y, r = row.r * (short ? 0.8 : 1), here = colonies.filter((one) => one.place === row.key), picture = seen ? ball(row.key, r) : null; g.globalAlpha = alpha;
      if (picture) g.drawImage(picture, x - picture.width / ratio / 2, y - picture.height / ratio / 2, picture.width / ratio, picture.height / ratio); else { g.fillStyle = "#1a2027"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = `rgba(${INK},.5)`; g.lineWidth = 1; g.stroke(); }
      if (here.length || row.key === view.world || hover?.world === row.key) { g.strokeStyle = here.length ? `rgb(${GOLD})` : "rgba(244,241,234,.9)"; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; if (alpha > 0.5) hits.push({ x, y, r: r + 9, star: view.star, world: row.key });
      const about = here.length ? `${here[0].name === there.name ? "" : `${here[0].name}, `}${view.people(here.reduce((sum, one) => sum + one.people, 0))}` : seen ? view.kindOf(there) : there.real ? "Known from the Earth" : "Not visited yet";
      return { x, y, r: r + 6, name: there.name, about, wide: Math.max(widthOf(there.name, 14, 700), widthOf(about, 12.5, 600)), high: 34, must: true, gold: here.length > 0 };
    });
    const boxes = []; for (const one of view.fleets.filter((each) => !each.flying && each.from === view.star)) { const row = rows.find(({ key }) => key === one.place) || rows[0], n = boxes.length; if (n < 6 && row) boxes.push(put(one, spot.x + row.x + 46 + (n % 2) * 40, spot.y + row.y - 44 - n * 20, 14, short ? 34 : 52, 0.35)); }
    namesPlaced(labels, boxes, mid.box).forEach((seat, n) => { const one = labels[n], align = seat.side < 0 ? "right" : seat.side > 0 ? "left" : "center", x = seat.side < 0 ? seat.left + one.wide : seat.side > 0 ? seat.left : seat.left + one.wide / 2; write(one.name, x, seat.top + 9, { size: 14, bold: 700, colour: one.gold ? "#f0cd8b" : "#f4f1ea", align, alpha }); write(one.about, x, seat.top + 26, { size: 12.5, align, alpha }); });
  };

  // --- Its clock: only while something moves -------------------------------------------------------------------------------------------------------------
  const moves = () => Object.keys(aim).some((key) => Math.abs(aim[key] - cam[key]) > (key === "zoom" ? 0.002 * cam.zoom : 0.0006));
  const alive = () => ships && !still() && view?.fleets.length > 0;
  const tick = (now) => {
    frame = 0; if (gone) return; const step = Math.min(60, now - last), going = moves(); last = now; clock += step;
    if (going) { const by = still() ? 1 : 1 - Math.exp(-step / 170); for (const key in aim) cam[key] = key === "zoom" ? Math.exp(Math.log(cam.zoom) + Math.log(aim.zoom / cam.zoom) * by) : cam[key] + (aim[key] - cam[key]) * by; if (!moves()) cam = { ...aim }; }
    if (view) draw();
    if (moves()) frame = requestAnimationFrame(tick); else if (alive()) { frame = -1; window.setTimeout(() => { frame = 0; if (!gone) { last = performance.now() - 40; frame = requestAnimationFrame(tick); } }, 50); }
  };
  const wake = () => { if (!frame && !gone) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  // --- His hands -------------------------------------------------------------------------------------------------------------------------------------------
  const spotIn = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  const hitAt = (x, y) => { let best = null, least = Infinity; for (const one of hits) { const d = Math.hypot(one.x - x, one.y - y), weigh = d - (one.world ? 10 : one.fleet ? 4 : 0); if (d <= one.r && weigh < least) { best = one; least = weigh; } } return best; };
  let held = null;
  const down = (event) => { if (event.button) return; canvas.setPointerCapture?.(event.pointerId); const [x, y] = spotIn(event); held = { x, y, turn: aim.turn, tilt: aim.tilt, moved: false }; };
  const drag = (event) => {
    const [x, y] = spotIn(event);
    if (held) { const dx = x - held.x, dy = y - held.y; if (!held.moved && Math.hypot(dx, dy) < 5) return; held.moved = true; canvas.style.cursor = "grabbing"; aim.turn = held.turn - dx * 0.0045; aim.tilt = clamp(held.tilt + dy * 0.003, 0.16, 1.35); cam.turn = aim.turn; cam.tilt = aim.tilt; wake(); return; }
    const hit = hitAt(x, y), was = hover; hover = hit; canvas.style.cursor = hit ? "pointer" : "grab"; if (was?.star !== hit?.star || was?.world !== hit?.world || was?.fleet !== hit?.fleet) wake();
  };
  const up = (event) => { const was = held; held = null; canvas.style.cursor = "grab"; if (!was || was.moved) return; const hit = hitAt(...spotIn(event)); onPick({ star: hit?.star || (hit?.fleet ? view.star : ""), world: hit?.world || "", fleet: hit?.fleet || "" }); };
  const leave = () => { held = null; if (hover) { hover = null; wake(); } };
  // Closer by the wheel is closer to the star under the pointer; closer still, and it is as if he had pressed it.
  const nearer = (by, x, y) => {
    const now = clamp(aim.zoom * by, 0.6, NEAREST), star = view?.star;
    if (by > 1 && (!star || star === "sun")) { let best = null, least = 240; for (const one of hits) if (one.star && !one.world) { const d = Math.hypot(one.x - x, one.y - y); if (d < least) { best = one.star; least = d; } } if (best) { const spot = spotOf(best), part = 1 - 1 / by; for (const key of ["x", "y", "z"]) aim[key] += (spot[key] - aim[key]) * Math.min(1, part * 1.7); if (now > 6) { onNear(best); return; } } }
    else if (by < 1 && now < CLOSE * 0.6 && star && star !== "sun") { onNear(""); return; }
    aim.zoom = now; if (now <= 1) Object.assign(aim, { x: 0, y: 0, z: 0 }); wake();
  };
  const wheel = (event) => { event.preventDefault(); nearer(Math.exp(clamp(-event.deltaY * (event.deltaMode === 1 ? 33 : 1), -400, 400) * 0.0016), ...spotIn(event)); };
  const on = { pointerdown: down, pointermove: drag, pointerup: up, pointercancel: leave, pointerleave: leave, wheel };
  for (const [name, act] of Object.entries(on)) canvas.addEventListener(name, act, name === "wheel" ? { passive: false } : undefined);
  canvas.style.cursor = "grab";

  return {
    resize: (w, h, dpr) => { width = w; height = h; ratio = dpr; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); balls.clear(); wake(); },
    // A star picked comes to the middle, close; with none, all of them again.
    show: (next) => { const was = view?.star || "", alone = isFar(next.star); KEYS = starsShown(next.his, next.star); view = { ...next, fleets: next.fleets.filter((one) => KEYS.includes(one.from) && (!one.flying || KEYS.includes(one.to))) }; if (alone && next.star !== was) cam = { ...cam, x: 0, y: 0, z: 0, zoom: CLOSE * 0.4 }; if (next.star !== was || !was) { const near = next.star && next.star !== "sun"; if (near) Object.assign(aim, spotOf(next.star), { zoom: CLOSE }); else if (was && was !== "sun") Object.assign(aim, { x: 0, y: 0, z: 0, tilt: TILT, zoom: 1 }); } wake(); },
    fly: (maker) => { ships = maker; wake(); }, again: wake,
    zoom: (by) => { const { x, y } = middle(); nearer(by, x, y); }, turn: (by) => { aim.turn += by; wake(); }, whole: () => { Object.assign(aim, { x: 0, y: 0, z: 0, turn: Math.round(aim.turn / TAU) * TAU, tilt: TILT, zoom: 1 }); wake(); },
    destroy: () => { gone = true; if (frame > 0) cancelAnimationFrame(frame); for (const [name, act] of Object.entries(on)) canvas.removeEventListener(name, act); },
  };
};
