/*! Open Historia — walking in a colony of his, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole screen round afoot.js: keys, the mouse and what is written over the picture. The city, its people and what he has with him are read from the save as he steps
// out; what he does there goes into it by the game's own ways (talking: talk/TalkHere.jsx; his things: things/SavedThings.jsx; a fight: fought.js). Walking makes no request and passes no time.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ARMS, armsWithHim } from "../../../runtime/carriedArms.js";
import { normalizeCharacter } from "../../../runtime/character.js";
import { findPerson } from "../../../runtime/circle.js";
import { looksHere } from "../../../runtime/figureMatch.js";
import { hasOwnLook } from "../../../runtime/lookAlone.js";
import { madeLists } from "../../../runtime/makerKeep.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { looksOf } from "../../../runtime/sceneMoves.js";
import { asColony } from "../../../runtime/space/age/colony.js";
import { airlessIn, leakRules } from "../../../runtime/space/age/onFoot.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { everybodyNow } from "../../../runtime/talk/about.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { isTyping } from "../../GameUI/useEscape.js";
import { LEAK } from "../arms/leak.js";
import { createTally } from "../arms/tally.js";
import { useSeat } from "../seat/useSeat.js";
import { dealerWears } from "../talk/looks.js";
import { sunAt } from "../talk/night.js";
import { TalkHere } from "../talk/TalkHere.jsx";
import { TalkHint } from "../talk/TalkPanel.jsx";
import { createAfoot, SEES } from "./afoot.js";
import { heavensOf } from "./heavens.js";
import { earthNow, paintHeavens } from "./heavensOn.js";
import { writeFought } from "./fought.js";
import { cityThere } from "./hisCity.js";
import { cityOf } from "./plan.js";
import { createWalk } from "./scene.js";
import { SavedThings } from "./things/SavedThings.jsx";
import "./walk.css";

// (Until the game has an hour of its own.)
const HOUR = 11;
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, BUTTONS = { 0: "fire", 2: "aim" }, SAID = { hole: "The glass is cracked. Air whistles out.", burst: "A pane is gone! The dome is losing its air.", shut: "The passages have shut. Whoever is still inside is trapped.", choked: "There was no air left to breathe. You wake where the air is good." };
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), date: String(game?.gameDate ?? "").slice(0, 10), player: String(game?.country ?? "") }; };
const breath = () => new Promise((go) => { requestAnimationFrame(() => { setTimeout(go, 30); }); });
// How somebody of the city looks: as he made them or as their card says, a dealer dressed for standing about, and whoever he doesn't know as their name makes them.
const looksIn = (made, { world, player, date }) => { const ages = looksHere(world, player, date); return (one) => { const own = one.drawn === "her" && (hasOwnLook(made, one.name) || findPerson(world?.circle, one.name, { loose: false })) ? looksOf(made, [one.name], null, ages)[0] : null, look = own || newcomer(one.drawn, one.name, { age: one.age }); return one.kind === "dealer" ? { ...look, look: dealerWears(look.look) } : look; }; };

/** `colony`: its id, or that of a base; `onEnd()`: back to its page. */
export default function Walk({ colony: id, onEnd }) {
  const [stage, setStage] = useState("wait"), [near, setNear] = useState(null), [talk, setTalk] = useState(null), [things, setThings] = useState(false), [hand, setHand] = useState(""), [free, setFree] = useState(false), [said, setSaid] = useState("");
  const canvas = useRef(null), afoot = useRef(null), held = useRef({}), latest = useRef({}), over = useRef({}), counted = useRef(null), left = useRef(onEnd); useEffect(() => { left.current = onEnd; });
  const character = useRuntimeState("world", (world) => world?.character || null), arms = useMemo(() => armsWithHim(normalizeCharacter(character)), [character]), ready = stage === "walk";
  const mode = useSeat({ kind: "foot", can: !talk && !things && stage !== "wait", onEsc: () => left.current() }), plays = ready && mode === "in" && !talk && !things;
  useEffect(() => { latest.current = { plays, near, arms, hand, mode }; });
  const rest = useCallback(() => { held.current = {}; afoot.current?.sounds.beam(false); afoot.current?.sounds.wind(0); }, []), lock = useCallback(() => { const box = canvas.current; if (!box?.requestPointerLock) { setFree(true); return; } Promise.resolve(box.requestPointerLock()).then(() => setFree(false)).catch(() => setFree(true)); }, []);
  // (With the menus, the map, a talk or his things before him everything stands still, and the mouse is his again.)
  useEffect(() => { if (plays) { lock(); return; } rest(); counted.current?.(); if (document.pointerLockElement) document.exitPointerLock(); }, [plays, lock, rest]);
  // (Nothing is in his hands that he hasn't with him any more.)
  useEffect(() => { afoot.current?.fight.forget(arms.map((one) => one.id)); if (!arms.some((one) => one.id === hand)) setHand(""); }, [arms, hand]);
  const take = useCallback((n) => { const { arms: all, hand: has } = latest.current, one = all[n]; if (!one || !afoot.current) return; if (one.id === has) { afoot.current.fight.forget([]); setHand(""); return; } afoot.current.fight.draw(one.id, one.arm); setHand(one.id); }, []);

  // --- The city, as it is today
  useEffect(() => {
    let gone = false, frame = 0, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, hush = 0, painted = null; const calm = reduceMotionEnabled(), box = canvas.current;
    const size = () => afoot.current?.walk.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), ratio);
    const tally = createTally({ lives: (one) => one.row?.lives !== false }), count = (leaves = false) => { const it = afoot.current; if (it) void writeFought(town, tally.take(it.air, leaves), it.folk).catch((error) => setSaid(String(error?.message || error))); }; let town = id;
    counted.current = count; const tell = (what, more) => { tally.told(what, more); if (what === "hurt" && over.current.red) over.current.red.style.opacity = "0.7"; if (what === "choked") afoot.current.wake(); if (SAID[what]) { setSaid(SAID[what]); window.clearTimeout(hush); hush = window.setTimeout(() => setSaid(""), 5000); } };
    const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)), it = afoot.current; before = now; if (!it || (!latest.current.plays && !it.talks) || latest.current.mode !== "in") return;
      it.step(dt, held.current, { tall: box.height }); it.draw(); if (tally.due(dt)) count(); held.current.load = false; const { near: next, passes } = it.see(); setNear((had) => (had === next ? had : next)); write(over.current, it, passes, dt);
      // (On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.)
      if (real < 0.5) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
    };
    (async () => {
      const now = today(), its = asColony(now.world, id, now.date), colony = its.id ? colonyBy(its.world, its.id) : null; if (!colony) { left.current(); return; } town = its.id;
      const made = (await madeLists.load("people").catch(() => null)) || []; await breath(); if (gone) return;
      const stands = cityThere(its.world, colony, now.date), city = cityOf(stands), sky = heavensOf(stands.place, stands.bars), earth = sky.bodies.some((one) => (one.skin || one.key) === "earth") ? await earthNow().catch(() => null) : null; if (gone) return; painted = paintHeavens(sky, { pictures: earth ? { earth } : {} });
      const walk = createWalk({ canvas: box, city, painted, place: stands.place, seed: stands.seed, near: stands.near, sun: sunAt(HOUR) });
      afoot.current = createAfoot({ walk, city, place: stands.place, people: colonyBy(now.world, its.id) ? everybodyNow(its.world, colony, { date: now.date, hour: HOUR }) : [], made, looks: looksIn(made, now), base: MAKER_BASE, hour: HOUR, rules: leakRules(its.world, LEAK), airless: airlessIn(colony, now.date), calm, tell }); size(); afoot.current.step(0, {}); afoot.current.draw(); await afoot.current.fill().catch((error) => console.warn("[walk] the people could not be fetched", error)); if (gone) return;
      before = performance.now(); setStage("walk"); frame = requestAnimationFrame(turn);
    })().catch((error) => { console.warn("[walk]", error); if (!gone) setStage("none"); });
    window.addEventListener("resize", size);
    return () => { gone = true; cancelAnimationFrame(frame); window.clearTimeout(hush); window.removeEventListener("resize", size); count(true); const it = afoot.current; afoot.current = null; it?.dispose(); it?.walk.dispose(); painted?.dispose(); };
  }, [id]);

  // --- Talking to somebody
  const speak = (one) => { afoot.current.talk(one); setNear(null); setTalk(one); }, hush = () => { afoot.current?.talk(null); setTalk(null); };

  // (Before anything else of the game hears them: its maps have keys of their own.)
  useEffect(() => {
    const onKey = (event) => {
      const { plays: may, near: one } = latest.current, does = KEYS[event.code]; if (event.type === "keyup") { if (does) held.current[does] = false; return; }
      if (!may || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return; afoot.current.sounds.wake(); const n = /^Digit[1-9]$/.test(event.code) ? Number(event.code.at(-1)) - 1 : -1;
      if (does) held.current[does] = true; else if (event.repeat) return; else if (event.code === "KeyE" && one) speak(one); else if (event.code === "KeyI") setThings(true); else if (event.code === "KeyR") held.current.load = true; else if (n >= 0) take(n); else return; event.preventDefault(); event.stopPropagation();
    };
    const onDown = (event) => { if (!latest.current.plays || event.target !== canvas.current) return; afoot.current.sounds.wake(); if (document.pointerLockElement !== canvas.current) { lock(); if (!latest.current.hand) return; } if (BUTTONS[event.button]) { held.current[BUTTONS[event.button]] = true; event.preventDefault(); } }, onUp = (event) => { if (BUTTONS[event.button]) held.current[BUTTONS[event.button]] = false; };
    // (Closer up the same hand turns him less. Where the mouse can't be kept in the picture he looks round with a button held down.)
    const onMove = (event) => { if (!latest.current.plays || !(document.pointerLockElement === canvas.current || event.buttons)) return; const k = (Math.tan((afoot.current.walk.camera.fov * Math.PI) / 360) / Math.tan((SEES * Math.PI) / 360)) * 0.0022; if (Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) afoot.current.walker.look(event.movementX * k, -event.movementY * k); };
    let wheeled = 0; const onWheel = (event) => { const { plays: may, arms: all, hand: has } = latest.current; if (!may || !event.deltaY || !all.length || performance.now() - wheeled < 140) return; wheeled = performance.now(); const at = all.findIndex((one) => one.id === has), to = (((at < 0 && event.deltaY < 0 ? 0 : at) + Math.sign(event.deltaY)) % all.length + all.length) % all.length; if (all[to].id !== has) take(to); }, onMenu = (event) => { if (latest.current.plays) event.preventDefault(); };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); window.addEventListener("blur", rest); document.addEventListener("mousedown", onDown); document.addEventListener("mouseup", onUp); document.addEventListener("mousemove", onMove); document.addEventListener("wheel", onWheel, { passive: true }); document.addEventListener("contextmenu", onMenu);
    return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); window.removeEventListener("blur", rest); document.removeEventListener("mousedown", onDown); document.removeEventListener("mouseup", onUp); document.removeEventListener("mousemove", onMove); document.removeEventListener("wheel", onWheel); document.removeEventListener("contextmenu", onMenu); };
  }, [take, lock, rest]);
  const set = (key) => (box) => { over.current[key] = box; }, { its, name } = useMemo(() => { const { world, date } = today(), found = world ? asColony(world, id, date) : {}; return { its: found.id || id, name: found.id ? colonyBy(found.world, found.id)?.name || "" : "" }; }, [id]);
  return createPortal(<section className="oh-walk oh-seat" data-mode={mode} data-stage={stage} data-steers={plays ? "" : undefined} aria-label={`On foot in ${name}`}>
    <canvas ref={canvas} />
    {stage === "wait" && <p className="oh-walk-word" role="status">On your way into <span data-no-translate="">{name}</span></p>}
    {stage === "none" && <p className="oh-walk-word" role="alert">The city can&apos;t be drawn: this browser gives the game no 3D.</p>}
    <div className="oh-walk-over" hidden={!ready || mode !== "in"}>
      <i className="oh-walk-red" ref={set("red")} /><div className="oh-walk-scope" ref={set("scope")} hidden>{SCOPE}</div>
      <div className="oh-walk-cross" ref={set("cross")} hidden><i /><i /><i /><i /></div>
      <p className="oh-talk-passing" ref={set("passes")} hidden />
      {near && plays && <TalkHint name={near.name} />}
      {said && <p className="oh-walk-said" role="status">{said}</p>}
      {free && plays && <p className="oh-walk-how">Hold the left mouse button and move to look round</p>}
      <div className="oh-walk-bar" data-of="health" ref={set("health")} hidden><span>Health</span><div><i /></div></div>
      <div className="oh-walk-bar" data-of="air" ref={set("air")} hidden><span>Air here <b /></span><div><i /></div></div>
      {arms.length > 0 && !talk && <ul className="oh-walk-arms">{arms.slice(0, 9).map((one, n) => <li key={one.id} data-on={one.id === hand ? "" : undefined}><kbd>{n + 1}</kbd> <span data-no-translate={ARMS[one.arm].name === one.name ? undefined : ""}>{one.name}</span></li>)}</ul>}
    </div>
    <nav className="oh-walk-ways" hidden={mode !== "in" || Boolean(talk) || things}>{ready && <button type="button" onClick={() => setThings(true)}>Your things <kbd>I</kbd></button>}<button type="button" onClick={() => left.current()}>Leave <kbd>Esc</kbd></button></nav>
    {ready && plays && <p className="oh-walk-keys"><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>Space</kbd> jump <kbd>M</kbd> map <kbd>Tab</kbd> menus</p>}
    {talk && <TalkHere one={talk} colony={its} hour={HOUR} onClose={hush} />}
    {things && <SavedThings onClose={() => setThings(false)} />}
  </section>, document.body);
}

// What changes with every picture is written straight on to the page, and only where it is another than it was.
const write = (on, it, passes, dt) => {
  const { fight, walker, air } = it, { gun } = fight, tall = window.innerHeight, wide = gun ? gun.arm.wide[0] + (gun.arm.wide[1] - gun.arm.wide[0]) * gun.aim : 0, scoped = Boolean(gun?.arm.scope && gun.aim > 0.86); if (!on.cross) return;
  const gap = 5 + (Math.tan((wide * Math.PI) / 180) / Math.tan((SEES * Math.PI) / 360)) * (tall / 2) * (1 + Math.min(1, Math.hypot(walker.me.vx, walker.me.vz) / 4) * 0.6);
  on.cross.hidden = !gun; on.cross.style.opacity = gun && gun.aim < 0.4 ? "0.85" : "0"; on.cross.style.setProperty("--gap", `${Math.round(gap)}px`); on.scope.hidden = !scoped; const red = Number(on.red.style.opacity || 0); if (red) on.red.style.opacity = String(Math.max(0, red - dt * 1.4));
  const bar = (box, shown, part) => { box.hidden = !shown; if (!shown) return; box.querySelector("div i").style.width = `${Math.round(part * 100)}%`; if (part < 0.5) box.dataset.low = ""; else delete box.dataset.low; };
  bar(on.health, fight.health < 100, fight.health / 100); const dome = air.domes[air.under(walker.me.x, walker.me.z)], leaks = Boolean(dome && (dome.holes || dome.open.length || dome.air < 0.995)); bar(on.air, leaks, it.breath); if (leaks) on.air.querySelector("b").textContent = `${Math.round(it.breath * 100)}%`;
  on.passes.hidden = !passes; if (passes) { const [x, y] = it.over(passes); on.passes.textContent = passes.says; const half = on.passes.offsetWidth / 2 + 12; on.passes.style.transform = `translate(calc(${Math.round(Math.max(half, Math.min(window.innerWidth - half, x * window.innerWidth)))}px - 50%), calc(${Math.round(Math.max(tall * 0.24, y * tall))}px - 100%))`; }
};
const SCOPE = <svg viewBox="-160 -90 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#050505" fillRule="evenodd" d="M-900-900H900V900H-900ZM0-82A82 82 0 1 0 0 82A82 82 0 1 0 0-82Z" /><circle r="82" fill="none" stroke="#000" strokeWidth="1.6" /><g stroke="#000"><path strokeWidth="1.1" d="M-82 0H-34M34 0H82M0 34V82" /><path strokeWidth=".28" d="M-34 0H-1.4M1.4 0H34M0 1.4V34M0-1.4V-82M-8-1.4V1.4M-16-1.4V1.4M-24-1.4V1.4M8-1.4V1.4M16-1.4V1.4M24-1.4V1.4M-1.4 8H1.4M-2.2 16H2.2M-1.4 24H1.4" /></g><circle r=".45" fill="#c4200f" /></svg>;
