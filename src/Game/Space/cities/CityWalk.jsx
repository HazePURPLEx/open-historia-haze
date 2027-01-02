/*! Open Historia — walking in a city of one of the great peoples, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole screen round inCity.js: keys, the mouse and whom he talks to. Which city it is and who is about are read from the save as he comes in (runtime/space/age/greatCities.js).
// Nothing he does there is written down: walking makes no request, and what people say is written by us.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDoing } from "../../../runtime/useDoing.js";
import { createPortal } from "react-dom";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { cityBy, folkInCity, saysInCity } from "../../../runtime/space/age/greatCities.js";
import { shipAt } from "../../../runtime/space/age/pilot.js";
import { newLine } from "../../../runtime/space/age/stationFolk.js";
import { pullAt } from "../../../runtime/space/pull.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { isTyping } from "../../GameUI/useEscape.js";
import { goOn, holdTime } from "../../Live/clock.js";
import { TimeHere } from "../../Live/LiveTime.jsx";
import { lookOfRace } from "../races/looks.js";
import { freeMouse, givesWay, isComing, setMode } from "../seat/seat.js";
import { useSeat, useSlowTime } from "../seat/useSeat.js";
import { createPace, inSteps } from "../fly/pace.js";
import { createSharpness } from "../sharpness.js";
import { TalkHint } from "../talk/TalkPanel.jsx";
import { hourNow, today } from "../walk/company.js";
import { createInCity, SEES } from "./inCity.js";
import { STREETS } from "./streets.js";
import "../walk/walk.css";
import "../stations/station.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" };
const wait = (ms) => new Promise((go) => { window.setTimeout(go, ms); }), breath = () => new Promise((go) => { requestAnimationFrame(() => { setTimeout(go, 30); }); });

/** `place`: the world it is on; `from`: where in it he stood before (walk/walker.js), or null; `onShip()`: back to his ship, where it stands there: into it, or beside it on foot if he came in that way; `onEnd()`: back to the map. */
export default function CityWalk({ place, from = null, leaving = false, onShip, onEnd }) {
  const [stage, setStage] = useState("wait"), [near, setNear] = useState(null), [talk, setTalk] = useState(null), [free, setFree] = useState(false);
  const canvas = useRef(null), bubble = useRef(null), on = useRef(null), held = useRef({}), latest = useRef({}), begins = useRef(from), said = useRef(new Set());
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "").slice(0, 10)) || "", city = world && date ? cityBy(world, place, date) : null, name = city?.name || "", people = city?.people || "", there = Boolean(city), stands = Boolean(world && date && shipAt(world, date)?.landed);
  useDoing(there ? `on foot in the city of ${people}` : ""); useDoing(stage === "wait" ? "opening it" : "");   // (`people`: their key in greatCities.js)
  const mode = useSeat({ kind: "foot", waits: stage === "wait", off: onEnd, can: stage === "walk", closes: () => { if (!talk) return false; hush(); return true; }, spot: () => on.current?.walker.where() || null }), toShip = useCallback(() => { if (!leaving) onShip(); }, [leaving, onShip]), plays = stage === "walk" && mode === "in";
  useEffect(() => { latest.current = { plays, near, talk, mode, onEnd, onShip: toShip, stands }; });
  useSlowTime(stage === "wait" ? "earth" : mode);
  // (He has gone on from his menus, or the world is no more.)
  useEffect(() => { if (world && !there) latest.current.onEnd(); }, [world, there]);
  const rest = useCallback(() => { held.current = {}; }, []), lock = useCallback(() => { const box = canvas.current; if (!box?.requestPointerLock) { setFree(true); return; } Promise.resolve(box.requestPointerLock()).then(() => setFree(false)).catch(() => setFree(true)); }, []);
  useEffect(() => { if (plays) { lock(); return; } rest(); freeMouse(); }, [plays, lock, rest]);
  // (Time stands still while he talks, as everywhere on foot; with the map or the menus open it does by seat/useSeat.js.)
  const busy = Boolean(talk); useEffect(() => { if (!busy) return undefined; holdTime(); return goOn; }, [busy]);

  // --- The city, as it is today
  useEffect(() => {
    let gone = false, frame = 0, before = 0; const calm = reduceMotionEnabled(), sharp = createSharpness(window.devicePixelRatio), pace = createPace();
    const size = () => on.current?.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), sharp.ratio);
    const gives = givesWay(); const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); if (gives(now)) return; const real = (now - before) / 1000, by = pace(real), it = on.current; before = now; if (!it || latest.current.mode !== "in") return;
      // (On a slow graphics card the picture is drawn with fewer points, until it goes smoothly: sharpness.js.)
      if (!isComing() && sharp.frame(real)) size(); inSteps(by, (dt) => it.step(dt, held.current)); it.draw(); const next = it.see(), { talk: one } = latest.current; setNear((had) => (had === next ? had : next));
      if (one && bubble.current) { const [x, y] = it.over(one.one), half = bubble.current.offsetWidth / 2 + 12; bubble.current.style.transform = `translate(calc(${Math.round(Math.max(half, Math.min(window.innerWidth - half, x * window.innerWidth)))}px - 50%), calc(${Math.round(Math.max(window.innerHeight * 0.24, y * window.innerHeight))}px - 100%))`; }
    };
    (async () => {
      const now = today(), its = cityBy(now.world, place, now.date); if (!its) { latest.current.onEnd(); return; } await breath(); if (gone) return;
      const it = await createInCity({ canvas: canvas.current, streets: STREETS[its.people], folk: folkInCity(its.people, now.date, now.world), looks: (one) => lookOfRace(one.race, one, import.meta.env?.BASE_URL || "/"), hour: hourNow, pull: pullAt(place), base: MAKER_BASE, calm }); if (gone) { it.dispose(); return; }
      on.current = it; it.walker.stands(begins.current); size(); it.step(0); await it.ready(); if (gone) return; it.draw(); await Promise.race([it.filled.catch((error) => console.warn("[city] the people could not be fetched", error)), wait(6000)]); if (gone) return;
      before = performance.now(); setStage("walk"); frame = requestAnimationFrame(turn);
    })().catch((error) => { console.warn("[city]", error); if (!gone) setStage("none"); });
    window.addEventListener("resize", size);
    return () => { gone = true; cancelAnimationFrame(frame); window.removeEventListener("resize", size); const it = on.current; on.current = null; it?.dispose(); };
  }, [place]);

  // --- What E does
  const hush = () => { on.current?.talk(null); setTalk(null); };
  const speak = (one) => { on.current.talk(one); setNear(null); setTalk({ one, says: newLine((times) => saysInCity(people, one, times), said.current) }); };
  const press = () => { const one = talk?.one || near; if (one && city) speak(one); }, does_ = useRef(press); useEffect(() => { does_.current = press; });
  useEffect(() => {
    const onKey = (event) => {
      const { plays: may } = latest.current, does = KEYS[event.code]; if (event.type === "keyup") { if (does) held.current[does] = false; return; }
      if (!may || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      // (Whoever he talks to is left standing as he walks on.)
      if (does) { if (latest.current.talk && !event.repeat) { on.current?.talk(null); setTalk(null); } held.current[does] = true; } else if (event.repeat) return; else if (event.code === "KeyE") does_.current(); else if (event.code === "KeyF" && latest.current.stands) latest.current.onShip(); else return; event.preventDefault(); event.stopPropagation();
    };
    const onDown = (event) => { if (latest.current.plays && event.target === canvas.current && document.pointerLockElement !== canvas.current) lock(); };
    const onMove = (event) => { if (!latest.current.plays || !(document.pointerLockElement === canvas.current || event.buttons)) return; const k = (Math.tan((on.current.city.camera.fov * Math.PI) / 360) / Math.tan((SEES * Math.PI) / 360)) * 0.0022; if (Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) on.current.look(event.movementX * k, -event.movementY * k); };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); window.addEventListener("blur", rest); document.addEventListener("mousedown", onDown); document.addEventListener("mousemove", onMove);
    return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); window.removeEventListener("blur", rest); document.removeEventListener("mousedown", onDown); document.removeEventListener("mousemove", onMove); };
  }, [lock, rest]);

  return createPortal(<section className="oh-walk oh-seat oh-station" data-mode={mode} data-stage={stage} data-coming={stage === "wait" ? "" : undefined} data-steers={plays ? "" : undefined} aria-label={`On foot in ${name}`}>
    <canvas ref={canvas} />
    {stage === "wait" && <p className="oh-walk-word" role="status">{`On your way into ${name}`}</p>}
    {stage === "none" && <p className="oh-walk-word" role="alert">The city can&apos;t be drawn: this browser gives the game no 3D.</p>}
    <div className="oh-walk-over" hidden={stage !== "walk" || mode !== "in"}>
      {talk && <p className="oh-talk-passing" ref={bubble} role="status"><b data-no-translate="">{talk.one.name}</b> {talk.says}</p>}
      {talk && plays && <p className="oh-talk-hint"><kbd>E</kbd> Go on talking</p>}
      {!talk && plays && near && <TalkHint name={near.name} />}
      {free && plays && <p className="oh-walk-how">Hold the left mouse button and move to look round</p>}
    </div>
    {plays && <div className="oh-walk-time"><TimeHere /></div>}
    <nav className="oh-walk-ways" hidden={mode !== "in"}>{stage === "walk" && <><button type="button" onClick={() => setMode("map")}>Map <kbd>M</kbd></button><button type="button" onClick={() => setMode("menus")}>Menus <kbd>Tab</kbd></button></>}{stage === "walk" && stands && <button type="button" onClick={toShip}>Back to your ship <kbd>F</kbd></button>}{stage === "walk" ? <button type="button" onClick={() => setMode("pause")}>Pause <kbd>Esc</kbd></button> : <button type="button" onClick={onEnd}>{stage === "wait" ? "Stay here" : "Leave"}</button>}</nav>
    {plays && <p className="oh-walk-keys"><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>Space</kbd> jump</p>}
  </section>, document.body);
}
