/*! Open Historia — the planets, with his ships on their way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A view of the planets where he sees his ships on their way and presses a planet to go there" (the space job, 2026-12-24). Everything stands where
// it really is on the game's day (runtime/space/orbits.js), seen from a little above. The far planets are so far that, drawn to one scale, the near
// ones would all be inside the Sun: so how far out a thing is drawn grows more slowly the further it is (farOf). The ships are on the roads they
// really take. Pressed, a planet comes close: its moons, what he has circling it, and the lights of his bases.
//
// One canvas, plain 2D, drawn again only as something moves; each planet a ball from globes.js, made small first and fine once it is near. One he can walk
// on is, close up, the very world he may one day make green (`view.close`, world/nearWorld.js): he turns it by dragging and comes nearer with the wheel.
import { addGameDays, diffGameDays } from "../../runtime/gameDates.js";
import { moonAngle, planetAt, ringOf, roadOf, shipAt } from "../../runtime/space/orbits.js";
import { ABOVE, AIR, LEAN, TURNS, ballOf, glowOf, skinOf, spotOn } from "./globes.js";
import { drawFleet, inkOf } from "./ships/drawFleet.js";
import { fewOf, inFormation, onRoad, seatOn, shareOn, wayOf } from "./ships/formation.js";
import { drawComet, drawMirrors } from "./world/around.js";
import { createNearWorld } from "./world/nearWorld.js";

const TAU = Math.PI * 2, FLAT = 0.58, INK = "191,197,203", GOLD = "214,165,75", FONT = "Figtree, system-ui, sans-serif";
export const farOf = (r) => Math.log(1 + r / 0.2);
const ON = Object.freeze(["mercury", "venus", "earth", "mars", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"]);
// How large each is drawn from far off, and its moons: [skin, how far out in its own size, how large, how quickly round, name].
const BIG = Object.freeze({ sun: 18, mercury: 5, venus: 8, earth: 8.6, moon: 2.35, mars: 6.6, ceres: 3, jupiter: 17, saturn: 13, uranus: 11, neptune: 11, pluto: 4 });
const MOONS = Object.freeze({
  mars: [["callisto", 1.7, 0.035, 9, "Phobos"], ["callisto", 2.4, 0.026, 21, "Deimos"]],
  jupiter: [["io", 1.62, 0.05, 11, "Io"], ["europa", 2.02, 0.044, 17, "Europa"], ["ganymede", 2.5, 0.07, 27, "Ganymede"], ["callisto", 3.05, 0.065, 41, "Callisto"]],
  saturn: [["ice", 2.55, 0.03, 15, "Enceladus"], ["titan", 3.05, 0.085, 36, "Titan"]],
  uranus: [["ice", 1.9, 0.036, 16, "Miranda"], ["callisto", 2.6, 0.062, 30, "Titania"]],
  neptune: [["triton", 2.2, 0.085, -24, "Triton"]],
  pluto: [["ganymede", 1.95, 0.5, 26, "Charon"]],
});
const SEEN = Object.freeze({ jupiter: "Callisto", saturn: "Titan", uranus: "Titania", neptune: "Triton" });
// Those that are: larger than the rest when he comes near. (Of the giants it is a moon that is, and has a page of its own.)
export const WALKED = new Set(["mercury", "venus", "moon", "mars", "ceres", "pluto"]);
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// How long a fleet takes to come in or set off, close up, in milliseconds.
const ARRIVES = 1900, LEAVES = 2400;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const sheet = (w, h) => { const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h; return canvas; };
const painted = ({ size, data }) => { const canvas = sheet(size, size); canvas.getContext("2d").putImageData(new ImageData(data, size, size), 0, 0); return canvas; };

// `canvas` and what to call when something is pressed: onPick({ place } | { craft }), and once the one he is near stands as it really is: onClose(place). `room()`: what covers each side, [top, right, bottom, left]. `still()`: Reduce motion.
export const createSky = (canvas, { onPick = () => {}, onHover = () => {}, onGone = () => {}, onClose = () => {}, room = () => [0, 0, 0, 0], still = () => false } = {}) => {
  const g = canvas.getContext("2d");
  let view = { date: "2017-01-01", part: 0, craft: [], supplies: [], bases: [], satellites: [], stations: [], vault: null, others: [], fleets: [], towns: [], close: null, plan: null, place: "", pick: "" };
  let width = 1, height = 1, ratio = 1, frame = 0, last = 0, clock = 0, gone = false, move = null, cam = null, lapse = null, dirty = true, hits = [], hover = "", drawnAt = 0, ships = null, pose = null;
  // How he has turned it, and how near he is; the ball itself as it was last drawn, to be taken hold of.
  let turn = { lon: 0, tilt: ABOVE, near: 1 }, disc = null, held = null, since = 0;
  const nearWorld = createNearWorld({ onReady: (place) => { since = clock; again(); onClose(place); } });
  const skins = new Map(), making = [], balls = new Map(), sprites = new Map();

  // --- Skins: a small one of each at once, a fine one when it is near, a few rows of it at a time ------------------------------------------------
  let land = null;
  const smallOf = (key) => { if (!skins.has(key)) skins.set(key, { small: skinOf(key, { w: 128, h: 64, land: land?.small }) }); return skins.get(key); };
  const fineOf = (key) => { const one = smallOf(key); if (!one.fine && !one.begun && !(key === "earth" && !land && land !== false)) { one.begun = { key, row: 0, skin: { w: 512, h: 256, data: new Uint8ClampedArray(512 * 256 * 3) } }; making.push(one); } return one.fine || one.small; };
  const makeSome = (ms) => { const until = performance.now() + ms; while (making.length && performance.now() < until) { const one = making.at(-1), { key, skin } = one.begun; skinOf(key, { land: land?.fine, given: skin, row: one.begun.row, end: one.begun.row + 4 }); one.begun.row += 4; if (one.begun.row >= 256) { one.fine = skin; one.begun = null; making.pop(); for (const at of [...balls.keys()]) if (at.startsWith(`${key}:`)) balls.delete(at); dirty = true; } } };
  // One ball, kept for as long as it would look the same.
  const ball = (key, r, sun, spin) => {
    const size = r < 5 ? Math.max(1, Math.round(r * 2) / 2) : Math.round(r), turn = Math.round((((spin % 1) + 1) % 1) * (size < 20 ? 60 : 900)), light = sun.map((one) => Math.round(one * 14) / 14), id = `${key}:${size}:${turn}:${light.join()}`, slot = `${key}:${size}`;
    const had = balls.get(slot);
    if (had?.id === id) return had;
    const made = ballOf(size * ratio > 26 ? fineOf(key) : smallOf(key).small, size * ratio, { sun: light, spin: turn / (size < 20 ? 60 : 900), lean: LEAN[key] || 0, air: skins.get(key)?.rim ?? AIR[key] ?? null }, had?.data);
    const picture = had && had.canvas.width === made.size ? had.canvas : sheet(made.size, made.size); picture.getContext("2d").putImageData(new ImageData(made.data, made.size, made.size), 0, 0);
    const kept = { id, canvas: picture, data: made.data, size: made.size / ratio };
    if (balls.size > 48) balls.delete(balls.keys().next().value);
    balls.set(slot, kept);
    return kept;
  };
  // (Larger than this it is the same ball drawn bigger: it has nothing finer in it, and a new one for every turn of it would take too long.)
  const putBall = (key, x, y, r, sun, spin, alpha = 1) => { if (r < 0.4 || alpha <= 0.01 || x + r < -20 || y + r < -20 || x - r > width + 20 || y - r > height + 20) return; const most = move ? 150 : 300, one = ball(key, Math.min(r, most), sun, r > most ? Math.round(spin * 60) / 60 : spin), size = one.size * Math.max(1, r / most); g.globalAlpha = alpha; g.drawImage(one.canvas, x - size / 2, y - size / 2, size, size); g.globalAlpha = 1; };
  // The one he is near, as it really is, over its plain ball until it stands.
  const putWorld = (key, spot, r, sun, spin, alpha = 1) => {
    const what = view.close?.place === key && !view.plan ? view.close : null; if (!what || !nearWorld.ready(key)) { putBall(key, spot.x, spot.y, r, sun, spin, alpha); return; }
    const part = still() ? 1 : Math.min(1, (clock - since) / 600), lean = ((LEAN[key] || 0) * Math.PI) / 180, c = Math.cos(lean), s = Math.sin(lean), t = still() ? 0 : clock / 1000; if (part < 1) putBall(key, spot.x, spot.y, r, sun, spin, alpha);
    const made = nearWorld.picture(key, what.bars, r * ratio, { lon: spin * TAU, tilt: turn.tilt, sun: [sun[0] * c + sun[1] * s, sun[1] * c - sun[0] * s, sun[2]], drift: t * 0.0012, towns: what.lights }); if (!made) { putBall(key, spot.x, spot.y, r, sun, spin, alpha); return; }
    const half = made.half * r; g.save(); g.translate(spot.x, spot.y); g.rotate(-lean); g.globalAlpha = alpha * part; g.drawImage(made.canvas, 0, 0, made.side, made.side, -half, -half, half * 2, half * 2); g.restore();
    if (!what.mirrors && !what.comets) return;
    g.save(); g.translate(spot.x, spot.y); if (what.mirrors) drawMirrors(g, r, t, 1); if (what.comets && !still()) drawComet(g, r, t, 1); g.restore();
  };
  const glow = (id, size, rgb, how) => { if (!sprites.has(id)) sprites.set(id, painted(glowOf(size, rgb, how))); return sprites.get(id); };
  const putGlow = (id, x, y, r, rgb, how, alpha = 1) => { g.globalAlpha = alpha; g.drawImage(glow(id, 256, rgb, how), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

  // --- Where things are ------------------------------------------------------------------------------------------------------------------------------
  const time = () => (lapse ? { date: addGameDays(view.date, Math.floor(-lapse.back)), part: ((-lapse.back % 1) + 1) % 1 } : { date: view.date, part: view.part });
  const flatOf = ({ r, angle }) => { const far = farOf(r); return { x: far * Math.cos(angle), y: -far * Math.sin(angle) }; };
  const planet = (key, { date, part }) => flatOf(planetAt(key, date, part));
  // (The Moon as far from the Earth as shows them both, whatever the size of the window: some two and a half of the Earth's own size.)
  const MOON_OUT = 2.45;
  const bodyAt = (key, now, z = zoomOf(key === "moon" ? "moon" : "")) => { if (key !== "moon") return key === "orbit" || !key ? (key ? planet("earth", now) : { x: 0, y: 0 }) : planet(key, now); const earth = planet("earth", now), angle = moonAngle(now.date, now.part), out = (MOON_OUT * sizeOf("earth", z)) / z; return { x: earth.x + out * Math.cos(angle), y: earth.y - out * Math.sin(angle) }; };
  const middle = () => { const [top, right, bottom, left] = room(); return { x: left + (width - left - right) / 2, y: top + (height - top - bottom) / 2, w: width - left - right, h: height - top - bottom }; };
  const wide = () => { const { w, h } = middle(), out = farOf(view.craft.length || view.plan ? Math.max(30, ...ON.map((key) => (key === "pluto" ? 0 : 0))) : 30); return Math.min((w * 0.47) / out, (h * 0.47) / (out * FLAT)); };
  const GROWS = 0.8, near = () => { const { w, h } = middle(); return Math.min(w * 0.24, h * 0.27, 210); }, nearest = (key) => { const { w, h } = middle(); return WALKED.has(key) ? Math.max(near(), Math.min(w * 0.2, h * 0.36, 420)) : near(); };
  const sizeOf = (key, z) => BIG[key] * Math.min(1, Math.max(0.62, wide() / 78)) * (z / wide()) ** GROWS;
  const zoomOf = (key) => { if (!key) return wide(); const of = key === "orbit" ? "earth" : key; return wide() * (nearest(of) * ({ earth: 0.92, saturn: 0.72, jupiter: 0.86, ceres: 0.8, pluto: 0.8 }[of] || 1) / sizeOf(of, wide())) ** (1 / GROWS); };
  // With one of his fleets picked where it stands, the planet comes closer and lower, and the fleet flies over it. `pose`: it coming in, or setting off.
  const portOf = (fleet) => (fleet && !fleet.flying ? (fleet.at === "earth" ? "orbit" : fleet.at) : ""), led = () => (pose?.leaves ? pose.fleet : view.place && !view.plan ? view.fleets.find((one) => one.id === view.pick && portOf(one) === view.place) : null) || null;
  const seat = (key, now) => { const body = bodyAt(key, now), z = zoomOf(key) * (key && key === view.place && !view.plan && WALKED.has(key) ? turn.near ** (1 / GROWS) : 1); if (!key || key !== view.place || !led()) return { ...body, z }; const low = z * 3.1; return { x: body.x, y: body.y - (sizeOf(key === "orbit" ? "earth" : key, low) * 0.98) / (low * FLAT), z: low }; };
  const between = (a, b, t) => { const z = Math.exp(Math.log(a.z) * (1 - t) + Math.log(b.z) * t), off = 1 - t; const x = (a.x - b.x) * a.z * off, y = (a.y - b.y) * a.z * off; return { x: b.x + x / z, y: b.y + y / z, z }; };
  const aim = (now) => {
    const to = seat(view.plan ? "" : view.place, now);
    if (!move) return to;
    const t = ease(Math.min(1, (clock - move.at) / move.ms));
    if (move.from.key && view.place && move.from.key !== view.place && !(["orbit", "moon"].includes(move.from.key) && ["orbit", "moon"].includes(view.place))) { const out = seat("", now), from = seat(move.from.key, now), low = { ...between(from, out, 0.8) }; return t < 0.5 ? between(from, low, ease(t * 2)) : between(low, to, ease(t * 2 - 1)); }
    return between(move.from.key === undefined ? move.from : seat(move.from.key, now), to, t);
  };

  // --- Drawing ----------------------------------------------------------------------------------------------------------------------------------------------
  let boxes = [];
  const say = (text, x, y, { size = 12, colour = `rgba(${INK},.9)`, bold = 600, align = "center", alpha = 1, must = false } = {}) => {
    g.font = `${bold} ${size}px ${FONT}`; const w = g.measureText(text).width, box = [align === "center" ? x - w / 2 : align === "right" ? x - w : x, y - size * 0.7, w, size * 1.35];
    if (!must && boxes.some((one) => box[0] < one[0] + one[2] + 4 && one[0] < box[0] + box[2] + 4 && box[1] < one[1] + one[3] && one[1] < box[1] + box[3])) return false;
    boxes.push(box); g.globalAlpha = alpha; g.textAlign = align; g.textBaseline = "middle"; g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = "rgba(7,9,12,.85)"; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); g.globalAlpha = 1;
    return true;
  };
  const stars = () => { if (!sprites.has("stars")) { const one = sheet(1400, 900), c = one.getContext("2d"); for (let n = 0; n < 900; n += 1) { const band = hash(n + 9000) < 0.45, x = hash(n) * 1400, y = band ? 250 + x * 0.28 + (hash(n + 300) + hash(n + 700) + hash(n + 1100) - 1.5) * 190 : hash(n + 500) * 900, b = hash(n + 40) ** 7; c.fillStyle = `rgba(${["236,240,248", "250,236,214", "214,226,250"][n % 3]},${(0.12 + b * 0.75).toFixed(2)})`; c.beginPath(); c.arc(x, y, 0.45 + b * 1.1, 0, TAU); c.fill(); } sprites.set("stars", one); } return sprites.get("stars"); };
  const line = (points, { colour, width: w = 1, dash = null }) => { g.beginPath(); points.forEach((p, n) => (n ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokeStyle = colour; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  const rings = new Map();
  const dot = (x, y, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  // One of his: a small gold light, and a ring round the one he has picked.
  const his = (x, y, r, { alpha = 1, picked = false } = {}) => { putGlow("his", x, y, r * 5, [236, 186, 98], { fall: 2.4, strength: 0.75 }, alpha); g.globalAlpha = alpha; dot(x, y, r, "#fff3da"); g.globalAlpha = 1; if (picked) { g.strokeStyle = `rgba(${GOLD},1)`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.stroke(); } };

  const draw = () => {
    const now = time(); cam = aim(now);
    const mid = middle(), at = (p) => ({ x: mid.x + (p.x - cam.x) * cam.z, y: mid.y + (p.y - cam.y) * cam.z * FLAT }), away = Math.max(0, Math.min(1, 1 - Math.log(cam.z / wide()) / Math.log(5))), close = 1 - away, small = width < 620;
    hits = []; boxes = []; disc = null;
    g.setTransform(ratio, 0, 0, ratio, 0, 0); g.globalAlpha = 1; g.fillStyle = "#07090c"; g.fillRect(0, 0, width, height);
    const cover = Math.max(width / 1400, height / 900) * 1.08; g.globalAlpha = 0.9; g.drawImage(stars(), mid.x * 0.06 - 40 - cam.x * 7, -20 - cam.y * 7, 1400 * cover, 900 * cover); g.globalAlpha = 1;
    // The Sun, and each planet's path.
    const sun = at({ x: 0, y: 0 });
    if (away > 0) {
      for (const key of ON) { if (!rings.has(key)) rings.set(key, ringOf(key, 150).map(flatOf)); const mine = view.place === key || hover === key || (view.plan && view.plan.to === key); line(rings.get(key).map(at), { colour: mine ? `rgba(${GOLD},${0.5 * away})` : `rgba(${INK},${(key === "ceres" ? 0.07 : 0.17) * away})`, width: 1 }); }
      // The belt: small stones between Mars and Jupiter, going round as they do.
      for (let n = 0; n < (small ? 120 : 300); n += 1) { const r = 2.15 + (hash(n) + hash(n + 50)) * 0.58, angle = hash(n + 99) * TAU + (diffGameDays("2000-01-01", now.date) + now.part) * (TAU / (365.25 * r ** 1.5)), p = at(flatOf({ r, angle })); dot(p.x, p.y, 0.45 + hash(n + 7) * 0.5, `rgba(176,166,150,${(0.2 + hash(n + 3) * 0.3) * away})`); }
      const r = BIG.sun * Math.min(1, Math.max(0.62, wide() / 78));
      putGlow("sun", sun.x, sun.y, r * 6.5, [255, 206, 128], { fall: 3.1, strength: 0.62 }, away); putGlow("core", sun.x, sun.y, r * 1.55, [255, 244, 214], { heart: 0.6, fall: 1.3 }, away);
    }
    // The roads of his ships: gone, and still to go.
    const roadPoints = (trip) => roadOf(trip, 480).filter((p, n, all) => { const last = all.kept ?? null, x = p.x - (last?.x ?? 9e9), y = p.y - (last?.y ?? 9e9); if (n && n < all.length - 1 && Math.hypot(x, y) < 0.05 * Math.max(0.6, Math.hypot(p.x, p.y))) return false; all.kept = p; return true; }).map((p) => ({ ...flatOf({ r: Math.hypot(p.x, p.y), angle: Math.atan2(p.y, p.x) }), share: p.share }));
    const roads = [...view.supplies.map((one) => ({ ...one, quiet: true })), ...view.craft].filter((one) => one.trip && !["moon", "orbit"].includes(one.trip.from) && !["moon", "orbit"].includes(one.trip.to));
    const shipSpot = (trip) => { const p = shipAt(trip, now.date, now.part); return p && { ...at(flatOf({ r: Math.hypot(p.x, p.y), angle: Math.atan2(p.y, p.x) })), share: p.share }; };
    for (const one of roads) { if (away <= 0) break; one.road ??= roadPoints(one.trip); const spot = shipSpot(one.trip), n = Math.max(1, one.road.findIndex((p) => p.share > spot.share)), road = one.road.map(at), strong = view.plan ? 0.22 : view.pick === one.id ? 1 : one.quiet ? 0.35 : 0.7; if (spot.share > 0) line([...road.slice(0, n), spot], { colour: `rgba(${GOLD},${0.85 * strong * away})`, width: one.quiet ? 1 : 1.6 }); line([spot, ...road.slice(n)], { colour: `rgba(${GOLD},${0.45 * strong * away})`, width: 1, dash: [3, 5] }); }
    if (view.plan && away > 0) {
      view.plan.road ??= roadPoints(view.plan);
      const road = view.plan.road.map(at), end = road.length - 1, run = still() ? 1 : Math.min(1, (clock - view.plan.at) / 1500), n = Math.max(1, Math.round(end * ease(run)));
      line(road.slice(0, n + 1), { colour: `rgba(${GOLD},${away})`, width: 2, dash: [6, 5] });
      if (run >= 1) { const p = road[Math.floor(((clock / 2600) % 1) * end)]; if (!still()) his(p.x, p.y, 1.8); }
    }
    // The planets, the furthest first.
    const focus = view.place === "orbit" ? "earth" : view.place, order = ON.map((key) => ({ key, p: planet(key, now) })).sort((a, b) => a.p.y - b.p.y);
    for (const { key, p } of order) {
      const alpha = key === focus ? 1 : focus === "moon" && key === "earth" ? Math.max(0, 1 - close / 0.4) : away; // (Close by the Moon the Earth is the small ball below, not both.)
      if (alpha <= 0) continue;
      const spot = at(p), r = sizeOf(key, cam.z), out = Math.hypot(p.x, p.y) || 1, light = sunOn(p, out, key === focus ? close : 0), spin = (still() ? 0 : (clock / 90000) * TURNS[key]) + (key === "earth" ? 0.02 : 0.1) + (key === focus ? turn.lon / TAU : 0), hers = view.bases.filter((one) => one.place === key);
      if (key === focus) nearby(key, spot, r, light, spin, close, now, false);
      if (key === "saturn") saturnRings(spot, r, alpha, false); if (key === "uranus" && r > 30) thinRing(spot, r, alpha, false);
      if (key === focus) { disc = { ...spot, r }; putWorld(key, spot, r, light, spin, alpha); } else putBall(key, spot.x, spot.y, r, light, spin, alpha);
      if (key === "saturn") saturnRings(spot, r, alpha, true); if (key === "uranus" && r > 30) thinRing(spot, r, alpha, true);
      if (key === focus) nearby(key, spot, r, light, spin, close, now, true);
      if (away > 0.05) {
        const waits = view.craft.filter((one) => one.at === key).length + hers.length;
        if (waits) his(spot.x + r * 0.8 + 3, spot.y - r * 0.8 - 2, 1.7, { alpha: away });
        hits.push({ x: spot.x, y: spot.y, r: Math.max(r + 5, small ? 15 : 13), place: key === "earth" ? "orbit" : key });
      }
    }
    // The Moon: beside the Earth from far off, and a world of its own close up.
    { const p = bodyAt("moon", now, cam.z), spot = at(p), r = sizeOf("moon", cam.z), out = Math.hypot(p.x, p.y) || 1, alpha = ["orbit", "moon"].includes(view.place) ? 1 : away, spin = view.place === "moon" ? turn.lon / TAU : 0;
      if (view.place === "moon" && close > 0.4) putBall("earth", mid.x - Math.min(mid.w * 0.36, near() * 1.75), mid.y - near() * 1.02, 21, [-0.6, 0.5, 0.62], clock / 90000, (close - 0.4) / 0.6);
      if (view.place === "moon") { disc = { ...spot, r }; putWorld("moon", spot, Math.max(0.9, r), sunOn(p, out, close), spin, alpha * (r < 2.4 ? 0.85 : 1)); } else putBall("moon", spot.x, spot.y, Math.max(0.9, r), sunOn(p, out, 0), spin, alpha * (r < 2.4 ? 0.85 : 1));
      if (view.place === "moon") { lights("moon", spot, r, spin, close); vaultMark("moon", spot, r, spin, close); } if (r > 9) hits.push({ x: spot.x, y: spot.y, r: r + 8, place: "moon" });
      if (view.place === "orbit" && close > 0.5) say("The Moon", spot.x, spot.y + r + 14, { alpha: (close - 0.5) * 2 }); }
    // His fleets: their roads, then the ships on them, the picked one last.
    const ranked = view.fleets.length ? [...view.fleets].sort((a, b) => Number(a.id === view.pick) - Number(b.id === view.pick)) : [];
    if (away > 0.05 && !view.plan) {
      const onWay = ranked.map((one) => { const share = onRoad(one.leg) ? shareOn(one.leg, now.date, now.part) : null; if (share === null) return null; one.way ??= wayOf(one.leg); const spot = (s) => { const p = one.way(s); return p && at(flatOf({ r: Math.hypot(p.x, p.y), angle: Math.atan2(p.y, p.x) })); }; return { one, share, spot, here: spot(share) }; }).filter((each) => each?.here);
      for (const { one, share, spot, here } of onWay) { const strong = (view.pick === one.id ? 1 : view.pick ? 0.35 : 0.75) * away, road = Array.from({ length: 41 }, (_, n) => n / 40), ink = inkOf(one.colour); line([...road.filter((s) => s < share).map(spot), here], { colour: `rgba(${ink},${0.55 * strong})`, width: 1.4 }); line([here, ...road.filter((s) => s > share).map(spot)], { colour: `rgba(${ink},${0.6 * strong})`, width: 1.2, dash: [2, 5] }); }
      const crowd = Math.max(0.6, Math.min(1, 1.25 - onWay.length / 40)), names = [], had = new Set();
      // (Those that set off from one place on one day are one ship and a name each, in rows on the side away from the Sun, until their roads part.)
      for (const first of onWay) {
        const row = had.has(first) || first.share > 0.04 ? [] : onWay.filter((each) => !had.has(each) && each.share <= 0.04 && Math.hypot(each.here.x - first.here.x, each.here.y - first.here.y) < 26);
        if (row.length > 1) for (const [n, each] of row.entries()) { each.row = n + 1; had.add(each); each.here = { x: first.here.x, y: first.here.y + (first.here.y < sun.y ? -1 : 1) * (22 + (n + 1) * (small ? 17 : 23)) }; }
      }
      for (const { one, share, spot, here, row } of onWay) {
        const picked = view.pick === one.id, ahead = spot(Math.min(1, share + 0.012)), back = spot(Math.max(0, share - 0.012)), way = Math.atan2(-(ahead.y - back.y) / FLAT, ahead.x - back.x) * 180 / Math.PI, long = (small ? 26 : Math.min(54, Math.max(34, width / 36))) * (row ? 0.75 : picked ? 1.25 : crowd), few = (one.few ??= fewOf(one.ships)).slice(0, row ? 1 : crowd < 0.8 && !picked ? 2 : 3);
        const box = drawFleet(g, ships, few, { x: here.x, y: here.y, way, long, ratio, seconds: still() ? null : clock / 1000, alpha: away });
        if (!box) his(here.x, here.y, 2.4, { alpha: away, picked });
        names.push({ one, here, box, row, long, picked });
        hits.push({ x: here.x, y: here.y, r: row ? 13 : Math.max(16, long * 0.7), fleet: one.id });
      }
      // Their names after all the ships, the picked one's first: under it, or over it where another is in the way.
      for (const { one, here, box, row, long, picked } of names.reverse()) {
        const look = { size: small ? 11 : 13, bold: 700, colour: `rgb(${inkOf(one.colour)})`, alpha: away, must: picked };
        if (row) { say(picked && !small ? `${one.name}: ${one.says}` : one.name, here.x + long * 0.9, here.y + 4, { ...look, align: "left" }); continue; }
        const under = box ? box[3] + 14 : here.y + 16, over = (box ? box[1] : here.y - 8) - (small ? 5 : 23), line = say(one.name, here.x, under, look) ? under : say(one.name, here.x, over, look) ? over : null;
        if (line !== null && !small) say(one.says, here.x, line + 18, { alpha: away * 0.9, must: picked });
      }
      // Those in port: one ship beside the planet, with its name, or how many they are.
      const ports = new Map(); for (const one of ranked) { if (shareOn(one.leg, now.date, now.part) !== null) continue; const key = one.at === "moon" ? "earth" : one.at; if (ports.has(key)) ports.get(key).push(one); else ports.set(key, [one]); }
      for (const [key, all] of ports) { if (!BIG[key]) continue; const spot = at(planet(key, now)), r = sizeOf(key, cam.z), one = all.at(-1), long = small ? 18 : 27, x = spot.x + r * 0.75 + long * 0.6, y = spot.y - r * 0.75 - 7; if (!drawFleet(g, ships, (one.few ??= fewOf(one.ships)).slice(0, 1), { x, y, way: 12, long, burn: 0, ratio, alpha: away })) his(x, y, 2, { alpha: away }); say(all.length > 1 ? `${all.length} fleets` : one.name, x + long * 0.75, y - 3, { align: "left", size: small ? 10.5 : 12, colour: `rgb(${inkOf(all.length > 1 ? "gold" : one.colour)})`, alpha: away }); }
    }
    if (close > 0.3) fleetsHere(focus, now, close, mid);
    // Where the journey he is thinking of begins and ends, and when: over the planets, and clear of one another.
    if (view.plan && away > 0) {
      const road = view.plan.road.map(at), done = still() || clock - view.plan.at >= 1500, ends = [[road[0], view.plan.leavesSaid, "earth"], ...(done ? [[road.at(-1), view.plan.arrivesSaid, view.plan.to]] : [])], beside = Math.hypot(road[0].x - road.at(-1).x, road[0].y - road.at(-1).y) < 70;
      ends.forEach(([spot, text, key], n) => { const r = sizeOf(key, cam.z), low = beside && n === 1; g.strokeStyle = `rgba(${GOLD},${away})`; g.lineWidth = 1.4; g.beginPath(); g.arc(spot.x, spot.y, r + 5, 0, TAU); g.stroke(); if (n) putBall(key, spot.x, spot.y, r, [0, 0.3, 1], 0.1, 0.55 * away); say(text, low ? spot.x - r - 12 : spot.x, low ? spot.y + 2 : spot.y - r - 15, { colour: "#f0cd8b", must: true, bold: 700, size: 13, align: low ? "right" : "center" }); });
    }
    // His ships, over everything.
    for (const one of roads) { const spot = shipSpot(one.trip); if (away <= 0.05 || view.plan || spot.share <= 0 || spot.share >= 1) continue; his(spot.x, spot.y, one.quiet ? 1.3 : 2.2, { alpha: away * (one.quiet ? 0.6 : 1), picked: view.pick === one.id }); if (!one.quiet) { hits.push({ x: spot.x, y: spot.y, r: 14, craft: one.id }); say(one.name, spot.x + 10, spot.y - 9, { align: "left", colour: "#f0cd8b", alpha: away, size: small ? 11 : 12 }); } }
    // Names, the ones that matter most first, each only where there is room.
    if (away > 0.35) for (const { key, p } of [...order].sort((a, b) => Number(b.key === hover) - Number(a.key === hover) || BIG[b.key] - BIG[a.key])) { const spot = at(p), r = sizeOf(key, cam.z); say(view.names?.[key] || key, spot.x, spot.y + r * (key === "saturn" ? 1.15 : 1) + 12, { size: small ? 10.5 : 12, alpha: (away - 0.35) / 0.65, colour: hover === key ? "#f4f1ea" : `rgba(${INK},.88)` }); }
  };

  // What is round the one he has pressed. `front`: what passes in front of it; else behind.
  const orbitPoint = (spot, out, r, turn, tilt = 0.3, node = 0) => { const x = Math.cos(turn) * out * r, y = Math.sin(turn) * out * r * tilt, c = Math.cos(node), s = Math.sin(node); return { x: spot.x + x * c - y * s, y: spot.y + x * s + y * c, front: Math.sin(turn) > 0 }; };
  const nearby = (key, spot, r, light, spin, close, now, front) => {
    if (close < 0.25) return;
    const fade = Math.min(1, (close - 0.25) / 0.6), run = still() ? 0 : clock / 1000;
    for (const [skin, out, size, days, name] of MOONS[key] || []) { const p = orbitPoint(spot, out, r, 1.1 + out * 2.3 + (run * TAU) / (days * 9), 0.24); if (p.front !== front) continue; if (front === false) { g.globalAlpha = 1; } const mr = size * r; putBall(skin, p.x, p.y, mr, light, 0.2, fade); const base = view.bases.some((one) => one.place === key) && SEEN[key] === name; if (base) his(p.x, p.y - mr * 0.3, 2, { alpha: fade }); say(name, p.x, p.y + mr + 11, { size: 11, alpha: fade * 0.9, colour: base ? "#f0cd8b" : `rgba(${INK},.8)` }); }
    if (key === "earth") {
      const many = Math.min(48, view.satellites.length);
      for (let n = 0; n < many; n += 1) {
        const one = view.satellites[n], tilt = 0.12 + hash(n + 3) * 0.55, node = (hash(n + 21) - 0.5) * 2.4, out = 1.09 + hash(n + 77) * 0.17, pace = 26 + hash(n + 5) * 16, turn = hash(n + 60) * TAU + (run * TAU) / pace, p = orbitPoint(spot, out, r, turn, tilt, node);
        if (!front && n < 9) { g.beginPath(); for (let s = 0; s <= 60; s += 1) { const q = orbitPoint(spot, out, r, (s / 60) * TAU, tilt, node); if (s) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); } g.strokeStyle = `rgba(${GOLD},${0.13 * fade})`; g.lineWidth = 1; g.stroke(); }
        if (p.front !== front) continue;
        const ahead = orbitPoint(spot, out, r, turn + 0.05, tilt, node); satellite(p.x, p.y, Math.atan2(ahead.y - p.y, ahead.x - p.x), Math.max(0.7, r / 170), fade, one.fresh && clock - one.fresh < 6000 ? (clock - one.fresh) / 6000 : null);
      }
      // (Those of others: plain, never pressed, and on the near side as the Earth opens.)
      view.others.forEach((one, n) => { const turn = n * 1.3 + 0.3 + (run * TAU) / 58, p = orbitPoint(spot, 1.22 + n * 0.05, r, turn, 0.42, 0.55); if (p.front !== front) return; g.save(); g.translate(p.x, p.y); g.rotate(-0.35); g.globalAlpha = fade; g.fillStyle = "#dfe4e8"; g.fillRect(-8, -1, 16, 2); g.fillRect(-8.5, -4.5, 3, 9); g.fillRect(5.5, -4.5, 3, 9); g.fillRect(-2, -2.5, 4, 5); g.restore(); g.globalAlpha = 1; say(one.name, p.x + 14, p.y - 9, { align: "left", colour: "#dfe4e8", alpha: fade }); });
      view.stations.forEach((one, n) => { const turn = n * 2 + 0.6 + (run * TAU) / 46, p = orbitPoint(spot, 1.34, r, turn, 0.34, -0.35); if (p.front !== front) return; station(p.x, p.y, Math.max(0.8, r / 150), fade); say(one.name, p.x + 18, p.y - 12, { align: "left", colour: "#f0cd8b", alpha: fade }); hits.push({ x: p.x, y: p.y, r: 18, base: one.id }); });
      for (const one of [...view.craft, ...view.supplies]) { if (!one.trip || ![one.trip.from, one.trip.to].includes("moon")) continue; const moon = bodyAt("moon", now, cam.z), earth = planet("earth", now), mx = spot.x + (moon.x - earth.x) * cam.z, my = spot.y + (moon.y - earth.y) * cam.z * FLAT, whole = Math.max(1, diffGameDays(one.trip.leaves, one.trip.arrives)), t = Math.max(0, Math.min(1, (diffGameDays(one.trip.leaves, now.date) + now.part) / whole)), k = one.trip.from === "moon" ? 1 - t : t; if (t <= 0 || t >= 1 || !front) continue; const bow = Math.sin(k * Math.PI) * r * 0.28; line([[0.1], [0.3], [0.5], [0.7], [0.9]].map(([s]) => ({ x: spot.x + (mx - spot.x) * s, y: spot.y + (my - spot.y) * s - Math.sin(s * Math.PI) * r * 0.28 })), { colour: `rgba(${GOLD},${0.4 * fade})`, dash: [3, 5] }); his(spot.x + (mx - spot.x) * k, spot.y + (my - spot.y) * k - bow, 2.4, { alpha: fade, picked: view.pick === one.id }); if (one.name) say(one.name, spot.x + (mx - spot.x) * k, spot.y + (my - spot.y) * k - bow - 14, { colour: "#f0cd8b", alpha: fade }); }
    } else if (front) lights(key, spot, r, spin, close);
    if (front) vaultMark(key, spot, r, spin, close);
    // His craft that have come here go round it.
    view.craft.filter((one) => one.at === key).forEach((one, n) => { const p = orbitPoint(spot, 1.22 + n * 0.09, r, n * 1.7 + (run * TAU) / 34, 0.36, 0.3 - n * 0.2); if (p.front !== front) return; satellite(p.x, p.y, 0.4, Math.max(0.8, r / 150), fade, null); say(one.name, p.x + 12, p.y - 11, { align: "left", colour: "#f0cd8b", alpha: fade }); hits.push({ x: p.x, y: p.y, r: 16, craft: one.id }); });
  };
  // Close up: the one he has picked in formation over the planet, or a few ships for each that is there, round it.
  const ROUND = [[-1.5, -0.95], [1.5, -1.05], [-1.7, 0.7], [1.72, 0.62], [0.05, -1.62]];
  const fleetsHere = (focus, now, close, mid) => {
    const one = led(), fade = Math.min(1, (close - 0.3) / 0.5), seconds = still() ? null : clock / 1000;
    if (one) {
      if (pose?.id !== one.id) pose = { id: one.id, at: clock, fleet: one };
      // (As large as lets all of it be seen, but for the last few of a big one, and in the middle.)
      const seats = (one.whole ??= inFormation(one.ships)), across = (one.across ??= seats.map((seat) => seatOn(seat, 7, 17).x)), low = Math.min(...across) - 0.7, high = Math.max(...across) + 0.7, long = Math.max(mid.w * 0.105, Math.min(mid.w * 0.24, mid.h * 0.3, 260, (mid.w * 0.94) / (high - low))), t = still() ? 1 : Math.min(1, (clock - pose.at) / (pose.leaves ? LEAVES : ARRIVES)), off = pose.leaves ? ease(t) * t : (1 - t) ** 3, way = 7, x = mid.x - long * (low + high) / 2 + (pose.leaves ? off * mid.w * 0.95 : -off * mid.w * 0.9), y = mid.y - long * 0.12 - (pose.leaves ? off * mid.h * 0.5 : -off * mid.h * 0.22), shrink = pose.leaves ? 1 - 0.75 * off : 1 - 0.45 * off;
      const box = drawFleet(g, ships, seats, { x, y, way, up: 17, nose: pose.leaves ? 9 : 3, long: long * shrink, burn: pose.leaves || t < 1 ? 1 : 0.34, seconds, ratio, alpha: fade * (pose.leaves ? 1 - Math.max(0, (t - 0.8) * 5) : 1) });
      if (!box) his(x, y, 4, { alpha: fade, picked: true }); hits.push({ x, y, r: long * 0.6, fleet: one.id });
      return;
    }
    if (pose && !pose.leaves) pose = null;
    const body = focus === "earth" ? "earth" : focus, here = view.fleets.filter((each) => !each.flying && each.at === body);
    if (!here.length) return;
    const spot = bodyAt(focus, now, cam.z), c = { x: mid.x + (spot.x - cam.x) * cam.z, y: mid.y + (spot.y - cam.y) * cam.z * FLAT }, r = sizeOf(focus, cam.z), long = Math.min(62, Math.max(26, r * 0.34));
    here.slice(0, ROUND.length).forEach((each, n) => { const [dx, dy] = ROUND[n], x = c.x + Math.max(-mid.w * 0.44, Math.min(mid.w * 0.44, dx * r)), y = c.y + Math.max(-mid.h * 0.43, Math.min(mid.h * 0.38, dy * r)), box = drawFleet(g, ships, (each.few ??= fewOf(each.ships)), { x, y, way: 10, up: 24, long, burn: 0.34, seconds, ratio, alpha: fade }); if (!box) his(x, y, 2.6, { alpha: fade }); const under = box ? box[3] + 13 : y + 16; say(each.name, x, under, { bold: 700, size: 13, colour: `rgb(${inkOf(each.colour)})`, alpha: fade, must: true }); say(each.says, x, under + 18, { alpha: fade * 0.9 }); hits.push({ x, y, r: Math.max(20, long * 0.9), fleet: each.id }); });
    if (here.length > ROUND.length) say(`and ${here.length - ROUND.length} more fleets`, c.x, c.y + r * 1.5, { alpha: fade, bold: 700 });
  };
  // Which way the light comes from: from the Sun, but never from quite behind, or what he has come to look at would be in the dark.
  const sunOn = (p, out, close) => [(-p.x / out) * (1 - close * 0.25), (p.y / out) * FLAT + close * 0.12, 0.78 - (p.y / out) * 0.22 + close * 0.12];
  // The lights of his bases, on the side that faces us. (One at a pole, as the plans for the Moon are, is drawn where it can be seen.)
  const lights = (key, spot, r, spin, close) => { if (SEEN[key] || close < 0.4) return; view.bases.filter((one) => one.place === key).forEach((one, n) => { const p = spotOn(one.lng ?? 20 + n * 34, Math.max(-58, Math.min(72, one.lat ?? 12)), { spin, lean: LEAN[key] || 0, tilt: turn.tilt }); if (!p.front) return; const x = spot.x + p.x * r, y = spot.y + p.y * r; his(x, y, 2.6, { alpha: close }); say(one.name, x + 11, y - 10, { align: "left", colour: "#f0cd8b", alpha: close, must: n < 3 }); hits.push({ x, y, r: 16, base: one.id }); });
    // (His towns are pressed as well, and the sea has its name.)
    for (const one of view.towns.filter((each) => each.place === key && Number.isFinite(each.lng))) { const p = spotOn(one.lng, one.lat, { spin, lean: LEAN[key] || 0, tilt: turn.tilt }); if (!p.front) continue; const x = spot.x + p.x * r, y = spot.y + p.y * r; his(x, y, 3, { alpha: close }); say(one.name, x + 11, y - 10, { align: "left", bold: 700, size: 13, colour: "#f4f1ea", alpha: close, must: true }); hits.push({ x, y, r: 18, colony: one.id }); }
    const sea = view.close?.place === key && view.close.bars.water > 0.2 && nearWorld.ready(key) ? view.close.sea : ""; if (sea) { const at = nearWorld.seaAt(), p = spotOn(at.lng, at.lat, { spin, lean: LEAN[key] || 0, tilt: turn.tilt }); if (p.front) say(sea, spot.x + p.x * r, spot.y + p.y * r, { size: 14, colour: "#d7ecf8", alpha: close }); }
  };
  // Where the Vault is, for him alone: a small gold square on its corner. (The Moon keeps one face to us, and it is on that one.)
  const vaultMark = (key, spot, r, spin, close) => { const { vault } = view; if (vault?.place !== key || close < 0.4) return; const p = spotOn(vault.lng, vault.lat, { spin, lean: LEAN[key] || 0, tilt: turn.tilt }); if (!p.front) return; const x = spot.x + p.x * r, y = spot.y + p.y * r; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.globalAlpha = close; g.fillStyle = "#0b0c0e"; g.fillRect(-6, -6, 12, 12); g.fillStyle = "#d6a54b"; g.fillRect(-4, -4, 8, 8); g.restore(); g.globalAlpha = 1; say("The Vault", x + 12, y - 9, { align: "left", colour: "#f0cd8b", alpha: close, must: true }); };
  const satellite = (x, y, angle, size, alpha, fresh) => {
    if (fresh !== null) for (const start of [0, 0.5]) { const t = (fresh * 3 + start) % 1; g.strokeStyle = `rgba(${GOLD},${(1 - t) * (1 - fresh)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5 + t * 30, 0, TAU); g.stroke(); }
    putGlow("his", x, y, 9 * size, [236, 186, 98], { fall: 2.4, strength: 0.75 }, alpha * 0.7); g.save(); g.translate(x, y); g.rotate(angle + Math.PI / 2); g.globalAlpha = alpha; g.fillStyle = "#6f94c4"; g.fillRect(-6 * size, -1.1 * size, 4.2 * size, 2.2 * size); g.fillRect(1.8 * size, -1.1 * size, 4.2 * size, 2.2 * size); g.fillStyle = "#fff3da"; g.fillRect(-1.4 * size, -1.6 * size, 2.8 * size, 3.2 * size); g.restore(); g.globalAlpha = 1;
  };
  const station = (x, y, size, alpha) => { putGlow("his", x, y, 20 * size, [236, 186, 98], { fall: 2.4, strength: 0.75 }, alpha * 0.8); g.save(); g.translate(x, y); g.rotate(-0.35); g.globalAlpha = alpha; g.fillStyle = "#6f94c4"; for (const side of [-1, 1]) for (const row of [-1, 1]) g.fillRect(side * 9 * size - 2.4 * size, row * 5.4 * size - 3.4 * size, 4.8 * size, 6.8 * size); g.fillStyle = "#dfe3e6"; g.fillRect(-11 * size, -0.8 * size, 22 * size, 1.6 * size); g.fillStyle = "#fff3da"; g.fillRect(-2.4 * size, -5 * size, 4.8 * size, 10 * size); g.restore(); g.globalAlpha = 1; };
  const RINGS = [[1.24, 1.5, "150,132,100", 0.34], [1.53, 1.93, "226,206,164", 0.82], [1.93, 1.96, "160,142,110", 0.55], [2.03, 2.26, "196,176,138", 0.66], [2.31, 2.34, "196,176,138", 0.35]];
  const saturnRings = (spot, r, alpha, front) => { g.save(); g.translate(spot.x, spot.y); g.rotate((LEAN.saturn * Math.PI) / 180 * 0.5); g.beginPath(); g.rect(-r * 3, front ? -0.6 : -r * 3, r * 6, r * 3 + 0.6); g.clip(); for (const [from, to, rgb, strong] of RINGS) for (let k = 0, steps = r > 30 ? Math.max(1, Math.round((to - from) * 22)) : 1; k < steps; k += 1) { const w = (to - from) / steps, out = (from + (k + 0.5) * w) * r; g.strokeStyle = `rgba(${rgb},${strong * alpha * (steps > 1 ? 0.72 + 0.28 * hash(k + from * 50) : 1)})`; g.lineWidth = Math.max(0.6, w * r + 0.4); g.beginPath(); g.ellipse(0, 0, out, out * 0.3, 0, 0, TAU); g.stroke(); } g.restore(); };
  const thinRing = (spot, r, alpha, front) => { g.save(); g.translate(spot.x, spot.y); g.rotate(1.28); g.beginPath(); g.rect(-r * 3, front ? 0 : -r * 3, r * 6, r * 3); g.clip(); for (const [out, w, a] of [[1.7, 1, 0.22], [1.86, 0.8, 0.16], [2.0, 1.8, 0.4]]) { g.strokeStyle = `rgba(190,206,210,${a * alpha})`; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, out * r, out * r * 0.26, 0, 0, TAU); g.stroke(); } g.restore(); };

  // --- Going -------------------------------------------------------------------------------------------------------------------------------------------------------
  const tick = (stamp) => {
    frame = 0;
    if (gone) return;
    const took = stamp - last, step = Math.min(60, took || 16); last = stamp; clock += step;
    const quiet = still();
    if (move && clock - move.at >= move.ms) move = null;
    if (pose?.leaves && clock - pose.at >= LEAVES) { move = { at: clock, ms: 1150, from: cam }; pose = null; onGone(); }
    const posing = Boolean(pose) && clock - pose.at < (pose.leaves ? LEAVES : ARRIVES);
    if (lapse) { const t = Math.min(1, (clock - lapse.at) / lapse.ms); lapse.back = lapse.days * (1 - ease(t)); if (t >= 1) lapse = null; }
    // (Its maps are only read once the view has come to rest: that takes a moment, and would be felt on the way.)
    if (!move && !lapse) void nearWorld.go(view.plan ? "" : view.close?.place || "");
    if (!move && nearWorld.ready(view.close?.place) && took > 0 && took < 1500) nearWorld.took(took);
    makeSome(move ? 5 : 12);
    // (Smooth while the view moves; a dozen times a second for what goes round; only when something has changed under Reduce motion.)
    if (dirty || move || lapse || posing || (view.plan && clock - view.plan.at < 1700) || (!quiet && stamp - drawnAt >= 70)) { dirty = false; drawnAt = stamp; draw(); }
    if (!quiet || move || lapse || posing || making.length || dirty) next();
  };
  const next = () => { if (!frame && !gone) frame = requestAnimationFrame(tick); };
  const again = () => { dirty = true; next(); };
  const hitAt = (x, y) => { let best = null, far = Infinity; for (const one of hits) { const d = Math.hypot(one.x - x, one.y - y), weigh = one.craft || one.base || one.fleet || one.colony ? d - 6 : d; if (d <= one.r && weigh < far) { best = one; far = weigh; } } return best; };
  const spotOf = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  // The one he is near is turned by dragging it: { x, y, lon, tilt }, and `moved` once it was more than a press.
  const onDisc = ([x, y]) => Boolean(disc) && !move && Math.hypot(x - disc.x, y - disc.y) <= disc.r, turns = () => WALKED.has(view.place) && !view.plan && !led();
  const down = (event) => { held = null; const at = spotOf(event); if (event.button || !turns() || !onDisc(at)) return; held = { x: at[0], y: at[1], lon: turn.lon, tilt: turn.tilt, moved: false }; canvas.setPointerCapture?.(event.pointerId); };
  const drag = (event) => {
    if (!held || !event.buttons || !disc) return; const [x, y] = spotOf(event), dx = x - held.x, dy = y - held.y; if (!held.moved && Math.hypot(dx, dy) < 5) return;
    held.moved = true; const lean = ((LEAN[view.place] || 0) * Math.PI) / 180, c = Math.cos(lean), s = Math.sin(lean); turn = { ...turn, lon: held.lon - (dx * c - dy * s) / disc.r, tilt: Math.max(-1.3, Math.min(1.3, held.tilt + (dx * s + dy * c) / disc.r)) }; again();
  };
  const wheel = (event) => { if (!turns() || !disc) return; event.preventDefault(); turn = { ...turn, near: Math.max(0.7, Math.min(2.6, turn.near * Math.exp(-event.deltaY * 0.0012))) }; again(); };
  const press = (event) => { if (held?.moved) { held = null; return; } const hit = hitAt(...spotOf(event)); if (!hit && onDisc(spotOf(event))) return; if (hit) onPick(hit.colony ? { colony: hit.colony } : hit.fleet ? { fleet: hit.fleet } : hit.craft ? { craft: hit.craft } : hit.base ? { base: hit.base } : { place: hit.place }); else if (!view.plan) onPick({ place: "" }); };
  const over = (event) => { const hit = event.type === "pointerleave" ? null : hitAt(...spotOf(event)), key = hit?.place === "orbit" ? "earth" : hit?.place || ""; canvas.style.cursor = hit ? "pointer" : event.type !== "pointerleave" && turns() && onDisc(spotOf(event)) ? "grab" : "default"; if (key !== hover) { hover = key; onHover(key); again(); } };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", drag); canvas.addEventListener("wheel", wheel, { passive: false }); canvas.addEventListener("click", press); canvas.addEventListener("pointermove", over); canvas.addEventListener("pointerleave", over);
  return {
    // What to show. `place`: the one pressed, "" for all of them; `plan`: a journey he is thinking of, { from, to, engine, leaves, arrives }.
    show: (what) => {
      const was = view, from = (was.plan ? "" : was.place), over = led(), old = new Set(was.satellites.map((one) => one.id));
      view = { ...view, ...what, satellites: (what.satellites || view.satellites).map((one) => (one.fresh === true ? { ...one, fresh: clock } : old.has(one.id) ? { ...one, fresh: was.satellites.find((each) => each.id === one.id).fresh } : one)), plan: what.plan ? { ...what.plan, at: was.plan && was.plan.leaves === what.plan.leaves && was.plan.to === what.plan.to && was.plan.engine === what.plan.engine ? was.plan.at : clock } : null };
      // (The fleet he is looking at has been sent off: it is seen to go before the view draws back.)
      if (over && !pose?.leaves && view.pick === over.id && view.place === was.place && view.fleets.find((one) => one.id === over.id)?.flying) { if (still()) window.setTimeout(onGone); else pose = { id: over.id, at: clock, fleet: over, leaves: true }; }
      if (view.place !== was.place) turn = { lon: 0, tilt: ABOVE, near: 1 };
      if (pose?.leaves && (view.pick !== pose.id || view.place !== was.place)) pose = null;
      const closer = led()?.id !== over?.id;
      if ((view.plan ? "" : view.place) !== from || (closer && !pose?.leaves)) move = still() ? null : { at: clock, ms: from && view.place && !view.plan ? 1700 : 1150, from: (move || closer) && cam ? cam : { key: from } };
      again();
    },
    // The days since he last looked, gone through again as it opens: everything goes to where it is now.
    lapse: (days) => { if (still() || !(days > 0)) return; lapse = { at: clock, ms: 1900, days, back: days }; again(); },
    land: (fine, small) => { land = fine ? { fine, small } : false; skins.delete("earth"); for (const at of [...balls.keys()]) if (at.startsWith("earth:")) balls.delete(at); again(); },
    // (A skin of its own for one: the pictures of the Moon and Mars, or a world as green as it is, with the colour of its rim.)
    wear: (key, skin, { rim = null, small = null } = {}) => { smallOf(key); skins.set(key, { ...skins.get(key), fine: skin, begun: null, rim, ...(small ? { small } : {}) }); for (let n = making.length - 1; n >= 0; n -= 1) if (making[n].begun?.key === key) making.splice(n, 1); for (const at of [...balls.keys()]) if (at.startsWith(`${key}:`)) balls.delete(at); again(); },
    resize: (w, h, r) => { width = w; height = h; ratio = r; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); balls.clear(); again(); },
    // The maker of ships' pictures (ships/pictures.js), once it is there.
    fly: (maker) => { ships = maker; again(); },
    again, hits: () => hits, busy: () => Boolean(move || lapse || making.length), near: () => nearWorld.ready(view.close?.place),
    // The four numbers of the one he is near, from one to the next, as it is seen to change.
    bars: (place, bars) => { if (view.close?.place === place) { view = { ...view, close: { ...view.close, bars } }; again(); } },
    destroy: () => { gone = true; cancelAnimationFrame(frame); nearWorld.destroy(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", drag); canvas.removeEventListener("wheel", wheel); canvas.removeEventListener("click", press); canvas.removeEventListener("pointermove", over); canvas.removeEventListener("pointerleave", over); balls.clear(); skins.clear(); sprites.clear(); },
  };
};
