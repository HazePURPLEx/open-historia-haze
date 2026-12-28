/*! Open Historia — the test page for a ship and its crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: the ship, how they go about it and every sum (runtime/space/age/crew.js) are the game's own files. Who is aboard is made up and what they say is written by hand.
import "./packed.js";
import React, { useEffect, useReducer, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAbout } from "../../../src/Game/Space/aboard/about.js";
import { createCrew } from "../../../src/Game/Space/aboard/people.js";
import { createAboard } from "../../../src/Game/Space/aboard/scene.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { facing, lookAt, towards } from "../../../src/Game/Space/talk/facing.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { afterFight, afterJob, afterMonth, feeOf, forHire, helpOf, JOBS, NUMBERS, riskOf, TASTES, thinks } from "../../../src/runtime/space/age/crew.js";
import { addGameDays } from "../../../src/runtime/gameDates.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { lineOf } from "./lines.js";
import "./page.css";

const BASE = { end: "", hurt: 0 }, BEGUN = { date: "2041-03-01", money: 2400000, news: [], crew: [
  { ...BASE, id: "a", name: "Tess Moran", who: "her", age: 31, from: "IRL", job: "pilot", skill: 68, pay: 20500, likes: ["won", "smuggling"], hates: "fled", loyal: 74, why: [{ key: "wins", worth: 2 }, { key: "smuggling", worth: 6 }, { key: "won", worth: 6 }] },
  { ...BASE, id: "b", name: "Bruno Demir", who: "him", age: 38, from: "TUR", job: "gunner", skill: 61, pay: 17000, likes: ["won", "bounty"], hates: "smuggling", loyal: 32, why: [{ key: "wins", worth: 2 }, { key: "smuggling", worth: -12 }, { key: "unpaid", worth: -15 }] },
  { ...BASE, id: "c", name: "Zola Adeyemi", who: "her", age: 44, from: "NGA", job: "engineer", skill: 82, pay: 29000, likes: ["cargo", "rescue"], hates: "killed", loyal: 61, why: [{ key: "paid", worth: 1 }, { key: "cargo", worth: 6 }] },
  { ...BASE, id: "d", name: "Rafael Haddad", who: "him", age: 52, from: "LBN", job: "doctor", skill: 47, pay: 11500, likes: ["rescue", "cargo"], hates: "killed", loyal: 55, why: [{ key: "rescue", worth: 6 }, { key: "loses", worth: -3 }] },
] };
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast" }, held = {}, canvas = document.getElementById("ship"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches, FIGHT = 15, HITS = [3.2, 7.4, 11.6];
const money = (value) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(value), signed = (n) => (n > 0 ? `+${n}` : `−${-n}`), many = (n) => `${Math.round((n - 1) * 100)}%`;
const WHY = { wins: "You won a fight", loses: "You lost a fight", hurt: "Was hurt in a fight", paid: "Paid on time", unpaid: "Wages not paid", died: "died" }, reason = ({ key, name }) => (key === "died" ? `${name} died` : WHY[key] || `${TASTES[key][0].toUpperCase()}${TASTES[key].slice(1)}`), ADDS = { turn: (n) => `Ship turns ${many(n)} quicker`, aim: (n) => `Shots do ${many(n)} more harm`, mend: (n) => `Ship is mended ${many(n)} quicker`, heal: (n) => `The hurt get well ${many(n)} quicker` };
const pronoun = (one) => (one.who === "her" ? { they: "she", them: "her" } : { they: "he", them: "him" }), adds = (one) => ADDS[JOBS[one.job].adds](1 + (NUMBERS.most[JOBS[one.job].adds] * one.skill) / 100);

function Bar({ value, kind = "" }) { return <span className="bar"><span className={kind} style={{ width: `${Math.round(value)}%` }} /></span>; }
function Card({ one, crew }) {
  const { they, them } = pronoun(one), tone = one.loyal < NUMBERS.turns ? "bad" : one.loyal < 45 ? "low" : "good";
  return <><h2>{one.name}</h2><p className="soft">{one.age}, your {JOBS[one.job].name.toLowerCase()}, {money(one.pay)} a month</p>
    <dl><dt>Skill {Math.round(one.skill)}</dt><dd><Bar value={one.skill} /></dd>{one.hurt > 0 && <><dt>Hurt {one.hurt}</dt><dd><Bar value={one.hurt} kind="bad" /></dd><dt className="bad wide">Dies if the ship is hit again</dt><dd className="num">{riskOf(one, crew)}%</dd></>}<dt>Adds</dt><dd>{one.hurt ? "Nothing while hurt" : adds(one)}</dd><dt>Likes</dt><dd>{one.likes.map((key) => TASTES[key]).join(", ")}</dd><dt>Can’t stand</dt><dd>{TASTES[one.hates]}</dd></dl>
    <h3>What {they} thinks of you</h3><dl><dt className={tone}>{thinks(one)}, {Math.round(one.loyal)}</dt><dd><Bar value={one.loyal} kind={tone} /></dd>{one.why.slice(-4).reverse().map((it, n) => <React.Fragment key={n}><dt className="wide">{reason(it)}</dt><dd className="num">{signed(it.worth)}</dd></React.Fragment>)}</dl>{tone === "bad" && <p className="warn">Any month now, you could wake up without {them}, or without your ship.</p>}</>;
}

function Page() {
  const [step, setStep] = useState("start"), [told, setTold] = useState(""), [near, setNear] = useState(null), [open, setOpen] = useState(null), [fighting, setFighting] = useState(false), [mutiny, setMutiny] = useState(""), [, again] = useReducer((n) => n + 1, 0), game = useRef(structuredClone(BEGUN)), it = useRef(null), now = useRef({ fov: 65, talk: null, near: null, fight: null, n: 0 });
  const said = (text) => { game.current.news = [{ text, n: (now.current.n += 1) }, ...game.current.news].slice(0, 5); again(); }, by = (id) => game.current.crew.find((one) => one.id === id), aboard = () => game.current.crew.filter((one) => !one.end);
  const put = (crew) => { game.current.crew = crew; for (const one of it.current.about.folk) { const row = by(one.id); if (!row) continue; one.hurt = row.hurt; if (row.end === "died" && !one.dead) { one.dead = true; one.way = []; } it.current.crew.face(one.id, row.hurt ? "hurt" : row.loyal < 45 ? "cross" : row.loyal >= 65 ? "glad" : "fine"); } again(); };
  const size = () => it.current?.ship.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), Math.min(window.devicePixelRatio || 1, window.crewed.ratio || 1.5));
  const build = async () => {
    setStep("wait"); try {
      setTold("Building the ship…"); await new Promise((go) => { setTimeout(go, 40); }); const place = await placeToFly({ place: "mars", bars: barsNow(asFound("mars")) }), ship = createAboard({ canvas, place }), about = createAbout(game.current.crew), crew = createCrew({ scene: ship.scene, base: "assets/" }); it.current = { ship, about, crew, walker: createWalker({ x: 0.1, z: 0.3, turn: 0, solid: ship.solid }) }; size();
      for (const one of game.current.crew) { setTold(`Waking ${one.name}…`); await crew.add(one); } put(game.current.crew); setStep("walk");
    } catch (error) { console.error(error); setTold(error.message); }
  };
  const draw = (dt) => {
    const { ship, about, crew, walker } = it.current, { me } = walker, { camera } = ship, { talk, fight } = now.current; about.step(dt); crew.step(dt, about.folk);
    if (talk) { const view = crew.all.get(talk.id), [x, y, z] = view?.head || [talk.x, 1.5, talk.z], to = lookAt(me, { x, z, eyes: y + 0.07 }, 0.1); to.turn += window.innerWidth > 900 ? 0.24 : 0; Object.assign(me, towards(me, to, 1 - Math.exp(-dt * 6))); } now.current.fov += ((talk ? 48 : 65) - now.current.fov) * (1 - Math.exp(-dt * 5));
    let shake = 0; if (fight) { fight.at += dt; for (const at of HITS) if (fight.at > at) shake = Math.max(shake, Math.exp(-(fight.at - at) * 3.4)); ship.set({ alarm: Math.min(1, fight.at / 0.5, (FIGHT - fight.at) / 0.8), dim: shake > 0.55 ? 0.7 : 0.15 * Math.min(1, fight.at) }); if (fight.at >= FIGHT) { now.current.fight = null; ship.set({ alarm: 0, dim: 0 }); about.alarm(false); setFighting(false); ends(); } } if (calm) shake = 0;
    const t = fight?.at || 0, lean = fight && !calm ? Math.sin(t * 0.9) * 0.5 : 0; ship.outside.go(dt, { quick: fight ? 0.02 : 0.0012, bank: -0.2 + lean, dive: -0.24 + (fight && !calm ? Math.sin(t * 0.6) * 0.16 : 0) });
    const up = Math.cos(me.up); camera.fov = now.current.fov; camera.position.set(me.x + shake * 0.05 * Math.sin(t * 61), me.y + EYE + shake * 0.06 * Math.sin(t * 47), me.z); camera.lookAt(camera.position.x + Math.sin(me.turn) * up, camera.position.y + Math.sin(me.up), camera.position.z - Math.cos(me.turn) * up); camera.updateProjectionMatrix();
    const next = talk || fight ? null : facing(me, about.folk.filter((one) => !one.dead)); if (next?.id !== now.current.near?.id) { now.current.near = next; setNear(next); } ship.renderer.shadowMap.needsUpdate = true; ship.render(dt);
  };
  const talkTo = (one) => { if (!one) return; for (const key of Object.keys(held)) held[key] = false; document.exitPointerLock?.(); now.current.talk = one; it.current.about.speaks(one, it.current.walker.me); setOpen({ talk: one.id, line: lineOf(by(one.id), "hello") }); setNear(null); };
  const close = () => { const one = now.current.talk; if (one) it.current.about.speaks(one, null); now.current.talk = null; setOpen(null); };
  const fight = () => { close(); now.current.fight = { at: 0 }; it.current.about.alarm(true); setFighting(true); said("A pirate ship has found you. Everybody to their posts."); };
  const ends = () => {
    now.current.n += 1; const n = now.current.n, dice = (k) => ((Math.sin(n * 91.7 + k * 47.3) * 43758.5453) % 1 + 1) % 1, posts = ["bridge", "guns", "engines", "middle"], where = [posts[Math.floor(dice(1) * 4)]], won = dice(3) < 0.75, row = { id: `test-${game.current.date}-${n}`, won, how: won ? "won" : "fled", hit: { hard: Math.round(55 + dice(4) * 45), where } }, was = game.current.crew, { crew, news } = afterFight(was, row);
    said(won ? "You won. The pirates are finished." : "You had to run. The pirates let you go."); for (const { id, what } of news) { const { name } = was.find((one) => one.id === id); said(what === "died" ? `${name} is dead.` : `${name} is hurt and goes to the sick bed.`); } put(crew);
  };
  const job = (key) => { game.current.money += 60000; said(`Job done: ${TASTES[key]}. ${money(60000)} earned.`); put(afterJob(game.current.crew, { marks: [key] })); };
  const gone = (id) => { it.current.about.leave(id); it.current.crew.remove(id); game.current.crew = game.current.crew.filter((one) => one.id !== id); };
  const month = (paid) => {
    close(); const g = game.current; for (const one of g.crew.filter((row) => row.end)) gone(one.id); const wages = g.crew.reduce((sum, one) => sum + one.pay, 0); if (paid) g.money -= wages; g.date = `${addGameDays(g.date, 31).slice(0, 7)}-01`; said(paid ? `A month later. Wages paid: ${money(wages)}.` : "A month later. Nobody was paid."); const { crew, news } = afterMonth(g.crew, { date: g.date, paid, money: g.money }), low = crew.filter((one) => one.end);
    for (const { id, what, money: took } of news) { const { name } = by(id); if (what === "left") said(`${name} has had enough, and left the ship.`); if (what === "robbed") { g.money -= took; said(`${name} left in the night with ${money(took)} of yours.`); } if (what === "sold") said(`${name} is gone, and has told the pirates where you are.`); if (what === "mutiny") setMutiny(new Intl.ListFormat("en-GB").format(low.map((one) => one.name))); } put(crew); for (const one of low) gone(one.id); again();
  };
  const hire = async (one) => { const g = game.current; g.money -= feeOf(one); g.crew = [...g.crew, { ...one, loyal: NUMBERS.begins, why: [] }]; g.hired = [...(g.hired || []), one.id]; said(`${one.name} comes aboard as your ${JOBS[one.job].name.toLowerCase()}.`); setOpen(null); await it.current.crew.add(one); it.current.about.join(one, it.current.about.folk.some((o) => o.spot === "lockers") ? "" : "lockers"); put(g.crew); };
  const restart = () => { for (const one of [...it.current.about.folk]) gone(one.id); game.current = structuredClone(BEGUN); setMutiny(""); void (async () => { for (const one of game.current.crew) { await it.current.crew.add(one); it.current.about.join(one); } put(game.current.crew); })(); };
  useEffect(() => {
    if (step !== "walk") return undefined; let on = true, before = performance.now(); const turn = (time) => { if (!on) return; requestAnimationFrame(turn); if (window.crewed.still) return; const dt = Math.min(0.05, Math.max(0, (time - before) / 1000)); before = time; if (!now.current.talk) it.current.walker.step(dt, held); draw(dt); }; requestAnimationFrame(turn);
    const down = (event) => { if (now.current.talk) { if (event.code === "Escape") close(); return; } if (event.code === "KeyE") { if (now.current.near) { event.preventDefault(); talkTo(now.current.near); } } else if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }, up = (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; }, move = (event) => { if (!now.current.talk && (document.pointerLockElement === canvas || event.buttons === 1)) it.current.walker.look(event.movementX * 0.0022, -event.movementY * 0.0022); }, press = () => { if (!now.current.talk) canvas.requestPointerLock?.()?.catch?.(() => {}); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("resize", size); document.addEventListener("pointermove", move); canvas.addEventListener("click", press);
    return () => { on = false; window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("resize", size); document.removeEventListener("pointermove", move); canvas.removeEventListener("click", press); };
  }, [step]);
  // For shoot.mjs, which stops the clock and takes pictures.
  window.crewed = { ...window.crewed, it, now, game, build, draw, talkTo, close, fight, ends, month, job, setOpen, size, put };
  const g = game.current, help = helpOf(g.crew), offers = forHire("mars-base", g.date, { not: g.hired || [] }), one = open?.talk ? by(open.talk) : null;
  if (step !== "walk") return <div className="panel start"><h1>Your ship and its crew</h1><p>Walk round the Bastion above Mars. Four people work here.</p><p className="soft">This is a trial and not part of the game yet. What they say here is written by hand. The skills, wounds, opinions and betrayals are worked out by the rules the game would use.</p><button className="gold" type="button" disabled={step === "wait"} onClick={() => void build()}>Go aboard</button>{told && <p className="soft" role="status">{told}</p>}</div>;
  return <>
    {!open && !mutiny && <div className="panel happens"><p className="top"><b>{new Date(`${g.date}T12:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><b>{money(g.money)}</b></p>
      <div className="row"><button type="button" disabled={fighting} onClick={fight}>Get into a fight</button><button type="button" disabled={fighting} onClick={() => setOpen({ hire: true })}>Hire somebody</button></div>
      <h3>Finish a job</h3><div className="row">{["bounty", "rescue", "cargo", "smuggling", "killed"].map((key) => <button key={key} type="button" disabled={fighting} onClick={() => job(key)}>{{ bounty: "A bounty", rescue: "A rescue", cargo: "Cargo", smuggling: "Smuggling", killed: "Kill prisoners" }[key]}</button>)}</div>
      <h3>Let a month pass</h3><div className="row"><button type="button" disabled={fighting} onClick={() => month(true)}>Pay them</button><button type="button" disabled={fighting} onClick={() => month(false)}>Don’t pay them</button></div>
      <h3>Your crew</h3><ul>{g.crew.filter((row) => row.end !== "mutiny").map((row) => <li key={row.id}><span>{row.name}<small>{row.end === "died" ? "Dead" : `${JOBS[row.job].name}, skill ${Math.round(row.skill)}${row.hurt ? ", hurt" : ""}`}</small></span>{!row.end && <span className={row.loyal < NUMBERS.turns ? "bad" : row.loyal < 45 ? "low" : ""}>{thinks(row)}</span>}</li>)}{!g.crew.length && <li>Nobody</li>}</ul><p className="soft small">{["turn", "aim", "mend", "heal"].filter((key) => help[key] > 1).map((key) => ADDS[key](help[key])).join(" · ") || "Nobody adds anything now."}</p></div>}
    {g.news.length > 0 && !open && <ol className="news" aria-live="polite">{g.news.slice(0, 4).map(({ text, n }) => <li key={n}>{text}</li>)}</ol>}
    {near && !open && !fighting && <p className="hint"><kbd>E</kbd> Talk to {near.id && by(near.id)?.name}</p>}
    {!near && !open && !fighting && <p className="keys">WASD to walk, mouse to look (click the picture first), Shift to run, E to talk, Esc for the pointer</p>}
    {one && <><section className="panel card" aria-label={one.name}><Card one={one} crew={g.crew} /></section><section className="panel talk"><p className="line">“{open.line}”</p><div className="row"><button type="button" onClick={() => setOpen({ ...open, line: lineOf(one, "ship") })}>How is the ship?</button><button type="button" onClick={() => setOpen({ ...open, line: lineOf(one, "me") })}>What do you think of me?</button><button className="gold" type="button" onClick={close}>Goodbye</button></div></section></>}
    {open?.hire && <section className="panel hire"><h1>For hire at Mars Base</h1><p className="soft">Three people look for a ship here. Others come in three months.</p><div className="three">{offers.map((row) => { const full = aboard().some(({ job: has }) => has === row.job); return <article key={row.id}><h2>{row.name}</h2><p className="soft">{row.age}, {JOBS[row.job].name.toLowerCase()}</p><dl><dt>Skill {row.skill}</dt><dd><Bar value={row.skill} /></dd><dt>Adds</dt><dd>{adds(row)}</dd><dt>Likes</dt><dd>{row.likes.map((key) => TASTES[key]).join(", ")}</dd><dt>Can’t stand</dt><dd>{TASTES[row.hates]}</dd><dt>Wages</dt><dd>{money(row.pay)} a month</dd></dl><button className="gold" type="button" disabled={full || feeOf(row) > g.money} onClick={() => void hire(row)}>{full ? `You have a${row.job === "engineer" ? "n" : ""} ${row.job}` : `Hire for ${money(feeOf(row))}`}</button></article>; })}</div><button type="button" onClick={() => setOpen(null)}>Back to the ship</button></section>}
    {mutiny && <div className="panel start"><h1>Mutiny</h1><p>You wake up at Mars Base. {mutiny} took the Bastion in the night and left you there.</p><p className="soft">In the game your ship would fly on with them aboard. You can hunt it down and take it back.</p><button className="gold" type="button" onClick={restart}>Start again</button></div>}
  </>;
}
createRoot(document.getElementById("over")).render(<Page />);
