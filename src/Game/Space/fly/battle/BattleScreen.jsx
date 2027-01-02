/*! Open Historia — flying in a battle: the whole screen round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the flight (Flight.jsx), for as long as the battle lasts. Keys, the pointer and what is written over the picture that scene.js draws; whom he fights comes from the save
// (runtime/space/age/bands.js, hunted.js), and every size of it from the Rules & AI page (battles.js battleRules). Time stands still meanwhile. One he leaves is as if it had never begun.
import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../../runtime/mapSettings.js";
import { battleRules, drawnSides, forceSaid, realResult } from "../../../../runtime/space/age/battles.js";
import { BESIDE, KINDS } from "../../../../runtime/space/battleKinds.js";
import { battlePowers } from "../../../../runtime/powerSpace.js";
import { YOU } from "../../../../runtime/space/age/parties.js";
import { spaceSound } from "../../../../runtime/spaceSound.js";
import { creditsSaid } from "../../../../runtime/space/age/credits.js";
import { gearBeside } from "../../../../runtime/space/age/gearBeside.js";
import { holdRoom } from "../../../../runtime/space/age/hold.js";
import { couldLeave, dropsLoot, lootOf, lootSaid, withChosen, withTaken } from "../../../../runtime/space/age/loot.js";
import { designOf } from "../../../../runtime/space/age/design.js";
import { looksOf } from "../../../../runtime/space/age/races.js";
import { goOn, holdTime } from "../../../Live/clock.js";
import { creditSaid } from "../../spaceView.js";
import { choose, createTrigger } from "../arsenal/fire.js";
import { Rack } from "../arsenal/Rack.jsx";
import { chooseNext, chosenOf, dodge, foughtOn, giveOrder, playOut, power as usePower, pushPower, there } from "./battle.js";
import { loadLair } from "./lair.js";
import { GearFound, HoldChoice, PickedUp } from "./Loot.jsx";
import { clearMarks, markAbove, markFlying, markLoot } from "./marks.js";
import { createBattleScene } from "./scene.js";
import { madeLooks, madeReady } from "./ownShips.js";
import Thumbs from "./Thumbs.jsx";
import { gunsReady } from "../../guns/guns.js";
import { beamOf, gunsOf, lightOf } from "../../guns/looks.js";
import { BAND } from "../convoy.js";
import { firstPerson } from "../firstPerson.js";
import { foundReady } from "../found.js";
import { fleetShipsReady, NAVY, PIRATES } from "../../ships/fleetShips.js";
import { calmReady } from "./models.js";
import { createSharpness } from "../../sharpness.js";
import { withBattle } from "./where.js";
import { comes } from "../../seat/seat.js";
import "./battle.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, POWER = { KeyQ: "guns", KeyE: "shield", KeyR: "engine" }, ORDERS = { Digit1: "attack", Digit2: "guard", Digit3: "hold", Digit4: "back" };
// His powers that do something in a battle (powers.js), by what each does, never by its name: the key of each, and what is said while it goes on.
const POWERS = { bubble: { code: "KeyZ", letter: "Z", on: "Nothing can hurt your ship" }, leaps: { code: "KeyG", letter: "G", on: "" }, slows: { code: "KeyB", letter: "B", on: "Everything but you slows down" } }, NOT_YET = { rests: "That power still needs a moment", nobody: "Nobody is near enough in front of you" };
// The colours of the two sides: of their shots, and of the bands on their ships.
const COLOURS = [{ fire: [0.42, 0.7, 1], mark: BAND, looks: { flagship: NAVY.flagship, cruiser: NAVY.cruiser, fighter: NAVY.fighter } }, { fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] }];
// Two presses of a side key within so many seconds are a dodge that way. `TOUCHED`: how far beside an enemy a thumb may aim, in radians: it can't point as a mouse does.
const TWICE = 0.28, TOUCHED = 0.11, KEYS_STAY = 20_000;
// Whether this screen is one that is touched.
const touches = () => window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(any-pointer: fine)").matches;
// How often a second what is written in the panels is looked at again.
// The ships of a side that are drawn as the pirates' own: those nobody has another look for.
const plainOf = ({ party, ships }, n) => { const looks = { ...COLOURS[n].looks, ...looksOf(party), ...madeLooks(party) }; return Object.keys(ships).filter((kind) => ships[kind] && !looks[kind] && PIRATES[kind]).map((kind) => PIRATES[kind]); };
// What a fleet sets out to do, his and theirs (battle/line.js planOf), and what is said when a part of a ship goes.
const PLANNED = { hold: "Your fleet holds its line.", flank: "Your fleet sends ships round their side.", focus: "Your fleet shoots at one ship after another.", screen: "Your fleet keeps fighters round its carrier." };
const THEIRS = { hold: "They hold their line.", flank: "They send ships round your side.", focus: "They shoot at one of your ships after another.", screen: "They keep fighters round their carrier." };
const HIT = { engines: "Your engines are hit. Your crew mends them", shield: "Your shield is hit. Your crew mends it", guns: "Your guns are hit. Your crew mends them" }, MENDED = { engines: "Your engines work again", shield: "Your shield works again", guns: "Your guns work again" };
const SHOT_OUT = { engines: "You shot out its engines", shield: "You shot out what made its shield", gun: "You shot out one of its heavy guns", bays: "You shot out its hangar bays" };
const EVERY = 0.12, whole = new Intl.NumberFormat("en-GB");
const left = (state, n) => { const ships = {}; for (const one of state.ships) if (one.side === n && !one.you && there(one)) ships[one.kind] = (ships[one.kind] || 0) + 1; return ships; };
// (What he picked up and left again for something better isn't on the list at the end.)
const withoutLoads = (picks, key, many) => { let left = many; return picks.flatMap((one) => { if (left <= 0 || one.thing.kind !== "goods" || one.thing.key !== key) return [one]; const goes = Math.min(left, one.thing.many); left -= goes; return one.thing.many > goes ? [{ ...one, thing: { ...one.thing, many: one.thing.many - goes } }] : []; }); };
const sum = (ships) => Object.values(ships).reduce((all, many) => all + many, 0);

// `fight`: one of bands.js fightsHere, or hunted.js huntOf; `place()`: the world it is fought at, made ready (places.js); `craft`: the ship he flies; `onOver(result, got)`: it has ended, `got` is what he picked up meanwhile (runtime/space/age/loot.js), and it gives { world (as it is then), says, money, pay, wakes, crew (what became of his crew), lost, won, mended } once
// that is in the save; `onLoot(does)`: what he picks up after it, does(world, when) as withTaken gives it: the world as it is then, or null; `onReady()`: it can be seen, and until then the flight under it is; `onAway()`: he left it; `onOn()`: he has read what came of it. `ref`: { escape() }, what Escape does here.
export default function BattleScreen({ ref, fight, world, place, craft, name, own, date, onReady, onOver, onLoot, onAway, onOn }) {
  const [stage, setStage] = useState("wait"), [hud, setHud] = useState(null), [call, setCall] = useState(""), [end, setEnd] = useState(null), [asks, setAsks] = useState(false), [floats, setFloats] = useState(0), [found, setFound] = useState(null), [choice, setChoice] = useState(null), [touch, setTouch] = useState(touches), [keys, setKeys] = useState(true);
  const canvas = useRef(null), over = useRef(null), fly = useRef(null), told = useRef(null), held = useRef({}), pointer = useRef({ x: 0, y: 0 }), latest = useRef({}), picked = useRef([]), box = useRef(null), called = useRef(0), pressed = useRef({}), touched = useRef(touch), given = useRef({ fight, world, place, craft: { ...craft, powers: battlePowers(world).map(({ does }) => does) }, date, each: 1 }), gather = useRef(null), leaves = useRef(null), loot = useRef({ world, got: [], picks: [], writes: Promise.resolve() });
  useEffect(() => { latest.current = { stage, asks: asks || Boolean(choice), onReady, onOver, onLoot, onAway }; touched.current = touch; });
  const [trigger] = useState(createTrigger), [powers] = useState(() => battlePowers(world));
  const say = useCallback((words, seconds = 3) => { called.current = seconds; setCall(words); }, []);
  useEffect(() => { holdTime(); return goOn; }, []);
  // (The flight goes on under it till it can be seen, and gives way to the making of it: seat/seat.js.)
  const waits = stage === "wait"; useEffect(() => (waits ? comes() : undefined), [waits]);
  // (What a found weapon does is read for a while, then it is out of the way of his flying. The card at the end has it again.)
  useEffect(() => { if (!found) return undefined; const clock = window.setTimeout(() => setFound(null), 10000); return () => window.clearTimeout(clock); }, [found]);
  useImperativeHandle(ref, () => ({ escape: () => { if (latest.current.stage === "gather") { if (!latest.current.asks) gather.current?.(); } else if (["fly", "above"].includes(latest.current.stage)) { held.current = {}; setAsks((had) => !had); } else if (latest.current.stage === "none") latest.current.onAway(); } }), []);

  // --- The picture
  useEffect(() => {
    const { fight: its, world: now, craft: his } = given.current, sound = spaceSound(), sounds = sound.flight(), { sides, each } = drawnSides(its.sides), pen = over.current.getContext("2d");
    const robbers = dropsLoot(now, its.sides[1].party), has = loot.current, calm = reduceMotionEnabled(); let turned = 0, gone = false, frame = 0, before = 0, noise = 0, written = 0, ended = false, away = false, gathers = false, saving = false, none = 0;
    const sharp = createSharpness(window.devicePixelRatio), size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.current?.size(w, h, sharp.ratio); over.current.width = w * dots; over.current.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
    const letters = Math.round((parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) * 0.88);
    // (Many shoot at once: only so many of the others' shots a second are heard, and the near ones.)
    const hear = (one, where) => {
      if (away) return; const near = where.far, mine = Boolean(one.his || one.ship?.you), kind = one.ship && KINDS[one.ship.kind];
      if (one.kind === "shot") { if (mine) sounds.shot(one.what, where); else if (near < 240 && noise < 5 && one.what !== "flak") { noise += 1; sounds.shot(one.what, where, Boolean(beamOf(sides[one.ship.side].party))); } }
      else if (one.kind === "hit") { if (mine || near < 60) sounds.hit(where); } else if (one.kind === "burst") sounds.burst(one.ship?.k.big ? { ...where, far: near / 4 } : where); else if (one.kind === "blast") { if (near < 200) sounds.blast(where); } else if (one.kind === "bump") sounds.bump();
      else if (one.kind === "arms") sounds.arms(one.what, ["wrecked", "closed", "opened", "leapt"].includes(one.what) ? { ...where, far: near / 4 } : where);
      else if (one.kind === "leapt") { sounds.arms("leapt"); const many = one.ships.length; say(many === 1 ? "It strikes 1 ship" : `It strikes ${many} ships`, 2); }
      else if (one.kind === "power") { if (POWERS[one.does].on) say(one.on ? POWERS[one.does].on : one.does === "bubble" ? "Your ship can be hurt again" : "Everything goes as fast as before", 2); }
      else if (one.kind === "lance") sounds.shot("slug", { ...where, far: near / 5 });
      else if (told_(one)) return;
      else if (one.kind === "bare" && one.ship?.you) say("Your shield is down", 1.8);
      else if (one.kind === "saved") say("One of your fighters shot down a ship that was after you", 2.2);
      else if (one.kind === "dodge") sounds.bump();
      else if (one.kind === "beaten" && one.ship.k.big) say(`One of your ${kind.many} is badly hit and drops out`, 3);
      else if (one.kind === "warms" && !mine && one.ship?.side === 1) say("Their flagship is warming its great beam", 2.4);
    };
    // What becomes of the two fleets, in words: true where it was said.
    const told_ = (one) => {
      const called_ = () => KINDS[one.ship.kind].name.toLowerCase(), ours = one.ship?.side === 0 && !one.ship.you;
      if (one.kind === "plan") { const [mine, theirs_] = one.plans, said = [mine && PLANNED[mine], theirs_ && THEIRS[theirs_]].filter(Boolean).join(" "); if (said) say(said, 6); }
      else if (one.kind === "hopeless") say(one.side === 1 ? "They see they have no chance, and run" : "Your fleet sees it has no chance, and runs", 5);
      else if (one.kind === "routed") { if (!one.hopeless) say(one.side === 1 ? "They have lost too many, and the rest are running" : "Your fleet gives up", 5); }
      else if (one.kind === "leaderless") { const lead = KINDS[sides[one.side].lead].name.toLowerCase(); say(one.side === 1 ? `Their ${lead} is down, and the rest shoot worse` : `Your ${lead} is down, and the rest shoot worse`, 4); }
      else if (one.kind === "rules") say(one.side === 1 ? "Their small ships outnumber yours and go for your large ones" : "Your fighters outnumber theirs and go for their large ships", 4);
      else if (one.kind === "broken" && one.his) say("Its shield is down on this side. Hit it now!", 2.6);
      else if (one.kind === "falls" && ours) say(`Your ${called_()} falls back until its shield is up again`, 2.4);
      else if (one.kind === "stage" && one.stage === "crippled" && ours) say(`Your ${called_()} is breaking up`, 2.4);
      else if (one.kind === "part" && one.ship.you) say(HIT[one.part], 3);
      else if (one.kind === "part" && one.his) say(SHOT_OUT[one.part], 2.4);
      else if (one.kind === "mended") say(MENDED[one.part], 2);
      else return false;
      return true;
    };
    // What a ship of theirs leaves behind, and what of it he has come to. Until the battle is over it is only noted; then each is written down as he has it.
    const keep = (does) => { has.writes = has.writes.then(async () => { const next = await latest.current.onLoot(does).catch(() => null); if (gone) return; if (next) has.world = next; else say("That couldn't be written down, so you don't have it", 5); }); };
    const taken = (thing, id) => {
      if (saving) return thing; const whole = thing.kind !== "goods" || holdRoom(has.world) >= thing.many; if (!whole && gathers) { held.current = {}; setChoice({ id, thing, world: has.world }); return thing; }
      const beside = thing.kind === "gear" ? gearBeside(has.world, thing) : null, when = { date: given.current.date }, came = withTaken(has.world, thing, when); if (came.problem || !came.took) { say(came.problem || `Your hold is full. ${lootSaid(thing)} must wait until the fight is over`, 4); return thing; }
      has.world = came.world; has.picks.push({ thing: came.took, beside }); if (gathers) keep((is, at) => withTaken(is, came.took, at)); else has.got.push(came.took);
      if (beside) setFound({ thing: came.took, beside }); const said = `${lootSaid(came.took)}${thing.kind === "money" ? ` with ${creditsSaid(thing.credits)}` : ""}`; say(came.left ? `${said} taken. Your hold is full, and the rest must wait` : `${said} taken`, 3); return came.left;
    };
    const drops = robbers ? { of: (kind) => lootOf(now, kind, Math.random), take: taken } : null;
    const close = () => { if (!gathers) return; gathers = false; gather.current = null; held.current = {}; sounds.stop(); setFound(null); void has.writes.then(() => { if (gone) return; setEnd((was) => ({ ...was, picks: [...has.picks] })); setStage("end"); }); };
    // (`result`: over while he was there, or what came of it once he had left.)
    const finish = async (result) => {
      ended = true; held.current = {}; sounds.stop(); const real = realResult(result, its.sides, each); setAsks(false);
      // (Won, and something drifts about: he flies on and takes what he likes of it, and nobody shoots any more.)
      const drift = fly.current.drift, won = robbers && real.won === YOU && real.how !== "beaten" && !real.left; if (won && its.kind === "base") fly.current.spill(lootOf(now, "base", Math.random)); const stays = won && drift.rows.length > 0;
      if (stays) { saving = true; fly.current.state.rules.waits = Infinity; say("The fight is won", 3); } else setStage("end"); if (real.how === "beaten") has.picks = []; setEnd({ result: real }); const came = await latest.current.onOver(real, real.how === "beaten" ? [] : has.got); if (gone) return; saving = false; setEnd({ result: real, picks: [...has.picks], came: { ...came, lost: came.lost || (real.how === "beaten" && has.got.length > 0) } });
      if (stays && !came.problem) { has.world = came.world; gathers = true; gather.current = close; drift.offer(); setAsks(false); setStage("gather"); } else if (stays) setStage("end");
    };
    leaves.current = () => { if (!ended) void finish(playOut(fly.current.state)); };
    const turn = (at) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = (at - before) / 1000, dt = Math.min(0.05, Math.max(0, real)), { stage: is, asks: waits } = latest.current, w = window.innerWidth, h = window.innerHeight; before = at; if (waits) { sounds.stop(); if (gathers) clearMarks(pen, w, h, letters); return; }
      const above = is === "above", steers = !ended || gathers; noise = Math.max(0, noise - dt * 9); if (above) { const by = dt * 0.7, { right, left: to, ahead, back } = held.current; fly.current.slide(((right ? 1 : 0) - (to ? 1 : 0)) * by, ((ahead ? 1 : 0) - (back ? 1 : 0)) * by); }
      const it = fly.current.frame(dt, steers ? held.current : {}, steers ? pointer.current : { x: 0, y: 0 }, above); trigger.seen(held.current); told.current = it; clearMarks(pen, w, h, letters);
      if (!ended) { if (above) { if (it.above > 0.98) markAbove(pen, it, { picked: picked.current, box: box.current }); } else if (it.above < 0.05 && !it.you?.down) markFlying(pen, it, { pointer: pointer.current, w, h, slug: his.row.shot.kind === "slug", arms: it.arms, calm, behind: it.behind > 1 ? `${it.behind} behind you` : "One behind you" }); if (!above && it.above < 0.05 && !it.you?.down) markLoot(pen, it, { w, h, pointer: pointer.current }); }
      else if (gathers) { markFlying(pen, { ...it, marks: [], from: null, hits: [], lead: null, behind: 0 }, { pointer: pointer.current, w, h, calm }); markLoot(pen, it, { w, h, pointer: pointer.current, won: true }); setFloats(it.loot.length); none = it.loot.length || fly.current.drift.rows.length ? 0 : none + dt; if (none > 2.5) close(); }
      if (called.current > 0) { called.current -= dt; if (called.current <= 0) setCall(""); }
      if ((is === "fly" || is === "gather") && !away && !it.you?.down && fly.current.state.flight) { const { burn, beam } = fly.current.state.flight; sounds.set({ ship: his.key, burn, beam: Boolean(beam) }); sounds.charge(gathers ? 0 : it.arms?.charge || 0); } else sounds.stop();
      written += dt; if (written > EVERY && steers) { written = 0; const next = { ours: left(fly.current.state, 0), theirs: left(fly.current.state, 1), shield: Math.round((it.you?.shield ?? 0) * 100), hull: Math.round((it.you?.hull ?? 0) * 100), power: it.power, order: it.order.do, slowed: it.pace < 1, powers: it.powers && Object.fromEntries(Object.entries(it.powers).map(([key, { on, ready, wait }]) => [key, { on: Math.round(on * 50) / 50, ready: Math.round(ready * 50) / 50, wait }])), down: Boolean(it.you?.down), arms: it.arms && { at: it.arms.at, rows: it.arms.rows.map((one) => ({ ...one, ready: Math.round(one.ready * 50) / 50 })) } }; setHud((had) => (JSON.stringify(had) === JSON.stringify(next) ? had : next)); }
      // On a slow graphics card the picture is drawn with fewer points, and the fire less finely, until it goes smoothly.
      if ((is === "fly" || is === "gather") && sharp.frame(real)) { fly.current.fine(sharp.ratio < 0.8 ? 8 : 11); size(); }
      if (it.over && !ended && !above) void finish(foughtOn(fly.current.state));
    };
    (async () => {
      const [there_, lair] = await Promise.all([given.current.place(), its.kind === "base" ? loadLair() : null, fleetShipsReady([...[...COLOURS.map(({ looks = {} }) => looks), ...sides.map(({ party }) => looksOf(party))].flatMap(Object.values), ...sides.flatMap(plainOf)]), madeReady(sides.map(({ party }) => party)), foundReady([his.key, ...(sides.some(({ design }) => design) ? ["design"] : [])]).catch(() => {}), its.kind === "base" ? gunsReady(Object.values(gunsOf(sides[1].party))) : null]), made = withBattle(there_); await calmReady(sides.flatMap(plainOf)); if (gone) return;
      fly.current = createBattleScene(canvas.current, { place: made, sides: sides.map((one, n) => ({ ...one, ...COLOURS[n], ...(n === 1 && lightOf(one.party) ? { fire: lightOf(one.party) } : {}), looks: { ...COLOURS[n].looks, ...looksOf(one.party), ...madeLooks(one.party) }, rays: beamOf(one.party), design: n === 0 ? designOf(now) : null })), craft: his, calm, seed: 1 + Math.floor(Math.random() * 1e6), rules: { ...battleRules(now), ...(its.beside ? BESIDE : {}) }, lair, loot: drops, hear }); size(); fly.current.state.helps = touched.current ? TOUCHED : 0; await fly.current.ready(); if (gone) return;
      sound.mood("battle"); told.current = fly.current.frame(0, {}, { x: 0, y: 0 }, false); latest.current.onReady?.(); setStage("fly"); if (its.kind === "hunt") say("There it is, and it has seen you", 3); before = performance.now(); frame = requestAnimationFrame(turn);
    })().catch((error) => { console.warn("[battle]", error); if (!gone) { latest.current.onReady?.(); setStage("none"); } });
    const letGo = () => { held.current = {}; box.current = null; away = true; }, back = () => { away = false; }, spot = (event) => ({ x: event.clientX, y: event.clientY });
    const onMove = (event) => { if (event.pointerType === "touch" && ["fly", "gather"].includes(latest.current.stage)) return; pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: 1 - (event.clientY / window.innerHeight) * 2 }; if (box.current) box.current.to = spot(event); }, onOut = () => { if (!touched.current) pointer.current = { x: 0, y: 0 }; };
    const clicked = ({ x, y }) => {
      const near = told.current.marks.filter((one) => one.front && Math.hypot(one.x - x, one.y - y) < (one.big ? 24 : 14)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0], ids = picked.current.length ? picked.current : null, { state } = fly.current; if (near && !near.foe) { picked.current = [near.id]; return; }
      if (near) { giveOrder(state, { do: "attack", on: near.id }, ids); return; } const to = fly.current.placeAt((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2); if (to) giveOrder(state, { do: "go", at: to }, ids);
    };
    const onUp = (event) => {
      if (event.button === 2) trigger.up(held.current); if (event.button !== 0) return; held.current.fire = false; if (!box.current || !told.current) return; const { x, y, to } = box.current; box.current = null; if (Math.hypot(to.x - x, to.y - y) < 6) { clicked(to); return; }
      const [x0, x1] = [Math.min(x, to.x), Math.max(x, to.x)], [y0, y1] = [Math.min(y, to.y), Math.max(y, to.y)]; picked.current = told.current.marks.filter((one) => !one.foe && one.x > x0 && one.x < x1 && one.y > y0 && one.y < y1).map((one) => one.id);
    };
    const onWheel = (event) => { if (latest.current.stage === "fly" && !latest.current.asks && Math.abs(event.deltaY) > 2) { const now = performance.now(), { arsenal } = fly.current?.state || {}; if (arsenal && now - turned > 140) { turned = now; choose(arsenal, arsenal.at + Math.sign(event.deltaY)); } return; } if (latest.current.stage === "above") fly.current?.slide(0, 0, Math.exp(event.deltaY * 0.001)); };
    window.addEventListener("resize", size); window.addEventListener("blur", letGo); window.addEventListener("focus", back); window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp); window.addEventListener("wheel", onWheel, { passive: true }); document.documentElement.addEventListener("pointerleave", onOut);
    return () => { gone = true; cancelAnimationFrame(frame); sounds.stop(); sound.mood(""); fly.current?.dispose(); fly.current = null; window.removeEventListener("resize", size); window.removeEventListener("blur", letGo); window.removeEventListener("focus", back); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("wheel", onWheel); document.documentElement.removeEventListener("pointerleave", onOut); };
  }, [say, trigger]);

  // --- What a key or a thumb asks for
  const act = useCallback((what) => {
    const { state } = fly.current || {}; if (!state || latest.current.asks) return;
    // (Aside to where he is going already, or else away from whoever hit him last.)
    if (what === "dodge") { const { left: to, right } = held.current, last = state.you?.hits?.at(-1), away = last ? last.from.clone().sub(state.you.at).applyQuaternion(state.you.turn.clone().invert()).x > 0 : pointer.current.x > 0; dodge(state, right ? 1 : to ? -1 : away ? -1 : 1); }
    else if (what === "target") { if (!chooseNext(state)) say("Nobody is left to go for", 1.6); }
    else if (what === "above") { if (told.current?.you?.down) return; box.current = null; picked.current = []; pointer.current = { x: 0, y: 0 }; setStage(latest.current.stage === "above" ? "fly" : "above"); } else if (what === "leave") setAsks(true);
  }, [say]);
  const uses = useCallback((does) => { const { state } = fly.current || {}; if (!state || latest.current.asks || latest.current.stage !== "fly") return; const said = NOT_YET[usePower(state, does)]; if (said) say(said, 1.6); }, [say]);
  const holds = useCallback((what, on) => { held.current[what] = on; }, []), steers = useCallback((x, y) => { pointer.current = { x, y }; }, []);
  const order = useCallback((what) => { const { state } = fly.current || {}; if (!state || latest.current.asks) return; const aims = state.aimed || chosenOf(state); giveOrder(state, what === "attack" ? (aims ? { do: "attack", on: aims.id } : { do: "free", on: 0 }) : { do: what, on: 0 }, latest.current.stage === "above" && picked.current.length ? picked.current : null); }, []);

  // --- The keys, before anything else of the game hears them: its maps have keys of their own
  useEffect(() => {
    const onKey = (event) => {
      const { stage: is, asks: waits } = latest.current, { code } = event;
      // (A key let go is let go, whatever else is held down with it: or he would fly on by himself.)
      if (event.type === "keyup" && KEYS[code]) held.current[KEYS[code]] = false; if (event.type === "keyup" && code === "KeyF") trigger.up(held.current); if (waits || !["fly", "above", "gather"].includes(is) || event.ctrlKey || event.metaKey || event.altKey || !fly.current) return; const does = KEYS[code];
      if (does) { held.current[does] = event.type === "keydown"; event.preventDefault(); event.stopPropagation(); if ((does === "left" || does === "right") && is === "fly" && event.type === "keydown" && !event.repeat) { const now = performance.now() / 1000; if (now - (pressed.current[does] ?? -9) < TWICE) dodge(fly.current.state, does === "right" ? 1 : -1); pressed.current[does] = now; } return; }
      if (code === "KeyF" && is === "fly" && fly.current.state.arsenal) { if (event.type === "keyup") trigger.up(held.current); else if (!event.repeat) trigger.down(held.current); event.preventDefault(); event.stopPropagation(); return; }
      if (code === "KeyX" && is === "fly" && fly.current.state.arsenal) { if (event.type === "keydown" && !event.repeat) choose(fly.current.state.arsenal, fly.current.state.arsenal.at + 1); event.preventDefault(); event.stopPropagation(); return; }
      const his = powers.find(({ does: one }) => POWERS[one].code === code); if (his && is !== "gather") { event.preventDefault(); event.stopPropagation(); if (event.type === "keydown" && !event.repeat) uses(his.does); return; }
      if ((code === "KeyC" || code === "KeyT") && is === "fly") { event.preventDefault(); event.stopPropagation(); if (event.type === "keydown" && !event.repeat) act(code === "KeyC" ? "dodge" : "target"); return; }
      // (Tab went to buttons of the map behind the fight, unseen, and the next Enter pressed them. Every button here has a key of its own.)
      if (code === "Tab") { event.preventDefault(); event.stopPropagation(); return; }
      if (code === "Enter" && is === "gather") { event.preventDefault(); event.stopPropagation(); if (event.type === "keydown" && !event.repeat) gather.current?.(); return; }
      if (code === "KeyV" && is !== "above") { event.preventDefault(); event.stopPropagation(); if (event.type === "keydown" && !event.repeat) firstPerson.on = !firstPerson.on; return; }
      if ((code !== "Space" && !POWER[code] && !ORDERS[code]) || is === "gather") return; event.preventDefault(); event.stopPropagation(); if (event.type === "keyup" || event.repeat) return; const { state } = fly.current;
      if (code === "Space") { if (told.current?.you?.down) return; held.current = {}; box.current = null; picked.current = []; setStage(is === "above" ? "fly" : "above"); } else if (POWER[code]) pushPower(state, POWER[code]);
      else { const what = ORDERS[code], aims = state.aimed || chosenOf(state); giveOrder(state, what === "attack" ? (aims ? { do: "attack", on: aims.id } : { do: "free", on: 0 }) : { do: what, on: 0 }, is === "above" && picked.current.length ? picked.current : null); if (what === "attack" && is === "fly" && sum(left(state, 0))) say(aims ? `The fleet goes for that ${KINDS[aims.kind].name.toLowerCase()}` : "The fleet attacks as it likes", 2); }
    };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); };
  }, [act, powers, say, trigger, uses]);

  // (What the keys do stands there for the first seconds of a battle, and then only "Keys", as while he flies: FlightKeys.jsx.)
  useEffect(() => { if (!keys || stage !== "fly") return undefined; const clock = window.setTimeout(() => setKeys(false), KEYS_STAY); return () => window.clearTimeout(clock); }, [keys, stage]);

  const flies = stage === "fly" || stage === "above", gathers = stage === "gather", [ours, theirs] = fight.sides, fleet = sum(ours.ships) > 0, { each } = drawnSides(fight.sides);
  return <section className="oh-battle" data-stage={stage} data-touch={touch ? "" : undefined} data-slowed={stage === "fly" && hud?.slowed ? "" : undefined} data-steers={(stage === "fly" || gathers) && !asks && !choice ? "" : undefined} aria-label="A battle in space">
    <canvas ref={canvas} onContextMenu={(event) => event.preventDefault()} onPointerDown={(event) => { if (event.button === 2 && stage === "fly" && !asks) trigger.down(held.current); if (event.button !== 0 || asks) return; if (event.pointerType === "touch" && !touch) { setTouch(true); if (fly.current) fly.current.state.helps = TOUCHED; } if (stage === "fly" && event.pointerType !== "touch") held.current.fire = true; else if (stage === "above") { const from = { x: event.clientX, y: event.clientY }; box.current = { ...from, to: from }; } }} /><canvas ref={over} className="oh-battle-over" aria-hidden="true" />
    {stage === "wait" && <p className="oh-battle-word" role="status">Everybody to their guns</p>}
    {stage === "none" && <div className="oh-battle-ask" role="alertdialog" aria-label="The battle can't be drawn"><p>The battle can&apos;t be drawn on this computer just now. Nothing of it has happened.</p><button type="button" onClick={onAway}>Back to your ship</button></div>}
    {gathers && !choice && <div className="oh-battle-panel oh-battle-gather"><b>{floats === 1 ? "You won. 1 container drifts here" : `You won. ${floats} containers drift here`}</b><span>Fly close to one and it comes aboard.</span><button type="button" onClick={() => gather.current?.()}>Leave them and go on <kbd>Enter</kbd></button></div>}
    {gathers && touch && !choice && <Thumbs holds={holds} steers={steers} does={act} flies />}
    {gathers && call && !choice && <p className="oh-battle-panel oh-battle-call" data-low="" role="status">{call}</p>}
    {gathers && found && !choice && <div className="oh-battle-panel oh-battle-found"><GearFound {...found} /></div>}
    {gathers && choice && <HoldChoice key={choice.id} {...{ ...choice, date }} onLeave={() => setChoice(null)} onKeep={(kept) => { const { id, thing } = choice, has = loot.current, came = withChosen(has.world, thing, kept), had = couldLeave(has.world, thing); setChoice(null); if (came.problem) { say(came.problem, 4); return; } has.world = came.world; for (const one of had) if (!one.new) has.picks = withoutLoads(has.picks, one.key, one.many - (kept[one.id] || 0)); if (came.took) has.picks.push({ thing: came.took }); fly.current?.drift.leave(id, null); has.writes = has.writes.then(async () => { const next = await latest.current.onLoot((is) => withChosen(is, thing, kept)).catch(() => null); if (next) has.world = next; else say("That couldn't be written down, so nothing has changed", 5); }); }} />}
    {flies && hud && <>
      <div className="oh-battle-panel oh-battle-sides"><b>At <span data-no-translate="">{fight.at}</span></b><span>{fleet ? `${fight.beside ? ours.name : "Yours"}: ${forceSaid(hud.ours) || "only you"}` : "You are alone"}</span><span data-foe="">{`${theirs.name}: ${forceSaid(hud.theirs) || "none left"}`}</span>{each > 1.5 && <span>{`Each ship here stands for ${Math.round(each)}`}</span>}</div>
      <div className="oh-battle-panel oh-battle-ship"><b data-no-translate={own ? undefined : ""}>{name}</b>
        <div><span>Shield</span><i style={{ "--much": hud.shield / 100 }} data-of="shield" role="meter" aria-label="Shield" aria-valuenow={hud.shield} aria-valuemin={0} aria-valuemax={100} /></div><div><span>Hull</span><i style={{ "--much": hud.hull / 100 }} data-low={hud.hull < 25 ? "bad" : hud.hull < 50 ? "half" : undefined} role="meter" aria-label="Hull" aria-valuenow={hud.hull} aria-valuemin={0} aria-valuemax={100} /></div>
        <p>{[["guns", "Q", "Guns"], ["shield", "E", "Shield"], ["engine", "R", "Engine"]].map(([key, letter, says]) => <span key={key} data-on={hud.power === key ? "" : undefined} onPointerDown={touch ? () => pushPower(fly.current.state, key) : undefined}><kbd>{letter}</kbd> {says}</span>)}</p>
        {hud.powers && <ul aria-label="Your powers">{powers.map(({ does, name: says }) => { const { on, ready, wait } = hud.powers[does]; return <li key={does} data-on={on > 0 ? "" : undefined} data-rests={!on && ready < 1 ? "" : undefined} style={{ "--much": on || ready }} onPointerDown={touch ? () => uses(does) : undefined}><kbd>{POWERS[does].letter}</kbd> <span data-no-translate="">{says}</span><em>{on > 0 ? "On" : wait > 0 ? `${wait} s` : "Ready"}</em></li>; })}</ul>}
      </div>
      {fleet && <div className="oh-battle-panel oh-battle-fleet"><b data-no-translate="">{ours.name}</b>{[["attack", "Attack my target"], ["guard", "Protect me"], ["hold", "Hold here"], ["back", "Fall back"]].map(([key, says], n) => <span key={key} data-on={hud.order === key ? "" : undefined} onPointerDown={touch ? () => order(key) : undefined}><kbd>{n + 1}</kbd> {says}</span>)}</div>}
      {stage === "fly" && !hud.down && <Rack arms={hud.arms} touch={touch} onChoose={(n) => { const { arsenal } = fly.current?.state || {}; if (arsenal) choose(arsenal, n); }} onFire={(on) => (on ? trigger.down(held.current) : trigger.up(held.current))} />}
      {!keys && stage === "fly" ? <button type="button" className="oh-battle-panel oh-battle-keys" onClick={() => setKeys(true)}>Keys</button> : <p className="oh-battle-panel oh-battle-keys">{stage === "above" ? <>Everything stands still. {fleet ? "Drag a box round ships of yours, then click an enemy to attack it, or a place to go there. With none picked, the order is for all. " : ""}<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> move the view, the wheel zooms, <kbd>Space</kbd> goes on</> : <>The mouse steers and shoots, <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> fly, <kbd>Shift</kbd> faster, <kbd>T</kbd> next target, <kbd>C</kbd> or <kbd>A</kbd> <kbd>A</kbd> dodge, <kbd>V</kbd> first person, <kbd>Space</kbd> stop and see it from above, <kbd>Esc</kbd> leave</>}</p>}
      {touch && !asks && <Thumbs holds={holds} steers={steers} does={act} still={stage === "above"} />}
      {call && <p className="oh-battle-panel oh-battle-call" role="status">{call}</p>}
    </>}
    {asks && <div className="oh-battle-ask" role="alertdialog" aria-label="Leave the battle?"><p>Leave the battle? Nothing of it will have happened, and you can come back to it.</p><button type="button" autoFocus onClick={() => setAsks(false)}>Fight on</button>{sum(hud?.ours || {}) > 0 && <><button type="button" data-quiet="" aria-describedby="oh-battle-leaves" onClick={() => leaves.current?.()}>Leave it to the fleet</button><small id="oh-battle-leaves">You go, and they fight it to its end without you. What comes of it counts.</small></>}<button type="button" data-quiet="" onClick={onAway}>Leave</button></div>}
    {stage === "end" && end && <End {...{ end, onOn }} />}
  </section>;
}

function End({ end: { result, came, picks = [] }, onOn }) {
  const [ours, theirs] = result.sides, won = result.won === ours.party, beaten = result.how === "beaten", row = (says, value) => <tr><th scope="row">{says}</th><td>{value}</td></tr>;
  return <div className="oh-battle-ask oh-battle-end" role="dialog" aria-label="What came of the battle">
    <h2>{result.left ? (won ? "You left, and your fleet won" : "You left, and your fleet was beaten") : won ? "You won" : "You were beaten"}</h2>
    {came?.problem ? <p role="alert">{came.problem}</p> : came ? <p>{came.says}.</p> : <p role="status">Counting what is left</p>}
    {came?.crew?.map((says) => <p key={says} data-no-translate="">{says}.</p>)}
    {came?.wakes && <p>{won ? "Your own ship went down, but the others fought on without you. " : ""}You wake at <span data-no-translate="">{came.wakes}</span>. Your ship is mended, and you are back in it.{came.lost ? " What was in its hold is gone." : ""}</p>}
    <table><tbody>
      {row(`${theirs.name} brought down`, forceSaid(theirs.downed) || "None")}{theirs.fled > 0 && row("Ran", whole.format(theirs.fled))}{row("By your own hand", whole.format(result.his))}
      {Object.keys(ours.ships).length > 0 && row(ours.party === YOU ? "Yours that dropped out" : `${ours.name} lost`, forceSaid(ours.downed) || "None")}{came?.mended && row("Back in their fleet", came.mended)}{came?.money > 0 && row("What was left of their ships is worth", creditSaid(came.money))}{came?.pay > 0 && row("Your pay for the job", creditSaid(came.pay))}
    </tbody></table>
    {came && !came.problem && <PickedUp picks={picks} />}
    <button type="button" autoFocus disabled={!came} onClick={onOn}>{beaten ? "Go on" : "Fly on"}</button>
  </div>;
}
