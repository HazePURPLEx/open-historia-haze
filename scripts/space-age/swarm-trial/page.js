/*! Open Historia — the page to try a battle against a swarm on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. build.mjs puts it together. `TESTS` (build.mjs) is true only for the copy that shoot.mjs photographs and measures.
import { ACESFilmicToneMapping, BackSide, Color, Mesh, PMREMGenerator, Scene, SphereGeometry, Vector3, WebGLRenderer } from "three";
import { createSounds } from "../../../src/Game/Space/arms/sounds.js";
import { bringThing } from "../../../src/Game/Space/life/wild/bring.js";
import { inSteps } from "../../../src/Game/Space/fly/pace.js";
import { skyLook } from "../../../src/Game/Space/made/look.js";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { WORLDS } from "../../../src/Game/Space/made/worlds.js";
import { CARRIES, createBattle, WAVES } from "../../../src/Game/Space/swarm/battle.js";
import { createField } from "../../../src/Game/Space/swarm/field.js";
import { createDust, createHoles } from "../../../src/Game/Space/swarm/ground.js";
import { createCrowd } from "../../../src/Game/Space/swarm/look.js";
import { lit } from "../../../src/Game/Space/swarm/shown.js";
import { createSkitter } from "../../../src/Game/Space/swarm/skitter.js";
import { createSwarm } from "../../../src/Game/Space/swarm/swarm.js";
import { createTurrets, STANDS } from "../../../src/Game/Space/swarm/turret.js";
import { airOf } from "../../../src/Game/Space/walk/air.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { ARENA, edgesOf } from "./arena.js";

const $ = (id) => document.getElementById(id), FOV = 68, MOST = 1700, FENCE = 105, NAMES = { rifle: "Rifle", shotgun: "Shotgun", launcher: "Rockets" }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, thumbs = matchMedia("(pointer: coarse)").matches, held = {}, KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump", KeyR: "load" };
const pause = () => new Promise((go) => { setTimeout(go, 0); }), said = (text) => { $("go").textContent = text; };
let it, field, crowd, swarm, dust, walker, battle, sounds, skitter, playing = false, before = 0, spent = 0, saidTill = 0, hurtNext = 0; const took = [], rates = [];

const make = async () => {
  const canvas = $("c"), renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance", preserveDrawingBuffer: TESTS }); renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 0.62;
  const stops = []; it = createMade({ canvas, renderer, say: WORLDS.redland, base: "./", worker: () => new Worker("./landWorker.js") }); const size = () => it.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)); size(); window.addEventListener("resize", size); it.camera.fov = FOV;
  // The stones of the place are what the swarm runs round and over, so it learns of them as they come.
  const solid = it.solid(), add = solid.add.bind(solid); solid.add = (own, rows) => { add(own, rows); stops.push(rows); };
  field = createField({ height: it.land.height, x: ARENA.x, z: ARENA.z, holes: ARENA.holes }); it.camera.position.set(ARENA.x, it.ground(ARENA.x, ARENA.z) + EYE, ARENA.z); while (!field.some(12)) await pause();
  const looks = {}; for (const name of ["beetle", "reaper"]) looks[name] = await bringThing(name); said("Getting the swarm ready"); await pause();
  crowd = createCrowd({ it, looks, field, most: MOST }); swarm = createSwarm({ field, most: MOST, moves: Object.fromEntries(Object.entries(crowd.sets).map(([name, { moves }]) => [name, moves])) }); createHoles({ it, holes: ARENA.holes });
  // What the weapons are lit by: the same sun, and this sky in their metal.
  const soil = { dust: "#c98a5a", sand: "#dba878" }, { all: here } = it, all = { ...airOf({ air: 0.9, water: 0, life: 0, light: 1 }, soil), grain: here.grain, soil: { value: new Color(soil.dust) }, seconds: here.seconds }; all.toSun.value = here.toSun.value; all.sunTint.value.set("#ffe0b8");
  walker = createWalker({ x: ARENA.x, z: ARENA.z, turn: ARENA.turn, solid, ground: (x, z) => (Math.abs(x - field.midX) < 170 && Math.abs(z - field.midZ) < 170 ? field.at(x, z) : it.ground(x, z)), air: (x, z) => { for (const one of ARENA.turrets) { const ex = x - one.x, ez = z - one.z, e = Math.hypot(ex, ez) || 0.01, least = STANDS.wide + 0.3; if (e < least) return { x: one.x + (ex / e) * least, z: one.z + (ez / e) * least }; } const dx = x - ARENA.x, dz = z - ARENA.z, d = Math.hypot(dx, dz); return d <= FENCE ? { x, z } : { x: ARENA.x + (dx / d) * FENCE, z: ARENA.z + (dz / d) * FENCE }; } });
  for (const one of ARENA.turrets) field.put(one.x, one.z, field.at(one.x, one.z), STANDS.wide, STANDS.tall); field.toward(ARENA.x, ARENA.z); sounds = createSounds(); skitter = createSkitter(); dust = createDust({ it }); const turrets = await createTurrets({ scene: it.scene, at: ARENA.turrets, ground: field.at }); battle = createBattle({ it, all, walker, field, swarm, crowd, dust, sounds, skitter, spots: { holes: ARENA.holes, edges: edgesOf(field) }, turrets, tell, calm });
  { const sky = skyLook(here), room = new Scene(), ball = new SphereGeometry(100, 32, 16), dome = new Mesh(ball, sky); sky.side = BackSide; room.add(dome); const maker = new PMREMGenerator(renderer), was = renderer.toneMapping; renderer.toneMapping = 0; turrets.stuff.envMap = battle.hold.stuff.envMap = maker.fromScene(room, 0, 1, 1000, { size: 128 }).texture; renderer.toneMapping = was; maker.dispose(); ball.dispose(); sky.dispose(); }
  for (const kind of [...CARRIES].reverse()) battle.draw(kind); lit(it.scene, renderer); walk(0); said("Getting the desert ready"); await it.ready();
  for (const rows of stops) for (const [name, list] of rows) { const block = it.rows[name]?.block; if (block) for (let n = 0; n < list.length; n += 10) field.put(list[n], list[n + 2], list[n + 1], block * list[n + 4], (name.startsWith("rock") ? 0.85 : 3) * list[n + 5]); } field.toward(ARENA.x, ARENA.z);
  // Everything that can come is drawn once now, so that the first shot and the first of them don't stop the picture.
  crowd.all(true); await renderer.compileAsync(it.scene, it.camera); const hidden = []; it.scene.traverse((one) => { if (!one.visible && one.isMesh && one.material.customProgramCacheKey?.().startsWith?.("made-") !== true) { one.visible = true; hidden.push(one); } }); it.render(); for (const one of hidden) one.visible = false; crowd.all(false); battle.show(0, { fov: FOV, tall: canvas.height }); it.render(); $("go").disabled = false; said("Fight");
};

const say = (text, more = "", seconds = 3.2) => { const box = $("say"); box.textContent = text; if (more) { const small = document.createElement("small"); small.textContent = more; box.append(small); } saidTill = seconds; };
const flash = (one, from, ms) => { one.getAnimations().forEach((old) => old.cancel()); one.animate([{ opacity: from }, { opacity: from, offset: 0.3 }, { opacity: 0 }], { duration: ms }); };
function tell(what, more) {
  if (what === "hit") { $("hit").classList.toggle("dead", Boolean(more)); flash($("hit"), 1, more ? 320 : 170); }
  else if (what === "hurt") { const mark = $("hurt").children[hurtNext]; hurtNext = (hurtNext + 1) % 4; mark.style.transform = `rotate(${more.from}rad)`; flash(mark, 0.85, 520); flash($("red"), Math.min(0.8, 0.12 + more.harm / 32), 420); }
  else if (what === "pause") say(more.first ? "They have heard you" : `Wave ${more.n} beaten`, more.first ? "" : "The next one gathers.", 4);
  else if (what === "wave") say(`Wave ${more.n + 1} of ${WAVES.length}`, `${more.whole} of them${more.giants ? `, ${more.giants} of them giant${more.giants > 1 ? "s" : ""}` : ""}`, 4);
  else if (what === "over") { say(more.won ? "The swarm is beaten" : "They got you", "", 2); setTimeout(over, TESTS ? 0 : 2200); }
}
const over = () => { const { now } = battle, mean = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0; stop(); $("lead").textContent = `${now.won ? "You held out through all three waves" : `You fell in wave ${now.wave + 1}`}. ${now.killed} of them died in ${Math.floor(now.seconds / 60)} min ${Math.round(now.seconds % 60)} s, at most ${now.most} were out at once. ${Math.round(mean)} pictures a second on average, ${Math.min(...rates, 999) === 999 ? "–" : Math.min(...rates)} in the slowest second.`; said("Fight again"); $("begin").hidden = false; };
const walk = (dt) => { if (dt) inSteps(dt, (each) => walker.step(each, held)); const { me } = walker, c = it.camera, level = Math.cos(me.up), a = battle?.gun?.aim || 0, x = me.x, y = me.y + EYE + Math.sin(me.steps * 4.2) * 0.018 * Math.min(1, Math.hypot(me.vx, me.vz)) * (1 - a * 0.8); c.position.set(x, y, me.z); c.lookAt(x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); c.updateMatrixWorld(); };
const step = (dt) => { const t0 = performance.now(); it.all.seconds.value += dt; walk(dt); battle.step(dt, held); walk(0); battle.show(dt, { fov: FOV, tall: $("c").height }); it.follow(walker.me.x, walker.me.z); spent = spent * 0.95 + (performance.now() - t0) * 0.05; };
let shownAs = "", drawn = null, second = 0;
const tellAll = (now) => {
  const { gun, now: fight } = battle, health = Math.ceil(fight?.health ?? 100), out = `${gun.kind} ${gun.loaded} ${gun.loading} ${health}`; if (out !== shownAs) { shownAs = out; $("rounds").textContent = gun.loading ? "loading" : `${gun.loaded} / ${gun.arm.holds}`; $("arms").replaceChildren(...CARRIES.map((kind, n) => { const one = document.createElement("span"); one.textContent = `${n + 1} ${NAMES[kind]}`; one.className = kind === gun.kind ? "on" : ""; return one; })); $("healthSaid").textContent = `Health ${health}`; $("bar").firstElementChild.style.width = `${health}%`; $("bar").className = health < 35 ? "low" : ""; }
  const [hip, aimed] = gun.arm.wide, wide = 5 + (Math.tan(((hip + (aimed - hip) * gun.aim) * Math.PI) / 180) * window.innerHeight) / 2 / Math.tan((it.camera.fov * Math.PI) / 360), [a, b, c, d] = $("cross").children; a.style.left = `${wide}px`; b.style.left = `${-wide - 8}px`; c.style.top = `${wide}px`; d.style.top = `${-wide - 8}px`; $("cross").style.opacity = gun.aim > 0.7 ? 0 : 1;
  took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift(); if (now - second > 500 && drawn) { second = now; const n = took.length - 1; if (fight?.stage === "fight" && now - took[0] > 900) rates.push(n); $("told").textContent = `${n} pictures a second\n${swarm.alive}${fight?.left > 0 ? ` of ${swarm.alive + fight.left}` : ""} alive\n${(drawn.triangles / 1e6).toFixed(1)} million triangles\n${spent.toFixed(1)} ms of thinking`; }
};
const turn = (now) => { if (!playing) return; requestAnimationFrame(turn); const dt = Math.min(0.05, (now - before) / 1000); before = now; step(dt); if (saidTill > 0) { saidTill -= dt; if (saidTill <= 0) $("say").textContent = ""; } drawn = it.render(); tellAll(now); };

const run = () => { playing = true; took.length = 0; before = performance.now(); $("hud").hidden = $("play").hidden = false; $("begin").hidden = $("halt").hidden = true; sounds.wake(); skitter.wake(); if (!thumbs) Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); requestAnimationFrame(turn); };
const stop = () => { playing = false; for (const key of Object.keys(held)) held[key] = false; skitter.quiet(); if (document.pointerLockElement) document.exitPointerLock(); $("play").hidden = true; }, halt = () => { if (!playing) return; stop(); $("halt").hidden = false; };
const fight = (many) => { Object.assign(walker.me, { x: ARENA.x, z: ARENA.z, y: field.at(ARENA.x, ARENA.z), turn: ARENA.turn, up: 0.02, vx: 0, vz: 0, vy: 0, air: false }); battle.start(many); battle.draw("rifle"); for (const kind of CARRIES) Object.assign(battle.guns[kind], { loaded: battle.guns[kind].arm.holds }); rates.length = 0; };
$("go").onclick = () => { fight(Number(document.querySelector("#many input:checked").value)); run(); }; $("on").onclick = run; $("leave").onclick = () => { $("halt").hidden = true; $("hud").hidden = true; $("begin").hidden = false; };
const next = (way) => battle.draw(CARRIES[(CARRIES.indexOf(battle.gun.kind) + way + CARRIES.length) % CARRIES.length]);
window.addEventListener("keydown", (e) => { if (!playing) return; const k = KEYS[e.code], n = /^Digit([123])$/.exec(e.code)?.[1]; if (k) { held[k] = true; e.preventDefault(); } if (n) battle.draw(CARRIES[n - 1]); if (e.code === "Escape") halt(); }); window.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", halt);
let locked = false; document.addEventListener("pointerlockchange", () => { const on = document.pointerLockElement === $("play"); if (locked && !on) halt(); locked = on; });
const pace = () => 0.0022 / (1 + battle.gun.aim * (battle.gun.arm.zoom - 1)), fingers = new Map(); $("play").addEventListener("contextmenu", (e) => e.preventDefault()); $("play").addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > 2) next(e.deltaY > 0 ? 1 : -1); }, { passive: true });
$("play").addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { if (!locked) Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); return; } fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walks: e.clientX < window.innerWidth * 0.42 }); });
$("play").addEventListener("mousedown", (e) => { if (e.button === 0) held.fire = true; if (e.button === 2) held.aim = true; }); window.addEventListener("mouseup", (e) => { if (e.button === 0) held.fire = false; if (e.button === 2) held.aim = false; });
window.addEventListener("pointermove", (e) => { if (!playing) return; if (e.pointerType === "mouse") { walker.look(e.movementX * pace(), -e.movementY * pace()); return; } const f = fingers.get(e.pointerId); if (!f) return; if (f.walks) { const dx = e.clientX - f.x0, dy = e.clientY - f.y0; Object.assign(held, { ahead: dy < -14, back: dy > 14, left: dx < -22, right: dx > 22, fast: dy < -64 }); } else walker.look((e.clientX - f.x) * pace() * 2.4, -(e.clientY - f.y) * pace() * 2.4); f.x = e.clientX; f.y = e.clientY; });
for (const kind of ["pointerup", "pointercancel"]) window.addEventListener(kind, (e) => { if (fingers.get(e.pointerId)?.walks) Object.assign(held, { ahead: false, back: false, left: false, right: false, fast: false }); fingers.delete(e.pointerId); });
if (thumbs) { $("touch").hidden = $("thumbs").hidden = false; $("keys").hidden = true; const on = (name, key) => { const b = document.querySelector(`#touch .${name}`); b.addEventListener("pointerdown", () => { held[key] = true; }); for (const kind of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(kind, () => { held[key] = false; }); }; on("fire", "fire"); on("load", "load"); document.querySelector("#touch .aim").onclick = () => { held.aim = !held.aim; }; document.querySelector("#touch .next").onclick = () => next(1); document.querySelector("#touch .stop").onclick = halt; }
make().catch((error) => { console.error(error); said("This device can't show it"); }).then(() => { if (TESTS) window.trial = { turrets: battle.turrets, it, field, crowd, swarm, walker, battle, held, step, fight, tellAll, THREE: { Vector3 }, over, set drawn(v) { drawn = v; } }; });
