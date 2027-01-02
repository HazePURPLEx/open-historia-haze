/*! Open Historia — the page to walk through the Ouranth's avenue © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. tryBuild.mjs puts it and what it loads side by side. (As ../street/try.js, but those who float there are drawn by made/street/drifters.js.)
import { createMade } from "../../../../src/Game/Space/made/scene.js";
import { createDrifters } from "../../../../src/Game/Space/made/street/drifters.js";
import folk from "../../../../src/Game/Space/made/street/ouranthFolk.js";
import street from "../../../../src/Game/Space/made/worlds/ouranth-street.js";
import { inSteps } from "../../../../src/Game/Space/fly/pace.js";
import { createWalker, EYE } from "../../../../src/Game/Space/walk/walker.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, held = {}, TIERS = ["low", "medium", "maximum"], KINDS = ["first", "flowers", "both"];
/** Three places to stand, and what to look at from each. */
const PLACES = { star: { x: -7.5, z: 3, turn: -0.12, up: 0.12, says: "Look up the avenue: the star, the terraces, and the train on your left." }, hall: { x: 20.6, z: -65.6, turn: 2.28, up: 0.07, says: "Look at the one who stands before the table, the galaxy over the table and the wall of memories." }, back: { x: 2, z: -88, turn: Math.PI, up: 0.1, says: "Look back down the avenue: the towers, the terraces and the train." } };
let it = null, walker = null, people = null, kind = "both", before = 0, tier = matchMedia("(pointer: coarse)").matches ? "low" : "maximum", said = 0; const took = [];
const size = () => it.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, tier === "maximum" ? 2 : 1.5));
const look = () => { const { me } = walker, c = it.camera, level = Math.cos(me.up), y = me.y + EYE + Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); it.follow(me.x, me.z); };
const stand = (name) => { const { says, ...at } = PLACES[name]; Object.assign(walker.me, at, { y: 0, vx: 0, vz: 0 }); $("says").textContent = says; for (const one of Object.keys(PLACES)) $(one).setAttribute("aria-pressed", String(one === name)); };
const turn = (now) => {
  requestAnimationFrame(turn); const real = Math.min(0.5, (now - before) / 1000); before = now; inSteps(real, (dt) => walker.step(dt, held)); it.all.seconds.value += real; people.step(Math.min(real, 0.1), it.all.seconds.value, walker.me); look(); const told = it.render(); took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift();
  if (now - said > 500) { let most = 0; for (let n = 1; n < took.length; n += 1) most = Math.max(most, took[n] - took[n - 1]); $("told").textContent = `${took.length - 1} pictures a second, longest ${Math.round(most)} ms`; $("more").textContent = `${(told.triangles / 1e6).toFixed(1)} million triangles in ${told.calls} pieces`; said = now; }
};
const say = () => { for (const one of TIERS) $(one).setAttribute("aria-pressed", String(one === tier)); };
const graphics = (how) => { if (!it || tier === how) return; tier = how; say(); it.graphics(tier); size(); took.length = 0; };
const go = async () => {
  $("go").hidden = true; $("wait").hidden = false; const from = performance.now();
  try {
    const skins = await (await fetch("skins.webp")).blob(); it = createMade({ canvas: $("c"), say: street, hour: "dusk", worker: () => new Worker("worker.js"), skins, base: "" }); it.graphics(tier); size(); await it.ready(); people = await createDrifters({ made: it, ...folk, base: "" }); walker = createWalker({ ...PLACES.star, solid: it.solid(), ground: it.ground, sea: it.sea }); stand("star"); look(); it.render(); it.render();
  } catch (error) { console.error(error); $("wait").textContent = "The avenue didn't load. Reload the page to try again; if it stays like this, your browser may be drawing without the graphics card."; return; }
  who(kind); $("talk").hidden = true; $("play").hidden = false; $("loaded").textContent = `Ready after ${((performance.now() - from) / 1000).toFixed(1)} s`; say(); before = performance.now(); requestAnimationFrame(turn);
};
const who = (one) => { kind = one; for (const each of KINDS) $(each).setAttribute("aria-pressed", String(each === kind)); people?.only(kind === "both" ? ["first", "flowers"] : [kind]); }; for (const one of KINDS) $(one).onclick = () => { who(one); $(one).blur(); };
$("go").onclick = go; for (const one of TIERS) $(one).onclick = () => { graphics(one); $(one).blur(); }; for (const one of Object.keys(PLACES)) $(one).onclick = () => { stand(one); $(one).blur(); };
window.addEventListener("keydown", (e) => { const k = KEYS[e.code]; if (k && it) { held[k] = true; e.preventDefault(); } }); window.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", () => { for (const k of Object.keys(held)) held[k] = false; }); window.addEventListener("resize", () => { if (it) size(); });
// Turning: the mouse or a finger drawn over the picture; on a phone the left side walks.
const fingers = new Map(); $("play").addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walks: e.pointerType !== "mouse" && e.clientX < window.innerWidth * 0.4 }); if (e.pointerType === "mouse") Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); });
window.addEventListener("pointermove", (e) => { if (!walker) return; const f = fingers.get(e.pointerId); if (document.pointerLockElement === $("play")) { walker.look(e.movementX * 0.0022, -e.movementY * 0.0022); return; } if (!f) return; if (f.walks) { const dx = e.clientX - f.x0, dy = e.clientY - f.y0; Object.assign(held, { ahead: dy < -14, back: dy > 14, left: dx < -22, right: dx > 22, fast: dy < -70 }); } else walker.look(-(e.clientX - f.x) * 0.005, (e.clientY - f.y) * 0.005); f.x = e.clientX; f.y = e.clientY; });
for (const kind of ["pointerup", "pointercancel"]) window.addEventListener(kind, (e) => { if (fingers.get(e.pointerId)?.walks) Object.assign(held, { ahead: false, back: false, left: false, right: false, fast: false }); fingers.delete(e.pointerId); });
window.trial = { get it() { return it; }, get walker() { return walker; }, get people() { return people; } };
