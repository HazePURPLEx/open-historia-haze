/*! Open Historia — the page to try the weapon that breaks worlds on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. One of its planets, with its real neighbour in the sky, drawn larger than it is. What is destroyed is written into the record of a small game of its own (runtime/space/age/ends.js, the record the superweapons write) and kept by the browser, so it is still gone when the page is opened again.
// breakerBuild.mjs puts it, its worker, the planet and its surfaces into one page; files that are fetched lie beside it in models.js.
import { Cache } from "three";
import { createFirst, FOV } from "../../../src/Game/Space/first/onMade.js";
import { inSteps } from "../../../src/Game/Space/fly/pace.js";
import { createSkyWorld, withoutBody } from "../../../src/Game/Space/made/ends/index.js";
import { skyAfter } from "../../../src/Game/Space/made/ofPlace.js";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { armWith } from "../../../src/runtime/carriedArms.js";
import { endWorld } from "../../../src/runtime/space/age/ends.js";
import { isGone } from "../../../src/runtime/space/age/gone.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, held = {}, ratio = Math.min(window.devicePixelRatio || 1, 1.5), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ARM = armWith("breaker"), ITEMS = [{ id: "breaker", sort: "weapon", arm: "breaker", look: "", name: ARM.name, says: ARM.says, how: "Right: aim at the moon. Left: fire" }], LARGER = 2.5, DAY = "2070-01-01", KEPT = "fate-world-breaker";
const bytes = (one) => Uint8Array.from(atob(one), (c) => c.charCodeAt(0)), worker = () => new Worker(URL.createObjectURL(new Blob([window.WORKER], { type: "text/javascript" }))), skins = new Blob([bytes(window.SKINS)], { type: "image/webp" });
{ const fetched = window.fetch.bind(window); Cache.enabled = true; window.fetch = (url, how) => { const name = /audio\/arms\/[\w-]+\.mp3$/.exec(String(url))?.[0], one = name && window.MODELS[name]; return one ? Promise.resolve(new Response(bytes(one), { headers: { "content-type": "audio/mpeg" } })) : fetched(url, how); }; }
// The small game: what is gone in it is kept (where the page may not keep anything, until it is closed).
const fresh = () => ({ hisSpace: { on: DAY, site: { name: "", lng: 0, lat: 0 }, bases: [], age: { on: DAY } } }), kept = { read() { try { return JSON.parse(window.localStorage.getItem(KEPT)) || fresh(); } catch { return fresh(); } }, write(all) { try { window.localStorage.setItem(KEPT, JSON.stringify(all)); } catch { /* It goes on without. */ } } }; let game = kept.read(), undo = null;
const LEVELS = { maximum: "low", medium: "maximum", low: "medium" }; let graphics = new URLSearchParams(window.location.search).get("graphics") || "maximum", it = null, walker = null, first = null, sky = null, body = null, frame = 0, before = 0, playing = false, by_hand = false, clock = 0, free = false, shakes = 0; const took = [];
const size = () => it?.size(window.innerWidth, window.innerHeight, ratio), far = (million) => `${(million * 1e6).toLocaleString("en", { maximumSignificantDigits: 3 })} km away`;
const look = (dt) => {
  const { me } = walker, c = it.camera, level = Math.cos(me.up), y = me.y + EYE + Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level);
  if (shakes > 0.01 && !calm) { c.rotation.z += Math.sin(clock * 31) * shakes * 0.006; c.position.y += Math.sin(clock * 47 + 1) * shakes * 0.03; c.position.x += Math.sin(clock * 39) * shakes * 0.03; }
  first.show(dt); const told = sky.show(dt); shakes = Math.max(told.shake || 0, shakes * Math.exp(-dt * 0.9)); it.follow(c.position.x, c.position.z);
};
const over = () => sky?.gone, buttons = () => { $("back").hidden = !over(); };
// It is told once: who lived there and whose it was come from the record, before it is gone from there.
const ended = () => { undo = game; const done = endWorld(game, body.place, { date: DAY, by: `Your ${ARM.name.toLowerCase()}` }); if (done.problem) throw Error(done.problem); game = JSON.parse(JSON.stringify(done.world)); kept.write(game); window.trial.told = done.told; buttons(); first.face.tells(`${done.told.name} is gone`, 7); };
const world = () => ({ marks: [], target: null, meters: [], sees: sky?.sees(), goal: over() ? null : { head: "Look up", more: `${body.name} is over there`, stays: false } });
const moment = (real) => { clock += real; first.step(real, held); held.load = false; it.all.seconds.value += real; inSteps(real, (dt) => walker.step(dt, held)); };
const turn = (now) => { frame = requestAnimationFrame(turn); const real = Math.max(0, Math.min(0.25, (now - before) / 1000)); before = now; if (!playing || by_hand) return; if (!first.bagOpen) moment(real); look(first.bagOpen ? 0 : real); it.render(); took.push(now); while (now - took[0] > 1000) took.shift(); if (now - (turn.said || 0) > 500) { $("fps").textContent = `${took.length - 1} pictures a second`; turn.said = now; } };
const lock = () => { Promise.resolve($("play").requestPointerLock?.()).then(() => { free = false; }).catch(() => { free = true; }); };
const begin = async () => {
  playing = false; cancelAnimationFrame(frame); $("first").hidden = true; $("play").hidden = true; $("wait").hidden = false; await new Promise((ok) => { setTimeout(ok, 40); });
  const said = window.SAY, { bodies } = said.sky.heavens; body = bodies[0]; const gone = isGone(game, body.place), say = withoutBody(skyAfter(said, (place) => place !== body.place && isGone(game, place)), body); it = createMade({ canvas: $("c"), say, worker, skins }); it.graphics(graphics); $("play").hidden = false; size();
  const { x, z } = say.start; walker = createWalker({ x, z, turn: ((body.from[1] - 14) * Math.PI) / 180, solid: it.solid(), ground: it.ground, sea: it.sea, boost: 4, gravity: say.pull }); it.camera.fov = FOV; it.camera.updateProjectionMatrix(); it.camera.position.set(x, it.ground(x, z) + EYE, z); await it.ready(); walker.me.y = it.ground(x, z); walker.me.up = 0.2;
  first = createFirst({ made: it, walker, root: $("face"), items: ITEMS, world, skyward: (shot) => sky.shoot(shot), dust: say.weather?.colour, calm, onBag: (open) => { for (const k of Object.keys(held)) held[k] = false; if (open) document.exitPointerLock?.(); else lock(); } });
  sky = createSkyWorld({ made: it, body: { ...body, wide: body.wide * LARGER }, world: { name: body.name, far: far(body.far) }, gone, calm, ended, sounds: first.gun.sounds });
  await first.ready(); first.wake(); look(0.01); await sky.ready(() => it.render()); look(0.01); first.warm(() => it.render()); look(0.01); it.render(); clock = 0; first.kept.take("breaker"); first.face.begins(); buttons(); $("wait").hidden = true; playing = true; before = performance.now(); frame = requestAnimationFrame(turn);
};
$("go").onclick = () => { lock(); void begin(); }; $("back").onclick = () => { game = undo || fresh(); undo = null; kept.write(game); sky.is(isGone(game, body.place)); buttons(); $("back").blur(); };
$("graphics").textContent = `Graphics: ${graphics}`; $("graphics").onclick = () => { graphics = LEVELS[graphics]; it.graphics(graphics); size(); $("graphics").textContent = `Graphics: ${graphics}`; $("graphics").blur(); };
for (const kind of ["keydown", "keyup"]) window.addEventListener(kind, (e) => { if ($("play").hidden || !playing || e.ctrlKey || e.metaKey || e.altKey) return; if (first.key(e, held)) { e.preventDefault(); return; } const k = KEYS[e.code]; if (k && !first.bagOpen) { held[k] = e.type === "keydown"; e.preventDefault(); } });
window.addEventListener("blur", () => { for (const k of Object.keys(held)) held[k] = false; first?.kept.shuts(false); }); window.addEventListener("resize", size);
// (The mouse is his eyes while the page holds it. Where a page may not, he looks round with a button held down.)
const canvas = (e) => e.target.id === "c" || e.target.id === "face", locked = () => document.pointerLockElement === $("play"); $("play").addEventListener("mousedown", (e) => { if (!playing || first.bagOpen || !canvas(e) && !locked()) return; first.wake(); if (!locked() && !free) { lock(); return; } held[e.button === 2 ? "aim" : "fire"] = true; e.preventDefault(); }); window.addEventListener("mouseup", (e) => { held[e.button === 2 ? "aim" : "fire"] = false; }); $("play").addEventListener("contextmenu", (e) => e.preventDefault());
window.addEventListener("mousemove", (e) => { if (!playing || first.bagOpen) return; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; if (first.mouse(e.movementX, e.movementY)) return; if (!locked() && !(free && e.buttons)) return; const k = (Math.tan((it.camera.fov * Math.PI) / 360) / Math.tan((FOV * Math.PI) / 360)) * 0.0022; walker.look(e.movementX * k, -e.movementY * k); });
let wheeled = 0; window.addEventListener("wheel", (e) => { if (!playing || !e.deltaY || e.timeStamp - wheeled < 140) return; wheeled = e.timeStamp; first.wheel(Math.sign(e.deltaY)); }, { passive: true });
// For breakerPlay.mjs: time goes on only when it is told to.
window.trial = { begin, held, moment, look, get it() { return it; }, get walker() { return walker; }, get first() { return first; }, get sky() { return sky; }, get body() { return body; }, get game() { return game; }, get took() { return took; }, hold(on) { by_hand = on; before = performance.now(); }, run(seconds, rate = 30) { for (let t = 0; t < seconds; t += 1 / rate) { moment(1 / rate); look(1 / rate); } }, async picture() { look(0); it.camera.updateMatrixWorld(); it.all.eye.value.copy(it.camera.position); it.follow(it.camera.position.x, it.camera.position.z, true); await it.settled(); it.render(); look(0); return it.render(); } };
