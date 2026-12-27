/*! Open Historia — one zoom from the ground to the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a zoom feature when you can zoom from groud to space to then the sol then to galaxy" (HazePURPLEx, 2026-12-27). A TRIAL, not a part of the game yet.
// Four pictures lie on top of each other and are always looked at from the same spot, so that nothing jumps where one takes over from the next:
//   the galaxy (galaxy/view.js) · the stars, orbits and planets (sky.js) · the world he is at (world/globeGl.js) · its ground (ground/scene.js)
import { planetAt } from "../../../runtime/space/orbits.js";
import { PLACES } from "../../../runtime/space/places.js";
import { START } from "../../../runtime/space/age/green.js";
import { regionAt, REGIONS, sameDice, SUN } from "../../../runtime/space/age/galaxyShape.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";
import { worldsOf } from "../../../runtime/space/age/stars.js";
import { createGalaxyView } from "../galaxy/view.js";
import { AIR, skinOf } from "../globes.js";
import { pictureSkin } from "../skins.js";
import { createGlobe } from "../world/globeGl.js";
import { worldLook, barsNow } from "../world/worldLook.js";
import { loadMaps } from "../world/worldMaps.js";
import { worldSkin } from "../world/worldSkin.js";
import { C, CELL, HALF_LENS, NEARBY, NEAR_STARS, REACH, S, SYSTEM, THE_SUN, clamp, landing, ln, lowest, mix, seenAt, smooth, spotUnder, starsOfSquare, wholeWorld } from "./levels.js";
import { madeMaps, seedOf } from "./madeMaps.js";
import { LIGHT, createStars } from "./sky.js";

const AIRLESS = new Set(["mercury", "moon", "ceres", "pluto"]), GIANTS = { jupiter: 17, saturn: 14, uranus: 11, neptune: 11 };
const SIZES = { mercury: 5, venus: 8, earth: 8.8, mars: 6.8, ceres: 3.4, pluto: 3.8, ...GIANTS }, SPIN = { venus: -0.2, uranus: -1.2 };
const PLAIN = { mercury: [0.5, 0.46, 0.42], venus: [0.82, 0.68, 0.45], earth: [0.16, 0.3, 0.5], moon: [0.6, 0.58, 0.55], mars: [0.66, 0.36, 0.22], ceres: [0.42, 0.4, 0.38], jupiter: [0.8, 0.68, 0.54], saturn: [0.85, 0.75, 0.55], uranus: [0.65, 0.85, 0.87], neptune: [0.2, 0.36, 0.7], pluto: [0.65, 0.54, 0.45], rock: [0.5, 0.42, 0.34], lava: [0.45, 0.2, 0.1], ice: [0.8, 0.86, 0.9], sea: [0.14, 0.32, 0.46], green: [0.24, 0.4, 0.34] };
const TONES = [[1, 1, 1], [1.05, 0.9, 0.78], [0.82, 0.96, 1.08], [1.08, 0.82, 0.72], [0.86, 1.02, 0.84], [1, 0.94, 1.02]];
const EARTH = { air: 0.72, warmth: 0.94, water: 1, life: 0 };
const farOf = (r) => ln(1 + r / 0.2), LAST = farOf(41);

const ofSun = (date) => {
  const all = Object.keys(SIZES).map((key) => {
    const at = planetAt(key, date), r = Math.hypot(at.x, at.y), giant = key in GIANTS, name = key === "earth" ? "Earth" : (PLACES[key]?.name || key).replace(/^The asteroids$/, "Ceres");
    return { key, name, says: key === "earth" ? "Home. Every map you play on now is down there." : PLACES[key]?.says || "", kind: key, size: (SIZES[key] / 17) * 0.0013, out: REACH * farOf(r) / LAST, turn: Math.atan2(at.y, at.x), spin: SPIN[key] ?? 1, solid: !giant, earth: key === "earth", bars: key === "earth" ? EARTH : barsNow(START[key]), soil: key, plain: PLAIN[key], rim: (AIR[key] || [0, 0, 0]).map((v) => v / 255), airless: AIRLESS.has(key), rings: key === "saturn" ? [0.86, 0.76, 0.58] : null, lean: key === "saturn" ? 0.34 : key === "uranus" ? 1.2 : 0 };
  }), earth = all.find((one) => one.earth);
  all.push({ key: "moon", name: "The Moon", says: PLACES.moon?.says || "", kind: "moon", size: earth.size * 0.29, of: earth, off: earth.size * 4.6, turn: 3.6, spin: 0.1, solid: true, bars: barsNow(START.moon), soil: "moon", plain: PLAIN.moon, rim: [0, 0, 0], airless: true });
  return all;
};
const ofStar = (star) => {
  const rows = worldsOf(star), dice = sameDice(seedOf(star.key) + 5);
  return rows.map((row, n) => {
    const giant = row.kind === "giant", tone = TONES[Math.floor(dice() * TONES.length)], globe = row.globe, airless = row.bars[0] < 5;
    return { key: row.key, name: row.name, says: `${row.says} ${row.about}`, kind: row.kind, size: giant ? 0.0009 + 0.0005 * Math.min(1, row.heavy / 400) : 0.0003 + 0.0002 * Math.cbrt(row.heavy), out: REACH * (0.2 + 0.8 * ((n + 0.6) / rows.length) ** 0.9), turn: dice() * Math.PI * 2, spin: 0.5 + dice(), solid: !giant, bars: barsNow(row.bars), soil: row.soil, plain: giant ? PLAIN[globe].map((v, i) => v * tone[i]) : PLAIN[row.kind], globe, tone: giant ? tone : null,
      rim: giant ? AIR[globe].map((v) => v / 255) : airless ? [0, 0, 0] : row.kind === "lava" ? [0.7, 0.3, 0.12] : [0.4, 0.62, 0.95], airless, rings: giant && dice() < 0.55 ? [0.7 + 0.2 * dice(), 0.66 + 0.1 * dice(), 0.56] : null, lean: (dice() - 0.5) * 0.7 };
  });
};

export const createZoom = (box, { date = "2016-06-11", still = () => false, onTell = () => {}, earthMaps, earthGround = null, city = [], his = {}, covered = () => [] } = {}) => {
  const layer = (name) => { const one = document.createElement("canvas"); one.className = name; Object.assign(one.style, { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }); box.append(one); return one; };
  const under = layer("galaxy"), over = layer("stars"), ballOn = layer("globe"), low = document.createElement("div"), haze = document.createElement("div"), names = document.createElement("div");
  for (const one of [low, haze, names]) { Object.assign(one.style, { position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }); box.append(one); } low.style.opacity = 0; haze.style.opacity = 0; names.className = "names"; if (earthGround) { earthGround.style.display = "none"; low.append(earthGround); }
  const galaxy = createGalaxyView(under, { held: true }), sky = createStars(over), globe = createGlobe(ballOn);
  let W = 1, H = 1, R = 1, frame = 0, gone = false, last = 0, day = 0, lon = 0, tilt = 0.34, spun = 0, worn = "", pointer = null, target = null, fly = [], drift = null, told = "", rows = [], pace = [], hand = null;
  const now = { x: SUN.x, y: SUN.y, l: 0 }, off = { x: 0, y: 0 }, pan = { x: 0, y: 0 }; let aim = 0;
  let star = THE_SUN, worlds = ofSun(date), world = worlds.find((one) => one.earth), round = sky.build(worlds);
  const dl = { near: ln(80), pick: ln(0.6), whole: () => ln(galaxy.far()) };

  // --- What each world looks like: worked out a little at a time, the one he is going to first ------------------------------------------------
  const skins = new Map(), maps = new Map(); let jobs = [], busy = false;
  const cloudsOf = () => loadMaps("mars").then((all) => all.clouds);
  function* skinOfGiant(key) { const w = 640, h = 320, given = { w, h, data: new Uint8ClampedArray(w * h * 3) }; for (let row = 0; row < h; row += 4) { skinOf(key, { given, row, end: row + 4 }); yield; } return given; }
  function* plainSkin(key) { const w = 512, h = 256, given = { w, h, data: new Uint8ClampedArray(w * h * 3) }; for (let row = 0; row < h; row += 4) { skinOf(key, { given, row, end: row + 4, w, h }); yield; } return given; }
  const run = (work) => new Promise((done) => { jobs.push({ work, done }); });
  const someWork = (ms) => { const until = performance.now() + ms; while (jobs.length && performance.now() < until) { const next = jobs[0].work.next(); if (next.done) jobs.shift().done(next.value); } };
  const dress = async (one) => {
    if (one.earth) { const all = await earthMaps(await cloudsOf()); maps.set(one.key, all); return worldSkin(all, "earth", one.bars, 768, 384); }
    if (!one.solid) return run(skinOfGiant(one.globe || one.key));
    if (star.sun) { void loadMaps(one.key).then((all) => maps.set(one.key, all)); return one.key === "mars" || one.key === "moon" ? pictureSkin(one.key) : run(plainSkin(one.key)); }
    const made = await run(madeMaps(one)), all = { ...made, clouds: await cloudsOf() }; maps.set(one.key, all); await new Promise((r) => { setTimeout(r); }); return worldSkin(all, one.key, one.bars, 384, 192);
  };
  const dressAll = async () => {
    if (busy) return; busy = true;
    for (;;) { const it = round.find(({ one }) => one === world && !one.dressed) || round.find(({ one }) => !one.dressed); if (!it || gone) break; const mine = round; it.one.dressed = true; const skin = skins.get(it.one.key) || await dress(it.one).catch((error) => { console.warn(it.one.key, error); return null; }); if (skin) { skins.set(it.one.key, skin); if (mine === round) it.wear(skin); } }
    busy = false;
  };
  const arrive = (next) => { if (next.key === star.key) return; star = next; worlds = star.sun ? ofSun(date) : ofStar(star); world = null; worn = ""; jobs = []; busy = false; for (const key of [...maps.keys()]) if (key.startsWith("p:")) maps.delete(key); if (skins.size > 60) skins.clear(); round = sky.build(worlds); dropGround(); };

  // --- Where everything is ----------------------------------------------------------------------------------------------------------------------
  const spotOf = (one) => { if (!one) return star; const to = one.of ? spotOf(one.of) : star, r = one.of ? one.off : one.out; return { x: to.x + r * Math.cos(one.turn), y: to.y + r * Math.sin(one.turn) }; };
  const bottom = () => ln(world ? lowest(world.size) : 0.02);
  // The spot in the middle from `l` off, on the way to the star and the world he has chosen.
  // (In step with the distance, so that the world he goes to stays in the picture all the way.)
  const middle = (l) => {
    const far = Math.exp(l), out = smooth(ln(star.sun ? 26000 : 18000), dl.whole(), l), s = smooth(ln(0.12), ln(8), l); let x = star.x, y = star.y;
    if (world) { const to = spotOf(world), least = wholeWorld(world.size) * 1.3, w = 1 - clamp((far - least) / (SYSTEM * 0.8 - least), 0, 1); x += (to.x - x) * w; y += (to.y - y) * w; }
    x = mix(x, 0, out); y = mix(y, -2500, out); return { x: x + (off.x * s + pan.x) * far, y: y + (off.y * s + pan.y) * far };
  };
  const view = () => ({ x: now.x, y: now.y, far: Math.exp(now.l) });

  // --- The ground of the world he is over
  let ground = null, asked = "";
  const dropGround = () => { asked = ""; if (ground) { ground.own.destroy(); ground.canvas.remove(); ground = null; } };
  const wantGround = async (one) => {
    if (asked === one.key || one.earth) return; dropGround(); asked = one.key; const { createGround } = await import("../ground/scene.js"); if (asked !== one.key) return;
    const canvas = document.createElement("canvas"); Object.assign(canvas.style, { position: "absolute", inset: 0, width: "100%", height: "100%" }); low.append(canvas);
    const own = await createGround(canvas, { place: one.soil, seed: star.sun ? 0 : seedOf(one.key) % 977, still }); if (asked !== one.key || gone) { own.destroy(); canvas.remove(); return; }
    own.resize(W, H); own.show({ plots: one.key === "mars" ? city : [], bars: one.bars, towers: true }); ground = { key: one.key, own, canvas };
  };

  // --- What can be pressed, and what is under the pointer
  const starsNow = (v) => {
    const { far } = v, out = [], wide = far * HALF_LENS * 1.25 * Math.max(1, W / H), put = (one, seen, big) => { const dx = one.x - v.x, dy = one.y - v.y; if (Math.abs(dx) > wide * 1.7 || Math.abs(dy) > wide * 1.9 || seen < 0.01) return; const at = seenAt(v, W, H, one.x, one.y); if (at.deep < 0.1 || at.x < -60 || at.x > W + 60 || at.y < -60 || at.y > H + 60) return; out.push({ one, rx: dx / far, ry: dy / far, at, seen, size: big, tint: LIGHT[one.look] || LIGHT.yellow }); }, sizeOf = (one) => ({ red: 17, orange: 23, yellow: 29, white: 42 })[one.look] * clamp((60 / far) ** 0.22, 0.75, 1.9);
    if (far < 900) { const seen = smooth(ln(900), ln(90), ln(far)); put(THE_SUN, seen, sizeOf(THE_SUN)); for (const one of NEAR_STARS) put(one, seen, sizeOf(one)); }
    if (far < 110) { const seen = smooth(ln(110), ln(46), ln(far)), n = Math.ceil((wide * 1.35) / CELL), a = Math.floor(v.x / CELL), b = Math.floor(v.y / CELL); if (far > 0.5) for (let i = -n; i <= n; i += 1) for (let j = -n; j <= n; j += 1) for (const one of starsOfSquare(a + i, b + j)) put(one, seen, sizeOf(one)); }
    if (far < 15000) { const seen = smooth(ln(15000), ln(8000), ln(far)), near = new Set(); for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) { const one = regionAt(v.x + i * 3000, v.y + j * 3000); if (one) near.add(one.n); } for (const n of near) for (const one of starsIn(n)) put(farStar(one), seen, 26); }
    if (!out.some(({ one }) => one.key === star.key) && far < 900) put(star, 1, sizeOf(star)); return out;
  };
  const laid = new Map(), farStar = (one) => { if (!laid.has(one.key)) laid.set(one.key, { ...one, x: one.spot.x, y: one.spot.y, picked: true }); return laid.get(one.key); };
  const nearestStar = (px, py, l) => { const m = l === undefined ? view() : { ...middle(l), far: Math.exp(l) }; let best = null, least = Infinity; for (const row of starsNow(m)) { const d = Math.hypot(row.at.x - px, row.at.y - py); if (d < least) { least = d; best = row.one; } } return { one: best, d: least }; };
  const nearestWorld = (px, py) => { const v = view(); let best = null, least = Infinity; for (const one of worlds) { const to = spotOf(one), at = seenAt(v, W, H, to.x, to.y), d = Math.max(0, Math.hypot(at.x - px, at.y - py) - (one.size / v.far) * at.k); if (d < least) { least = d; best = one; } } return { one: best, d: least }; };

  // --- Going there --------------------------------------------------------------------------------------------------------------------------------
  const letGo = () => { fly = []; drift = null; };
  const by = (px, py, change) => {
    letGo(); const was = aim, wasFar = Math.exp(was); let next = clamp(was + change, bottom(), dl.whole()); const far = Math.exp(next);
    if (change < 0) {
      if (was > dl.near) { const m = middle(was), held = spotUnder({ ...m, far: wasFar }, W, H, px, py), k = far / wasFar, x = held.x + (m.x - held.x) * k, y = held.y + (m.y - held.y) * k; const one = nearestStar(px, py).one; if (next <= dl.near && one) { arrive(one); } else if (was > dl.near) roam(x, y); if (next <= dl.near) keep(x, y, next); else keep(x, y, next); }
      else if (was > dl.pick) { const { one } = nearestStar(px, py, was); if (one && one.key !== star.key && far > 0.8) { const m = middle(was); arrive(one); keep(m.x, m.y, was); } off.x *= 0.94; off.y *= 0.94; }
      else if (!world || was > ln(wholeWorld(world.size) * 2.6)) { const { one } = nearestWorld(px, py); if (one) world = one; }
      pan.x *= 0.8; pan.y *= 0.8;
    } else { off.x *= 0.95; off.y *= 0.95; pan.x *= 0.85; pan.y *= 0.85; if (next > ln(SYSTEM * 1.6)) world = null; }
    aim = clamp(next, bottom(), dl.whole()); if (still()) { now.l = aim; Object.assign(now, middle(aim)); }
  };
  // Holds the middle at a spot of the galaxy, whatever star is chosen.
  const keep = (x, y, l) => { off.x = off.y = pan.x = pan.y = 0; const m = middle(l), s = Math.max(0.05, smooth(ln(0.12), ln(8), l)), far = Math.exp(l); off.x = (x - m.x) / far / s; off.y = (y - m.y) / far / s; };
  // (High above, with no star chosen yet, the middle hangs on the star nearest to it, so that nothing pulls it back.)
  const roam = (x, y) => { const region = regionAt(x, y); if (!region) return; let best = star, least = Math.hypot(star.x - x, star.y - y); if (region.n === regionAt(SUN.x, SUN.y).n && Math.hypot(SUN.x - x, SUN.y - y) < least) { best = THE_SUN; } if (best.key !== star.key) arrive(best); };
  const go = (to) => {
    const next = to.star || star, l = to.l, m = view(); if (next.key !== star.key) { const apart = Math.hypot(next.x - star.x, next.y - star.y), high = Math.max(now.l, Math.min(ln(Math.max(NEARBY, apart * 1.15)), dl.whole())); fly = [{ l: high }, { star: next }, { world: to.world ?? null, l }]; }
    else { const other = to.world !== undefined && to.world !== world && world && now.l < ln(SYSTEM * 0.4); fly = [...(other ? [{ l: ln(SYSTEM * 0.62) }] : []), { ...(to.world !== undefined ? { world: to.world } : {}), l }]; }
    off.x = off.y = pan.x = pan.y = 0; const c = middle(now.l); drift = { x: m.x - c.x, y: m.y - c.y }; step();
  };
  const step = () => { const next = fly[0]; if (!next || next.begun) return; next.begun = true; const was = view(); if (next.star) arrive(next.star); if (next.world !== undefined) world = worlds.includes(next.world) ? next.world : next.world === "first" ? bestWorld() : null; const c = middle(now.l); drift = { x: was.x - c.x, y: was.y - c.y }; if (next.l !== undefined) aim = next.l === "world" ? ln(wholeWorld((world || worlds[0]).size)) : next.l; };
  const bestWorld = () => worlds.find((one) => one.earth) || worlds.find((one) => one.kind === "green") || worlds.find((one) => one.kind === "sea") || worlds.find((one) => one.solid) || worlds[0];

  // --- Names ----------------------------------------------------------------------------------------------------------------------------------------
  const tags = Array.from({ length: 34 }, () => { const one = document.createElement("span"); one.style.cssText = "position:absolute;left:0;top:0;white-space:nowrap;transition:none;will-change:transform,opacity"; names.append(one); return one; });
  const ringOn = document.createElement("i"); names.append(ringOn);
  // His routes: a line from place to place, on every map alike.
  const web = document.createElementNS("http://www.w3.org/2000/svg", "svg"); Object.assign(web.style, { position: "absolute", inset: 0, width: "100%", height: "100%" }); names.prepend(web);
  const roads = (his.routes || []).map((route) => { const one = document.createElementNS("http://www.w3.org/2000/svg", "path"); one.setAttribute("class", route.pirates ? "road pirates" : "road"); web.append(one); return { ...route, one }; });
  const placeOf = (kind, key) => { if (kind === "worlds") { const one = star.sun && worlds.find((w) => w.key === key); return one ? spotOf(one) : null; } if (kind === "stars") return key === "sun" ? THE_SUN : NEAR_STARS.find((s) => s.key === key); const one = REGIONS[key - 1]; return one && { x: one.x, y: one.y }; };
  const drawRoads = (v, l, list) => { const much = { worlds: smooth(ln(0.75), ln(0.2), l) * smooth(ln(0.012), ln(0.04), l), stars: smooth(ln(1.6), ln(5), l) * smooth(ln(420), ln(90), l), regions: smooth(ln(2600), ln(9000), l) }; for (const { one, kind, from, to, pirates } of roads) { const a = placeOf(kind, from), b = placeOf(kind, to), seen = a && b ? much[kind] : 0; one.style.opacity = seen; if (seen < 0.01) continue; const p = seenAt(v, W, H, a.x, a.y), q = seenAt(v, W, H, b.x, b.y), bx = (p.x + q.x) / 2 + (q.y - p.y) * 0.16, by_ = (p.y + q.y) / 2 - (q.x - p.x) * 0.16; if (p.deep < 0.15 || q.deep < 0.15) { one.style.opacity = 0; continue; } one.setAttribute("d", `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${bx.toFixed(1)} ${by_.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`); one.style.strokeDashoffset = still() ? 0 : -day * 14; if (pirates && Math.hypot(p.x - q.x, p.y - q.y) > 90) list.unshift({ name: "Pirates", x: (p.x + q.x) / 4 + bx / 2, y: (p.y + q.y) / 4 + by_ / 2 - 9, seen, red: true, must: true }); } };
  const small = (bars) => bars.map((v) => `<b class="${v < 0 ? "short" : "spare"}" style="height:${Math.round(4 + Math.abs(v) * 10)}px"></b>`).join("");
  let covers = [], seenOften = 0;
  const label = (list) => { const put = [...covers]; let n = 0; for (const one of list) { if (n >= tags.length) break; const wide = one.name.length * 7.9 + 12, box_ = [one.x - wide / 2, one.y, one.x + wide / 2, one.y + (one.bars ? 38 : 21)]; if (put.slice(0, one.must ? covers.length : put.length).some((b) => b[0] < box_[2] && b[2] > box_[0] && b[1] < box_[3] && b[3] > box_[1])) continue; put.push(box_); const tag = tags[n]; const what = one.name + (one.bars || ""); if (tag.dataset.what !== what) { tag.dataset.what = what; tag.textContent = one.name; if (one.bars) { const row = document.createElement("em"); row.innerHTML = small(one.bars); tag.append(row); } } tag.className = one.red ? "red" : one.gold || one.bars ? "gold" : one.soft ? "soft" : ""; tag.style.opacity = one.seen; tag.style.transform = `translate(${one.x.toFixed(1)}px,${one.y.toFixed(1)}px) translateX(-50%)`; n += 1; } for (; n < tags.length; n += 1) tags[n].style.opacity = 0; };

  // --- One picture ------------------------------------------------------------------------------------------------------------------------------------
  const draw = (time) => {
    if (gone) return; frame = requestAnimationFrame(draw); const gap = last ? Math.min(60, time - last) : 16; if (last) { pace.push(time - last); if (pace.length > 90) pace.shift(); } last = time; paint(gap);
  };
  const paint = (gap) => {
    day += gap / 1000; step();
    // The distance follows his hand; the middle goes with it.
    const before = Math.exp(now.l), flying = Boolean(drift), wait = flying && fly[0]?.l !== undefined && aim < now.l && Math.hypot(drift.x, drift.y) > before * 0.9, want = wait ? 0 : (aim - now.l) * (1 - Math.exp(-gap / (flying ? 260 : 105))), most = gap * (flying ? 0.0052 : 0.02); now.l += clamp(want, -most, most); if (Math.abs(aim - now.l) < 1e-4) now.l = aim;
    const far = Math.exp(now.l);
    if (flying) { const k = Math.min(Math.exp(-gap / 230), far / before); drift.x *= k; drift.y *= k; const c = middle(now.l); now.x = c.x + drift.x; now.y = c.y + drift.y; if (Math.hypot(drift.x, drift.y) < far * 0.004 || (fly[0]?.l !== undefined && Math.abs(aim - now.l) < 0.02)) { if (fly.length > 1 && (fly[0].l === undefined || Math.abs(aim - now.l) < 0.35)) { fly.shift(); } else if (fly.length <= 1 && Math.abs(aim - now.l) < 0.002) letGo(); } }
    else { const m = middle(now.l); const pull = 1 - Math.exp(-gap / 70); now.x += (m.x - now.x) * pull; now.y += (m.y - now.y) * pull; const near = Math.hypot(m.x - now.x, m.y - now.y); if (near > far * 0.5) { const k = (far * 0.5) / near; now.x = m.x - (m.x - now.x) * k; now.y = m.y - (m.y - now.y) * k; } }
    const v = view(), l = now.l; if (l < dl.pick) void dressAll(); someWork(world && !skins.has(world.key) && l < ln(SYSTEM * 0.5) ? 11 : 6);

    const g = smooth(ln(260), ln(2600), l); under.style.opacity = g; under.style.display = g > 0.004 ? "" : "none"; if (g > 0.004) galaxy.hold({ x: v.x, y: v.y, far: v.far });
    rows = l > ln(0.5) ? starsNow(v) : []; const fire = smooth(ln(14), ln(1.6), l); for (const row of rows) if (row.one.key === star.key) row.seen *= 1 - fire;
    const lines = smooth(ln(1.2), ln(0.2), l) * smooth(ln(0.006), ln(0.03), l), size = world ? (world.size / v.far / HALF_LENS) * (H / 2) : 0, close = world ? smooth(ln(landing(world.size) * 1.5), ln(landing(world.size)), l) : 0;
    const to = world && spotOf(world), here = to && seenAt(v, W, H, to.x, to.y), detailed = world?.solid && maps.has(world.key) ? smooth(12, 34, size) : 0;
    const places = worlds.map((one) => { const at = spotOf(one), seen = smooth(ln(1.1), ln(0.25), l), dx = star.x - at.x, dy = star.y - at.y, d = Math.hypot(dx, dy) || 1, sun = [dx / d * 0.9, (dy / d) * C * 0.9 + 0.18, -(dy / d) * S * 0.9 + 0.85], turned = world ? 1 - smooth(ln(world.size * 9), ln(world.size * 45), l) : 0; [-0.66, 0.36, 0.72].forEach((n, i) => { sun[i] = mix(sun[i], n, turned); }); const long = Math.hypot(...sun); one.lit = sun.map((n) => n / long); return { x: at.x, y: at.y, much: seen * (one === world || !world ? 1 : smooth(ln(world.size * 9), ln(world.size * 28), l) || (one.of === world || world.of === one ? smooth(ln(world.size * 2.6), ln(world.size * 6), l) : 0)), sun: one.lit, spin: one === world ? -lon : day * 0.03 * one.spin + one.turn, near: one === world || one === target?.world, hidden: one === world && detailed > 0.995, rings: 1 }; });
    sky.draw({ view: v, stars: rows, star: { x: star.x, y: star.y, tint: LIGHT[star.look] || LIGHT.yellow, much: Math.max(fire, l < ln(1.6) ? 1 : 0) * (world ? smooth(ln(world.size * 9), ln(world.size * 38), l) : 1), size: 0.0017 * ({ red: 0.62, orange: 0.82, yellow: 1, white: 1.35 }[star.look] || 1) }, places, lines, sky: smooth(ln(150), ln(8), l) * 0.8 });

    // The world he is at, in all its detail.
    ballOn.style.opacity = detailed * (1 - close); if (detailed > 0 && close < 1) {
      if (worn !== world.key) { globe.wear(maps.get(world.key)); worn = world.key; } if (!hand?.spin && !still()) lon -= gap * 0.00002 * clamp(1.4 - close * 3, 0, 1) * (world.earth && l < ln(wholeWorld(world.size)) ? 0 : 1);
      const home = world.earth ? smooth(ln(wholeWorld(world.size)), ln(landing(world.size) * 1.25), l) : 0; if (home > 0) { const goal = -0.035, turns = Math.round((lon - goal) / (Math.PI * 2)) * Math.PI * 2 + goal; lon += (turns - lon) * home * 0.2; tilt += (0.913 - tilt) * home * 0.2; } else if (l > ln(wholeWorld(world.size) * 1.02)) tilt += (mix(0.34, 0.8, smooth(ln(wholeWorld(world.size)), ln(SYSTEM * 0.5), l)) - tilt) * Math.min(1, gap / 200);
      const look = worldLook(star.sun ? world.key : "", world.bars); globe.draw({ ...look, roof: 0, R: size * R, x: here.x * R, y: (H - here.y) * R, lon, tilt, drift: day * 0.0006, sun: world.lit, towns: [] });
    }
    // Its ground: through the haze, and down.
    const near = world && l < ln(wholeWorld(world.size) * 0.62); if (near && world.earth !== true) void wantGround(world); const ready = world?.earth || (ground && ground.key === world?.key); const floor = world ? ln(landing(world.size)) : 0;
    if (world && !ready && aim < floor + 0.44 && l < floor + 0.46) now.l = Math.max(l, floor + 0.44);
    low.style.opacity = ready ? close : 0; low.style.visibility = close > 0 && ready ? "visible" : "hidden"; if (earthGround) earthGround.style.display = world?.earth ? "" : "none";
    if (close > 0 && ready) { const part = clamp((floor - l) / (floor - bottom()), 0, 1); if (world.earth) earthGround.go(part); else if (!ground.free || Math.abs(ground.part - part) > 0.002) { ground.part = part; ground.free = true; ground.own.look({ far: 34 * (8.5 / 34) ** part, tilt: mix(80, 27, smooth(0.02, 0.85, part)), yaw: -10 }); } }
    const cloud = world ? smooth(floor + 0.75, floor + 0.12, l) * (1 - smooth(floor - 0.02, floor - 0.42, l)) : 0; haze.style.opacity = cloud * (world?.airless ? 0.35 : world?.earth ? 0.9 : 0.82); if (cloud > 0) haze.style.background = world.airless ? "#0b0d10" : world.earth ? "radial-gradient(circle,#eef3f7,#bccbd8)".replace(/radial.*/, "#cfdbe4") : world.bars.air > 0.3 && !["venus", "saturn"].includes(world.key) ? "#c3d2dc" : world.key === "venus" ? "#c9a468" : "#a9724d";

    // Names, and what he is pointing at.
    const list = [];
    if (l < ln(0.35) && close < 0.2) { const seen = smooth(ln(0.35), ln(0.16), l); for (const [n, one] of worlds.entries()) { const at = seenAt(v, W, H, spotOf(one).x, spotOf(one).y), r = (one.size / v.far) * at.k, much = seen * places[n].much * (one === world ? 1 - smooth(60, 150, r) : 1) * (one.of ? smooth(ln(one.of.size * 60), ln(one.of.size * 30), l) : 1); if (much > 0.03 && r < 260) list.push({ name: one.name, x: at.x, y: at.y + r + 7, seen: much, gold: one.earth, bars: star.sun && close < 0.01 && l > ln(world ? world.size * 14 : 0.01) ? his.worlds?.[one.key] : null, must: one === world }); } }
    else if (l > ln(0.5)) {
      const seen = smooth(ln(1.2), ln(3), l), rank = (row) => (row.one.key === star.key ? 0 : row.one.sun ? 1 : row.one === target?.star ? 2 : row.one.made ? 6 + hashed(row.one.key) : 3 + hashed(row.one.key));
      if (v.far > 1500 || v.far < 900) for (const row of [...rows].sort((a, b) => rank(a) - rank(b)).slice(0, 60)) list.push({ name: row.one.name, x: row.at.x, y: row.at.y + 9 + row.size * 0.1, seen: Math.min(1, (row.one.key === star.key ? Math.max(row.seen, fire) : row.seen)) * Math.max(seen, row.one.key === star.key ? 0.9 : 0) * (row.one.made ? 1 - smooth(ln(40), ln(62), l) : 1) * 0.95, gold: row.one.sun, soft: row.one.made, bars: l > ln(1.5) && v.far < 900 ? his.stars?.[row.one.key] : null });
      if (v.far > 900) { const at = seenAt(v, W, H, SUN.x, SUN.y); list.unshift({ name: "You are here", x: at.x, y: at.y + 10, seen: 1, gold: true, must: true, home: true }); if (star.key !== "sun" && v.far < 60000) { const s = seenAt(v, W, H, star.x, star.y); list.push({ name: star.name, x: s.x, y: s.y + 10, seen: 0.9 }); } }
    }
    if (v.far > 6000) for (const [n, bars] of Object.entries(his.regions || {})) { const one = REGIONS[n - 1], at = seenAt(v, W, H, one.x, one.y); list.push({ name: one.name, x: at.x, y: at.y - 6, seen: smooth(ln(6000), ln(14000), l) * (1 - smooth(ln(90000), ln(130000), l)), bars }); }
    if (still() || (seenOften += 1) % 20 === 0) covers = covered(); drawRoads(v, l, list); label(list); mark(v, places);
    const tell = { l, level: world && l < ln(landing(world.size) * 1.05) ? 0 : world && l < ln(wholeWorld(world.size) * 2.2) ? 1 : l < ln(0.5) ? 2 : l < ln(400) ? 3 : 4, star, world, worlds, waiting: Boolean(world && !ready && aim < floor + 0.4), region: regionAt(v.x, v.y), pace: pace.length > 20 ? 1000 / [...pace].sort((a, b) => a - b)[pace.length >> 1] : 0, scale: scaleOf(l) };
    onTell(tell);
  };
  const hashed = (key) => (seedOf(key) % 997) / 997;
  // Where he is on the way from the ground (0) to the whole galaxy (4), for the bar at the side: the five stops stand evenly on it.
  const stops = () => { const size = (world || worlds.find((one) => one.earth) || worlds[0]).size; return [ln(lowest(size)), ln(wholeWorld(size)), ln(SYSTEM), ln(NEARBY), dl.whole()]; };
  const scaleOf = (l) => { const at = stops(); for (let n = 1; n < 5; n += 1) if (l <= at[n]) return n - 1 + clamp((l - at[n - 1]) / (at[n] - at[n - 1]), 0, 1); return 4; };
  const mark = (v) => {
    const l = now.l; target = null; let at = null, r = 0; if (pointer && !hand?.moved && !fly.length) {
      if (l < dl.pick && (!world || l > ln(wholeWorld(world.size) * 2.6))) { const { one, d } = nearestWorld(...pointer); if (one && d < 90) { target = { world: one }; const p = seenAt(v, W, H, spotOf(one).x, spotOf(one).y); at = p; r = Math.max(9, (one.size / v.far) * p.k + 7); } }
      else if (l > dl.pick && l < ln(9000)) { const { one, d } = nearestStar(...pointer); if (one && d < 46) { target = { star: one }; at = seenAt(v, W, H, one.x, one.y); r = 13; } }
    }
    ringOn.style.opacity = at ? 1 : 0; if (at) { ringOn.style.width = ringOn.style.height = `${r * 2}px`; ringOn.style.transform = `translate(${at.x - r}px,${at.y - r}px)`; } box.style.cursor = target ? "pointer" : hand ? "grabbing" : "grab";
  };

  // --- His hand ----------------------------------------------------------------------------------------------------------------------------------------
  const spot = (event) => { const at = box.getBoundingClientRect(); return [event.clientX - at.left, event.clientY - at.top]; };
  const quick = (l) => 1 + 0.9 * smooth(ln(0.2), ln(0.5), l) * (1 - smooth(ln(3), ln(9), l)) + 0.9 * smooth(ln(90), ln(200), l) * (1 - smooth(ln(1500), ln(4000), l));
  const wheel = (event) => { if (event.target.closest?.("[data-own]")) return; event.preventDefault(); const change = clamp(event.deltaY * (event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? 400 : 1), -300, 300) * (event.ctrlKey ? 0.012 : 0.0036); by(...spot(event), change * quick(aim)); };
  const down = (event) => { if (event.button > 0 || event.target.closest?.("[data-own]")) return; box.setPointerCapture?.(event.pointerId); hand = { at: spot(event), moved: 0 }; };
  const move = (event) => {
    if (event.target.closest?.("[data-own]") && !hand) { pointer = null; return; } const at = spot(event); pointer = at; if (!hand) return; const dx = at[0] - hand.at[0], dy = at[1] - hand.at[1]; hand.moved += Math.hypot(dx, dy); if (hand.moved < 4) return; hand.at = at; letGo(); aim = clamp(aim, now.l - 3, now.l + 3);
    const l = now.l, k = HALF_LENS / (H / 2);
    if (world && l < ln(landing(world.size) * 1.1)) { if (ground) { const g = ground.own.view; ground.own.look({ yaw: g.yaw - dx * 0.22, tilt: g.tilt + dy * 0.16 }); } }
    else if (world && l < ln(world.size * 14)) { hand.spin = true; const turn = 1 / Math.max(60, (world.size / Math.exp(l)) / k); lon -= dx * turn; tilt = clamp(tilt + dy * turn, -1.2, 1.35); }
    else if (l < dl.pick) { pan.x = clamp(pan.x - dx * k, -0.5, 0.5); pan.y = clamp(pan.y + (dy * k) / C, -0.5, 0.5); now.x -= dx * k * Math.exp(l); now.y += ((dy * k) / C) * Math.exp(l); }
    else { const far = Math.exp(aim), x = now.x - dx * k * Math.exp(l), y = now.y + ((dy * k) / C) * Math.exp(l), out = Math.hypot(x, y); if (out < 52000) { keep(x, y, aim); now.x = x; now.y = y; } void far; }
  };
  const up = () => { const was = hand; hand = null; if (!was || was.moved >= 4 || !pointer) return; mark(view()); if (target?.world) go({ world: target.world, l: "world" }); else if (target?.star) go({ star: target.star, world: null, l: ln(SYSTEM) }); else if (now.l >= ln(9000)) { const at = spotUnder(view(), W, H, ...pointer), region = regionAt(at.x, at.y); if (region) { const own = farStar(starsIn(region.n)[0]); go({ star: own, world: null, l: ln(SYSTEM) }); } } };
  const away = () => { pointer = null; }, heard = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", () => { hand = null; }], ["pointerleave", away], ["wheel", wheel, { passive: false }]];
  for (const [name, take, how] of heard) box.addEventListener(name, take, how);

  const fit = () => { covers = covered(); const at = box.getBoundingClientRect(); W = Math.max(1, at.width); H = Math.max(1, at.height); R = Math.min(1.75, globalThis.devicePixelRatio || 1); sky.resize(W, H, R); ballOn.width = Math.round(W * R); ballOn.height = Math.round(H * R); ground?.own.resize(W, H); };
  const watch = new ResizeObserver(fit); watch.observe(box); fit(); now.l = aim = ln(wholeWorld(world.size)); Object.assign(now, middle(aim)); lon = -0.1;
  const own = {
    start: () => { frame = requestAnimationFrame(draw); },
    // 0 the ground, 1 the world, 2 all that goes round its star, 3 the near stars, 4 the galaxy.
    level: (n) => { if (n < 2 && !world) world = star.sun ? worlds.find((one) => one.earth) : bestWorld(); go({ l: stops()[n], ...(n < 2 ? {} : { world: n === 2 ? world : null }) }); },
    home: () => go({ star: THE_SUN, world: star.sun ? worlds.find((one) => one.earth) : "first", l: "world" }), stops, starOf: (x, y) => starsOfSquare(Math.floor(x / CELL), Math.floor(y / CELL))[0],
    star: (one, deep = false) => go({ star: one, world: deep ? "first" : null, l: deep ? "world" : ln(SYSTEM) }), pick: (one) => go({ world: one, l: "world" }), by: (change) => by(W / 2, H / 2, change), regions: REGIONS, named: (n, k) => farStar(starsIn(n)[k]),
    // For a picture: no clock of its own, one picture after another.
    tick: (ms) => paint(ms), at: () => ({ ...now, aim, star, world, worlds, fly: fly.length, ground: Boolean(ground), dressed: worlds.filter((one) => skins.has(one.key)).length }), set: (l) => { letGo(); now.l = aim = l; Object.assign(now, middle(l)); },
    destroy: () => { gone = true; cancelAnimationFrame(frame); watch.disconnect(); for (const [name, take, how] of heard) box.removeEventListener(name, take, how); dropGround(); galaxy.dispose(); sky.destroy(); globe.destroy(); box.replaceChildren(); },
  };
  return own;
};
