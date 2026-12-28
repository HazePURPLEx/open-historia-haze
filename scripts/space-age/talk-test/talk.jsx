/*! Open Historia — the test page for talking to people in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: the city, the talking screen, who is where, what strangers say, the dealer and the prices are the game's own files; world.js is a made-up game and its answers are written by hand.
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Vector3 } from "three";
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { createWalk } from "../../../src/Game/Space/walk/scene.js";
import { airIn } from "../../../src/Game/Space/walk/solid.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { sunAt } from "../../../src/Game/Space/talk/night.js";
import { fromSpot } from "../../../src/Game/Space/talk/spots.js";
import { createTown } from "../../../src/Game/Space/talk/town.js";
import { TalkHint, TalkPanel } from "../../../src/Game/Space/talk/TalkPanel.jsx";
import { colonyBy } from "../../../src/runtime/space/age/standing.js";
import { everybodyNow } from "../../../src/runtime/talk/about.js";
import { buyHere, wares } from "../../../src/runtime/talk/dealer.js";
import { withOff } from "../../../src/runtime/turf/sellers.js";
import { dealerWears } from "../../../src/Game/Space/talk/looks.js";
import { AGES, createFolk, makePerson } from "../walk-test/cast.js";
import { ANSWERS, DATE, OPENS, world as begun } from "./world.js";
import "./page.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast" }, held = {}, TIMES = { 11: ["Day", "The street and the park"], 20: ["Evening", "Friends in the bar"], 23: ["Night", "The dealer in the alley"] }, YEAR = 2066, money = (value) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", trailingZeroDisplay: "stripIfInteger" }).format(value);
const canvas = document.getElementById("city"), wait = () => new Promise((go) => { requestAnimationFrame(() => setTimeout(go, 30)); }), pose = (made, who, keys, face, talks = false) => { const { mover } = made; for (const key of keys) mover.ready(key, who); mover.set(who, "face", "key", face); if (talks) mover.act("talk", { who, hands: 0.45, mood: 0.45 }); mover.play({ v: 1, life: 0.7, loop: true, poses: [{ ...mover.current(), hold: 9, time: 0.6 }] }); };

// The city at an hour, with everybody where the game says they are.
const build = async (hour, tell) => {
  const city = cityOf(AGES[YEAR]), colony = colonyBy(begun, "col-1"), walk = createWalk({ canvas, city, sun: sunAt(hour), eye: { x: 0, z: 0 } }), solid = walk.solid(), air = airIn(city), town = createTown({ walk, city, solid, hour, people: everybodyNow(begun, colony, { date: DATE, hour }) }), { folk } = town;
  const crowd = createFolk(walk.scene, "assets/", { make: async (from, who, row) => { const person = await makePerson(from, who, row); if (row?.kind === "dealer") { await person.setLook(dealerWears(person.look)); await person.settled; } return person; } }), there = (x, z) => ({ x, z }), eyes = new Vector3();
  for (const one of folk) { tell(`Waking ${one.name}…`); await crowd.fill([{ [one.drawn]: { name: one.name, age: one.age, kind: one.kind }, at: [one.x, one.z], turn: (one.turn * 180) / Math.PI }], there, (made) => { one.made = made; pose(made, one.drawn, one.keys, one.face); }); const head = one.made.them[0].bones?.head; if (head) one.eyes = head.getWorldPosition(eyes).y + 0.07; }
  return { colony, walk, solid, air, town, folk, crowd, hour };
};
// Where he begins: a few steps from where somebody is.
const startOf = ({ hour, town, folk }) => { const main = hour === 11 ? folk.find((one) => one.kind === "stranger") : null, one = main || (hour === 20 ? town.bar : town.alley), to = fromSpot(one, hour === 20 ? 1.2 : 0, main ? 5 : 9); return { ...to, turn: Math.atan2(one.x - to.x, to.z - one.z) }; };

function Page() {
  const [step, setStep] = useState("pick"), [told, setTold] = useState(""), [near, setNear] = useState(null), [talk, setTalk] = useState(null), [world, setWorld] = useState(begun), town = useRef(null), now = useRef({ fov: 65, talk: null, near: null, count: {}, said: {} }), passing = useRef(null);
  const place = (start) => { const { solid, air, walk } = town.current; town.current.walker = createWalker({ ...solid.clear(start.x, start.z), turn: start.turn, solid, air, ground: walk.ground, sea: walk.sea, edge: walk.edge }); };
  const size = () => town.current?.walk.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), Math.min(window.devicePixelRatio || 1, 1.5));
  const draw = (dt) => {
    const { walk, walker, crowd, town: about } = town.current, { me } = walker, { camera } = walk, one = now.current.talk;
    if (one) about.face(dt, me, one); now.current.fov += ((one ? 42 : 65) - now.current.fov) * (1 - Math.exp(-dt * 5));
    const up = Math.cos(me.up); camera.fov = now.current.fov; camera.position.set(me.x, me.y + EYE, me.z); camera.lookAt(me.x + Math.sin(me.turn) * up, me.y + EYE + Math.sin(me.up), me.z - Math.cos(me.turn) * up); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    walk.all.seconds.value += dt; about.follow(me); crowd.show(dt, camera, 90, walk.follow(me.x, me.z) || walk.renderer.shadowMap.needsUpdate || Boolean(one)); if (one) walk.renderer.shadowMap.needsUpdate = true;
    // whom he could talk to, and what somebody says as he goes by
    const { near: next, passes: speaks } = one ? { near: null, passes: null } : about.see(me); if (next !== now.current.near) { now.current.near = next; setNear(next); } const bubble = passing.current;
    if (bubble) { bubble.hidden = !speaks; if (speaks) { bubble.textContent = speaks.says; const at = new Vector3(speaks.x, speaks.eyes + 0.3, speaks.z).project(camera); bubble.style.transform = `translate(calc(${((at.x + 1) / 2) * window.innerWidth}px - 50%), calc(${((1 - at.y) / 2) * window.innerHeight}px - 100%))`; } }
    walk.render();
  };
  const go = async (hour) => { setStep("wait"); setTold("Building the city…"); await wait(); try { town.current = await build(hour, setTold); place(startOf(town.current)); size(); setStep("walk"); } catch (error) { console.error(error); setTold(error.message); } };
  const open = (one) => { if (!one) return; for (const key of Object.keys(held)) held[key] = false; document.exitPointerLock?.(); town.current.town.stepUp(town.current.walker.me, one); now.current.talk = one; document.body.dataset.talking = ""; setTalk(one); setNear(null); };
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
