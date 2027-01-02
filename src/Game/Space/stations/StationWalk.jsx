/*! Open Historia — on foot in a station, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole screen round aboard.js: keys, the mouse, the lift and the counters he walks up to. The station, who is about and what hangs on its board are read from the save as he comes
// in; what he does at a counter goes into it by the game's own ways (counters.jsx). Walking makes no request and passes no time.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDoing } from "../../../runtime/useDoing.js";
import { createPortal } from "react-dom";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { homeWorldOf, settledFrom } from "../../../runtime/space/age/homes.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { jobSaid, jobsAt } from "../../../runtime/space/age/jobs.js";
import { designOf } from "../../../runtime/space/age/design.js";
import { flownShip, OWN_DESIGN } from "../../../runtime/space/age/pilot.js";
import { onDutyAt } from "../../../runtime/space/age/onDuty.js";
import { shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { searchedOn } from "../../../runtime/space/age/police.js";
import { folkAboard, saysAboard } from "../../../runtime/space/age/stationFolk.js";
import { doesAt, stationBy } from "../../../runtime/space/age/stations.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { isTyping, useEscape } from "../../GameUI/useEscape.js";
import { goOn, holdTime } from "../../Live/clock.js";
import { craftOfDesign } from "../fly/design.js";
import { landingsOn } from "../fly/marks.js";
import { createPace, inSteps } from "../fly/pace.js";
import { placeToFly } from "../fly/places.js";
import { craftOf } from "../fly/scene.js";
import { foundReady } from "../fly/found.js";
import { townsOf } from "../fly/towns.js";
import { freeMouse, givesWay, setMode } from "../seat/seat.js";
import { useSeat } from "../seat/useSeat.js";
import { lookOfRace } from "../races/looks.js";
import { creditSaid } from "../spaceView.js";
import { TalkHint } from "../talk/TalkPanel.jsx";
import { createAboard, COUNTERS, SEES, streetsOf } from "./aboard.js";
import { quietly } from "../../../runtime/quiet.js";
import { tileThere } from "../zoom/sunSkin.js";
import { createBeyond } from "./beyond.js";
import { Counter } from "./counters.jsx";
import "../../GameUI/window/window.css";
import "../../GameUI/power/power.css";
import "../space.css";
import "../walk/walk.css";
import "./station.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, FADE = 260, ROWS = 7;
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), date: String(game?.gameDate ?? "").slice(0, 10), player: String(game?.country ?? "") }; };
const wait = (ms) => new Promise((go) => { window.setTimeout(go, ms); }), breath = () => new Promise((go) => { requestAnimationFrame(() => { setTimeout(go, 30); }); });
// What each says as he comes near, and what is over its counter.
const HINTS = { ship: "Fly out", jobs: "Read the job board", bar: "Sit down at the bar", market: "See what is for sale", mend: "Go to the workshop", bed: "Ask for a room", yard: "Go to the yard" }, NAMES = { ...COUNTERS, jobs: "Job board", lift: "The lift" };
const boardRows = (world, id, date) => jobsAt(world, id, date).slice(0, ROWS).map((job) => [jobSaid(world, job, date).title, creditSaid(job.pays.money)]);
const roomName = (name, streets, lair) => (lair ? (name === "harbour" ? "The deck" : "The market") : name === "harbour" ? "The harbour" : streets < 2 ? "The street" : name === "street 0" ? "The first street" : "The second street, with the yard");

// Whoever holds the pointer has it back as he goes on.
function Panel({ what, keeper, line, onClose, children }) {
  const box = useRef(null); useEscape(onClose); useEffect(() => { box.current?.focus(); }, []);
  return <section className="oh-win oh-space oh-station-panel" data-what={what} role="dialog" aria-modal="true" aria-label={NAMES[what]}><aside ref={box} tabIndex={-1}>
    <header><h2>{NAMES[what]}</h2><button type="button" className="oh-win-quiet" onClick={onClose}>Walk on <kbd>Esc</kbd></button></header>
    {keeper && <p className="oh-station-keeper"><b data-no-translate="">{keeper.name}</b> {line}</p>}
    {children}
  </aside></section>;
}

/** `station`: its id; `from`: where in it he stood before (walk/walker.js, with the `room`), or null; `said`, `go`: as everywhere on the map of space; `map`: its ways of flying; `bars(place)`: how green a world is; `onFly()`: out of the harbour in his ship; `onEnd()`: back to the map; `opens`: a promise of the moment it may be seen, his ship still coming in until then; `leaving`: he is on his way out, and it stays till his ship is there; `onBeam()`: down to the city under it, where there is one, `below` its name, and `byLift` once he has come up from there (made/join/AtStation.jsx). */
export default function StationWalk({ station: id, from = null, said, go, map, bars, onFly, onEnd, onBeam = null, below = "", byLift = false, opens = null, leaving = false }) {
  const [stage, setStage] = useState("wait"), [near, setNear] = useState(null), [talk, setTalk] = useState(null), [open, setOpen] = useState(""), [free, setFree] = useState(false), [dark, setDark] = useState(false), [room, setRoom] = useState("");
  useDoing("on foot on a station"); useDoing(stage === "wait" ? "opening it" : "");
  const canvas = useRef(null), bubble = useRef(null), aboard = useRef(null), held = useRef({}), latest = useRef({}), begins = useRef(from), quiet = useRef(() => {}), calls = useRef(null), [coming, setComing] = useState(false), asked = useRef(new Map());
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "").slice(0, 10)) || "", player = useRuntimeState("game", (game) => String(game?.country ?? "")) || "", round = useRuntimeState("game", (game) => Number(game?.round) || 0), when = useMemo(() => ({ date, round }), [date, round]);
  const row = stationBy(world, id, date), name = row?.name || "", does = world ? doesAt(world, id, date) : [], streets = row ? streetsOf(row.size, does) : [[]], rooms = ["harbour", ...streets.map((_, n) => `street ${n}`)].filter((one) => one !== room), stays = himOn(world, date)?.at === id;
  const ready = stage === "walk" && !dark, mode = useSeat({ kind: "foot", waits: stage === "wait", off: onEnd, can: !open && stage === "walk", closes: () => { if (!talk) return false; hush(); return true; }, spot: () => (aboard.current?.walker ? { ...aboard.current.walker.where(), room: aboard.current.room } : null) }), plays = ready && mode === "in" && !open;
  useEffect(() => { latest.current = { plays, near, talk, mode, onEnd, onFly, bars, byLift, opens, leaving }; });
  // (He has gone home from his room, or on from his menus.)
  useEffect(() => { if (world && !stays) latest.current.onEnd(); }, [world, stays]);
  const rest = useCallback(() => { held.current = {}; }, []), lock = useCallback(() => { const box = canvas.current; if (!box?.requestPointerLock) { setFree(true); return; } Promise.resolve(box.requestPointerLock()).then(() => setFree(false)).catch(() => setFree(true)); }, []);
  useEffect(() => { if (plays) { lock(); return; } rest(); freeMouse(); }, [plays, lock, rest]);
  // (Time stands still while he talks or is at a counter, as everywhere on foot; with the map or the menus open it does by seat/useSeat.js.)
  const busy = Boolean(talk || open); useEffect(() => { if (!busy) return undefined; holdTime(); return goOn; }, [busy]);
  // (Work he has taken is off the board, and what is new hangs there.)
  const work = useMemo(() => (world && date ? JSON.stringify(boardRows(world, id, date)) : "[]"), [world, id, date]); useEffect(() => { aboard.current?.write(JSON.parse(work)); }, [work]);

  // --- The station, as it is today
  useEffect(() => {
    let gone = false, frame = 0, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0; const pace = createPace(), calm = reduceMotionEnabled();
    const size = () => aboard.current?.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), ratio);
    const gives = givesWay(); const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); if (gives(now)) return; const real = (now - before) / 1000, by = pace(real), it = aboard.current, { mode: is, talk: with_ } = latest.current; before = now; if (!it || is !== "in" || (!latest.current.plays && !with_)) return;
      inSteps(by, (dt) => it.step(dt, held.current)); it.draw(); const next = it.see(); setNear((had) => (had?.what === next?.what && had?.one === next?.one ? had : next));
      if (with_ && bubble.current) { const [x, y] = it.over(with_.one), half = bubble.current.offsetWidth / 2 + 12; bubble.current.style.transform = `translate(calc(${Math.round(Math.max(half, Math.min(window.innerWidth - half, x * window.innerWidth)))}px - 50%), calc(${Math.round(Math.max(window.innerHeight * 0.24, y * window.innerHeight))}px - 100%))`; }
      // (On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.)
      if (real < 0.5) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
    };
    (async () => {
      const now = today(), its = stationBy(now.world, id, now.date); if (!its) { latest.current.onEnd(); return; } await breath(); if (gone) return;
      const mark = landingsOn(now.world, its.place, now.date).find(({ key }) => key === id), made = await placeToFly({ place: its.place, bars: latest.current.bars(its.place), marks: [mark], towns: its.place === "earth" ? await townsOf() : [], home: homeWorldOf(now.world, its.place, now.date)?.look || "", settled: settledFrom(now.world, its.place, now.date) }); if (gone) return;
      const ship = himOn(now.world, now.date)?.at === id && shipWithHim(now.world, now.date) ? flownShip(now.world) : null, craft = ship && (ship.kind === OWN_DESIGN ? craftOfDesign(designOf(now.world), now.world) : craftOf(ship.kind)), can = doesAt(now.world, id, now.date); await foundReady([ship?.kind]); if (gone) return;
      await tileThere(); if (gone) return; const beyond = await createBeyond({ place: made, mark }); await breath(); if (gone) { beyond.dispose(); return; }
      const it = aboard.current = createAboard({ canvas: canvas.current, size: its.size, look: its.look, does: can, craft, beyond, folk: (n, many) => (n < 0 ? folkAboard({ ...its, id: `${id}/dock` }, now.date, []) : folkAboard(its, now.date, it.streets[n], n, many)), board: boardRows(now.world, id, now.date), police: searchedOn(now.world, id, now.date), duty: onDutyAt(now.world, its, now.date), looks: (one) => (one.race ? lookOfRace(one.race, one, import.meta.env?.BASE_URL || "/") : newcomer(one.drawn, one.name, { age: one.age })), base: MAKER_BASE, calm });
      size(); await it.ready; if (gone) return; const first = ["harbour", ...it.streets.map((_, n) => `street ${n}`)].find((one) => one === begins.current?.room) || "harbour"; await it.readied(first); if (gone) return; it.into(first, first === "harbour" && latest.current.byLift); if (first === begins.current?.room) it.walker.stands(begins.current); it.step(0); it.draw(); await Promise.race([it.filled, wait(6000)]).catch((error) => console.warn("[station] the people could not be fetched", error)); if (gone) return;
      await latest.current.opens; if (gone) return; setRoom(first); before = performance.now(); setStage("walk"); frame = requestAnimationFrame(turn);
      // (Where the lift goes from here is made while he walks, a little with each picture, so that it stands there when he takes it.)
      const loud = quiet.current = quietly(); try { await it.filled; for (const to of ["harbour", ...it.streets.map((_, n) => `street ${n}`)]) { if (gone) return; if (to !== first) { await it.readied(to); await it.filledIn(to); } } } finally { loud(); }
    })().catch((error) => { console.warn("[station]", error); if (!gone) setStage("none"); });
    window.addEventListener("resize", size);
    return () => { gone = true; quiet.current(); cancelAnimationFrame(frame); window.removeEventListener("resize", size); const it = aboard.current; aboard.current = null; it?.dispose(); };
  }, [id]);

  // --- What E does
  // (He stays where he is till it is ready up there, or down there. Whoever walks off from the lift meanwhile stays.)
  const ride = async (to) => {
    const it = aboard.current, mine = calls.current = {}, still = () => aboard.current === it && calls.current === mine; setOpen(""); quiet.current(); const late = window.setTimeout(() => { if (still()) setComing(true); }, 250);
    await it.readied(to); await Promise.race([it.filledIn(to), wait(6000)]).catch(() => {}); window.clearTimeout(late); if (!still()) return; setComing(false); calls.current = null; const { me } = it.walker; if (!it.spots.some((one) => one.what === "lift" && Math.hypot(me.x - one.x, me.z - one.z) < one.r + 2)) return;
    setNear(null); setDark(true); await wait(FADE); if (aboard.current !== it) return; it.into(to, true); it.step(0); it.draw(); await Promise.race([it.filled, wait(6000)]).catch(() => {}); if (aboard.current !== it) return; setRoom(to); setDark(false);
  };
  const hush = () => { aboard.current?.talk(null); setTalk(null); };
  const speak = (one) => { const times = asked.current.get(one.name) || 0; asked.current.set(one.name, times + 1); aboard.current.talk(one); setNear(null); setTalk({ one, says: saysAboard(world, row, one, date, times) }); };
  const press = () => { if (calls.current && near?.what === "lift") return; if (talk) { speak(talk.one); return; } if (!near) return; if (near.what === "person") speak(near.one); else if (near.what === "ship") { if (!leaving) onFly(); } else if (near.what === "lift" && rooms.length < 2 && !onBeam) void ride(rooms[0]); else setOpen(near.what); };
  const does_ = useRef(press); useEffect(() => { does_.current = press; });
  useEffect(() => {
    const onKey = (event) => {
      const { plays: may } = latest.current, does = KEYS[event.code]; if (event.type === "keyup") { if (does) held.current[does] = false; return; }
      if (!may || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      // (Whoever he talks to is left standing as he walks on.)
      if (does) { if (latest.current.talk && !event.repeat) hush(); held.current[does] = true; } else if (event.repeat) return; else if (event.code === "KeyE") does_.current(); else return; event.preventDefault(); event.stopPropagation();
    };
    const onDown = (event) => { if (latest.current.plays && event.target === canvas.current && document.pointerLockElement !== canvas.current) lock(); };
    const onMove = (event) => { if (!latest.current.plays || !(document.pointerLockElement === canvas.current || event.buttons)) return; const k = (Math.tan((aboard.current.house.camera.fov * Math.PI) / 360) / Math.tan((SEES * Math.PI) / 360)) * 0.0022; if (Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) aboard.current.look(event.movementX * k, -event.movementY * k); };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); window.addEventListener("blur", rest); document.addEventListener("mousedown", onDown); document.addEventListener("mousemove", onMove);
    return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); window.removeEventListener("blur", rest); document.removeEventListener("mousedown", onDown); document.removeEventListener("mousemove", onMove); };
  }, [lock, rest]);

  const street = Number(room.split(" ")[1]) || 0, keeper = open && row ? folkAboard(row, date, streets[street] || [], street).find((one) => one.keeps === open) : null, hint = near && (near.what === "lift" ? (row?.size === "lair" ? (room === "harbour" ? "Take the lift down to the market" : "Take the lift up to the deck") : streets.length < 2 && !onBeam ? (room === "harbour" ? "Take the lift to the street" : "Take the lift to the harbour") : "Take the lift") : HINTS[near.what]);
  return createPortal(<section className="oh-walk oh-seat oh-station" data-mode={mode} data-stage={stage} data-coming={stage === "wait" ? "" : undefined} data-steers={plays ? "" : undefined} aria-label={`On foot in ${name}`}>
    <canvas ref={canvas} />
    <i className="oh-station-dark" data-on={dark ? "" : undefined} aria-hidden="true" />
    {stage === "wait" && !opens && <p className="oh-walk-word" role="status">On your way into <span data-no-translate="">{name}</span></p>}
    {stage === "none" && <p className="oh-walk-word" role="alert">The station can&apos;t be drawn: this browser gives the game no 3D.</p>}
    <div className="oh-walk-over" hidden={!ready || mode !== "in"}>
      {talk && <p className="oh-talk-passing" ref={bubble} role="status"><b data-no-translate="">{talk.one.name}</b> {talk.says}</p>}
      {talk && plays && <p className="oh-talk-hint"><kbd>E</kbd> Go on talking</p>}
      {!talk && plays && coming && <p className="oh-talk-hint" role="status">The lift is coming</p>}
      {!talk && plays && !coming && near && (near.what === "person" ? <TalkHint name={near.one.name} /> : <p className="oh-talk-hint"><kbd>E</kbd> {hint}</p>)}
      {free && plays && <p className="oh-walk-how">Hold the left mouse button and move to look round</p>}
    </div>
    <nav className="oh-walk-ways" hidden={mode !== "in" || Boolean(open) || (stage === "wait" && Boolean(opens))}>{ready && <><button type="button" onClick={() => setMode("map")}>Map <kbd>M</kbd></button><button type="button" onClick={() => setMode("menus")}>Menus <kbd>Tab</kbd></button></>}{ready ? <button type="button" onClick={() => setMode("pause")}>Pause <kbd>Esc</kbd></button> : <button type="button" onClick={onEnd}>{stage === "wait" ? "Stay here" : "Leave"}</button>}</nav>
    {plays && <p className="oh-walk-keys"><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>Space</kbd> jump</p>}
    {open === "lift" && <Panel what="lift" onClose={() => setOpen("")}><div className="oh-station-lift">{rooms.map((to) => <button type="button" key={to} className="oh-space-go" onClick={() => void ride(to)}>{roomName(to, streets.length, row?.size === "lair")}</button>)}{onBeam && <button type="button" className="oh-space-go" onClick={() => { setOpen(""); onBeam(); }}>Beam down: <span data-no-translate="">{below}</span></button>}</div></Panel>}
    {open && open !== "lift" && row && <Panel what={open} keeper={keeper} line={keeper ? saysAboard(world, row, keeper, date) : ""} onClose={() => { said.clear(); setOpen(""); }}>
      <Counter what={open} {...{ world, player, when, said, go, map, does }} station={row} onTree={(tech) => { setOpen(""); setMode("map"); go({ page: "research", pick: tech }); }} onFleets={() => { setOpen(""); setMode("map"); }} />
    </Panel>}
  </section>, document.body);
}
