/*! Open Historia — at the controls of a ship of one of his fleets, on its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He has pressed "Take control" on a fleet that flies between the worlds round the Sun or from one star to another: he sits in the ship of it he picked, where it has come to on its road (runtime/space/age/helm.js), with the rest of
// it round him (convoy.js). It flies by the same keys as his own ship (Flight.jsx) and in the same system (system/inGame.js), and stays together wherever he goes. He lets go of it and it goes on by itself,
// from where it is then, to where it is bound. He himself stays where he is: nothing of him is changed here, and ships as large as these don't land.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { spaceSound } from "../../../runtime/spaceSound.js";
import { armsAt } from "../weapons/onMap.js";
import { SHIPS } from "../../../runtime/space/age/aloft.js";
import { designOf } from "../../../runtime/space/age/design.js";
import { fleetNamed } from "../../../runtime/space/age/fleets.js";
import { isGone } from "../../../runtime/space/age/gone.js";
import { fleetHelm } from "../../../runtime/space/age/helm.js";
import { homeWorldOf } from "../../../runtime/space/age/homes.js";
import { letTimeGo, slowTime } from "../../Live/clock.js";
import { partOfDay } from "../../Live/liveClock.js";
import { TimeHere } from "../../Live/LiveTime.jsx";
import { setMode } from "../seat/seat.js";
import { useSeat } from "../seat/useSeat.js";
import { createSharpness } from "../sharpness.js";
import { hourNow } from "../walk/company.js";
import { seatsOf } from "../near/TakeControl.jsx";
import { convoyReady, craftOfFleet } from "./convoy.js";
import { boundTo, draw } from "./Flight.jsx";
import FlightKeys from "./FlightKeys.jsx";
import { landingsOn } from "./marks.js";
import { createFly } from "./scene.js";
import { placeToFly } from "./places.js";
import { createRoaming, roundTheSun, steered } from "./system/inGame.js";
import { drawWorlds, farSaid, wayWords } from "./system/over.js";
import { townsOf } from "./towns.js";
import "./flight.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, number = new Intl.NumberFormat("en-GB");
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), when: { date: String(game?.gameDate ?? "").slice(0, 10), round: Number(game?.round) || 0 } }; };

// `fleet`: its id; `kind`: which of its ships he sits in; `seen`: where the map shows it on its way, { from, to, share }, where its trip takes no time and the save has it there already; `said`, `bars`: as Flight.jsx has them; `onEnd()`: he has let go of it.
export default function FleetFlight({ fleet: id, kind, seen = null, said, bars, onEnd }) {
  const [stage, setStage] = useState("wait"), [talk, setTalk] = useState(""), /* (Round another star there is nowhere for the hyperdrive to take it.) */ [drives, setDrives] = useState(true);
  const canvas = useRef(null), over = useRef(null), speed = useRef(null), low = useRef(null), fly = useRef(null), roam = useRef(null), latest = useRef({}), held = useRef({}), pointer = useRef({ x: 0, y: 0 }), ships = useRef(""), trip = useRef(null), /* The world of another star it has come to. */ stands = useRef("");
  // It goes on by itself from where he has brought it.
  const keep = useCallback(async () => { if (roam.current && fly.current) await roam.current.letGo(fly.current.state.at).catch((error) => console.warn("[fleet]", error)); }, []);
  const out = useCallback(() => { void keep(); latest.current.onEnd(); }, [keep]);
  const mode = useSeat({ kind: "fleet", can: stage === "fly", onEsc: out });
  useEffect(() => { latest.current = { ...latest.current, stage, mode, said, bars, seen, onEnd }; });
  useEffect(() => slowTime(), []);

  const craft = useCallback(() => { const { world } = today(), its = fleetNamed(world, id); return its && craftOfFleet({ ships: its.ships, kind: seatsOf(its).includes(kind) ? kind : seatsOf(its)[0], design: designOf(world) }); }, [id, kind]);
  // Back from the map or his menus: whatever he has changed there is so out here too. Has he sent it somewhere else meanwhile, he is where it is on that way; and out of it, where that is none he can steer.
  const was = useRef(mode);
  useEffect(() => {
    if (stage !== "fly") return; const had = was.current; was.current = mode; held.current = {}; if (mode !== "in") { if (had === "in") void keep(); return; } if (had === "in") return;
    const next = craft(), { world, when: { date } } = today(), helm = fleetHelm(id), its = roam.current, there = helm.round(world, date), same = its.between ? (there || helm.bound(world, date)) === its.bound : there === (its.here || stands.current), road = same ? null : helm.road(world, date, partOfDay());
    if (!next || !seatsOf(fleetNamed(world, id)).includes(kind) || (!same && !steered(road))) { latest.current.onEnd(); return; }
    if (next.key !== ships.current) { ships.current = next.key; fly.current.choose(next); }
    if (road) { stands.current = ""; setDrives(true); }
    if (road) void its.openOn(road).then((made) => fly.current?.arrive(made)).catch((error) => { console.warn("[fleet]", error); latest.current.onEnd(); }); else void its.refresh();
  }, [stage, mode, craft, id, keep, kind]);

  // --- The picture
  useEffect(() => {
    const sounds = spaceSound().flight(), hear = (one, where) => { if (one.kind === "shot") sounds.shot(one.what, where); else sounds[one.kind](where); }; spaceSound().hole(0);
    let gone = false, away = false, frame = 0, before = 0; const sharp = createSharpness(window.devicePixelRatio), pen = over.current.getContext("2d"), helm = fleetHelm(id);
    const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.current?.size(w, h, sharp.ratio); over.current.width = w * dots; over.current.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
    const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)), { stage: is, mode: seat } = latest.current; before = now;
      if (seat !== "in") { sounds.stop(); return; } if (is === "fly" && sharp.frame(real)) size();
      if (is === "trip") { pen.clearRect(0, 0, window.innerWidth, window.innerHeight); if (fly.current.trip(dt) >= 1 && trip.current) { const covered = trip.current; trip.current = null; covered(); } return; }
      const steers = is === "fly"; roam.current.step(dt, fly.current.state.at); const told = fly.current.frame(dt, steers ? held.current : {}, steers ? pointer.current : { x: 0, y: 0 });
      if (steers && told.clear) { draw(pen, boundTo({ ...told, places: [] }, roam.current.bound), pointer.current, fly.current.state); if (told.system) { const large = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; drawWorlds(pen, told.system.worlds, pointer.current, { w: window.innerWidth, h: window.innerHeight, large, foot: large * 7, fleets: roam.current.fleets(), bound: roam.current.bound }); } } else pen.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (speed.current) speed.current.textContent = told.system?.on ? wayWords({ quick: told.speed, high: told.high, over: told.over }) : `Speed ${number.format(Math.round(told.speed))} km a second${!told.over ? "" : told.high >= 1e6 ? ` · ${farSaid(told.high)} from ${told.over}` : ` · ${number.format(Math.round(told.high / 10) * 10)} km above ${told.over}`}`;
      if (low.current) low.current.hidden = !told.low;
      if (away) sounds.stop(); else sounds.set({ ship: "bastion", burn: fly.current.state.burn, beam: false, way: Boolean(roam.current.drive?.on) });
    };
    (async () => {
      const { world, when: { date } } = today(), road = helm.road(world, date, partOfDay()) || (latest.current.seen && { ...latest.current.seen, left: date, due: date, engine: "torch" }), ship = craft(); if (!road || !ship) { latest.current.onEnd(); return; }
      const looks = (place) => { const { world: its, when: { date: day } } = today(), lost = isGone(its, place, day); return { place, bars: latest.current.bars(place), marks: lost ? [] : landingsOn(its, place, day), gone: lost ? "was" : "", arms: armsAt(its, place, day), home: homeWorldOf(its, place, day)?.look || "" }; };
      roam.current = createRoaming({
        helm, today, looks, towns: townsOf, hour: hourNow,
        // (Sent somewhere else than it was, it is an order of his, with its Undo. Only the day it will be there changes otherwise.)
        write: (change, order) => (order ? latest.current.said.write(change, () => {}, { stay: true }) : mutateWorldState((now) => { const next = change(now); return next.problem ? now : next.world; })),
        onAway: () => {}, onHere: () => { stands.current = ""; fly.current.renew(roam.current.place); }, onHome: () => {}, onStop: (why) => { setTalk(why); setStage("stopped"); },
        // It comes in at a world of the star, or at the Earth, under the light of the way.
        onStar: (to) => void (async () => {
          held.current = {}; setStage("trip"); await new Promise((covered) => { trip.current = covered; }); const sun = roundTheSun(to), place = sun ? await roam.current.open(to) : await placeToFly({ ...looks(to), towns: [] }); if (gone) return;
          await fly.current.arrive(place); if (gone) return; stands.current = sun ? "" : to; setDrives(sun); if (sun) void roam.current.fill(); else roam.current.drop(); setStage("fly");
        })().catch((error) => { console.warn("[fleet]", error); if (!gone) latest.current.onEnd(); }),
      });
      const [made] = await Promise.all([roam.current.openOn(road), convoyReady()]); if (gone) return; ships.current = ship.key;
      fly.current = createFly(canvas.current, { place: made, calm: reduceMotionEnabled(), craft: ship, hear, hum: (much) => spaceSound().hole(much) }); void roam.current.fill(); size(); fly.current.begin(); before = performance.now(); frame = requestAnimationFrame(turn); setStage("fly");
    })().catch((error) => { console.warn("[fleet]", error); if (!gone) setStage("none"); });
    const letGo = () => { held.current = {}; away = true; }, back = () => { away = false; }, onMove = (event) => {
      const { movementX: right, movementY: up } = event, small = Math.abs(right) < 400 && Math.abs(up) < 400, { eyes } = held.current; if (latest.current.mode !== "in") return;
      if (eyes) { if (small) { eyes.right += right * 0.0035; eyes.up = Math.max(-1.35, Math.min(1.35, eyes.up - up * 0.0035)); } return; }
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: 1 - (event.clientY / window.innerHeight) * 2 };
    }, onOut = () => { pointer.current = { x: 0, y: 0 }; }, onUp = (event) => { if (event.button === 0) held.current.fire = false; if (event.button === 2 && held.current.eyes) { held.current.eyes = null; onMove(event); } };
    window.addEventListener("resize", size); window.addEventListener("blur", letGo); window.addEventListener("focus", back); window.addEventListener("pointermove", onMove); window.addEventListener("mouseup", onUp); document.documentElement.addEventListener("pointerleave", onOut);
    return () => { gone = true; cancelAnimationFrame(frame); sounds.stop(); spaceSound().hole(0); roam.current?.stop(); roam.current = null; fly.current?.dispose(); fly.current = null; window.removeEventListener("resize", size); window.removeEventListener("blur", letGo); window.removeEventListener("focus", back); window.removeEventListener("pointermove", onMove); window.removeEventListener("mouseup", onUp); document.documentElement.removeEventListener("pointerleave", onOut); };
  }, [craft, id]);

  // (Before anything else of the game hears them: its maps have keys of their own.)
  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || latest.current.mode !== "in" || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target?.tagName)) return; const does = KEYS[event.code], flies = latest.current.stage === "fly";
      if (event.type === "keyup") { if (does) held.current[does] = false; return; }
      if (event.code === "Space") { event.preventDefault(); event.stopPropagation(); if (flies && !event.repeat) roam.current?.press(); return; }
      if (event.code === "KeyV") { event.preventDefault(); event.stopPropagation(); if (flies && !event.repeat && fly.current) fly.current.within = !fly.current.within; return; }
      if (does) { if (flies) held.current[does] = true; event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); };
  }, []);

  const name = useRuntimeState("world", (world) => fleetNamed(world, id)?.name || ""), flying = stage === "fly";
  return createPortal(<section className="oh-flight oh-seat" data-mode={mode} data-stage={stage} data-steers={flying && mode === "in" ? "" : undefined} aria-label={`Flying with ${name}`}>
    <canvas ref={canvas} onContextMenu={(event) => event.preventDefault()} onMouseDown={(event) => { if (!flying || mode !== "in") return; if (event.button === 0) held.current.fire = true; else if (event.button === 2) { held.current.eyes = { right: 0, up: 0 }; pointer.current = { x: 0, y: 0 }; } }} /><canvas ref={over} className="oh-flight-over" aria-hidden="true" />
    <i className="oh-flight-veil" aria-hidden="true" />
    {stage === "wait" && <p className="oh-flight-word" role="status">Taking the controls</p>}
    {stage === "none" && <p className="oh-flight-word" role="alert">This ship can&apos;t be drawn: this browser gives the game no 3D.</p>}
    {stage === "stopped" && <div className="oh-flight-ask" role="alertdialog" aria-label="Time stopped on the way"><p>{talk || "Time stopped."}</p><button type="button" className="oh-space-go" onClick={() => { setTalk(""); setStage("fly"); void letTimeGo(); }}>Fly on</button><button type="button" className="oh-flight-quiet" onClick={out}>See to it first</button></div>}
    {flying && <div className="oh-flight-time"><TimeHere /></div>}
    {flying && <p className="oh-flight-speed"><b data-no-translate="">{name}</b><span>{SHIPS[kind].label}</span><span ref={speed} /></p>}
    {flying && <p className="oh-flight-low" ref={low} hidden>Too low to go further down</p>}
    <nav className="oh-flight-ways">{flying && <><button type="button" onClick={() => setMode("map")}>Map <kbd>M</kbd></button><button type="button" onClick={() => setMode("menus")}>Menus <kbd>Tab</kbd></button></>}<button type="button" onClick={out}>Let go <kbd>Esc</kbd></button></nav>
    {flying && mode === "in" && <FlightKeys drives={drives} />}
    {said.error && flying && <p className="oh-flight-talk" role="alert">{said.error}</p>}
  </section>, document.body);
}
