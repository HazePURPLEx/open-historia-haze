/*! Open Historia — the test page for flying down to the ground: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one page of it. The flying is src/Game/Space/fly, the way down src/Game/Space/land, the city src/Game/Space/walk.
import * as THREE from "three";
import { OWN_SHIPS } from "../../../src/runtime/space/age/ownShips.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { createLanding } from "../../../src/Game/Space/land/scene.js";
import { goesOn } from "../../../src/Game/Space/land/inGame.js";
import { sunWay } from "../../../src/Game/Space/talk/night.js";
import { createSkies } from "../../../src/Game/Space/land/skies.js";
import { landAt } from "../../../src/Game/Space/port/plain.js";
import { createAfoot } from "../../../src/Game/Space/walk/afoot.js";
import { createSignal } from "../../../src/Game/Space/made/finds/fromOrbit.js";
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { placeOfFinds, stormRules, weatherOf, WHERE } from "../../../src/runtime/space/age/outings.js";
import { AGES, createFolk } from "../walk-test/cast.js";

const $ = (id) => document.getElementById(id), canvas = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", RED = "#ff7a5c", INK = "#f1f4f6", number = new Intl.NumberFormat("en-GB"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost", Space: "jump" }, held = {}, pointer = { x: 0, y: 0 };
// The worlds he can try: where his city is on each, and how the Sun stands there. Mars as he has made it by 2066, and the Moon as it is, without air.
const WORLDS = { mars: { name: "Mars", said: "Made green, in 2066", age: 2066, base: { key: "base", name: "Mars Base", lng: 80.7, lat: 21.2 }, sun: { high: 24, way: 238 } }, moon: { name: "The Moon", said: "No air, the Earth in the sky", age: 2022, bars: { air: 0, warmth: 0.3, water: 0.02, life: 0 }, base: { key: "base", name: "Moon Base", lng: 23.5, lat: 0.7 }, sun: { high: 24, way: 238 } } };
const pair = (him, his, her, hers, at, turn) => ({ him: { name: him, age: his }, her: { name: her, age: hers }, at, turn }), PEOPLE = [pair("Alex Reed", 34, "Mei Chen", 38, [322, -230], 100), pair("Omar Diallo", 41, "Ines Costa", 33, [262, -152], 100), pair("Kofi Mensah", 44, "Yara Haddad", 35, [234, -101], -20), pair("Tomas Novak", 44, "Sofia Larsen", 36, [110, -60], 10)];
const now = { stage: "pick", world: "mars", ship: "kestrel", full: true, before: 0, ratio: 1, most: 1, rose: false, slow: 0, frames: 0, locked: false, drag: false, told: null, count: 0, since: 0, folk: null }; let renderer = null, fly = null, landing = null, skies = null;

const RAD = Math.PI / 180, ballAt = (lng, lat) => new THREE.Vector3(Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD));
/** A place of fly/places.js with the Sun where it is wanted over `mark`, and his ship some way west of it, on his way there. */
export const placed = async (place, bars, mark, sun, home = "", storms = null) => {
  const made = await placeToFly({ place, bars, marks: [mark], over: mark.key, home, storms }), up = ballAt(mark.lng, mark.lat), east = new THREE.Vector3(Math.cos(mark.lng * RAD), 0, -Math.sin(mark.lng * RAD)), north = up.clone().cross(east), h = sun.high * RAD, w = sun.way * RAD, { r } = made.balls[0];
  made.sun = east.clone().multiplyScalar(Math.cos(h) * Math.sin(w)).addScaledVector(up, Math.sin(h)).addScaledVector(north, Math.cos(h) * Math.cos(w)).toArray(); const at = up.clone().multiplyScalar(r).addScaledVector(east, -150).addScaledVector(north, -30).setLength(r + 92); made.begin = { ...made.begin, at: at.toArray(), ahead: up.clone().multiplyScalar(r + 40).sub(at).toArray() }; return made;
};

const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1, ratio = (now.full ? Math.min(dots, 1.5) : Math.min(dots, 1) * 0.75) * now.ratio; fly.size(w, h, ratio); landing.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; held.eyes = null; now.drag = false; };
const flies = () => now.stage === "space" || (now.stage === "down" && landing.mode === "ship");

// --- What is marked over the picture
const arrow = ([x, y], said, tint) => { const w = window.innerWidth, h = window.innerHeight, far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, k = Math.min((w / 2 - 60) / Math.abs(dx || 1e-6), (h / 2 - 110) / Math.abs(dy || 1e-6)), px = w / 2 + dx * k, py = h / 2 + dy * k; pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); pen.fillText(said, px - dx * 26, py - dy * 22 + 5); };
const spot = ({ x, y }, said, far) => { pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(x, y - 8); pen.lineTo(x + 8, y); pen.lineTo(x, y + 8); pen.lineTo(x - 8, y); pen.closePath(); pen.stroke(); pen.fillStyle = INK; pen.fillText(said, x, y - 32); pen.fillStyle = GOLD; pen.fillText(far, x, y - 15); };
const farSaid = (metres) => (metres > 9950 ? `${number.format(Math.round(metres / 1000))} km` : metres > 950 ? `${(metres / 1000).toFixed(1)} km` : `${number.format(Math.round(metres / 10) * 10)} m`), inside = ({ x, y, front }) => front && x > 0 && x < window.innerWidth && y > 0 && y < window.innerHeight;
const mark = (told) => {
  const w = window.innerWidth, h = window.innerHeight; pen.clearRect(0, 0, w, h); pen.font = "600 15px Figtree, system-ui, sans-serif"; pen.textAlign = "center"; pen.shadowColor = "rgb(0 0 0 / 80%)"; pen.shadowBlur = 4; let on = false;
  if (now.stage === "space") {
    for (const one of told.marks) { if (!one.front || one.hidden) continue; const r = Math.max(9, one.wide * 1.15), tint = one.aimed ? GOLD : RED; on ||= one.aimed; pen.strokeStyle = tint; pen.lineWidth = one.aimed ? 2 : 1.25; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.45); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.45, one.y + b * r); } pen.stroke(); }
    const [to] = told.places; if (inside(to) && !to.hidden) spot(to, WORLDS[now.world].base.name, `${number.format(Math.round(to.far / 10) * 10)} km`); else arrow(to.to, WORLDS[now.world].base.name, GOLD);
  } else if (told.mode === "ship" && told.stage === "air") { const to = told.home; if (inside(to)) { if (to.far > 90) spot(to, told.high > 4000 || to.far > 5000 ? WORLDS[now.world].base.name : "Landing pad", farSaid(to.far)); } else arrow(to.to, WORLDS[now.world].base.name, GOLD); }
  else if (told.mode === "foot" && told.ship.far > 40) { const to = told.ship; if (inside(to)) spot(to, "Your ship", farSaid(to.far)); else arrow(to.to, "Your ship", GOLD); }
  if (now.stage === "space" || (told.mode === "ship" && told.stage === "air")) { const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h; pen.shadowBlur = 0; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; ring(); pen.strokeStyle = on ? GOLD : INK; pen.lineWidth = 1.75; ring(); }
};
const say = (told) => {
  let speed = "", hint = "", key = "", does = "";
  if (now.stage === "space") { speed = `${number.format(Math.round(told.speed))} km a second · ${number.format(Math.round(told.high / 10) * 10)} km up`; hint = now.lost > 0 ? "You have a new ship" : told.low ? "Point your ship at the ground to go down" : ""; }
  else if (told.mode === "ship") {
    if (told.stage === "air") { speed = `${told.speed > 950 ? `${(told.speed / 1000).toFixed(1)} km` : `${number.format(Math.round(told.speed))} m`} a second · ${farSaid(told.high)} up`; if (told.lost) hint = "You lost your ship"; else if (told.forced) hint = "Pull up"; else if (told.waits) hint = "The ground is being made ready"; else if (told.land) { key = "E"; does = told.pad ? "Land on the pad" : "Land here"; } else if (told.low) hint = told.water ? "You can't land on water" : "No room to land here"; }
    else if (told.stage === "landed") { hint = "Hold W to lift off"; if (told.leave) { key = "E"; does = "Get out"; } }
  } else if (told.mode === "foot" && told.near) { key = "E"; does = "Climb in"; }
  $("speed").textContent = speed; $("speed").hidden = !speed; $("hint").textContent = hint; $("hint").hidden = !hint; $("do").hidden = !key; $("key").textContent = key; $("does").textContent = does;
  $("keys").textContent = now.stage !== "space" && told.mode === "foot" ? "W A S D walk · Shift run · Space jump · Mouse look round" : now.stage === "space" ? "W forward · S back · A D sideways · Shift faster · Mouse steers · Left button shoots · Hold right button to look and shoot any way" : told.stage === "air" ? "W forward · S back · A D sideways · Shift faster · Mouse steers · Left button shoots · Hold right button to look and shoot any way" : "";
};

// --- One picture after the other
export const picture = (dt) => {
  let told; if (now.stage === "space") { told = fly.frame(dt, held, pointer); if (landing.goesDown()) { landing.begin(); now.stage = "down"; } }
  else { if (landing.state.stage === "landed" && landing.mode === "ship" && held.ahead) landing.rise(); told = landing.frame(dt, held, pointer); if (told.out) { now.stage = "space"; now.lost = told.lost ? 5 : 0; told = fly.frame(0, held, pointer); } }
  now.lost = Math.max(0, (now.lost || 0) - dt); now.told = told; return told;
};
const turn = (time) => {
  requestAnimationFrame(turn); const real = (time - now.before) / 1000, dt = Math.min(0.05, Math.max(0, real)); now.before = time; if (now.stage === "stopped") return;
  if (now.stage === "pick") { fly.show(dt); landing.prepare(5); return; }
  const told = picture(dt); if (!landing.ready) landing.prepare(5); mark(told); say(told); if (landing.ready && told.mode && told.stage === "landed" && !now.folk && now.world === "mars" && landing.site.home) meet();
  now.count += 1; if (time - now.since >= 1000) { $("fast").textContent = `${number.format(Math.round((now.count * 1000) / (time - now.since)))} pictures a second`; now.count = 0; now.since = time; }
  // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly, and with more again once there is time for them. (Not while the ground is made: that is slower for a moment by itself.)
  if (!landing.ready || real >= 0.5) return; now.slow += real; now.frames += 1; if (now.slow < 2) return; const each = now.slow / now.frames; now.slow = 0; now.frames = 0;
  if (each > 0.03 && now.ratio > 0.5) { if (now.rose) now.most = now.ratio * 0.86; now.ratio = Math.max(0.5, now.ratio * 0.85); now.rose = false; size(); } else if (each < 0.019 && now.ratio < now.most) { now.ratio = Math.min(now.most, now.ratio / 0.85); now.rose = true; size(); }
};
// The people of the city come once he has landed.
const meet = () => {
  const { walk } = landing, solid = walk.solid(), folk = createFolk(walk.scene, "assets/"), there = (x, z) => { for (let r = 0; r < 30; r += 0.7) for (let k = 0; k < Math.max(1, r * 4); k += 1) { const a = (k / Math.max(1, r * 4)) * 6.283, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, to = solid.clear(px, pz, 1.1); if (Math.hypot(to.x - px, to.z - pz) < 1e-6) return { x: px, z: pz }; } return { x, z }; };
  now.folk = folk; landing.onDraw = (dt, camera, fresh, mode) => { if (!landing.site.home) { for (const one of folk.all) one.group.visible = false; } else if (mode === "foot") folk.show(dt, camera, now.full ? 90 : 45, fresh); else for (const one of folk.all) one.group.visible = Math.hypot(one.at.x - camera.position.x, one.at.z - camera.position.z) < 120; };
  folk.fill(PEOPLE, there, () => { walk.renderer.shadowMap.needsUpdate = true; }).catch((error) => { console.error(error); });
};
const press = () => { if (now.stage !== "down") return; const { mode, state } = landing; if (mode === "ship" && state.stage === "air") landing.land(); else if (mode === "ship" && state.stage === "landed") { if (landing.goOut()) lock(); } else if (mode === "foot" && landing.goIn() && document.pointerLockElement) document.exitPointerLock(); };
const lock = () => { if (canvas.requestPointerLock) Promise.resolve(canvas.requestPointerLock()).catch(() => {}); };

export const build = async ({ place = now.world, bars = WORLDS[now.world].bars || AGES[WORLDS[now.world].age].bars, city = cityOf({ ...AGES[WORLDS[now.world].age], bars }), base = WORLDS[now.world].base, sun = WORLDS[now.world].sun, home = "", ports = [], plain = null, mines = false, rover = undefined, finds = null } = {}) => {
  await foundReady([now.ship]); // (How high it stands on its legs is measured from its own shape.)
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  /* (`finds`: { world, had, hour }: the game whose weather and finds it has, and the hour to begin with, which goes on as land.now.hour is set.) */ if (finds) now.hour = finds.hour; const storms = finds && { weather: weatherOf(finds.world, place), hour: () => now.hour }, made = await placed(place, bars, base, sun, home, storms), craft = craftOf(now.ship); if (plain) made.world = { ...made.world, plain: { ...plain, land: landAt(made.world.maps.base, plain.port) } }; skies = createSkies({ made, mark: base, bars }); fly = createFly(canvas, { place: made, calm, craft, on: renderer, heavens: skies.sky }); // (With ore to mine he is on foot as in the game, with nobody about: walk/dig/.)
  let foot = null; const feet = mines || finds ? { begin: (on) => { foot = createAfoot({ ...on, place, base: "assets/", hour: 11.5, calm, ...(mines ? { mines: { room: () => 80, took: () => { now.took = (now.took || 0) + 1; } } } : {}) }); now.foot = foot; return foot; }, moves: () => Boolean(foot), turn: (dt, tall) => { foot.step(dt, held, { tall }); foot.draw(); }, end: () => { foot?.dispose(); foot = null; } } : null;
  landing = createLanding({ feet, fly, on: renderer, canvas, place: made, mark: base, city, craft, calm, full: now.full, painted: skies.painted, folk: "assets/", ports, start: () => new Worker("ground-worker.js", { type: "module" }), /* (`rover`: his rover may be used, and where it is parked, or null: runtime/space/age/rover.js. What the save would be told is kept in `now`.) */ drives: rover === undefined ? null : { kept: rover, keep: (at) => { now.rover = at; } }, seeks: finds && { ...storms, rules: stormRules(finds.world), finds: { kind: WHERE[place], at: placeOfFinds(finds.world, place), had: finds.had, signal: createSignal({ ...storms, at: placeOfFinds(finds.world, place) }), keep: (its) => { now.its = its; } } } }); size(); return { fly, landing, renderer };
};
const pressed = () => { for (const [box, own] of [["worlds", now.world], ["ships", now.ship], ["fuller", String(now.full)]]) for (const one of $(box).children) one.setAttribute("aria-pressed", String(one.dataset.key === own)); };
// (Another ship or another drawing: the ground is made again for it.)
const again = async () => { const was = now.stage; now.stage = "stopped"; $("go").disabled = true; now.folk = null; landing?.dispose(); fly?.dispose(); skies?.dispose(); renderer?.dispose(); try { await build(); } catch (error) { failed(error); return; } $("go").disabled = false; now.stage = was; };
const button = (box, key, name, said, does) => { const one = document.createElement("button"), big = document.createElement("b"), small = document.createElement("span"); one.type = "button"; one.dataset.key = key; big.textContent = name; small.textContent = said; one.append(big, small); one.addEventListener("click", () => { does(); pressed(); }); $(box).append(one); };

// What went wrong, as it is, so that he can copy it. (Only where the browser really has no 3D graphics does it say so.)
const failed = (error) => { console.error(error); const has = Boolean(document.createElement("canvas").getContext("webgl2")); $("go").textContent = "Could not start"; $("told").textContent = has ? "This page has a fault and could not start. It isn't your PC. Please copy the line below and send it to me." : "This browser has 3D graphics (WebGL 2) turned off, and the page needs them."; $("why").textContent = `${error?.name || "Error"}: ${error?.message || error} ${String(error?.stack || "").split("\n").slice(0, 4).join(" ").slice(0, 400)}`; $("told").hidden = $("why").hidden = false; };
const start = async () => {
  for (const [key, one] of Object.entries(WORLDS)) button("worlds", key, one.name, one.said, () => { now.world = key; void again(); });
  for (const [key, one] of Object.entries(OWN_SHIPS)) button("ships", key, one.name, one.gun, () => { now.ship = key; void again(); });
  for (const [full, name, said] of [[true, "Fuller", "Smooth edges, sharper shadows"], [false, "Lighter", "For a slower graphics card"]]) button("fuller", String(full), name, said, () => { now.full = full; void again(); });
  pressed(); try { await build(); } catch (error) { failed(error); return; }
  $("go").disabled = false; $("go").textContent = "Fly"; $("go").addEventListener("click", () => { now.stage = "space"; now.since = performance.now(); now.count = 0; letGo(); pointer.x = pointer.y = 0; fly.begin(); $("pick").hidden = true; $("flight").hidden = false; document.activeElement?.blur(); }); $("do").addEventListener("click", press); $("back").addEventListener("click", () => location.reload());
  window.addEventListener("resize", size); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => { if (now.stage === "pick" || event.ctrlKey || event.metaKey || event.altKey) return; if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } else if (event.code === "KeyE" && !event.repeat) press(); }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { if (held.eyes && flies()) { if (Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) { held.eyes.right += event.movementX * 0.0035; held.eyes.up = Math.max(-1.35, Math.min(1.35, held.eyes.up - event.movementY * 0.0035)); } return; } if (now.stage === "down" && landing.mode === "foot") { if ((now.locked || now.drag) && Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) landing.look(event.movementX * 0.0022, -event.movementY * 0.0022); return; } if (now.locked) return; pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; });
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; }); document.addEventListener("pointerlockchange", () => { now.locked = document.pointerLockElement === canvas; pointer.x = pointer.y = 0; });
  // (Mouse events here: the second button pressed while the first is down gives no pointer event of its own.)
  canvas.addEventListener("mousedown", (event) => { if (event.button === 2 && flies()) { held.eyes = { right: 0, up: 0 }; pointer.x = pointer.y = 0; return; } if (event.button !== 0) return; if (flies()) held.fire = true; else if (landing.mode === "foot") { now.drag = true; if (!now.locked) lock(); } }); canvas.addEventListener("contextmenu", (event) => event.preventDefault()); window.addEventListener("mouseup", (event) => { if (event.button === 2 && held.eyes) { held.eyes = null; pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; } if (event.button === 0) { held.fire = false; now.drag = false; } });
  now.before = performance.now(); requestAnimationFrame(turn);
};
// (shoot.mjs draws single pictures: it opens the page with #still and does the rest itself.)
// (`passes(hour, seconds)`: the sun goes on to where the clock has it, as land/inGame.js does it.)
let stood = null, passed = 0; const passes = (hour, seconds) => { const { site } = landing, to = sunWay(hour).applyQuaternion(site.turn); passed += seconds; if (stood && !goesOn(to.angleTo(stood), passed)) return false; stood = to.clone(); passed = 0; fly.lit.sun.copy(to); skies.sunAt(to); landing.sunMoved(); return true; };
window.land = { THREE, passes, placed, now, held, pointer, build, picture, size, mark, say, meet, cityOf, AGES, get fly() { return fly; }, get landing() { return landing; }, get renderer() { return renderer; } };
if (location.hash !== "#still") start();
