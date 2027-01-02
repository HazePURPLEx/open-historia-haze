/*! Open Historia — the page to try the life of the great swamp on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. beastBuild.mjs puts it, its worker and the description of the world into one file. Every key and button it has is named on its first screen.
import { createGun } from "../../../src/Game/Space/made/law/gun.js";
import { BODIES } from "../../../src/Game/Space/made/beasts/bodies.js";
import { createBeasts } from "../../../src/Game/Space/made/beasts/beasts.js";
import { createSuit } from "../../../src/Game/Space/made/beasts/suit.js";
import { createVoices } from "../../../src/Game/Space/made/beasts/voices.js";
import { FINE } from "../../../src/Game/Space/made/creatures/body.js";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { kitOf } from "../../../src/Game/Space/made/special/index.js";
import { withOver } from "../../../src/Game/Space/made/special/overhead.js";
import { inSteps } from "../../../src/Game/Space/fly/pace.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump", KeyR: "load" }, held = {}, say = window.SAY, FOV = 65;
const worker = () => new Worker(URL.createObjectURL(new Blob([window.WORKER], { type: "text/javascript" }))); let hands = worker; try { worker().terminate(); } catch { hands = null; }
const skins = new Blob([Uint8Array.from(atob(window.SKINS), (c) => c.charCodeAt(0))], { type: "image/webp" }), ARMS = { Digit1: { id: "pistol", arm: "pistol", look: "" }, Digit2: { id: "rifle", arm: "rifle", look: "" }, Digit3: null }, NAMES = { pistol: "Pistol", rifle: "Rifle" }, LEVELS = { high: "medium", medium: "low", low: "high" };
// Each body is grown once, by a worker of its own, beside the page.
let grows = null; const grown = () => (grows ||= Promise.all(Object.keys(BODIES).map((name) => new Promise((ok, no) => { const one = new Worker(URL.createObjectURL(new Blob([window.GROWER], { type: "text/javascript" }))); one.onmessage = ({ data }) => { one.terminate(); if (data.error) no(new Error(data.error)); else ok([name, data.made]); }; one.onerror = (e) => no(new Error(e.message)); one.postMessage({ name, fine: FINE }); }))).then(Object.fromEntries, (error) => { grows = null; throw error; }));
let graphics = "high", night = false, it = null, walker = null, beasts = null, gun = null, frame = 0, before = 0, busy = false, goes = false, down = 0, mark = 0, struck = 0, said = 0, spent = 0; const suit = createSuit(), voices = createVoices(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, told = {}, took = [];
const size = () => it?.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)), say_ = (text, seconds = 5) => { $("says").textContent = text; $("says").hidden = false; said = seconds; }, once = (key, text, seconds = 7) => { if (told[key]) return; told[key] = true; say_(text, seconds); };
const hears = (what, one, where) => {
  voices.say(what, one.kind, where, one.luck); if (where.far > 45) return;
  if (what === "dark") once("dark", "The lampkin put out its light. A hunter is on its way."); else if (what === "chirps") once("chirps", "Lampkins are curious. Stand still and they come closer."); else if (what === "alarm") once("alarm", "Reedwalkers run from whoever comes fast. Walk slowly and you get closer."); else if (what === "warns" && where.far < 9) once("warns", "Jaws open means it is about to bite. Step back."); else if (what === "dies" && one.kind !== "lurker") once("dies", "A dead animal draws mirelurks.");
};
const look = () => { const { me } = walker, c = it.camera, level = Math.cos(me.up); c.position.set(me.x, me.y + EYE + Math.sin(me.steps * 4.2) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)) * (calm ? 0 : 1), me.z); c.lookAt(c.position.x + Math.sin(me.turn) * level, c.position.y + Math.sin(me.up), c.position.z - Math.cos(me.turn) * level); c.updateMatrixWorld(); it.follow(me.x, me.z); };
const takes = (key) => { const one = ARMS[key]; gun.take(one); $("arm").hidden = !one; $("cross").hidden = !one; };
const gives = () => { down = 2.6; $("dark").hidden = false; $("dark").textContent = "Your suit gave out. You wake where you landed."; for (const k of Object.keys(held)) held[k] = false; };
const turn = (now) => {
  frame = requestAnimationFrame(turn); const real = Math.min(0.25, (now - before) / 1000); before = now; if (!it || !goes) return; const t0 = performance.now(), { me } = walker; it.all.seconds.value += real;
  if (down > 0) { down -= real; if (down <= 1.3 && suit.strain >= 1) { const { x, z, turn: way } = say.start; Object.assign(me, { x, z, turn: way, up: 0.04, y: it.ground(x, z), vx: 0, vz: 0, vy: 0, air: false }); suit.whole(); beasts.minds.calm(); } if (down <= 0) $("dark").hidden = true; }
  inSteps(real, (dt) => { if (down <= 0) walker.step(dt, held); suit.step(dt); for (const { harm, from } of beasts.step(dt, { x: me.x, z: me.z, turn: me.turn, speed: Math.hypot(me.vx, me.vz), vx: me.vx, vz: me.vz, down: down > 0 })) { if (down > 0) continue; struck = 0.5; gun.sounds.bite?.(); if (!calm) walker.look((Math.random() - 0.5) * 0.10, 0.04); const l = Math.hypot(me.x - from.x, me.z - from.z) || 1; me.vx += ((me.x - from.x) / l) * 3.5; me.vz += ((me.z - from.z) / l) * 3.5; if (suit.struck(harm)) gives(); } gun.step(dt, held, down <= 0); });
  look(); gun.show(real, { fov: FOV, tall: window.innerHeight }); beasts.show(); const drawn = it.render(); spent += performance.now() - t0;
  mark = Math.max(0, mark - real); struck = Math.max(0, struck - real); said -= real; if (said <= 0) $("says").hidden = true; $("hit").hidden = !mark; $("struck").hidden = !struck; $("suit").hidden = suit.strain <= 0; $("whole").style.width = `${Math.round((1 - suit.strain) * 100)}%`; if (gun.gun) $("arm").textContent = `${NAMES[gun.id]} ${gun.gun.loading ? "loading" : `${gun.gun.loaded} / ${gun.gun.arm.holds}`}`;
  took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift(); if (now - (turn.said || 0) > 500) { $("told").textContent = `${took.length - 1} pictures a second, ${(drawn.triangles / 1e6).toFixed(1)} million triangles`; turn.said = now; }
};
const shut = () => { cancelAnimationFrame(frame); gun?.dispose(); beasts?.dispose(); it?.dispose(); gun = beasts = it = null; const old = $("c"), next = old.cloneNode(); old.replaceWith(next); };
/** Into the swamp, by day or by night; `at`: where he stood, when the hour changes under him. */
const go = async (dark, at = null) => {
  if (busy) return; busy = true; const bodies = grown(); goes = false; night = dark; $("first").hidden = true; $("wait").hidden = false; $("wait").textContent = at ? (dark ? "Night falls" : "The day breaks") : "The great swamp"; await new Promise((ok) => { setTimeout(ok, 60); }); shut();
  try {
    it = withOver(createMade({ canvas: $("c"), say, hour: dark ? "night" : "day", worker: hands, skins, shapes: kitOf() }), say); it.graphics(graphics); size(); const { x, z, turn: way } = at || say.start; walker = createWalker({ x, z, turn: way, solid: it.solid(), ground: it.ground, sea: it.sea, gravity: say.pull }); walker.me.up = 0.04; look(); await it.ready(); walker.me.y = it.ground(x, z); beasts = createBeasts({ made: it, start: { x, z }, night: dark, grown: await bodies, tell: hears });
    gun = createGun({ made: it, walker, calm, dust: "#4a5a66", first: it.shots().first, meets: (a, b, far) => beasts.meets(a, b, far), near: (a, wide) => beasts.near(a, wide), fired: (loud) => { if (loud) beasts.minds.hear(walker.me); }, struck: () => { mark = 0.16; }, hurts: ({ one }, harm) => { beasts.hurt(one, harm, walker.me); return "flesh"; } });
    await gun.readies([ARMS.Digit1, ARMS.Digit2]); beasts.step(1e-3, null); look(); beasts.show(); await beasts.ready(); takes("Digit3"); it.render(); suit.whole(); down = 0; $("dark").hidden = true; $("hour").textContent = dark ? "Make it day" : "Make it night"; $("wait").hidden = true; $("play").hidden = false; $("paused").hidden = false; goes = false; before = performance.now(); frame = requestAnimationFrame(turn);
  } catch (error) { console.error(error); $("wait").textContent = `It could not start: ${error.message}`; $("again").hidden = false; }
  busy = false;
};
const on = () => { if (!it || busy) return; voices.wake(); gun.wake(); goes = true; $("paused").hidden = true; before = performance.now(); Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); }, off = () => { goes = false; $("paused").hidden = false; for (const k of Object.keys(held)) held[k] = false; };
$("day").onclick = () => go(false); $("night").onclick = () => go(true); $("again").onclick = () => { $("again").hidden = true; go(night); };
$("on").onclick = on; $("hour").onclick = () => { const { x, z, turn: way } = walker.me; go(!night, { x, z, turn: way }); }; $("graphics").onclick = () => { graphics = LEVELS[graphics]; it?.graphics(graphics); size(); $("graphics").textContent = `Graphics: ${graphics}`; }; $("leave").onclick = () => { shut(); $("play").hidden = true; $("first").hidden = false; };
document.addEventListener("pointerlockchange", () => { if (document.pointerLockElement !== $("play") && goes) off(); });
window.addEventListener("keydown", (e) => { if (!goes) return; if (e.code in ARMS && !e.repeat && down <= 0) takes(e.code); const k = KEYS[e.code]; if (k) { held[k] = true; e.preventDefault(); } }); window.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", () => { if (goes) off(); }); window.addEventListener("resize", size); window.addEventListener("contextmenu", (e) => { if (goes) e.preventDefault(); });
window.addEventListener("mousedown", (e) => { if (!goes) return; if (e.button === 0) held.fire = true; if (e.button === 2) held.aim = true; }); window.addEventListener("mouseup", (e) => { if (e.button === 0) held.fire = false; if (e.button === 2) held.aim = false; });
window.addEventListener("pointermove", (e) => { if (goes && down <= 0 && document.pointerLockElement === $("play")) walker.look(e.movementX * 0.0022, -e.movementY * 0.0022); });
window.trial = { get it() { return it; }, get walker() { return walker; }, get beasts() { return beasts; }, get gun() { return gun; }, suit, held, go, takes, /** Goes on without the mouse (for tests). */ plays(yes) { goes = yes; $("paused").hidden = yes; before = performance.now(); }, spent: () => { const v = spent; spent = 0; return v; } };
