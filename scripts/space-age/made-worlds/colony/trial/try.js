/*! Open Historia — the trial of a colony one walks in: the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. He comes down, walks, chooses where the glasshouse stands, sixty days go by and it is there. tryBuild.mjs puts this and what it loads side by side.
import { Group, Vector3 } from "three";
import { createCrowd } from "../../../../../src/Game/Space/made/crowd/crowd.js";
import { createMade } from "../../../../../src/Game/Space/made/scene.js";
import colony from "../../../../../src/Game/Space/made/worlds/colony-town.js";
import { inSteps } from "../../../../../src/Game/Space/fly/pace.js";
import { createWalker, EYE } from "../../../../../src/Game/Space/walk/walker.js";
import { addGameDays } from "../../../../../src/runtime/gameDates.js";
import { carStops, createCars } from "./cars.js";
import { chosen, createGlasshouse, FOLDER } from "./glasshouse.js";
import { FAR, FIELD, fieldPlace, groundOf, HOUSE, inside, LOCK, NEAR, streetPlace } from "./ground.js";
import { createBook } from "./rules.js";
import settlers, { SUITED } from "./settlers.js";
import { createStrewn } from "./strewn.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, held = {}, TIERS = ["low", "medium", "maximum"];
const START = { x: 5.6, z: 26.6, turn: innerWidth < innerHeight ? -0.5 : -0.12, up: 0.04 }, DOWN = 11, ROUND = 105, DOORS = [{ z: LOCK - 0.14, zones: [3, 4] }, { z: NEAR - 0.25, zones: [5, 6] }], WINGS = 1.0, FREE = 1.9;
const aside = [];
let it = null, walker = null, crowds = [], glasshouse = null, book = null, strewn = null, before = 0, tier = matchMedia("(pointer: coarse)").matches ? "low" : "maximum", said = 0, down = 0, spot = null, walls = null, cars = null, there = false, waited = 0, from = "", shown = "", brings = 0, hinted = 0; const took = [], doors = [];
const size = () => it.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)), smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const number = (n) => Math.round(n).toLocaleString("en-GB"), date = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const high_ = new Vector3();
/** What stops him: what was shaped so (its stops), people, a closed door, the machine, and the glasshouse once it is begun. */
const solidOf = () => {
  const own = it.solid(), rounds = () => {
    const list = [...carStops]; for (const door of doors) if (door.open < 0.6) for (let x = -0.9; x <= 0.91; x += 0.3) list.push([x, door.z, 0.22]); for (const side of [-6.4, 6.4]) for (const off of [-1.45, 0, 1.45]) list.push([glasshouse.rig.x + side, glasshouse.rig.z + off, 0.5]);
    if (glasshouse.site) { const { x, z } = glasshouse.site; for (const one of glasshouse.stops) list.push([x + one.x, z + one.z, one.r]); if (glasshouse.state !== "stands" || glasshouse.door < 0.6) for (let a = -0.9; a <= 0.91; a += 0.3) list.push([x + a, z + HOUSE.long / 2 - 0.5, 0.25]); } return list;
  };
  walls = (x, z, r, y = 0, loose = false) => { const to = { x, z }; for (const crowd of crowds) crowd.clear(to, r, y); for (let turn = 0; turn < 6; turn += 1) { let moved = false; for (const [a, b, wide] of rounds()) { const dx = to.x - a, dz = to.z - b, d = Math.hypot(dx, dz), least = wide + r; if (d < least - 1e-5) { const k = d > 1e-4 ? least / d : 0; to.x = k ? a + dx * k : a + least; to.z = b + dz * (k || 1); moved = true; } } const next = own.clear(to.x, to.z, r, y, loose); if (Math.hypot(next.x - to.x, next.z - to.z) > 1e-5) moved = true; to.x = next.x; to.z = next.z; if (next.tight) to.tight = true; if (!moved) break; } return to; };
  return { ...own, clear: walls };
};
const place = () => {
  const me = walker?.me || { ...START, y: 0 }, c = it.camera; if (down < DOWN) {
    // (Down in a wide bend from high over the field to where he will stand; the last of it slowly. Until the town has come whole he circles over it, always lower.)
    const k = smooth(Math.min(1, down / DOWN)), q = 1 - (1 - k) ** 1.6, y = me.y + EYE, high = (1 - q) ** 1.35; c.position.set(mix(62, me.x, q), y + 84 * high, mix(66, me.z, q)); const way = 0.75 + waited * 0.05, over = 150 + 170 * Math.exp(-waited / 16), still = 1 - smooth(Math.min(1, down / 5)); c.position.lerp(high_.set(9 + Math.sin(way) * over * 1.1, over, -4 + Math.cos(way) * over * 1.1), still); const to = smooth(Math.min(1, Math.max(0, (k - 0.55) / 0.45))); c.lookAt(mix(9, me.x + Math.sin(me.turn) * 12, to), mix(0, y + Math.sin(me.up) * 12, to), mix(-4, me.z - Math.cos(me.turn) * 12, to)); it.follow(c.position.x, c.position.z); return;
  }
  const level = Math.cos(me.up), y = me.y + EYE + Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); it.follow(me.x, me.z);
};
/** The two doors of the way out: each draws aside for whoever comes, and shuts behind them. */
/** What nobody can see from where he stands is left out: from outside what lies deep in the shops (unless he looks in through the glass at the street's far end), from the street what stands beside its walls. (town.py's INNER and OUTER.) */
const seen = () => { const { x, z } = walker.me, home = down >= DOWN && inside(x, z), street = home && z < NEAR; for (const [mesh, zone] of aside) mesh.visible = zone === 7 ? home || (down >= DOWN && z < FAR + 2) : !street; };
const opens = (dt) => { const all = [walker.me, ...crowds.flatMap((crowd) => crowd.mind.list)]; for (const door of doors) { const near = all.some((one) => Math.abs(one.x) < 1.6 && Math.abs(one.z - door.z) < FREE), was = door.open; door.open = Math.min(1, Math.max(0, was + (near ? dt : -dt) * 2.4)); if (door.open !== was) for (const { mesh, x, side } of door.wings) { mesh.matrix.elements[12] = x + side * WINGS * smooth(door.open); mesh.matrixWorldNeedsUpdate = true; } } };

const card = (html) => { if (html === shown) return; shown = html; $("card").hidden = !html; $("card").innerHTML = html; for (const one of $("card").querySelectorAll("button")) one.onclick = () => { act(one.dataset.key); one.blur(); }; };
const key = (letter, words) => `<button data-key="${letter}"><b>${letter}</b>${words}</button>`;
const top = () => { const passes = glasshouse.state === "builds", day = passes ? addGameDays(from, Math.round(60 * glasshouse.part)) : book.day; $("top").innerHTML = `<span>First Light</span><span>${date(day)}</span><span>${number(book.credits / 1000)} credits</span><span>${number(book.people)} people</span>`; };
const act = (what) => {
  if (down < DOWN) return;
  if (what === "E" && glasshouse.state === "none" && spot && !spot.why) { from = book.day; brings = book.offer()?.gain.born; const got = book.build(); if (got.problem) { card(`<h2>Glasshouse</h2><p>${got.problem}</p>`); return; } glasshouse.begins(spot); strewn.clears(spot); spot = null; glasshouse.shows(null); it.shadows(); }
  if (what === "R" && glasshouse.state === "stands") { const { x, z } = glasshouse.site, { me } = walker; if (Math.abs(me.x - x) < HOUSE.wide / 2 + 0.3 && Math.abs(me.z - z) < HOUSE.long / 2 + 0.3) Object.assign(me, { z: z + HOUSE.long / 2 + 2, x, vx: 0, vz: 0 }); book.back(); glasshouse.gone(); strewn.clears(null); } top();
};
/** What the card says: only what he can do where he stands. */
const says = () => {
  const { me } = walker, state = glasshouse.state;
  if (state === "builds") { card(`<h2>Your glasshouse is being built</h2><p>Day ${Math.round(60 * glasshouse.part)} of 60. You can walk about meanwhile.</p>`); glasshouse.shows(null); return; }
  if (state === "stands") { const { x, z } = glasshouse.site; card(!inside(me.x, me.z) && Math.hypot(me.x - x, me.z - z) < 45 ? `<h2>Your glasshouse is ready</h2><p>It stands where you chose. With its food ${brings} more children are born every month.</p>${key("R", "Take it back: money and days too")}` : ""); return; }
  const out = !inside(me.x, me.z) && me.x > FIELD.x0 - 14 && me.x < FIELD.x1 + 10 && me.z > FIELD.z0 - 8 && me.z < FIELD.z1 + 14; spot = out ? chosen({ x: me.x, z: me.z, turn: me.turn, up: me.up, eye: EYE }, (x, z, r) => { const to = it.solid().clear(x, z, r, 0); return Math.hypot(to.x - x, to.z - z) < 1e-3; }) : null; glasshouse.shows(spot, spot && !spot.why); if (!spot) { card(""); return; }
  const offer = book.offer(); card(`<h2>Glasshouse</h2><p>Your colony needs food most.</p><dl><dt>Price</dt><dd>${number(offer.price / 1000)} credits</dd><dt>Ready in</dt><dd>${offer.days} days</dd></dl>${spot.why ? `<p class="no">${spot.why}</p>` : key("E", "Build it here")}`);
};
const turn = (now) => {
  requestAnimationFrame(turn); const real = Math.min(0.5, (now - before) / 1000), some = Math.min(real, 0.1); before = now; if (!there) { waited += some; it.all.seconds.value += real; place(); it.render(); return; } if (down < DOWN) { waited += some; down += some; if (down >= DOWN) $("hint").hidden = false; } else inSteps(real, (dt) => { opens(dt); walker.step(dt, held); if (Math.hypot(walker.me.x, walker.me.z) > ROUND) { const k = ROUND / Math.hypot(walker.me.x, walker.me.z); walker.me.x *= k; walker.me.z *= k; } });
  for (const crowd of crowds) crowd.step(some, walker.me); it.all.seconds.value += real; if (glasshouse.step(real, walker.me)) { book.pass(60); it.shadows(); top(); } else if (glasshouse.state === "builds") top();
  place(); if (down >= DOWN) says(); if (!$("hint").hidden) { hinted += some; if (hinted > 20 || glasshouse.state !== "none" || spot || inside(walker.me.x, walker.me.z)) $("hint").hidden = true; } for (const crowd of crowds) crowd.show(some); cars?.near(walker.me.x, walker.me.z); seen(); const drawn = it.render(); took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift();
  if (now - said > 500) { let most = 0; for (let n = 1; n < took.length; n += 1) most = Math.max(most, took[n] - took[n - 1]); $("told").textContent = `${took.length - 1} pictures a second, longest ${Math.round(most)} ms`; $("more").textContent = `${(drawn.triangles / 1e6).toFixed(1)} million triangles in ${drawn.calls} pieces`; said = now; }
};
const say = () => { for (const one of TIERS) $(one).setAttribute("aria-pressed", String(one === tier)); }, graphics = (how) => { if (!it || tier === how) return; tier = how; say(); it.graphics(tier); took.length = 0; };
/** All of it comes while he reads the page's first words, and goes on coming while he is on his way down. */
const failed = (error) => { console.error(error); $("talk").hidden = false; $("play").hidden = true; $("wait").hidden = false; $("wait").textContent = "The colony didn't come. Reload the page to try again; if it stays like this, your browser may be drawing without the graphics card."; };
const got = async (file) => { const answer = await fetch(file); if (!answer.ok) throw new Error(`${file}: ${answer.status}`); return answer.blob(); };
const world = (async () => { const skins = await got("skins.webp"); it = createMade({ canvas: $("c"), say: colony, hour: "dusk", worker: () => new Worker("worker.js"), skins, base: "" }); it.graphics(tier); size(); place(); })();
const town = (async () => {
  const folk = got("people.bin"); await world; glasshouse = createGlasshouse({ made: it }); await glasshouse.ready(); book = createBook(); await it.ready(); strewn = createStrewn({ made: it });
  const wings = new Map(); it.scene.traverse((mesh) => { const zone = mesh.userData.zone; if (zone >= 3 && zone <= 6 && mesh.parent !== glasshouse.group) wings.set(zone, [...(wings.get(zone) || []), mesh]); }); for (const { z, zones } of DOORS) doors.push({ z, open: 0, wings: zones.flatMap((zone, n) => (wings.get(zone) || []).map((mesh) => ({ mesh, x: mesh.matrix.elements[12], side: n ? 1 : -1 }))) });
  const file = await (await folk).arrayBuffer(), people = new Group(), indoors = await createCrowd({ made: Object.create(it, { scene: { value: people } }), place: streetPlace(it), people: settlers, file, most: 34, hour: 12 }), outdoors = await createCrowd({ made: it, place: fieldPlace(it), people: { ...settlers, who: ({ nth }) => (SUITED.includes(nth) ? 1 : 0), pairs: 0, day: [{ till: 24, does: { view: 3, stroll: 2 } }] }, file: file.slice(0), most: 2, seed: 5, hour: 12 }); indoors.many(34); outdoors.many(2); crowds = [indoors, outdoors]; it.scene.add(people); aside.push([people, 7]); it.scene.traverse((mesh) => { const zone = mesh.userData.zone; if ((zone === 7 || zone === 8) && mesh.parent !== glasshouse.group) aside.push([mesh, zone]); });
  walker = createWalker({ ...START, solid: solidOf(), ground: groundOf(() => (glasshouse.state === "stands" ? glasshouse.site : null)), sea: -1e9 }); walker.me.up = START.up; for (let n = 0; n < 300; n += 1) for (const crowd of crowds) crowd.step(0.1, walker.me); place(); for (const crowd of crowds) crowd.show(0.03); glasshouse.shows({ x: 28, z: 0 }, true); it.render(); glasshouse.shows(null); it.render(); top(); there = true;
  createCars({ made: it }).then((some) => { cars = some; }, (error) => console.error(error));
})();
world.catch(failed); town.catch(failed);
const go = async () => { $("go").disabled = true; $("talk").classList.add("goes"); await world; $("talk").hidden = true; $("play").hidden = false; say(); before = performance.now(); requestAnimationFrame(turn); };
$("go").onclick = () => { go().catch(failed); }; for (const one of TIERS) $(one).onclick = () => { graphics(one); $(one).blur(); };
window.addEventListener("keydown", (e) => { if (it && !$("play").hidden && !e.repeat) { if (e.code === "KeyG") graphics(TIERS[(TIERS.indexOf(tier) + 1) % 3]); if (e.code === "KeyE") act("E"); if (e.code === "KeyR" && !e.ctrlKey && !e.metaKey) act("R"); } const k = KEYS[e.code]; if (k) { held[k] = true; if (it) e.preventDefault(); } }); window.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", () => { for (const k of Object.keys(held)) held[k] = false; }); window.addEventListener("resize", () => { if (it) size(); });
// Turning: the mouse or a finger drawn over the picture; on a phone the left side walks.
const fingers = new Map(); $("play").addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walks: e.pointerType !== "mouse" && e.clientX < window.innerWidth * 0.4 }); if (e.pointerType === "mouse") Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); });
window.addEventListener("pointermove", (e) => { if (!walker || down < DOWN) return; const f = fingers.get(e.pointerId); if (document.pointerLockElement === $("play")) { walker.look(e.movementX * 0.0022, -e.movementY * 0.0022); return; } if (!f) return; if (f.walks) { const dx = e.clientX - f.x0, dy = e.clientY - f.y0; Object.assign(held, { ahead: dy < -14, back: dy > 14, left: dx < -22, right: dx > 22, fast: dy < -70 }); } else walker.look(-(e.clientX - f.x) * 0.005, (e.clientY - f.y) * 0.005); f.x = e.clientX; f.y = e.clientY; });
for (const kind of ["pointerup", "pointercancel"]) window.addEventListener(kind, (e) => { if (fingers.get(e.pointerId)?.walks) Object.assign(held, { ahead: false, back: false, left: false, right: false, fast: false }); fingers.delete(e.pointerId); });
// (For play.mjs, which plays this page through.)
window.trial = { get it() { return it; }, get walker() { return walker; }, get crowds() { return crowds; }, get glasshouse() { return glasshouse; }, get book() { return book; }, get spot() { return spot; }, get there() { return there; }, get cars() { return cars; }, get landed() { return down >= DOWN; }, doors, held };
