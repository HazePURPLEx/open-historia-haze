/*! Open Historia — the test page for talking to people in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: the city, the talking screen, who is where, what strangers say, the dealer and the prices are the game's own files; world.js is a made-up game and its answers are written by hand.
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Vector3 } from "three";
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { createWalk } from "../../../src/Game/Space/walk/scene.js";
import { airIn } from "../../../src/Game/Space/walk/solid.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { createAlley, createBar, createDoor } from "../../../src/Game/Space/talk/bar.js";
import { CLOSE, facing, HEARS, lookAt, towards, turnedTo } from "../../../src/Game/Space/talk/facing.js";
import { createNight, sunAt } from "../../../src/Game/Space/talk/night.js";
import { alleySpot, barSpot, doorSpot, fromSpot, lampsOf, plotSpot } from "../../../src/Game/Space/talk/spots.js";
import { TalkHint, TalkPanel } from "../../../src/Game/Space/talk/TalkPanel.jsx";
import { colonyBy } from "../../../src/runtime/space/age/standing.js";
import { buyHere, dealerIn, wares } from "../../../src/runtime/talk/dealer.js";
import { saysNow, streetFolk } from "../../../src/runtime/talk/passing.js";
import { aboutNow } from "../../../src/runtime/talk/where.js";
import { withOff } from "../../../src/runtime/turf/sellers.js";
import { dealerWears, drawnHere } from "../../../src/Game/Space/talk/looks.js";
import { AGES, createFolk, makePerson } from "../walk-test/cast.js";
import { ANSWERS, DATE, OPENS, world as begun } from "./world.js";
import "./page.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast" }, held = {}, TIMES = { 11: ["Day", "The street and the park"], 20: ["Evening", "Friends in the bar"], 23: ["Night", "The dealer in the alley"] }, YEAR = 2066, age = (born) => Number(DATE.slice(0, 4)) - Number(born.slice(0, 4)), money = (value) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", trailingZeroDisplay: "stripIfInteger" }).format(value);
const canvas = document.getElementById("city"), wait = () => new Promise((go) => { requestAnimationFrame(() => setTimeout(go, 30)); }), pose = (made, who, keys, face, talks = false) => { const { mover } = made; for (const key of keys) mover.ready(key, who); mover.set(who, "face", "key", face); if (talks) mover.act("talk", { who, hands: 0.45, mood: 0.45 }); mover.play({ v: 1, life: 0.7, loop: true, poses: [{ ...mover.current(), hold: 9, time: 0.6 }] }); };

// The city at an hour, with the bar and the alley in it and everybody where the game says they are.
const build = async (hour, tell) => {
  const city = cityOf(AGES[YEAR]), colony = colonyBy(begun, "col-1"), walk = createWalk({ canvas, city, sun: sunAt(hour), eye: { x: 0, z: 0 } }), solid = walk.solid(), air = airIn(city), night = createNight(walk, { hour, lamps: lampsOf(city) });
  const at = { bar: barSpot(city, solid), alley: alleySpot(city, solid) }, built = { bar: createBar(at.bar, walk.stuff), alley: createAlley(at.alley, walk.stuff) }; at.home = doorSpot(city, solid, { x: 0, z: 0 }, [at.bar, at.alley]); at.park = plotSpot(city, solid, "park"); built.home = createDoor(at.home, walk.stuff); for (const one of Object.values(built)) { walk.scene.add(one.mesh); solid.add(one.solid); night.add(one.lights); }
  const place = (key) => key === "bar" ? built.bar.stands.guest : key === "alley" ? built.alley.stands.dealer : at[key] || at.home, folk = [], dealer = dealerIn(colony, DATE);
  for (const one of aboutNow(begun, colony, { date: DATE, hour })) folk.push({ name: one.name, who: one.card.role, kind: one.kind, drawn: drawnHere(one), age: age(one.card.born), stand: place(one.spot.at), spot: one.spot, keys: ["stand", "armsdown"], face: "smile" });
  if (hour !== 11) folk.push({ name: dealer.name, who: "a dealer", kind: "dealer", drawn: drawnHere(dealer), age: age(dealer.born), stand: place("alley"), spot: { at: "alley" }, keys: ["standhip", "armsfolded"], face: "neutral" });
  // (Strangers: two by the bar's corner of an evening, some in the street by day, and whoever keeps the bar.)
  const street = streetFolk(colony, DATE, 8).filter((one) => one.name !== dealer.name), [keeper, ...rest] = street; if (hour === 20 || hour === 23) folk.push({ ...keeper, who: "keeps the bar", kind: "stranger", stand: built.bar.stands.keeper, keys: ["stand", "armsdown"], face: "warm" });
  const out = hour === 11 ? [[rest[2], 47, 42.5, 0.6], [rest[3], 30, 31, 2.4]] : hour === 20 ? [[rest[2], ...Object.values(built.bar.stands.table)]] : []; for (const [one, x, z, turn] of out) folk.push({ ...one, who: "somebody who lives here", kind: "stranger", stand: { x, z, turn }, keys: ["standhip", "armsdown"], face: "warm" });
  const crowd = createFolk(walk.scene, "assets/", { make: async (from, who, row) => { const person = await makePerson(from, who, row); if (row?.name === dealer.name) { await person.setLook(dealerWears(person.look)); await person.settled; } return person; } }), there = (x, z) => ({ x, z });
  for (const one of folk) { tell(`Waking ${one.name}…`); await crowd.fill([{ [one.drawn]: { name: one.name, age: one.age }, at: [one.stand.x, one.stand.z], turn: (one.stand.turn * 180) / Math.PI }], there, (made) => { Object.assign(one, { made, x: one.stand.x, z: one.stand.z, says: one.kind === "stranger" ? saysNow(begun, colony, one.name, { date: DATE, hour }) : "" }); pose(made, one.drawn, one.keys, one.face); solid.post(one.x, one.z, 0.24); }); }
  const eyes = new Vector3(); for (const one of folk) { const head = one.made.them[0].bones?.head; one.eyes = head ? head.getWorldPosition(eyes).y + 0.07 : 1.6; }
  return { city, colony, walk, solid, air, night, at, built, folk, crowd, dealer, hour };
};
// Where he begins: a few steps from where somebody is.
const startOf = (town) => town.hour === 11 ? { x: 50, z: 47, turn: -0.7 } : (() => { const one = town.hour === 20 ? { ...town.at.bar, turn: town.at.bar.turn } : { ...town.at.alley }, to = town.hour === 20 ? fromSpot(one, 1.2, 9) : fromSpot(one, 0, 9); return { ...to, turn: Math.atan2(one.x - to.x, to.z - one.z) }; })();

function Page() {
  const [step, setStep] = useState("pick"), [told, setTold] = useState(""), [near, setNear] = useState(null), [talk, setTalk] = useState(null), [world, setWorld] = useState(begun), town = useRef(null), now = useRef({ fov: 65, talk: null, near: null, count: {}, said: {} }), passing = useRef(null);
  const place = (start) => { const { solid, air, walk } = town.current; town.current.walker = createWalker({ ...solid.clear(start.x, start.z), turn: start.turn, solid, air, ground: walk.ground, sea: walk.sea, edge: walk.edge }); };
  const size = () => town.current?.walk.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), Math.min(window.devicePixelRatio || 1, 1.5));
  const draw = (dt) => {
    const { walk, walker, crowd, night, folk } = town.current, { me } = walker, { camera } = walk, one = now.current.talk;
    if (one) { const part = 1 - Math.exp(-dt * 5), to = lookAt(me, { ...one, eyes: one.eyes }, one.kind === "dealer" ? 0.17 : 0.13); Object.assign(me, towards(me, to, part), { vx: 0, vz: 0 }); now.current.fov += (42 - now.current.fov) * part; const g = one.made.group, turn = turnedTo(me, one) - one.yaw; g.rotation.y += Math.atan2(Math.sin(turn - g.rotation.y), Math.cos(turn - g.rotation.y)) * part; } else now.current.fov += (65 - now.current.fov) * (1 - Math.exp(-dt * 6));
    const up = Math.cos(me.up); camera.fov = now.current.fov; camera.position.set(me.x, me.y + EYE, me.z); camera.lookAt(me.x + Math.sin(me.turn) * up, me.y + EYE + Math.sin(me.up), me.z - Math.cos(me.turn) * up); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    walk.all.seconds.value += dt; night.follow(me.x, me.z, me.turn); crowd.show(dt, camera, 90, walk.follow(me.x, me.z) || walk.renderer.shadowMap.needsUpdate || Boolean(one)); if (one) walk.renderer.shadowMap.needsUpdate = true;
    // whom he could talk to, and what somebody says as he goes by
    const next = one ? null : facing(me, folk); if (next !== now.current.near) { now.current.near = next; setNear(next); } const speaks = one ? null : next ? (next.says ? next : null) : facing(me, folk.filter((each) => each.says), HEARS), bubble = passing.current;
    if (bubble) { bubble.hidden = !speaks; if (speaks) { bubble.textContent = speaks.says; const at = new Vector3(speaks.x, speaks.eyes + 0.3, speaks.z).project(camera); bubble.style.transform = `translate(calc(${((at.x + 1) / 2) * window.innerWidth}px - 50%), calc(${((1 - at.y) / 2) * window.innerHeight}px - 100%))`; } }
    walk.render();
  };
  const go = async (hour) => { setStep("wait"); setTold("Building the city…"); await wait(); try { town.current = await build(hour, setTold); place(startOf(town.current)); size(); setStep("walk"); } catch (error) { console.error(error); setTold(error.message); } };
  const open = (one) => { if (!one) return; for (const key of Object.keys(held)) held[key] = false; document.exitPointerLock?.(); one.yaw ??= one.made.group.rotation.y ? one.stand.turn - one.made.group.rotation.y : 0; const { me } = town.current.walker, far = Math.hypot(one.x - me.x, one.z - me.z); if (far > CLOSE && one.stand !== town.current.built.bar.stands.keeper) { const to = town.current.solid.clear(one.x + ((me.x - one.x) / far) * CLOSE, one.z + ((me.z - one.z) / far) * CLOSE); me.x = to.x; me.z = to.z; } now.current.talk = one; document.body.dataset.talking = ""; setTalk(one); setNear(null); };
  const close = () => { const one = now.current.talk; if (!one) return; now.current.talk = null; delete document.body.dataset.talking; pose(one.made, one.drawn, one.keys, one.face); setTalk(null); canvas.requestPointerLock?.()?.catch?.(() => {}); };
  const speak = async () => { const one = now.current.talk, key = ANSWERS[one.name] ? one.name : one.kind === "dealer" ? "dealer" : "other", n = now.current.count[one.name] || 0; now.current.count[one.name] = n + 1; await new Promise((then) => { setTimeout(then, 700); }); const reply = ANSWERS[key][n % ANSWERS[key].length]; if (key === "dealer" && n === 0) { setWorld((was) => withOff(was, { id: "col-1", name: one.name }, DATE)); return { reply, off: true }; } return { reply }; };
  const answered = (reply) => { const one = now.current.talk; if (!one) return; pose(one.made, one.drawn, one.keys, "warm", true); setTimeout(() => { if (now.current.talk === one) pose(one.made, one.drawn, one.keys, one.face); }, 900 + reply.length * 55); };
  const buy = async (id) => { const done = buyHere(world, "Rowan Marsh", { colony: town.current.colony, id, date: DATE }); if (done.problem) return done; setWorld(done.world); return {}; };
  useEffect(() => {
    if (step !== "walk") return undefined; let on = true, before = performance.now(); const turn = (time) => { if (!on) return; requestAnimationFrame(turn); if (window.talked.still) return; const dt = Math.min(0.05, Math.max(0, (time - before) / 1000)); before = time; if (!now.current.talk) town.current.walker.step(dt, held); draw(dt); }; requestAnimationFrame(turn);
    const down = (event) => { if (now.current.talk) return; if (event.code === "KeyE") { if (now.current.near) { event.preventDefault(); open(now.current.near); } } else if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }, up = (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; }, move = (event) => { if (!now.current.talk && (document.pointerLockElement === canvas || event.buttons === 1)) town.current.walker.look(event.movementX * 0.0022, -event.movementY * 0.0022); }, press = () => { if (!now.current.talk) canvas.requestPointerLock?.()?.catch?.(() => {}); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("resize", size); document.addEventListener("pointermove", move); canvas.addEventListener("click", press);
    return () => { on = false; window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("resize", size); document.removeEventListener("pointermove", move); canvas.removeEventListener("click", press); };
  }, [step]);
  // For shoot.mjs, which stands him somewhere and takes a picture.
  window.talked = { ...window.talked, town, now, go, place, draw, open, close, size };
  const colony = town.current?.colony;
  return <>
    {step !== "walk" && <div className="test-pick"><h1>Talk to people in Mars Base</h1><p>A trial, not part of the game yet. The answers here are examples written by hand; in the game the AI speaks.</p>{Object.entries(TIMES).map(([hour, [name, said]]) => <button key={hour} type="button" disabled={step === "wait"} onClick={() => void go(Number(hour))}><b>{name}</b><span>{said}</span></button>)}{told && <p role="status">{told}</p>}</div>}
    {step === "walk" && <><p className="test-note">Trial: these answers are written examples</p><p className="oh-talk-passing" ref={passing} hidden />{near && <TalkHint name={near.name} />}</>}
    {talk && <TalkPanel key={talk.name} name={talk.name} who={talk.who} said={talk.says ? [{ from: "them", text: talk.says }] : talk.kind === "dealer" ? OPENS.dealer : []} goods={talk.kind === "dealer" ? wares(world, colony, DATE) : null} cash={world.character.cash} money={money} speak={speak} buy={buy} onAnswer={answered} onClose={close} />}
  </>;
}
createRoot(document.getElementById("over")).render(<Page />);
