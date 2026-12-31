/*! Open Historia — the page to walk through the street that was lit beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. tryBuild.mjs puts it and what it loads side by side.
import { createCrowd } from "../../../../src/Game/Space/made/crowd/crowd.js";
import { createMade } from "../../../../src/Game/Space/made/scene.js";
import people from "../../../../src/Game/Space/made/street/folk.js";
import { streetPlace } from "../../../../src/Game/Space/made/street/people.js";
import street from "../../../../src/Game/Space/made/worlds/liss-street.js";
import { inSteps } from "../../../../src/Game/Space/fly/pace.js";
import { createWalker, EYE } from "../../../../src/Game/Space/walk/walker.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, held = {}, TIERS = ["low", "medium", "maximum"], PEOPLE = 56, START = { x: 0.1, z: 0.9, turn: -0.035, up: 0.02 };
let it = null, walker = null, crowd = null, before = 0, tier = matchMedia("(pointer: coarse)").matches ? "low" : "maximum", said = 0; const took = [];
const size = () => it.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5));
const look = () => { const { me } = walker, c = it.camera, level = Math.cos(me.up), y = me.y + EYE + Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); it.follow(me.x, me.z); };
const start = () => Object.assign(walker.me, START, { y: 0, vx: 0, vz: 0 });
const turn = (now) => {
  requestAnimationFrame(turn); const real = Math.min(0.5, (now - before) / 1000); before = now; inSteps(real, (dt) => walker.step(dt, held)); if (crowd) { crowd.step(Math.min(real, 0.1), walker.me); it.all.seconds.value = crowd.mind.seconds; } else it.all.seconds.value += real;
  look(); crowd?.show(Math.min(real, 0.1)); const told = it.render(); took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift();
  if (now - said > 500) { let most = 0; for (let n = 1; n < took.length; n += 1) most = Math.max(most, took[n] - took[n - 1]); $("told").textContent = `${took.length - 1} pictures a second, longest ${Math.round(most)} ms`; $("more").textContent = `${(told.triangles / 1e6).toFixed(1)} million triangles in ${told.calls} pieces, ${crowd ? crowd.mind.used : 0} people`; said = now; }
};
const say = () => { for (const one of TIERS) $(one).setAttribute("aria-pressed", String(one === tier)); };
const graphics = (how) => { if (!it || tier === how) return; tier = how; say(); it.graphics(tier); took.length = 0; };
/** One of the page's files, with how much of it has come. */
const got = async (file, note) => { const answer = await fetch(file); if (!answer.ok) throw new Error(`${file}: ${answer.status}`); const parts = [], reader = answer.body.getReader(); let sum = 0; for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); sum += value.length; note(sum); } return new Blob(parts); };
const go = async () => {
  $("go").hidden = true; const from = performance.now(), come = {}, note = (name) => (bytes) => { come[name] = bytes; $("wait").textContent = `Loading, ${(Object.values(come).reduce((a, b) => a + b, 0) / 1e6).toFixed(0)} of 31 MB`; }; $("wait").hidden = false;
  try {
    const [skins, folk] = await Promise.all([got("skins.webp", note("skins")), got(`space-age/made/${people.pack}`, note("people")), got(`${street.street}street.bin`, note("street"))]); $("wait").textContent = "Your graphics card is getting ready.";
    it = createMade({ canvas: $("c"), say: street, hour: "dusk", worker: () => new Worker("worker.js"), skins, base: "" }); it.graphics(tier); size(); await it.ready(); walker = createWalker({ ...START, solid: it.solid(), ground: it.ground, sea: it.sea }); walker.me.up = START.up; look();
    crowd = await createCrowd({ made: it, place: streetPlace(it), people, file: await folk.arrayBuffer(), most: PEOPLE, hour: 20 }); crowd.many(PEOPLE, walker.me); for (let n = 0; n < 300; n += 1) crowd.step(0.1, walker.me); crowd.show(0.03); it.all.seconds.value = crowd.mind.seconds; it.render(); it.render();
  } catch (error) { console.error(error); $("wait").textContent = "The street didn't load. Reload the page to try again; if it stays like this, your browser may be drawing without the graphics card."; return; }
  $("talk").hidden = true; $("play").hidden = false; $("loaded").textContent = `Ready after ${((performance.now() - from) / 1000).toFixed(1)} s`; say(); before = performance.now(); requestAnimationFrame(turn);
};
$("go").onclick = go; for (const one of TIERS) $(one).onclick = () => { graphics(one); $(one).blur(); }; $("back").onclick = () => { start(); $("back").blur(); };
window.addEventListener("keydown", (e) => { if (it && !$("play").hidden && !e.repeat && e.code === "KeyG") graphics(TIERS[(TIERS.indexOf(tier) + 1) % 3]); const k = KEYS[e.code]; if (k) { held[k] = true; if (it) e.preventDefault(); } }); window.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", () => { for (const k of Object.keys(held)) held[k] = false; }); window.addEventListener("resize", () => { if (it) size(); });
// Turning: the mouse or a finger drawn over the picture; on a phone the left side walks.
const fingers = new Map(); $("play").addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walks: e.pointerType !== "mouse" && e.clientX < window.innerWidth * 0.4 }); if (e.pointerType === "mouse") Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); });
window.addEventListener("pointermove", (e) => { if (!walker) return; const f = fingers.get(e.pointerId); if (document.pointerLockElement === $("play")) { walker.look(e.movementX * 0.0022, -e.movementY * 0.0022); return; } if (!f) return; if (f.walks) { const dx = e.clientX - f.x0, dy = e.clientY - f.y0; Object.assign(held, { ahead: dy < -14, back: dy > 14, left: dx < -22, right: dx > 22, fast: dy < -70 }); } else walker.look(-(e.clientX - f.x) * 0.005, (e.clientY - f.y) * 0.005); f.x = e.clientX; f.y = e.clientY; });
for (const kind of ["pointerup", "pointercancel"]) window.addEventListener(kind, (e) => { if (fingers.get(e.pointerId)?.walks) Object.assign(held, { ahead: false, back: false, left: false, right: false, fast: false }); fingers.delete(e.pointerId); });
window.trial = { get it() { return it; }, get walker() { return walker; }, get crowd() { return crowd; }, held };
