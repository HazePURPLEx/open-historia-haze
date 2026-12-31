/*! Open Historia — London: the page on which the opening is walked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. play.html shows it; publish.mjs puts its files together.
import { WebGLRenderer } from "three";
import { CROWD, BURSTS, CHARGED, HERE_HE_IS, FIRES, ME, OUT, BELOW, DRIVES, SELVES } from "./shots.js";
import { createSounds } from "./sounds.js";
import { createOpening } from "../../../src/Game/Space/london/opening.js";
const $ = (id) => document.getElementById(id), canvas = $("c"), touch = matchMedia("(pointer: coarse)").matches, renderer = new WebGLRenderer({ canvas, antialias: false, stencil: true, powerPreference: "high-performance" }), keys = {}; let shown = "", hers = "", said = "";
const sounds = createSounds();
const put = (id, text) => { const el = $(id); if (text) el.textContent = text; el.classList.toggle("on", Boolean(text)); };
const show = {
  clock: (text) => put("clock", text), thinks: (text) => { if (text !== hers) put("thinks", hers = text); }, told: (text) => put("told", text), can: (word) => { if (word !== shown) { shown = word; put("can", word && (touch ? word : `E   ${word}`)); } },
  dark: (v) => { $("dark").style.opacity = v; }, white: (v) => { $("white").style.opacity = v; }, waits: (n) => put("waits", n ? String(n) : null),
  says: (who, text) => { const line = text ? `${who ?? ""}|${text}` : ""; if (line === said) return; said = line; if (text) $("who").textContent = who ?? ""; put("words", text); $("says").classList.toggle("on", Boolean(text)); }, camera: (on) => $("camera").classList.toggle("on", on), fades: (much) => { canvas.style.filter = much > .005 ? `saturate(${(1 - much).toFixed(3)}) brightness(${(1 - much * .18).toFixed(3)})` : ""; }, sounds: (name, much) => sounds.hears(name, much),
};
const street = [...OUT.map((row) => ({ ...row, walks: row.walks && { ...row.walks } })), { ...ME, reflects: true, arms: ["hangs", "hangs"], x: 14, z: 2.5, turn: Math.PI }];
const opening = createOpening({ renderer, base: "london/", people: "scene-maker/assets/", show, cast: {
  flat: { cut: "room", rows: BELOW.filter((row) => !row.walks) }, street: { cut: "walk", rows: street, drives: DRIVES },
  bridge: { cut: "frozen", rows: [...CROWD, ...SELVES], bursts: BURSTS, fires: FIRES, me: CHARGED, at: HERE_HE_IS },
} });
window.opening = opening; window.keys = keys;
const LOOK = ["high", "medium", "low"], SCALE = { high: 1, medium: .75, low: .55 }; let quality = "high";
const size = () => { const k = Math.min(devicePixelRatio, 1.5) * SCALE[quality]; opening.size(Math.round(innerWidth * k), Math.round(innerHeight * k)); }; addEventListener("resize", size);
const KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", KeyE: "use", Enter: "use" };
addEventListener("keydown", (e) => { if (KEYS[e.code]) { keys[KEYS[e.code]] = 1; e.preventDefault(); } }); addEventListener("keyup", (e) => { if (KEYS[e.code]) keys[KEYS[e.code]] = 0; }); addEventListener("blur", () => { for (const k of Object.keys(keys)) keys[k] = 0; });
let drag = null, stick = null; canvas.addEventListener("pointerdown", (e) => { if (touch && e.clientX < innerWidth * .4 && !stick) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (!touch) { try { Promise.resolve(canvas.requestPointerLock?.()).catch(() => {}); } catch { /* (Where the mouse can't be held he drags.) */ } } });
addEventListener("pointermove", (e) => { if (document.pointerLockElement === canvas) { opening.look(e.movementX * .0021, -e.movementY * .0021); return; } if (stick?.id === e.pointerId) { const x = (e.clientX - stick.x) / 46, y = (e.clientY - stick.y) / 46, c = (v) => Math.max(0, Math.min(1, v)); keys.right = c(x); keys.left = c(-x); keys.back = c(y); keys.ahead = c(-y); return; } if (drag?.id !== e.pointerId) return; opening.look((e.clientX - drag.x) * .004, -(e.clientY - drag.y) * .004); drag.x = e.clientX; drag.y = e.clientY; });
for (const end of ["pointerup", "pointercancel"]) addEventListener(end, (e) => { if (stick?.id === e.pointerId) { stick = null; keys.right = keys.left = keys.ahead = keys.back = 0; } if (drag?.id === e.pointerId) drag = null; });
$("can").addEventListener("pointerdown", () => { keys.use = 1; }); addEventListener("pointerup", () => { if (touch) keys.use = 0; });
$("quality").addEventListener("click", () => { quality = LOOK[(LOOK.indexOf(quality) + 1) % 3]; $("quality").textContent = `Picture: ${quality}`; size(); });
let last = 0, frames = 0, from = 0; const turn = (now) => { requestAnimationFrame(turn); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (opening.busy) { put("waiting", "Loading…"); return; } put("waiting", null); opening.step(dt, keys); window.said = opening.draw(); frames += 1; if (now - from > 500) { $("fps").textContent = `${Math.round(frames * 1000 / (now - from))}`; frames = 0; from = now; } };
$("begin").addEventListener("click", async () => { $("start").remove(); size(); show.dark(1); sounds.begin(); await opening.begin(); if (!window.still) requestAnimationFrame(turn); window.begun = true; for (const name of ["london/street.bin.0.bin", "london/street.bin.1.bin", "london/people-walk.bin", "people-2a.bin", "people-2b.bin", "london/bridge.bin", "london/people-frozen.bin", "people-3a.bin"]) await fetch(name, { priority: "low" }).then((r) => r.arrayBuffer()).catch(() => {}); /* (What comes next is on its way while he is still at home.) */ });
addEventListener("unhandledrejection", () => { put("waiting", "Something did not load. Please open the page again."); });
window.ready = true;
