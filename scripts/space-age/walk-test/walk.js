/*! Open Historia — the test page for walking in a city: keys, mouse and how fast it is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one page of it, to try the walk on a real graphics card. The city, what stops him and the walking are src/Game/Space/walk.
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { createWalk } from "../../../src/Game/Space/walk/scene.js";
import { airIn } from "../../../src/Game/Space/walk/solid.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { AGES, createFolk, shipIn } from "./cast.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast" }, held = {}, number = new Intl.NumberFormat("en-GB"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pair = (him, his, her, hers, at, turn) => ({ him: { name: him, age: his }, her: { name: her, age: hers }, at, turn }), alone = (who, name, age, at, turn, family = "") => ({ [who]: { name, age, family }, at, turn });
const FIRST = [pair("Diego Lopez", 38, "Hana Kim", 30, [-6, 46], 10), pair("Marek Wolny", 47, "Amina Yusuf", 41, [12, 22], 70), pair("Jonas Berg", 27, "Rosa Medina", 26, [-30, -4], -40), alone("her", "Ruth Keller", 55, [14, -34], 160)];
// Where he begins, which way the sun stands, and who is about. In 2066 he steps out of his ship; before that there is no air on the pad, so he begins under a dome.
const STARTS = {
  2022: { said: "Glass domes", at: [-8, 53], turn: 12, sun: [44, 215], people: FIRST },
  2028: { said: "More domes", at: [170, -112], turn: 95, sun: [44, 215], people: [pair("Marek Wolny", 53, "Amina Yusuf", 47, [184, -114], 15), pair("Diego Lopez", 44, "Hana Kim", 36, [148, -84], 60), alone("her", "Ruth Keller", 61, [112, -34], 200), pair("Jonas Berg", 33, "Rosa Medina", 32, [30, -14], -40)] },
  2066: { said: "Open sky", at: [331, -197], turn: -136, sun: [40, 140], ship: { at: [315, 2.6, -182], turn: -150 }, people: [pair("Alex Reed", 34, "Mei Chen", 38, [322, -190], 100), pair("Omar Diallo", 41, "Ines Costa", 33, [262, -152], 100), pair("Kofi Mensah", 44, "Yara Haddad", 35, [234, -101], -20), alone("her", "Lena Bauer", 52, [176, -92], 60), pair("Tomas Novak", 44, "Sofia Larsen", 36, [110, -60], 10), alone("him", "Victor Lind", 61, [62, -30], 80), alone("her", "Priya Patel", 36, [43, 41], 40, "mideast"), pair("Jonas Berg", 29, "Aiko Tanaka", 31, [-6, 46], 100)] },
};
const now = { year: 2066, full: true, walking: false, locked: false, drag: false, before: 0, count: 0, since: 0, rates: [], shown: 0 }; let canvas = $("city"), town = null;

const size = () => { if (!town) return; const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; town.walk.size(w, h, now.full ? Math.min(dots, 1.5) : Math.min(dots, 1) * 0.75); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; now.drag = false; };
const pressed = () => { for (const [box, own] of [["years", String(now.year)], ["fuller", String(now.full)]]) for (const one of $(box).children) one.setAttribute("aria-pressed", String(one.dataset.key === own)); };
const wait = () => new Promise((go) => { requestAnimationFrame(() => setTimeout(go, 30)); });

const drawn = (dt) => {
  const { walk, walker, folk } = town, me = walker.me, bob = calm ? 0 : Math.sin(me.steps * 4.2) * 0.022 * Math.min(1, Math.hypot(me.vx, me.vz)), { camera } = walk, up = Math.cos(me.up);
  camera.position.set(me.x, me.y + EYE + bob, me.z); camera.lookAt(me.x + Math.sin(me.turn) * up, me.y + EYE + bob + Math.sin(me.up), me.z - Math.cos(me.turn) * up); camera.updateMatrixWorld();
  if (!calm) walk.all.seconds.value += dt; const fresh = walk.follow(me.x, me.z) || walk.renderer.shadowMap.needsUpdate; folk.show(dt, camera, now.full ? 90 : 45, fresh); return walk.render();
};
const build = async () => {
  const year = now.year, start = STARTS[year]; $("go").disabled = true; $("go").textContent = "Building the city…"; $("told").hidden = true; await wait(); if (year !== now.year) return;
  if (town) { town.folk.dispose(); town.walk.dispose(); town.walk.renderer.forceContextLoss(); town = null; const next = canvas.cloneNode(false); canvas.replaceWith(next); canvas = next; }
  const city = cityOf(AGES[year]), [x, z] = start.at, walk = createWalk({ canvas, city, eye: { x, z }, sun: start.sun }), solid = walk.solid(), air = airIn(city), folk = createFolk(walk.scene, "assets/");
  if (start.ship) for (const leg of shipIn(walk.scene, start.ship)) solid.post(leg.x, leg.z, 0.3);
  const free = (px, pz) => { const to = solid.clear(px, pz, 1.1); if (Math.hypot(to.x - px, to.z - pz) > 1e-6) return false; const in_ = air?.(px, pz); return !in_ || Math.hypot(in_.x - px, in_.z - pz) < 1e-6; }, there = (px, pz) => { for (let r = 0; r < 30; r += 0.7) for (let k = 0; k < Math.max(1, r * 4); k += 1) { const a = (k / Math.max(1, r * 4)) * 6.283, qx = px + Math.cos(a) * r, qz = pz + Math.sin(a) * r; if (free(qx, qz)) return { x: qx, z: qz }; } return { x: px, z: pz }; };
  const walker = createWalker({ ...solid.clear(x, z), turn: (start.turn * Math.PI) / 180, solid, air, ground: walk.ground, sea: walk.sea, edge: walk.edge }); town = { year, walk, walker, folk, solid, people: false }; walk.camera.fov = 65; walk.set({ full: now.full }); size(); drawn(0);
  $("go").disabled = false; $("go").textContent = "Walk"; const own = town;
  try { await folk.fill(start.people, there, (one) => { for (const spot of one.spots) solid.post(spot.x, spot.z, 0.26); walk.renderer.shadowMap.needsUpdate = true; if (!now.walking) drawn(0); }); own.people = true; } catch (error) { console.error(error); $("told").textContent = "The people could not be fetched. The city is there without them."; $("told").hidden = false; }
};

const begin = () => { if (!town) return; now.walking = true; Object.assign(now, { count: 0, since: performance.now(), rates: [], before: performance.now() }); letGo(); $("pick").hidden = true; $("walk").hidden = false; $("fast").textContent = ""; $("how").textContent = "Hold the left mouse button and move to look round"; $("how").hidden = true; document.activeElement?.blur(); canvas.requestPointerLock ? Promise.resolve(canvas.requestPointerLock()).catch(() => { $("how").hidden = false; }) : ($("how").hidden = false); };
const end = () => { if (!now.walking) return; now.walking = false; letGo(); if (document.pointerLockElement) document.exitPointerLock(); $("pick").hidden = false; $("walk").hidden = true; if (now.rates.length > 2) { const rows = now.rates.slice(1), { width, height } = canvas; $("told").textContent = `Your walk in ${now.year}: ${number.format(Math.round(rows.reduce((a, b) => a + b, 0) / rows.length))} pictures a second on average, ${number.format(Math.min(...rows))} at the slowest. Drawn ${now.full ? "fuller" : "lighter"}, ${width} × ${height} points.`; $("told").hidden = false; } $("go").focus(); };
const turn = (time) => {
  requestAnimationFrame(turn); if (!now.walking || !town) return; const dt = Math.min(0.05, Math.max(0, (time - now.before) / 1000)); now.before = time; town.walker.step(dt, held); drawn(dt);
  now.count += 1; const gone = time - now.since; if (gone >= 1000) { const rate = Math.round((now.count * 1000) / gone); now.rates.push(rate); now.count = 0; now.since = time; $("fast").textContent = `${number.format(rate)} pictures a second`; }
};

for (const [year, { said }] of Object.entries(STARTS)) { const button = document.createElement("button"), big = document.createElement("b"), small = document.createElement("span"); button.type = "button"; button.dataset.key = year; big.textContent = year; small.textContent = said; button.append(big, small); button.addEventListener("click", () => { if (now.year === Number(year)) return; now.year = Number(year); pressed(); build(); }); $("years").append(button); }
for (const [full, name, said] of [[true, "Fuller", "Smooth edges, sharper shadows"], [false, "Lighter", "For a slower graphics card"]]) { const button = document.createElement("button"), big = document.createElement("b"), small = document.createElement("span"); button.type = "button"; button.dataset.key = String(full); big.textContent = name; small.textContent = said; button.append(big, small); button.addEventListener("click", () => { now.full = full; pressed(); if (town) { town.walk.set({ full }); size(); drawn(0); } }); $("fuller").append(button); }
$("go").addEventListener("click", begin); $("stop").addEventListener("click", end);
window.addEventListener("resize", () => { size(); if (town && !now.walking) drawn(0); }); window.addEventListener("blur", letGo);
window.addEventListener("keydown", (event) => { if (!now.walking) return; if (event.code === "Escape") end(); else if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
// (Where the mouse can't be kept in the picture he looks round with the left button held down.)
document.addEventListener("pointerlockchange", () => { const was = now.locked; now.locked = document.pointerLockElement === canvas; if (now.locked) $("how").hidden = true; else if (was) end(); }); document.addEventListener("pointerlockerror", () => { $("how").hidden = false; });
document.addEventListener("pointerdown", (event) => { if (now.walking && event.button === 0 && event.target === canvas) now.drag = true; }); document.addEventListener("pointerup", () => { now.drag = false; });
document.addEventListener("pointermove", (event) => { if (!now.walking || !town || !(now.locked || now.drag)) return; if (Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) town.walker.look(event.movementX * 0.0022, -event.movementY * 0.0022); });

// For try.mjs, which walks it through without a person.
window.walked = { get town() { return town; }, now, drawn };
pressed(); build().catch((error) => { console.error(error); $("go").textContent = "The picture could not be started"; $("told").textContent = "It needs a browser with 3D graphics (WebGL 2) turned on."; $("told").hidden = false; }); requestAnimationFrame(turn);
