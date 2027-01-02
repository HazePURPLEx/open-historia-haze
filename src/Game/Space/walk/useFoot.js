/*! Open Historia — on foot: the keys, the mouse, what is in his hands and whom he talks to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For whatever has somebody on foot (Walk.jsx, and coming out of a landed ship). What is written over the picture is FootScreen.jsx; the walking itself afoot.js.
//   const foot = useFoot(), mode = useSeat({ kind: "foot", can: !foot.busy, closes: foot.closes, spot: foot.where }), plays = mode === "in" && !foot.busy;  useFootKeys(foot, { plays, mode });
//   foot.begin(createAfoot({ ..., tell: foot.tell }), { colony, box })  as he steps out;  foot.turn(dt, tall) for every picture, while foot.moves();  foot.end() as he goes.
import { useEffect, useMemo, useRef, useState } from "react";
import { armLookOf, armsWithHim } from "../../../runtime/carriedArms.js";
import { normalizeCharacter } from "../../../runtime/character.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { goOn, holdTime } from "../../Live/clock.js";
import { isTyping } from "../../GameUI/useEscape.js";
import { fetchMade, isMade } from "../arms/made.js";
import { createTally } from "../arms/tally.js";
import { inSteps } from "../fly/pace.js";
import { freeMouse } from "../seat/seat.js";
import { SEES } from "./afoot.js";
import { writeFought } from "./fought.js";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, BUTTONS = { 0: "fire", 2: "aim" }, SAID = { hole: "The glass is cracked. Air whistles out.", burst: "A pane is gone! The dome is losing its air.", shut: "The passages have shut. Whoever is still inside is trapped.", choked: "There was no air left to breathe. You wake where the air is good.", out: "Your suit gave out. You wake where you landed.", outHome: "Your suit gave out. You wake in your colony." };

const NOBODY = Object.freeze({ near: null, passes: null, shut: false });
/** Everything somebody on foot has about him. `busy`: he talks or looks through his things. */
export const useFoot = () => {
  const [near, setNear] = useState(null), [shut, setShut] = useState(false), [talk, setTalk] = useState(null), [things, setThings] = useState(false), [hand, setHand] = useState(""), [free, setFree] = useState(false), [said, setSaid] = useState(""), [digs, setDigs] = useState(false), [drives, setDrives] = useState(false);
  const it = useRef(null), box = useRef(null), held = useRef({}), latest = useRef({}), over = useRef({}), tally = useRef(null), town = useRef(""), hush = useRef(0);
  const character = useRuntimeState("world", (world) => world?.character || null), arms = useMemo(() => armsWithHim(normalizeCharacter(character)), [character]);
  // (Nothing is in his hands that he hasn't with him any more.)
  useEffect(() => { it.current?.fight.forget(arms.map((one) => one.id)); const one = arms.find(({ id }) => id === hand); if (!one) setHand(""); else it.current?.fight.draw(one.id, one.arm, armLookOf(one)); }, [arms, hand]);
  // (How they look is fetched ahead, so that it is there when he draws one.)
  useEffect(() => { for (const look of new Set(arms.map(armLookOf))) if (isMade(look)) fetchMade(look).catch(() => {}); }, [arms]);
  const own = useMemo(() => {
    const count = (leaves = false) => { const on = it.current; if (on && tally.current) void writeFought(town.current, tally.current.take(on.air, leaves), on.folk).catch((error) => setSaid(String(error?.message || error))); };
    const say = (text) => { setSaid(text); window.clearTimeout(hush.current); hush.current = window.setTimeout(() => setSaid(""), 5000); };
    const rest = () => { held.current = {}; it.current?.sounds.beam(false); it.current?.sounds.wind(0); it.current?.sounds.engine(null); };
    return {
      begin: (afoot, { colony, box: canvas }) => { it.current = afoot; box.current = canvas; town.current = colony; setDigs(Boolean(afoot.dig)); },
      end: () => { window.clearTimeout(hush.current); count(true); const had = it.current; it.current = null; tally.current = null; setNear(null); setShut(false); setTalk(null); setThings(false); setHand(""); setSaid(""); setDigs(false); had?.dispose(); return had; },
      tell: (what, more) => { tally.current ||= createTally({ lives: (one) => one.row?.lives !== false }); tally.current.told(what, more); if ((what === "hurt" || what === "bitten") && over.current.red) over.current.red.style.opacity = "0.7"; if (what === "choked") it.current.wake(); if (SAID[what]) say(SAID[what]); }, /** A line over the picture for a few seconds. */ say,
      // (Everything stands still with the menus, the map or his things before him; while he talks the others go on.)
      moves: () => Boolean(it.current) && latest.current.mode === "in" && (latest.current.plays || Boolean(it.current.talks)),
      turn: (dt, tall) => { const on = it.current; inSteps(dt, (by) => on.step(by, held.current, { tall })); on.draw(); tally.current ||= createTally({ lives: (one) => one.row?.lives !== false }); if (tally.current.due(dt)) count(); held.current.load = false; const driving = Boolean(on.walker.rides), { near: next, passes, shut: doors } = driving ? NOBODY : on.see(); setDrives(driving); setNear((had) => (had === next ? had : next)); setShut(doors); write(over.current, on, passes, dt); },
      speak: (one) => { it.current.talk(one); setNear(null); setTalk(one); }, hush: () => { it.current?.talk(null); setTalk(null); },
      /** At the wheel of something nothing is in his hands. */
      empty: () => { it.current?.fight.forget([]); if (it.current?.dig?.out) it.current.dig.away(); setHand(""); },
      take: (n) => { const { arms: all, hand: has } = latest.current, one = all[n]; if (!one || !it.current || it.current.walker.rides) return; if (one.id === has) { it.current.fight.forget([]); setHand(""); return; } it.current.fight.draw(one.id, one.arm, armLookOf(one)); setHand(one.id); },
      // (The cutter he mines with, out and away again: walk/dig/.)
      cutter: () => { const { dig, walker } = it.current || {}; if (!dig || walker.rides) return; if (dig.out) dig.away(); else { setHand(""); dig.take(); } },
      now: (state) => { latest.current = state; },
      /** Where he is, and what Escape shuts: useSeat.js. */ where: () => it.current?.walker.where() || null, closes: () => { if (it.current?.talks) { it.current.talk(null); setTalk(null); return true; } if (!latest.current.things) return false; setThings(false); return true; }, count, rest, open: () => setThings(true), shut: () => setThings(false),
      // (Where the mouse can't be kept in the picture he looks round with a button held down.)
      lock: () => { const picture = box.current; if (!picture?.requestPointerLock) { setFree(true); return; } Promise.resolve(picture.requestPointerLock()).then(() => setFree(false)).catch(() => setFree(true)); },
    };
  }, []);
  // (Time stands still while he talks or looks through his things; with the map or the menus open it does by seat/useSeat.js.)
  const busy = Boolean(talk || things); useEffect(() => { if (!busy) return undefined; holdTime(); return goOn; }, [busy]);
  return { ...own, own, it, box, held, latest, over, near, doors: shut, talk, things, arms, hand, free, said, busy, digs, drives };
};

/** The keys and the mouse, while `plays`; with the menus, the map, a talk or his things before him the mouse is his again. */
export const useFootKeys = (foot, { plays, mode }) => {
  const { own, it, box: canvas, held, latest, near, arms, hand } = foot; useEffect(() => { own.now({ plays, near, arms, hand, mode, things: foot.things }); });
  const { rest, take, speak, count, lock } = own;
  useEffect(() => { if (plays) { lock(); return; } rest(); count(); freeMouse(); }, [plays, lock, rest, count]);
  // (Before anything else of the game hears them: its maps have keys of their own.)
  useEffect(() => {
    const onKey = (event) => {
      const { plays: may, near: one } = latest.current, does = KEYS[event.code]; if (event.type === "keyup") { if (does) held.current[does] = false; return; }
      if (!may || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return; it.current.sounds.wake(); const n = /^Digit[1-9]$/.test(event.code) ? Number(event.code.at(-1)) - 1 : -1;
      if (does) held.current[does] = true; else if (event.repeat) return; else if (event.code === "KeyE" && one) speak(one); else if (event.code === "KeyI") own.open(); else if (event.code === "KeyG") own.cutter(); else if (event.code === "KeyR") held.current.load = true; else if (n >= 0) take(n); else return; event.preventDefault(); event.stopPropagation();
    };
    const onDown = (event) => { if (!latest.current.plays || event.target !== canvas.current) return; it.current.sounds.wake(); if (document.pointerLockElement !== canvas.current) { lock(); if (!latest.current.hand && !it.current.dig?.out) return; } if (BUTTONS[event.button]) { held.current[BUTTONS[event.button]] = true; event.preventDefault(); } }, onUp = (event) => { if (BUTTONS[event.button]) held.current[BUTTONS[event.button]] = false; };
    // (Closer up the same hand turns him less.)
    const onMove = (event) => { if (!latest.current.plays || !(document.pointerLockElement === canvas.current || event.buttons)) return; const k = (Math.tan((it.current.walk.camera.fov * Math.PI) / 360) / Math.tan((SEES * Math.PI) / 360)) * 0.0022; if (Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) it.current.walker.look(event.movementX * k, -event.movementY * k); };
    let wheeled = 0; const onWheel = (event) => { const { plays: may, arms: all, hand: has } = latest.current; if (!may || !event.deltaY || !all.length || performance.now() - wheeled < 140) return; wheeled = performance.now(); const at = all.findIndex((one) => one.id === has), to = (((at < 0 && event.deltaY < 0 ? 0 : at) + Math.sign(event.deltaY)) % all.length + all.length) % all.length; if (all[to].id !== has) take(to); }, onMenu = (event) => { if (latest.current.plays) event.preventDefault(); };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); window.addEventListener("blur", rest); document.addEventListener("mousedown", onDown); document.addEventListener("mouseup", onUp); document.addEventListener("mousemove", onMove); document.addEventListener("wheel", onWheel, { passive: true }); document.addEventListener("contextmenu", onMenu);
    return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); window.removeEventListener("blur", rest); document.removeEventListener("mousedown", onDown); document.removeEventListener("mouseup", onUp); document.removeEventListener("mousemove", onMove); document.removeEventListener("wheel", onWheel); document.removeEventListener("contextmenu", onMenu); };
  }, [canvas, held, it, latest, own, speak, take, lock, rest]);
};

// What changes with every picture is written straight on to the page, and only where it is another than it was.
const write = (on, it, passes, dt) => {
  const { fight, walker, air } = it, { gun } = fight, tall = window.innerHeight, wide = gun ? gun.arm.wide[0] + (gun.arm.wide[1] - gun.arm.wide[0]) * gun.aim : 0, scoped = Boolean(gun?.arm.scope && gun.aim > 0.86); if (!on.cross) return;
  const gap = 5 + (Math.tan((wide * Math.PI) / 180) / Math.tan((SEES * Math.PI) / 360)) * (tall / 2) * (1 + Math.min(1, Math.hypot(walker.me.vx, walker.me.vz) / 4) * 0.6);
  on.cross.hidden = !gun && !it.dig?.out; on.cross.style.opacity = it.dig?.out || (gun && gun.aim < 0.4) ? "0.85" : "0"; on.cross.style.setProperty("--gap", `${Math.round(gap)}px`); on.scope.hidden = !scoped; const red = Number(on.red.style.opacity || 0); if (red) on.red.style.opacity = String(Math.max(0, red - dt * 1.4));
  const bar = (box, shown, part) => { box.hidden = !shown; if (!shown) return; box.querySelector("div i").style.width = `${Math.round(part * 100)}%`; if (part < 0.5) box.dataset.low = ""; else delete box.dataset.low; };
  bar(on.health, fight.health < 100, fight.health / 100); const worn = it.life?.suit.strain || 0; bar(on.suit, worn > 0, 1 - worn); const dome = air.domes[air.under(walker.me.x, walker.me.z)], leaks = Boolean(dome && (dome.holes || dome.open.length || dome.air < 0.995)); bar(on.air, leaks, it.breath); if (leaks) on.air.querySelector("b").textContent = `${Math.round(it.breath * 100)}%`;
  on.passes.hidden = !passes; if (passes) { const [x, y] = it.over(passes); on.passes.textContent = passes.says; const half = on.passes.offsetWidth / 2 + 12; on.passes.style.transform = `translate(calc(${Math.round(Math.max(half, Math.min(window.innerWidth - half, x * window.innerWidth)))}px - 50%), calc(${Math.round(Math.max(tall * 0.24, y * tall))}px - 100%))`; }
};
