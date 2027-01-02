/*! Open Historia — walking about a ship of his, with its crew at work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole screen round scene.js (the ship), about.js (what everybody does) and people.js (how they look): keys, the mouse, and what is written over the picture. Who works there is
// read from the save, and as it changes while his menus are open, they come and go. Walking about makes no request and passes no time; talking is TalkAboard.jsx.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDoing } from "../../../runtime/useDoing.js";
import { createPortal } from "react-dom";
import { hasOwnLook } from "../../../runtime/lookAlone.js";
import { madeLists } from "../../../runtime/makerKeep.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { looksOf } from "../../../runtime/sceneMoves.js";
import { crewOf, shipCalled } from "../../../runtime/space/age/crewed.js";
import { homeWorldOf, settledFrom } from "../../../runtime/space/age/homes.js";
import { drawnAge, familyFrom } from "../../../runtime/space/age/officers.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { fliesRound, flownShip, OWN_DESIGN, ownShips, shipAt } from "../../../runtime/space/age/pilot.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { isTyping } from "../../GameUI/useEscape.js";
import { craftFor } from "../fly/craft.js";
import { foundReady } from "../fly/found.js";
import { landingsOn } from "../fly/marks.js";
import { portsOn } from "../port/list.js";
import { createPace, inSteps } from "../fly/pace.js";
import { placeToFly } from "../fly/places.js";
import { between } from "../ground/laidOut.js";
import { townsOf } from "../fly/towns.js";
import { freeMouse, givesWay, isComing, setMode } from "../seat/seat.js";
import { useSeat } from "../seat/useSeat.js";
import { createSharpness } from "../sharpness.js";
import { facing, lookAt, towards } from "../talk/facing.js";
import { TalkHint } from "../talk/TalkPanel.jsx";
import { hourNow } from "../walk/company.js";
import { hisCity } from "../walk/hisCity.js";
import { SavedThings } from "../walk/things/SavedThings.jsx";
import { createWalker, EYE } from "../walk/walker.js";
import { createAbout } from "./about.js";
import { groundRound } from "./ground.js";
import { insideFor, spotOfRoom, upNow } from "./ofShip.js";
import { createCrew } from "./people.js";
import { computerNamed, reportOf } from "../../../runtime/space/age/vesper.js";
import { roomAt } from "./plan.js";
import { makeAboard } from "./scene.js";
import { shownOn } from "./shown.js";
import { TalkAboard, TalkToComputer } from "./TalkAboard.jsx";
import "../walk/walk.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, SEES = 65, NEARER = 48, wait = (ms) => new Promise((go) => { window.setTimeout(go, ms); });
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), date: String(game?.gameDate ?? "").slice(0, 10) }; };
const VESPER = "vesper", SAYS = 4200, mood = ({ hurt, loyal }) => (hurt ? "hurt" : loyal < 45 ? "cross" : loyal >= 65 ? "glad" : "fine");

/** `ship`: the id of a ship of his with an inside (ofShip.js); `from`: where in it he stood before (walk/walker.js), or null; `bars(place)`: how green a world is; `onEnd()`: back to its page. */
export default function Aboard({ ship: id, from = null, bars, onEnd }) {
  const [stage, setStage] = useState("wait"), [near, setNear] = useState(null), [talk, setTalk] = useState(null), [things, setThings] = useState(false), [free, setFree] = useState(false), [report, setReport] = useState([]), says = report[0] || "";
  useDoing("on foot in his ship"); useDoing(stage === "wait" ? "opening it" : "");
  const canvas = useRef(null), it = useRef(null), held = useRef({}), latest = useRef({}), left = useRef({}), begins = useRef(from), tells = useRef(null); useEffect(() => { left.current = { onEnd, bars }; });
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (value) => String(value?.gameDate ?? "").slice(0, 10)), kind = ownShips(world).find((one) => one.id === id)?.kind || "", name = shipCalled(world, id), crew = useMemo(() => crewOf(world, id), [world, id]);
  const mode = useSeat({ kind: "foot", waits: stage === "wait", off: onEnd, can: !talk && !things && stage === "walk", closes: () => { if (talk) hush(); else if (things) setThings(false); else return false; return true; }, spot: () => it.current?.walker?.where() || null }), plays = stage === "walk" && mode === "in" && !talk && !things;
  useEffect(() => { latest.current = { plays, near, mode, talk, says }; });
  const rest = useCallback(() => { held.current = {}; }, []), lock = useCallback(() => { const box = canvas.current; if (!box?.requestPointerLock) { setFree(true); return; } Promise.resolve(box.requestPointerLock()).then(() => setFree(false)).catch(() => setFree(true)); }, []);
  useEffect(() => { if (plays) { lock(); return; } rest(); freeMouse(); }, [plays, lock, rest]);

  // --- Everybody who works there, as the save has them now
  const bring = useCallback(async (one, day) => {
    const { people, made } = it.current, own = one.who === "her" && hasOwnLook(made, one.name) ? looksOf(made, [one.name])[0] : null;
    await people.add({ id: one.id, name: one.name, who: one.who, age: drawnAge(one.born, day), from: familyFrom(one.name), job: one.job, own }); people.face(one.id, mood(one));
  }, []);
  useEffect(() => {
    if (stage !== "walk" || !it.current) return; const { about, people, inside } = it.current, up = upNow(inside, crew, date), ids = new Set(up.map((one) => one.id));
    for (const { id: who } of [...about.folk]) if (!ids.has(who)) { about.leave(who); people.remove(who); }
    for (const one of up) { const there = about.folk.find((row) => row.id === one.id); if (there) { there.hurt = one.hurt; people.face(one.id, mood(one)); } else { about.join(one); void bring(one, date).catch((error) => console.warn("[aboard]", error)); } }
  }, [crew, date, stage, bring]);

  // --- What the ship's computer has for him, once, as he comes onto the bridge: one sentence after the other, and never while he talks (space/age/vesper.js)
  useEffect(() => { if (stage !== "walk") return undefined; tells.current = () => { tells.current = null; const now = today(); setReport(reportOf(now.world, id, now.date)); }; return () => { tells.current = null; }; }, [stage, id]);
  useEffect(() => { if (!says || talk || mode !== "in") return undefined; const wait_ = window.setTimeout(() => setReport((all) => all.slice(1)), SAYS); return () => window.clearTimeout(wait_); }, [says, talk, mode]);
  useEffect(() => { if (stage === "walk" && world) it.current?.ship.screens?.show(shownOn(world, id, date)); }, [stage, world, date, id]);

  // --- The ship, over the world he is at
  useEffect(() => {
    let gone = false, frame = 0, before = 0, fov = SEES; const sharp = createSharpness(window.devicePixelRatio), pace = createPace(); const calm = reduceMotionEnabled(), box = canvas.current;
    const size = () => it.current?.ship.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), sharp.ratio);
    const draw = (dt, by = dt) => {
      const { ship, about, people, walker, inside } = it.current, { me } = walker, { camera } = ship, { talk: with_, plays: may } = latest.current; if (may) inSteps(by, (one) => walker.step(one, held.current)); about.step(dt); people.step(dt, about.folk);
      if (with_) { const view = with_.id === VESPER ? { head: [with_.x, with_.y, with_.z] } : people.all.get(with_.id), [x, y, z] = view?.head || [with_.x, 1.5, with_.z], to = lookAt(me, { x, z, eyes: y + 0.07 }, 0.1); Object.assign(me, towards(me, to, calm ? 1 : 1 - Math.exp(-dt * 6))); } fov += ((with_ ? NEARER : SEES) - fov) * (calm ? 1 : 1 - Math.exp(-dt * 5));
      const { vesper } = ship, before_ = roomAt(inside, me.z).key === "bridge"; if (vesper) { vesper.looks(before_ ? me : null); vesper.talks = latest.current.says || with_?.id === VESPER ? 1 : 0; } if (vesper && before_ && !with_) tells.current?.();
      ship.outside.go(dt); const up = Math.cos(me.up); camera.fov = fov; camera.position.set(me.x, me.y + EYE, me.z); camera.lookAt(me.x + Math.sin(me.turn) * up, camera.position.y + Math.sin(me.up), me.z - Math.cos(me.turn) * up); camera.updateProjectionMatrix(); ship.render(dt);
      const next = with_ ? null : facing(me, [...about.folk.filter((one) => people.all.has(one.id)), ...(vesper ? it.current.computer : [])]); setNear((had) => (had === next ? had : next));
    };
    const gives = givesWay(); const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); if (gives(now)) return; const real = (now - before) / 1000, by = pace(real); before = now; if (latest.current.mode !== "in" || !(latest.current.plays || latest.current.talk)) return;
      // (On a slow graphics card the picture is drawn with fewer points, until it goes smoothly: sharpness.js. Before it is drawn: a new size empties the canvas, and the screen would go black for a moment.)
      if (!isComing() && sharp.frame(real)) size();
      draw(Math.min(0.05, Math.max(0, real)), by);
    };
    (async () => {
      const { world: its, date: day } = today(), kind_ = ownShips(its).find((one) => one.id === id)?.kind, inside = kind_ ? insideFor(its, kind_) : null; if (!inside) { left.current.onEnd(); return; }
      // (On his way somewhere there is no world in the windows, only the stars.)
      const at = fliesRound(its, day), place = at || "earth", made = (await madeLists.load("people").catch(() => null)) || [];
      let round = await placeToFly({ place, date: day, bars: left.current.bars(place), marks: landingsOn(its, place, day), spot: at ? shipAt(its, day) : null, towns: place === "earth" ? await townsOf() : [], home: homeWorldOf(its, place, day)?.look || "", settled: settledFrom(its, place, day) }); await wait(30); if (gone) return;
      // (Where it stands on the ground, that is what the windows show. On the Earth that is its land alone; at a station over it he is in space.)
      const on = at && shipAt(its, day), home = place === "earth" && on?.landed && !himOn(its, day); if (place === "earth" && !home) round = { ...round, stands: null }; if (round.stands) await foundReady([flownShip(its)?.kind]); const stood = round.stands ? await groundRound({ place: round, craft: craftFor(its), city: (mark) => (home ? { city: null, near: "plain" } : hisCity(its, place, mark.key, day)), hour: hourNow, ports: () => portsOn(its, day), calm, stops: () => gone }).catch((error) => { console.warn("[aboard]", error); return null; }) : null; if (gone) return;
      const ship = await between(makeAboard({ canvas: box, place: round, stood, inside, between: !at })); if (gone) { ship.dispose(); return; } const up = upNow(inside, crewOf(its, id), day), [, second] = inside.rooms;
      ship.set({ runs: at ? 0 : 1 }); const her = (inside.things || []).find(({ what }) => what === VESPER);
      it.current = { ship, inside, made, computer: her ? [{ ...her, id: VESPER }] : [], about: createAbout(up, { inside }), people: createCrew({ scene: ship.scene, base: MAKER_BASE, inside }), walker: createWalker({ x: 0.1, z: second.from - 1, turn: 0, solid: ship.solid }) }; it.current.walker.stands(begins.current); size(); await ship.furnish(calm).catch((error) => console.warn("[aboard]", error)); if (gone) return;
      for (const one of up) { await bring(one, day); if (gone) return; } await ship.readied(); if (gone) return; draw(0); before = performance.now(); setStage("walk"); frame = requestAnimationFrame(turn);
    })().catch((error) => { console.warn("[aboard]", error); if (!gone) setStage("none"); });
    window.addEventListener("resize", size);
    return () => { gone = true; cancelAnimationFrame(frame); window.removeEventListener("resize", size); const its = it.current; it.current = null; its?.people.dispose(); its?.ship.dispose(); };
  }, [id, bring]);

  // --- Talking to somebody
  const speak = useCallback((one) => { if (one.id !== VESPER) it.current.about.speaks(one, it.current.walker.me); setNear(null); setTalk(one); }, []), hush = () => { if (talk?.id === VESPER) setReport([]); else if (talk && it.current) it.current.about.speaks(talk, null); setTalk(null); };
  // (Before anything else of the game hears them: its maps have keys of their own.)
  useEffect(() => {
    const onKey = (event) => {
      const { plays: may, near: one } = latest.current, does = KEYS[event.code]; if (event.type === "keyup") { if (does) held.current[does] = false; return; } if (!may || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      if (does) held.current[does] = true; else if (event.repeat) return; else if (event.code === "KeyE" && one) speak(one); else if (event.code === "KeyI") setThings(true); else return; event.preventDefault(); event.stopPropagation();
    };
    const onDown = (event) => { if (latest.current.plays && event.target === canvas.current && document.pointerLockElement !== canvas.current) lock(); };
    const onMove = (event) => { if (latest.current.plays && (document.pointerLockElement === canvas.current || event.buttons) && Math.abs(event.movementX) < 400 && Math.abs(event.movementY) < 400) it.current?.walker.look(event.movementX * 0.0022, -event.movementY * 0.0022); };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); window.addEventListener("blur", rest); document.addEventListener("mousedown", onDown); document.addEventListener("mousemove", onMove);
    return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); window.removeEventListener("blur", rest); document.removeEventListener("mousedown", onDown); document.removeEventListener("mousemove", onMove); };
  }, [lock, rest, speak]);
  const its = <span data-no-translate={kind === OWN_DESIGN ? undefined : ""}>{name}</span>;
  return createPortal(<section className="oh-walk oh-seat" data-mode={mode} data-stage={stage} data-coming={stage === "wait" ? "" : undefined} data-steers={plays ? "" : undefined} aria-label={`Aboard: ${name}`}>
    <canvas ref={canvas} />
    {stage === "wait" && <p className="oh-walk-word" role="status">Going aboard: {its}</p>}
    {stage === "none" && <p className="oh-walk-word" role="alert">Your ship can&apos;t be drawn: this browser gives the game no 3D.</p>}
    <div className="oh-walk-over" hidden={stage !== "walk" || mode !== "in"}>{near && plays && <TalkHint name={near.id === VESPER ? computerNamed(world) : crew.find((one) => one.id === near.id)?.name || ""} />}{says && plays && <p className="oh-aboard-says" role="status"><b data-no-translate="">{computerNamed(world)}</b> <span data-no-translate="">{says}.</span></p>}{free && plays && <p className="oh-walk-how">Hold the left mouse button and move to look round</p>}</div>
    <nav className="oh-walk-ways" hidden={mode !== "in" || Boolean(talk) || things}>{stage === "walk" && <button type="button" onClick={() => setThings(true)}>Your equipment <kbd>I</kbd></button>}{stage === "walk" ? <button type="button" onClick={() => setMode("pause")}>Pause <kbd>Esc</kbd></button> : <button type="button" onClick={() => left.current.onEnd()}>{stage === "wait" ? "Stay here" : "Leave"}</button>}</nav>
    {plays && <p className="oh-walk-keys"><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>Space</kbd> jump <kbd>M</kbd> map <kbd>Tab</kbd> menus</p>}
    {talk?.id === VESPER && <TalkToComputer ship={id} onClose={hush} />}
    {talk && talk.id !== VESPER && <TalkAboard id={talk.id} spot={spotOfRoom(roomAt(it.current.inside, talk.z).key)} onClose={hush} />}
    {things && <SavedThings onClose={() => setThings(false)} />}
  </section>, document.body);
}
