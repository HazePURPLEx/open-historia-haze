/*! Open Historia — the page to walk through the Hurn's street © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. tryBuild.mjs puts it and what it loads side by side. (After ../street/try.js, with three hours and three places to stand.)
import { createMade } from "../../../../src/Game/Space/made/scene.js";
import people from "../../../../src/Game/Space/made/street/hurnFolk.js";
import { createWalkers } from "../../../../src/Game/Space/made/street/walkers.js";
import { HOURS, streetAt } from "../../../../src/Game/Space/made/worlds/hurn-street.js";
import { inSteps } from "../../../../src/Game/Space/fly/pace.js";
import { createWalker, EYE } from "../../../../src/Game/Space/walk/walker.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, held = {}, TIERS = ["low", "medium", "maximum"];
const PLACES = [
  { id: "forge", x: 3.3, z: -4.6, turn: 0.44, up: 0.02, says: "The new corner: is this detailed enough to do the whole street like it?" },
  { id: "inside", x: 6.5, z: -6.2, turn: 0.43, up: -0.02, says: "Inside the forge: do the people and their things hold up close?" },
  { id: "tram", x: 0, z: 0, turn: -0.175, up: 0.11, says: "The view of the picture. Everything beyond the forge is still the old street." },
  { id: "horns", x: -0.6, z: -44, turn: 0.03, up: 0.14, says: "The horns and the Great Hold: is it big and dark enough for their ruler?" },
];
let folk = null, it = null, walker = null, before = 0, tier = matchMedia("(pointer: coarse)").matches ? "low" : "maximum", hour = "night", place = PLACES[0], said = 0, skins = null, busy = false; const took = [];
const size = () => it.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2));
const look = () => { const { me } = walker, c = it.camera, level = Math.cos(me.up), y = me.y + EYE + Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); it.follow(me.x, me.z); };
const press = () => { for (const one of TIERS) $(one).setAttribute("aria-pressed", String(one === tier)); for (const one of Object.keys(HOURS)) $(one).setAttribute("aria-pressed", String(one === hour)); for (const one of PLACES) $(one.id).setAttribute("aria-pressed", String(one === place)); $("says").textContent = place.says; };
const stand = (one) => { place = one; const { x, z, turn, up } = one; Object.assign(walker.me, { x, z, turn, up, y: 0, vx: 0, vz: 0 }); press(); };
const turn = (now) => {
  requestAnimationFrame(turn); const real = Math.min(0.5, (now - before) / 1000); before = now; if (!it || busy) return; inSteps(real, (dt) => walker.step(dt, held)); { const { me } = walker, free = folk.clear(me.x, me.z); me.x = free.x; me.z = free.z; folk.step(Math.min(real, 0.1), me); } it.all.seconds.value += real; look(); const told = it.render(); took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift();
  if (now - said > 500) { let most = 0; for (let n = 1; n < took.length; n += 1) most = Math.max(most, took[n] - took[n - 1]); $("told").textContent = `${took.length - 1} pictures a second, longest ${Math.round(most)} ms`; $("more").textContent = `${(told.triangles / 1e6).toFixed(1)} million triangles in ${told.calls} pieces`; said = now; }
};
const graphics = (how) => { if (!it || busy || tier === how) return; tier = how; press(); it.graphics(tier); took.length = 0; };
/** Opens the street at one of its hours; he stays where he is. */
const open = async (next) => {
  if (busy) return; busy = true; const me = walker?.me, from = performance.now(); $("wait").hidden = false; $("wait").textContent = "Loading the street.";
  try {
    skins ||= await (async () => { const a = await fetch("skins.webp"); if (!a.ok) throw new Error(`skins: ${a.status}`); return a.blob(); })();
    folk?.dispose(); folk = null; it?.dispose(); it = null; const canvas = document.createElement("canvas"); canvas.id = "c"; $("c").replaceWith(canvas); hour = next; const one = createMade({ canvas, say: streetAt(hour), hour: "day", worker: () => new Worker("worker.js"), skins, base: "" }); it = one; it.graphics(tier); size(); await it.ready();
    walker = createWalker({ x: 0, z: 0, turn: 0, solid: it.solid(), ground: it.ground, sea: it.sea }); if (me) Object.assign(walker.me, { x: me.x, y: me.y, z: me.z, turn: me.turn, up: me.up }); else stand(place); look();
    // (A page like this may show a picture out of a file, but not fetch it a second time: so the figures' pictures take the plain way.)
    const quick = window.createImageBitmap; window.createImageBitmap = undefined; try { folk = await createWalkers({ made: one, ...people, folder: people.folder }); } finally { window.createImageBitmap = quick; } folk.step(0.02, walker.me); it.render(); folk.shine(); it.render(); it.render();
  } catch (error) { console.error(error); busy = false; $("wait").textContent = "The street didn't load. Reload the page to try again; if it stays like this, your browser may be drawing without the graphics card."; return; }
  busy = false; took.length = 0; $("wait").hidden = true; $("talk").hidden = true; $("play").hidden = false; $("loaded").textContent = `Ready after ${((performance.now() - from) / 1000).toFixed(1)} s`; press();
};
$("go").onclick = async () => { $("go").hidden = true; await open("night"); before = performance.now(); if (it) requestAnimationFrame(turn); };
for (const one of TIERS) $(one).onclick = () => { graphics(one); $(one).blur(); }; for (const one of Object.keys(HOURS)) $(one).onclick = () => { if (one !== hour) open(one); $(one).blur(); }; for (const one of PLACES) $(one.id).onclick = () => { if (walker && !busy) stand(one); $(one.id).blur(); };
window.addEventListener("keydown", (e) => { const k = KEYS[e.code]; if (k) { held[k] = true; if (it) e.preventDefault(); } }); window.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", () => { for (const k of Object.keys(held)) held[k] = false; }); window.addEventListener("resize", () => { if (it) size(); });
// Turning: the mouse or a finger drawn over the picture; on a phone the left side walks.
const fingers = new Map(); $("play").addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walks: e.pointerType !== "mouse" && e.clientX < window.innerWidth * 0.4 }); if (e.pointerType === "mouse") Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); });
window.addEventListener("pointermove", (e) => { if (!walker) return; const f = fingers.get(e.pointerId); if (document.pointerLockElement === $("play")) { walker.look(e.movementX * 0.0022, -e.movementY * 0.0022); return; } if (!f) return; if (f.walks) { const dx = e.clientX - f.x0, dy = e.clientY - f.y0; Object.assign(held, { ahead: dy < -14, back: dy > 14, left: dx < -22, right: dx > 22, fast: dy < -70 }); } else walker.look(-(e.clientX - f.x) * 0.005, (e.clientY - f.y) * 0.005); f.x = e.clientX; f.y = e.clientY; });
for (const kind of ["pointerup", "pointercancel"]) window.addEventListener(kind, (e) => { if (fingers.get(e.pointerId)?.walks) Object.assign(held, { ahead: false, back: false, left: false, right: false, fast: false }); fingers.delete(e.pointerId); });
