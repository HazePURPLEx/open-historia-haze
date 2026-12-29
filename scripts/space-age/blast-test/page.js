/*! Open Historia — the test page for watching a world blown up: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one page of it. The flying is src/Game/Space/fly, the blast src/Game/Space/fly/blast.js.
import * as THREE from "three";
import { OWN_SHIPS } from "../../../src/runtime/space/age/ownShips.js";
import { createBlast, WHEN } from "../../../src/Game/Space/fly/blast.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";

const $ = (id) => document.getElementById(id), canvas = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", INK = "#f1f4f6", number = new Intl.NumberFormat("en-GB"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, held = {}, pointer = { x: 0, y: 0 };
const WORLDS = {
  mars: { place: "mars", name: "Mars", said: "Red desert, thin air", bars: { air: 0.12, warmth: 0.1, water: 0, life: 0 } },
  green: { place: "p:alpha-centauri:4", name: "Alpha Centauri IV", said: "Seas, clouds and forests", bars: { air: 1, warmth: 0.8, water: 1, life: 0.9 } },
  moon: { place: "moon", name: "The Moon", said: "Bare rock, no air", bars: { air: 0, warmth: 0, water: 0, life: 0 } },
  jupiter: { place: "jupiter", name: "A moon of Jupiter", said: "The giant stands behind it", bars: { air: 0, warmth: 0, water: 0, life: 0 } },
};
const now = { stage: "pick", ship: "kestrel", world: "mars", full: true, before: 0, ratio: 1, most: 1, rose: false, slow: 0, frames: 0, told: null, count: 0, since: 0 }; let renderer = null, fly = null, blast = null, made = null;

// Where he begins: far enough to see all of the world and the weapon beside it, with the Sun over his left shoulder.
export const placed = async ({ place, bars }) => {
  const its = await placeToFly({ place, bars }), { r } = its.balls[0], V = (a) => new THREE.Vector3(...a), eye = V(its.begin.at).normalize(), up = new THREE.Vector3(0, 1, 0).addScaledVector(eye, -eye.y).normalize(), right = up.clone().cross(eye).normalize(), giant = its.balls[1];
  // (Beside a giant he stands so that it is behind the moon and to the right.)
  if (giant) { up.set(...its.giant.pole); const to = giant.at instanceof THREE.Vector3 ? giant.at.clone().normalize() : V(giant.at).normalize(); up.addScaledVector(to, -up.dot(to)).normalize(); eye.copy(to).negate().applyAxisAngle(up, 0.42).normalize(); up.addScaledVector(eye, -up.dot(eye)).normalize(); right.copy(up).cross(eye).normalize(); }
  const from = right.clone().multiplyScalar(-0.92).addScaledVector(up, 0.34).addScaledVector(eye, 0.2).normalize(), at = eye.clone().multiplyScalar(r * 3.3); its.sun = right.clone().multiplyScalar(-0.62).addScaledVector(up, 0.38).addScaledVector(eye, 0.72).normalize().toArray();
  its.begin = { ...its.begin, at: at.toArray(), ahead: from.clone().multiplyScalar(r * 0.72).sub(at).toArray(), level: up.toArray() }; return { its, from: from.toArray(), aside: eye.toArray(), r };
};
const load = () => { fly.blast = null; blast = createBlast({ world: made.its.world, r: made.r, from: made.from, aside: made.aside, calm }); fly.blast = blast; };

const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.size(w, h, (now.full ? Math.min(dots, 1.5) : Math.min(dots, 1) * 0.75) * now.ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const mark = () => { const w = window.innerWidth, h = window.innerHeight; pen.clearRect(0, 0, w, h); const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; ring(); pen.strokeStyle = held.fire ? GOLD : INK; pen.lineWidth = 1.75; ring(); };
const say = (told) => {
  const { stage, seconds } = blast.told; $("speed").textContent = `${number.format(Math.round(told.speed))} km a second`; $("keys").textContent = "W forward · S back · A D sideways · Shift faster · Mouse steers · Left button shoots";
  const ready = stage === "waits", again = stage === "over" || (stage === "burst" && seconds > WHEN.bursts + 24); $("do").hidden = !ready && !again; $("key").textContent = "E"; $("does").textContent = ready ? "Fire the Sunderer" : "Put it back and watch again";
};
const press = () => { if (now.stage !== "fly" || $("do").hidden) return; if (blast.told.stage === "waits") blast.begin(); else { fly.home(); load(); letGo(); } };

export const picture = (dt) => { fly.state.targets = fly.state.targets.filter(({ kind }) => kind !== "drone"); fly.state.waits.length = 0; now.told = fly.frame(dt, held, pointer); return now.told; };
const turn = (time) => {
  requestAnimationFrame(turn); const real = (time - now.before) / 1000, dt = Math.min(0.05, Math.max(0, real)); now.before = time; if (now.stage === "stopped") return;
  if (now.stage === "pick") { fly.show(dt); return; }
  // (Made another size only just before it is drawn: that wipes it.)
  if (now.sized === false) { now.sized = true; size(); }
  const told = picture(dt); mark(); say(told); now.count += 1; if (time - now.since >= 1000) { $("fast").textContent = `${number.format(Math.round((now.count * 1000) / (time - now.since)))} pictures a second`; now.count = 0; now.since = time; }
  // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly, and with more again once there is time for them.
  if (real >= 0.5) return; now.slow += real; now.frames += 1; if (now.slow < 1) return; const each = now.slow / now.frames; now.slow = 0; now.frames = 0;
  if (each > 0.03 && now.ratio > 0.5) { if (now.rose) now.most = now.ratio * 0.86; now.ratio = Math.max(0.5, now.ratio * 0.85); now.rose = false; now.sized = false; } else if (each < 0.019 && now.ratio < now.most) { now.ratio = Math.min(now.most, now.ratio / 0.85); now.rose = true; now.sized = false; }
};

export const build = async () => { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); made = await placed(WORLDS[now.world]); fly = createFly(canvas, { place: made.its, calm, craft: craftOf(now.ship), on: renderer }); load(); size(); return { fly, blast }; };
const pressed = () => { for (const [box, own] of [["ships", now.ship], ["worlds", now.world], ["fuller", String(now.full)]]) for (const one of $(box).children) one.setAttribute("aria-pressed", String(one.dataset.key === own)); };
const button = (box, key, name, said, does) => { const one = document.createElement("button"), big = document.createElement("b"), small = document.createElement("span"); one.type = "button"; one.dataset.key = key; big.textContent = name; small.textContent = said; one.append(big, small); one.addEventListener("click", () => { does(); pressed(); }); $(box).append(one); };
// What went wrong, as it is, so that he can copy it. (Only where the browser really has no 3D graphics does it say so.)
const failed = (error) => { console.error(error); const has = Boolean(document.createElement("canvas").getContext("webgl2")); $("go").textContent = "Could not start"; $("told").textContent = has ? "This page has a fault and could not start. It isn't your PC. Please copy the line below and send it to me." : "This browser has 3D graphics (WebGL 2) turned off, and the page needs them."; $("why").textContent = `${error?.name || "Error"}: ${error?.message || error} ${String(error?.stack || "").split("\n").slice(0, 4).join(" ").slice(0, 400)}`; $("told").hidden = $("why").hidden = false; };
// (Another world is made ready while he waits; only the last one he pressed counts.)
let asked = 0; const elsewhere = async () => { const mine = (asked += 1); $("go").disabled = true; try { const next = await placed(WORLDS[now.world]); if (mine !== asked) return; await fly.arrive(next.its); if (mine !== asked) return; made = next; load(); $("go").disabled = false; } catch (error) { failed(error); } };
const start = async () => {
  for (const [key, one] of Object.entries(OWN_SHIPS)) button("ships", key, one.name, one.gun, () => { now.ship = key; fly?.choose(craftOf(key)); });
  for (const [key, one] of Object.entries(WORLDS)) button("worlds", key, one.name, one.said, () => { if (now.world === key) return; now.world = key; if (fly) void elsewhere(); });
  for (const [full, name, said] of [[true, "Fuller", "Smooth edges, sharper"], [false, "Lighter", "For a slower graphics card"]]) button("fuller", String(full), name, said, () => { now.full = full; if (fly) size(); });
  pressed(); try { await build(); } catch (error) { failed(error); return; }
  $("go").disabled = false; $("go").textContent = "Fly"; $("go").addEventListener("click", () => { now.stage = "fly"; now.since = performance.now(); now.count = 0; letGo(); pointer.x = pointer.y = 0; fly.home(); fly.begin(); $("pick").hidden = true; $("flight").hidden = false; document.activeElement?.blur(); }); $("do").addEventListener("click", press); $("back").addEventListener("click", () => { now.stage = "pick"; letGo(); fly.home(); load(); pen.clearRect(0, 0, window.innerWidth, window.innerHeight); $("flight").hidden = true; $("pick").hidden = false; });
  window.addEventListener("resize", size); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => { if (now.stage !== "fly" || event.ctrlKey || event.metaKey || event.altKey) return; if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } else if (event.code === "KeyE" && !event.repeat) press(); }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  // (Over a button he steers straight on, so that the world stays before him.)
  window.addEventListener("pointermove", (event) => { if (event.target.closest?.("button")) { pointer.x = pointer.y = 0; return; } pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; }); document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  canvas.addEventListener("pointerdown", (event) => { if (event.button === 0 && now.stage === "fly") held.fire = true; }); window.addEventListener("pointerup", (event) => { if (event.button === 0) held.fire = false; });
  now.before = performance.now(); requestAnimationFrame(turn);
};
// (shoot.mjs draws single pictures: it opens the page with #still and does the rest itself.)
window.blow = { THREE, now, held, pointer, build, picture, size, get fly() { return fly; }, get blast() { return blast; }, get made() { return made; } };
if (location.hash !== "#still") start();
