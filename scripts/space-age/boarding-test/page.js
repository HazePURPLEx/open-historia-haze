/*! Open Historia — the trial page for boarding ships: keys, pointer, and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/* global PLAYED */
// Not part of the game: build.mjs makes a small page of it. The fight in space is src/Game/Space/fly/battle, the one aboard src/Game/Space/made/boarding.
import { there } from "../../../src/Game/Space/fly/battle/battle.js";
import { clearMarks, markFlying } from "../../../src/Game/Space/fly/battle/marks.js";
import { works } from "../../../src/Game/Space/fly/battle/parts.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { boardersOf, createBoarding, crewOf, keepersOf } from "../../../src/Game/Space/made/boarding/boarding.js";
import { way } from "../../../src/Game/Space/made/boarding/plan.js";
import { fleetShipsReady, PIRATES } from "../../../src/Game/Space/ships/fleetShips.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { spaceSound } from "../../../src/runtime/spaceSound.js";

const $ = (id) => document.getElementById(id), over = $("over"), pen = over.getContext("2d"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches, SHIP = "anvil", DOCKS = 16, LEAST = 0.3;
const FLIES = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, WALKS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ArrowUp: "ahead", ArrowDown: "back", ArrowLeft: "left", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" };
const ARMS = [{ id: "rifle", arm: "rifle", look: "patrol", name: "Patrol rifle" }, { id: "shotgun", arm: "shotgun", look: "compact", name: "Compact shotgun" }, { id: "pistol", arm: "pistol", look: "calibrator", name: "Calibrator pistol" }, { id: "blade", arm: "blade", look: "laser", name: "Laser sword" }];
const who = (name, drawn, age) => ({ name, drawn, age });
const THEIRS = [who("Dov Harker", "him", 41), who("Marta Quill", "her", 38), who("Sten Orlo", "him", 47), who("Ines Varga", "her", 35), who("Bram Tolley", "him", 52), who("Kofi Lund", "him", 36), who("Petra Voss", "her", 44), who("Anselm Reed", "him", 39), who("Yara Flint", "her", 33), who("Goran Pike", "him", 49), who("Lena Marsh", "her", 42), who("Cassius Thorne", "him", 55)], OURS = [who("Nadia Ferro", "her", 37), who("Tomas Hale", "him", 43)];
const SIDES = [{ party: "you", name: "You", ships: {}, lead: "", looks: {}, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: "other:band", name: "The warship", ships: { warship: 1 }, lead: "warship", stands: true, shield: 0.25, guns: 0.35, fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] }];

let place = null, fly = null, deck = null, mode = "wait", kind = "board", crew = true, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), called = 0, sounds = null, told = null, target = null, docks = false, still = null, glide = null, making = null, run = 0, slow = 0, frames = 0, ends = 0; const held = {}, pointer = { x: 0, y: 0 }, sound = spaceSound();
const fit = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly?.size(w, h, ratio); deck?.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const call = (said, seconds = 3.2) => { $("call").textContent = said; $("call").hidden = false; called = seconds; };
const goal = (what, more = "") => { $("what").textContent = what; $("more").textContent = more; };
const press = (does) => { $("press").hidden = !does; if (does) $("does").textContent = does; };
const setMode = (to) => {
  mode = to; letGo(); press(""); const aboard = mode === "aboard" || mode === "held" || (mode === "end" && !$("deck").hidden); document.body.classList.toggle("flying", mode === "fly"); for (const id of ["pick", "held", "end", "wait"]) $(id).hidden = mode !== id; $("play").hidden = !["fly", "dock", "aboard", "held"].includes(mode); $("arms").hidden = !aboard; $("spot").hidden = mode !== "aboard"; $("shieldrow").hidden = aboard; $("hullname").textContent = aboard ? "Health" : "Hull"; if (mode !== "fly") pen.clearRect(0, 0, over.width, over.height); if (mode !== "aboard" && document.pointerLockElement) document.exitPointerLock(); document.activeElement?.blur();
};
const failed = (said, error) => { console.error(error); clear(); making = null; setMode("wait"); $("much").hidden = true; $("said").textContent = `${said} (${error?.message || error})`; $("retry").hidden = false; };
const clear = () => { sounds?.stop(); fly?.dispose(); deck?.dispose(); fly = null; deck = null; target = null; docks = false; };
const fresh = (id) => { const old = $(id), one = old.cloneNode(false); old.replaceWith(one); return one; };
const loads = (k, said) => { $("much").style.setProperty("--much", k); if (said) $("said").textContent = said; };

const hear = (one, where) => {
  if (!sounds || mode !== "fly") return; const own = Boolean(one.his || one.ship?.you);
  if (one.kind === "shot") { if (own || where.far < 240) sounds.shot(one.what, where); } else if (one.kind === "hit") { if (own || where.far < 60) sounds.hit(where); } else if (one.kind === "burst") sounds.burst(one.ship?.k.big ? { ...where, far: where.far / 4 } : where); else if (one.kind === "blast") sounds.blast(where); else if (one.kind === "bump") sounds.bump(); else if (one.kind === "broken") { if (one.his) call("Its shield is down on this side. Go for the engines at the back!"); }
  else if (one.kind === "part" && one.his) { if (one.part === "gun") call("You shot out one of its heavy guns", 2.4); else if (one.part === "shield") call("You shot out what made its shield", 2.4); }
};
// What happens aboard, in words.
const aboard = (what, more) => {
  if (what === "enters") { if (more.room === "bridge" && kind === "board" && !deck.wits.gone.has(1)) call("The bridge. Once the captain and everybody in here are down, the rest give up.", 5); } else if (what === "down") { const { one } = more; if (one.side === 0) call(`${one.name} is hurt and stays down`); else if (one.lead) call(kind === "board" ? "Their captain is down!" : "Their leader is down!"); } else if (what === "gives") { call(kind === "board" ? "They give up. The captain's chair is yours." : "They give up. Your ship is safe.", 5); if (kind === "defend") ends = 4; } else if (what === "beaten") { call("You are down", 4); ends = 2.6; }
};
// Everything is fetched and made while he reads the first page: the fight in space first, then the deck, which goes on being made while he docks.
const nextPicture = () => new Promise((go) => { setTimeout(go, 30); });
// (Making people stops the page for a moment each time. So nothing is made while he fights: it goes on once he docks.)
const fighting = async () => { while (mode === "fly") await new Promise((go) => { setTimeout(go, 150); }); };
const readies = () => {
  const mine = (run += 1), on = () => mine === run, its = { kind, crew, far: 0, space: null, deck: null }; clear(); making = its;
  const space_ = async () => { if (kind !== "board" || (PLAYED && window.played?.deck)) return; place ||= withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })); await fleetShipsReady([PIRATES.warship]); if (!on()) return; fly = createBattleScene(fresh("space"), { place, sides: SIDES, craft: craftOf(SHIP), calm, seed: 1 + Math.floor(Math.random() * 1e6), hear }); target = fly.state.ships.find((one) => one.k.big); fit(); await fly.ready(); };
  const deck_ = async () => {
    await its.space; if (!on()) return; await fighting(); if (!on()) return; const canvas = fresh("deck"), friends = its.crew ? crewOf(OURS, { from: its.kind === "board" ? "lock" : "bridge" }) : [], foes = its.kind === "board" ? keepersOf(THEIRS) : boardersOf([...THEIRS.slice(0, 5), THEIRS.at(-1)]);
    deck = createBoarding({ canvas, look: its.kind === "board" ? "worn" : "kept", rows: [...foes, ...friends], from: its.kind === "board" ? "lock" : "bridge", arms: ARMS, base: "./", skins: "./space-age/made/skins.webp", worker: () => new Worker("./landWorker.js", { type: "module" }), calm, rests: fighting, tell: aboard, ...(PLAYED && window.played?.graphics ? { graphics: window.played.graphics } : {}) }); canvas.addEventListener("pointerdown", lock); fit(); await deck.ready((k) => { its.far = k; if (on() && mode === "wait") loads(k); }); its.done = on();
  };
  its.space = nextPicture().then(() => (on() ? space_() : null)); its.deck = deck_(); for (const one of [its.space, its.deck]) one.catch(() => {}); return its;
};
const waits = (said, k) => { $("retry").hidden = true; $("much").hidden = false; loads(k, said); setMode("wait"); };
const start = async () => {
  if (!making || making.used || making.kind !== kind || making.crew !== crew) readies(); const its = making, on = () => making === its; its.used = true; $("space").hidden = kind !== "board"; $("deck").hidden = true; $("dark").classList.remove("on"); waits(kind === "board" ? "Getting the ships ready…" : "Getting your ship ready…", its.far);
  try { await its.space; if (on() && !fly) await its.deck; } catch (error) { if (on()) failed("The trial couldn't be opened.", error); return; } if (!on()) return;
  ends = 0; slow = 0; frames = 0; before = performance.now(); sounds = sound.flight(); sound.mood("battle"); sound.music(true);
  if (kind === "board" && fly) { pointer.x = 0; pointer.y = 0; goal("Shoot out its engines", "They are the gold point at the back. Its shield must go down first."); setMode("fly"); } else { if (kind === "defend") goal("Hold the bridge", "Six boarders are coming from the airlock."); enters(); }
};
const lock = () => { if (mode === "held" || mode === "aboard") Promise.resolve($("deck").requestPointerLock?.()).catch(() => {}); };
const enters = () => { sounds?.stop(); called = 0; $("call").hidden = true; $("space").hidden = true; $("deck").hidden = false; $("arms").replaceChildren(...ARMS.map(({ name }, n) => { const line = document.createElement("li"), key = document.createElement("b"); key.textContent = n + 1; line.append(key, name); return line; })); if (kind === "board") goal("Take the bridge", "At the far end of the ship."); setMode("held"); $("dark").classList.remove("on"); lock(); };
const dock = async () => {
  // (Docking is flown, not waited for: his ship glides to the hull and lies there, in the running picture, until the deck behind the hatch is made. Nobody is shot down meanwhile.)
  const its = making, { you, flight } = fly.state, out = you.at.clone().sub(target.at).applyQuaternion(target.turn.clone().invert()), half = target.k.half, rest = out.clone().set(...["x", "y", "z"].map((way, n) => Math.max(-half[n], Math.min(half[n], out[way])))), off = out.clone().sub(rest), side = Math.max(...you.k.half); rest.add(off.setLength(Math.min(off.length(), side)));
  glide = { from: you.at.clone(), to: rest.applyQuaternion(target.turn).add(target.at), turn: flight.turn.clone(), hull: you.hull, t: 0 }; setMode("dock"); goal("Docking", "Your ship does the rest."); const waited = Promise.all([its.deck, new Promise((go) => { glide.there = go; })]);
  try { await waited; } catch (error) { if (its === making) failed("The deck couldn't be opened.", error); return; } if (its !== making || mode !== "dock") return;
  $("dark").classList.add("on"); await new Promise((go) => { setTimeout(go, 700); }); if (its !== making || mode !== "dock") return; before = performance.now(); enters();
};
const docking = (dt, real) => {
  // (Once it lies there, a slow computer draws it less often, so that the deck has its turn.)
  if (glide.t >= 1) { if (glide.drawn) { glide.rest = Math.floor(real / 0.02); glide.drawn = false; } if (glide.rest > 0) { glide.rest -= 1; return; } }
  const { you, flight } = fly.state; glide.t = Math.min(1, glide.t + dt / 4.5); const k = glide.t * glide.t * (3 - 2 * glide.t); you.at.lerpVectors(glide.from, glide.to, k); flight.turn.slerpQuaternions(glide.turn, still.turn, k); you.hull = glide.hull; flight.way.set(0, 0, 0); target.at.copy(still.at); target.turn.copy(still.turn); target.speed = 0; target.way.set(0, 0, 0); target.hull = Math.max(target.hull, target.k.hull * LEAST);
  glide.drawn = true; fly.frame(dt, {}, { x: 0, y: 0 }); if (glide.t >= 1) { $("more").textContent = "The docking tube is going across."; glide.there(); }
};
const SAID = { fly: "In the game it becomes one of your ships. You can fly it, name it and put a crew in it.", sell: "In the game a station with a shipyard buys it, for what a used ship of its kind is worth.", give: "In the game you choose somebody you know, and the ship is theirs from then on." };
const over_ = (won) => { $("hers").hidden = !(won && kind === "board"); $("then").textContent = ""; $("how").textContent = won ? (kind === "board" ? "The ship is yours" : "You kept your ship") : fly && !$("space").hidden ? (target && !there(target) ? "The warship is gone" : "You were shot down") : "You went down"; $("told").textContent = won ? (kind === "board" ? "What do you want to do with it?" : "Those who gave up are locked in the hold.") : fly && !$("space").hidden ? (target && !there(target) ? "It was destroyed, so there is nothing left to board. Aim at the engines, not at the hull." : "Get behind it, where fewer of its guns reach.") : kind === "board" ? "Your crew pulls you back to your own ship, and the docking tube is cut." : "The boarders have the bridge."; sounds?.stop(); setMode("end"); };

// How far his ship is from the hull of the other, in the battle's own measure.
const gap = () => { const { you } = fly.state; if (!you || !target) return 1e9; const p = you.at.clone().sub(target.at).applyQuaternion(target.turn.clone().invert()), [a, b, c] = target.k.half; return Math.hypot(Math.max(0, Math.abs(p.x) - a), Math.max(0, Math.abs(p.y) - b), Math.max(0, Math.abs(p.z) - c)); };
const flies = (dt) => {
  // (This page is for boarding: the warship burns and is beaten up, but keeps enough of its hull to be taken.)
  if (target) target.hull = Math.max(target.hull, target.k.hull * LEAST);
  told = fly.frame(dt, held, pointer); clearMarks(pen, window.innerWidth, window.innerHeight); if (!told.you?.down) markFlying(pen, told, { pointer, w: window.innerWidth, h: window.innerHeight }); $("shield").style.setProperty("--much", told.you?.shield ?? 0); $("hull").style.setProperty("--much", told.you?.hull ?? 0);
  if (sounds && fly.state.flight) { const { burn, beam } = fly.state.flight; sounds.set({ ship: SHIP, burn, beam: Boolean(beam) }); if (told.you?.down) sounds.stop(); }
  if (!docks && target && there(target) && !works(target, "engines")) { docks = true; still = { at: target.at.clone(), turn: target.turn.clone() }; call("Its engines are out. Fly up to it and dock.", 5); goal("Dock with it", "Fly close to its hull."); }
  if (docks) { /* (Without engines it lies still, so that one can dock.) */ target.at.copy(still.at); target.turn.copy(still.turn); target.speed = 0; target.way.set(0, 0, 0); const near = gap(); $("more").textContent = near < DOCKS ? "You are close enough." : `${Math.round((near * 6.4) / 10) * 10} m to its hull. Get within 100 m.`; press(near < DOCKS && !told.you?.down ? "Dock" : ""); }
  if (told.over || (target && !there(target))) { ends += dt; if (ends > 2.2) over_(false); }
};
const fights = (dt) => {
  const may = mode === "aboard"; deck.step(may ? dt : 0, held, may); deck.render(may ? dt : 0); $("hull").style.setProperty("--much", deck.health); const hurt = may ? deck.struck : { much: 0, from: 0 }; $("pain").style.opacity = Math.max(hurt.much * 0.5, (1 - deck.health) * 0.45); $("from").style.opacity = hurt.much; $("from").style.transform = `rotate(${hurt.from}rad)`; $("spot").style.opacity = held.aim && deck.carried !== "blade" ? 0 : 0.9; [...$("arms").children].forEach((one, n) => one.classList.toggle("on", ARMS[n].id === deck.carried)); if (!may) return;
  const won = deck.wits.gone.has(1); if (won && kind === "board") { goal("Take the captain's chair", "It stands on the bridge, before the window."); press(deck.atChair ? "Take the ship" : ""); } else if (!won) { const left = deck.wits.all.filter((one) => one.side === 1 && one.state === "stands").length; $("more").textContent = kind === "board" ? `At the far end of the ship. ${left} of 12 still standing.` : `${left} of 6 boarders still standing.`; }
  if (won && kind === "defend") goal("Your ship is safe"); if (ends > 0) { ends -= dt; if (ends <= 0) over_(won); }
};
const turn = (now) => {
  requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now; if (mode === "fly") flies(dt); else if (mode === "dock") { if (fly && !$("space").hidden) docking(dt, real); } else if (mode === "end" && !$("deck").hidden) deck?.render(dt); else if (mode === "end") fly?.frame(dt, {}, { x: 0, y: 0 }); else if (mode === "aboard" || mode === "held") fights(dt); else return;
  if (called > 0) { called -= dt; if (called <= 0) $("call").hidden = true; }
  // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.
  if (making?.done && real < 0.5 && (mode === "fly" || mode === "aboard")) { slow += real; frames += 1; if (slow > 1.5) { if (slow / frames > 0.0185 && ratio > 0.6) { ratio = Math.max(0.6, ratio * 0.85); fly?.fine(ratio < 0.8 ? 8 : 11); fit(); } slow = 0; frames = 0; } }
};
const uses = () => { if (mode === "fly" && docks && !told?.you?.down && gap() < DOCKS) dock(); else if (mode === "aboard" && kind === "board" && deck.wits.gone.has(1) && deck.atChair) over_(true); };
for (const one of document.querySelectorAll("[data-kind]")) one.addEventListener("click", () => { kind = one.dataset.kind; for (const other of document.querySelectorAll("[data-kind]")) other.setAttribute("aria-pressed", String(other === one)); readies(); });
$("crew").addEventListener("click", () => { crew = !crew; $("crew").setAttribute("aria-pressed", String(crew)); $("crew").textContent = `Two of your crew come along: ${crew ? "yes" : "no"}`; readies(); });
for (const one of document.querySelectorAll("[data-do]")) one.addEventListener("click", () => { $("then").textContent = SAID[one.dataset.do]; });
const away = () => { sound.music(false); $("deck").hidden = true; setMode("pick"); readies(); };
$("start").addEventListener("click", start); $("again").addEventListener("click", start); $("retry").addEventListener("click", start); $("other").addEventListener("click", away); $("stop").addEventListener("click", away); $("on").addEventListener("click", lock);
document.addEventListener("pointerlockchange", () => { if (document.pointerLockElement) { if (mode === "held") setMode("aboard"); } else if (mode === "aboard") setMode("held"); });
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const key = (mode === "fly" ? FLIES : mode === "aboard" ? WALKS : {})[e.code]; if (key) { held[key] = true; e.preventDefault(); return; } if (e.repeat) return; if (e.code === "KeyE") uses(); else if (mode === "aboard") { if (e.code === "KeyR") held.load = true; else if (/^Digit[1-4]$/.test(e.code)) deck.takes(Number(e.code.slice(5)) - 1); }
});
window.addEventListener("keyup", (e) => { const key = (mode === "fly" ? FLIES : WALKS)[e.code]; if (key) held[key] = false; }); window.addEventListener("blur", letGo); window.addEventListener("resize", fit);
window.addEventListener("pointermove", (e) => { if (mode === "aboard") { const k = 0.0021 * (held.aim ? 0.55 : 1); deck.walker.look(e.movementX * k, -e.movementY * k); return; } pointer.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (e.clientY / window.innerHeight) * 2; });
window.addEventListener("mousedown", (e) => { if (mode === "fly" && e.button === 0 && e.target.tagName === "CANVAS") held.fire = true; else if (mode === "aboard") held[e.button === 2 ? "aim" : "fire"] = true; }); window.addEventListener("mouseup", (e) => { held[e.button === 2 ? "aim" : "fire"] = false; }); window.addEventListener("contextmenu", (e) => { if (mode === "aboard") e.preventDefault(); });
window.addEventListener("wheel", (e) => { if (mode !== "aboard") return; const at = ARMS.findIndex((one) => one.id === deck.carried); deck.takes((at + (e.deltaY > 0 ? 1 : 3)) % 4); }, { passive: true });
if (PLAYED) window.trial = { way, held, pointer, lock: () => setMode("aboard"), uses, over: over_, get mode() { return mode; }, get fly() { return fly; }, get deck() { return deck; }, get target() { return target; }, get docks() { return docks; }, get making() { return making; }, gap };
requestAnimationFrame((now) => { before = now; requestAnimationFrame(turn); setMode("pick"); $("start").focus(); readies(); });
