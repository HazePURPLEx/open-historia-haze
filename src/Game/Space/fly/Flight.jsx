/*! Open Historia — flying your own ship: the whole screen round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Keys, the pointer and what is written over the picture that scene.js draws. Flying about passes no time. Going to another world does (Game/AI/spaceSkip.js flyToWorld): its days
// are worked out behind the light of the way, and the next world comes out of it, so there is nothing to wait for on a screen of its own. Nothing here makes a request
// but coming home, which is the ordinary skip the Earth catches up with. On any world but the Earth he flies down to the ground himself, lands and gets out (land/inGame.js).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { JSON_URLS, readJson } from "../../../runtime/assets.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { spaceSound } from "../../../runtime/spaceSound.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { designOf } from "../../../runtime/space/age/design.js";
import { fliesRound, flownShip, OWN_DESIGN, shipNamed, waysToFly, withLanding } from "../../../runtime/space/age/pilot.js";
import { stoppedOf } from "../../../runtime/space/age/stopped.js";
import { moonOf } from "../../../runtime/space/places.js";
import { useEscape } from "../../GameUI/useEscape.js";
import { pressSpaceTime } from "../spaceTimePress.js";
import { daySaid } from "../spaceView.js";
import { YearsGoing } from "../YearsGoing.jsx";
import { hisCity } from "../land/hisCity.js";
import { createDown } from "../land/inGame.js";
import { drawDown, farSaid, quickSaid, saidDown } from "../land/over.js";
import { craftOfDesign } from "./design.js";
import { landingsOn } from "./marks.js";
import { placeToFly } from "./places.js";
import { craftOf, createFly } from "./scene.js";
import "./flight.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost", Space: "jump" }, GOLD = "#dba94c", RED = "#ff7a5c", INK = "#f4f1ea", number = new Intl.NumberFormat("en-GB");
// The light of the way lies over everything for at least so long, and he comes down over so many milliseconds.
const LEAST = 2.6, DOWN = 750;
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), when: { date: String(game?.gameDate ?? "").slice(0, 10), round: Number(game?.round) || 0 } }; };
// The Earth's towns, for its lights at night: only where each is and how many live there is kept, of a large file.
let towns = null;
const townsOf = () => (towns ||= readJson(JSON_URLS.citiesGeojson, { defaultValue: null, clone: false }).then((all) => (all?.features || []).filter((one) => one?.geometry?.type === "Point").map(({ geometry: { coordinates: [lng, lat] }, properties }) => [Number(lng), Number(lat), Number(properties?.population) || 0])).catch(() => { towns = null; return []; }));
const wait = (ms) => new Promise((done) => { window.setTimeout(done, ms); });

// `said`: useSpaceSaid; `go`: the map's own way of going somewhere; `bars(place)`: how green a world is; `onEnd()`: back to the map.
export default function Flight({ said, go, bars, onEnd }) {
  const [start] = useState(today), [stage, setStage] = useState("wait"), [list, setList] = useState(false), [pick, setPick] = useState(""), [talk, setTalk] = useState(""), [land, setLand] = useState(null), [at, setAt] = useState(() => fliesRound(start.world, start.when.date)), [bound, setBound] = useState(""), [below, setBelow] = useState(null);
  const canvas = useRef(null), over = useRef(null), speed = useRef(null), low = useRef(null), fly = useRef(null), ground = useRef(null), latest = useRef({}), held = useRef({}), pointer = useRef({ x: 0, y: 0 }), trip = useRef(null), begun = useRef(0);
  useEffect(() => { latest.current = { stage, list, land, below, said, go, bars, onEnd }; });

  // Out of the ship, and back to the map: over the world he has flown to.
  const out = useCallback(() => { const { world, when } = today(), place = fliesRound(world, when.date); latest.current.onEnd(); const stood = ground.current?.where()?.key; if (place) latest.current.go(stood && colonyBy(world, stood) ? { colony: stood } : { place: place === "earth" ? "orbit" : place }); }, []);

  // --- Where he comes to, made ready
  const placed = useCallback(async (place, now) => placeToFly({ place, bars: latest.current.bars(place), marks: landingsOn(now.world, place, now.when.date), over: himOn(now.world, now.when.date)?.at || "", towns: place === "earth" ? await townsOf() : [] }), []);
  // --- To another world. `place`: where to, or "" to go on with the way he is on already.
  const leave = useCallback(async (place, name) => {
    held.current = {}; setList(false); setPick(""); setTalk(""); setLand(null); setBelow(null); setBound(name); setStage("trip"); begun.current = performance.now();
    await new Promise((covered) => { trip.current = covered; });
    const before = today();
    if (place === "earth") {
      const { stopped, up } = { stopped: stoppedOf(before.world), up: himOn(before.world, before.when.date) };
      if (stopped || up) { const problem = (!stopped && (await pressSpaceTime({ what: "stop", from: "space" }))) || (await pressSpaceTime({ what: "home" })); if (!problem) { latest.current.onEnd(); return; } setTalk(problem); }
    } else { const problem = await pressSpaceTime({ what: "fly", place, from: "space" }).catch((caught) => String(caught?.message || caught)); if (problem) setTalk(problem); }
    const now = today(), next = fliesRound(now.world, now.when.date);
    // (Something up there needs him before he is there: the days stop for it, as they do in any skip of space.)
    if (!next) { setStage("held"); return; }
    try { const made = await placed(next, now); await wait(Math.max(0, LEAST * 1000 - (performance.now() - begun.current))); if (!fly.current) return; const dressed = ground.current.dress(made); await fly.current.arrive(made); ground.current.arrive(fly.current, ground.current.craft, dressed); setAt(next); setStage("fly"); } catch (error) { console.warn("[flight]", error); latest.current.onEnd(); }
  }, [placed]);

  // --- Down on the ground of a world he has flown to himself: that he is there now is kept as he lands. (On open ground he is on the world, at none of his places.)
  const landedAt = useCallback(({ key }) => {
    const { world, when } = today(), place = fliesRound(world, when.date); if (!place || place === "earth") return;
    void latest.current.said.write((was) => withLanding(was, key || place, when), () => {}, { stay: true });
  }, []);
  const press = useCallback(() => {
    const does = ground.current?.press(); if (does === "out") Promise.resolve(canvas.current?.requestPointerLock?.()).catch(() => {}); else if (does === "in" && document.pointerLockElement) document.exitPointerLock();
  }, []);
  // --- Down, to where he can land: over the Earth, and at his stations
  const down = useCallback(async (to) => {
    if (!to || latest.current.stage !== "fly") return; const { world, when } = today(); held.current = {}; setList(false);
    if (!to.key && stoppedOf(world)) { void leave("earth", "the Earth"); return; }
    setStage("down"); await wait(reduceMotionEnabled() ? 0 : DOWN); let landed = false;
    await latest.current.said.write((was) => withLanding(was, to.key, when), () => { landed = true; }, { stay: true });
    if (!landed) { setStage("fly"); setTalk("You can't land there now."); return; }
    const place = fliesRound(world, when.date); latest.current.onEnd();
    latest.current.go(place === "earth" ? { place: "orbit" } : to.key === place ? { place, spot: to.land, level: to.land ? 0 : 1 } : { colony: to.key });
  }, [leave]);

  // --- The picture
  useEffect(() => {
    const sounds = spaceSound().flight(), hear = (one, where) => (one.kind === "shot" ? sounds.shot(one.what, where) : sounds[one.kind](where)); spaceSound().hole(0); // (The map he comes from may be by a black hole.)
    let gone = false, away = false, frame = 0, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, stood = "", seen = null; const pen = over.current.getContext("2d");
    const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.current?.size(w, h, ratio); ground.current?.size(w, h, ratio); over.current.width = w * dots; over.current.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
    // Down there: what is over the picture, and what E does. (React only hears of it when the words are others.)
    const below = (told, steers) => {
      const down = ground.current, { hint, does } = saidDown(told), key = [told.mode, told.stage, hint, does].join("|"); if (steers) drawDown(pen, told, pointer.current, { name: down.mark.name, homes: down.homes }); else pen.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (key !== stood) { const was = stood.split("|"); stood = key; setBelow({ mode: told.mode, stage: told.stage, hint, does }); setLand(null); if (told.mode === "ship" && told.stage === "landed" && was[1] !== "landed") landedAt(down.where()); }
      if (low.current) low.current.hidden = true; if (speed.current) speed.current.textContent = told.mode === "ship" && told.stage === "air" ? `${quickSaid(told.speed)} a second · ${farSaid(told.high)} up` : "";
    };
    const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)), { stage: is, list: open } = latest.current; before = now;
      if (is === "trip" || is === "held") { pen.clearRect(0, 0, window.innerWidth, window.innerHeight); if (fly.current.trip(dt) >= 1 && trip.current) { const covered = trip.current; trip.current = null; covered(); } }
      // (With the list open he lets go of everything, and the ship comes to rest.)
      else { const steers = is === "fly" && !open, told = ground.current.frame(dt, steers ? held.current : is === "down" ? { ahead: true } : {}, steers ? pointer.current : { x: 0, y: is === "down" ? -0.5 : 0 }); seen = told; if (told.down) { below(told, steers); } else { if (stood !== "") { stood = ""; setBelow(null); } if (told.lost !== undefined && low.current) low.current.textContent = told.lost ? "You have a new ship" : told.open ? "Point your ship at the ground to go down" : "Too low to go further down"; if (steers && told.clear) draw(pen, told, pointer.current, fly.current.state); else pen.clearRect(0, 0, window.innerWidth, window.innerHeight); if (speed.current) speed.current.textContent = `Speed ${number.format(Math.round(told.speed))} km a second · ${number.format(Math.round(told.high / 10) * 10)} km above ${told.over}`; if (low.current) low.current.hidden = !(told.low || told.lost) || (Boolean(told.land) && !told.open); if (is === "fly") setLand((had) => (had?.key === (told.open && !told.land?.dock ? undefined : told.land?.key) ? had : told.land && (!told.open || told.land.dock) ? { key: told.land.key, name: told.land.name, land: told.land.land } : null)); } }
      // (Still as he goes down, where something needs him, and while he is in another window.)
      if (away || is === "held" || is === "down") sounds.stop(); else { const { ship, burn, beam } = fly.current.state, { landing } = ground.current; if (!seen?.down) sounds.set({ ship, burn, beam: Boolean(beam), way: is === "trip" }); else if (landing.mode === "ship" && landing.state.stage !== "landed" && !seen.lost) sounds.set({ ship, burn: landing.state.burn, beam: seen.beam, way: false }); else sounds.stop(); }
      // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.
      if (real < 0.5 && is === "fly" && !ground.current.busy) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
    };
    (async () => {
      const now = today(), way = fliesRound(now.world, now.when.date), him = himOn(now.world, now.when.date), ship = flownShip(now.world);
      // (On his way somewhere already: he comes in under the light of it, and goes on.)
      const made = await placed(way || "earth", now); if (gone) return;
      const craft = ship.kind === OWN_DESIGN ? craftOfDesign(designOf(now.world), now.world) : craftOf(ship.kind), calm = reduceMotionEnabled();
      const down = createDown({ canvas: canvas.current, calm, hear, city: (mark) => { const { world, when: { date } } = today(), place = fliesRound(world, date); return hisCity(world, place, mark.key, date, latest.current.bars(place)); } }), dressed = down.dress(made); down.craft = craft; ground.current = down;
      fly.current = createFly(canvas.current, { place: made, calm, craft, under: !way, hear }); down.arrive(fly.current, craft, dressed); size(); fly.current.begin(); before = performance.now(); frame = requestAnimationFrame(turn);
      if (way) setStage("fly"); else void leave("", him?.to || "");
    })().catch((error) => { console.warn("[flight]", error); if (!gone) setStage("none"); });
    const letGo = () => { held.current = {}; away = true; }, back = () => { away = false; }, onMove = (event) => { const { movementX: right, movementY: up } = event, foot = ground.current?.on && ground.current.landing.mode === "foot", small = Math.abs(right) < 400 && Math.abs(up) < 400; if (foot) { if (small && document.pointerLockElement) ground.current.look(right * 0.0022, -up * 0.0022); return; } if (held.current.eyes) { if (small) { const { eyes } = held.current; eyes.right += right * 0.0035; eyes.up = Math.max(-1.35, Math.min(1.35, eyes.up - up * 0.0035)); } return; } if (document.pointerLockElement) return; pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: 1 - (event.clientY / window.innerHeight) * 2 }; }, onOut = () => { pointer.current = { x: 0, y: 0 }; };
    window.addEventListener("resize", size); window.addEventListener("blur", letGo); window.addEventListener("focus", back); window.addEventListener("pointermove", onMove); document.documentElement.addEventListener("pointerleave", onOut);
    const onUp = (event) => { if (event.button === 0) held.current.fire = false; if (event.button === 2 && held.current.eyes) { held.current.eyes = null; onMove(event); } }; window.addEventListener("mouseup", onUp);
    return () => { gone = true; cancelAnimationFrame(frame); sounds.stop(); if (document.pointerLockElement) document.exitPointerLock(); ground.current?.dispose(); ground.current = null; fly.current?.dispose(); fly.current = null; window.removeEventListener("resize", size); window.removeEventListener("blur", letGo); window.removeEventListener("focus", back); window.removeEventListener("pointermove", onMove); window.removeEventListener("mouseup", onUp); document.documentElement.removeEventListener("pointerleave", onOut); };
  }, [landedAt, leave, placed]);

  // (Before anything else of the game hears them: its maps have keys of their own.)
  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target?.tagName)) return; const { stage: is, list: open, land: to } = latest.current, does = KEYS[event.code];
      if (event.type === "keyup") { if (does) held.current[does] = false; return; }
      if (does) { if (is === "fly" && !open) held.current[does] = true; event.preventDefault(); event.stopPropagation(); }
      else if (event.code === "KeyM" && is === "fly" && !event.repeat && !ground.current?.on) { event.stopPropagation(); held.current = {}; setList(!open); }
      else if (event.code === "KeyE" && is === "fly" && !open && !event.repeat && (to || ground.current?.on)) { event.stopPropagation(); if (ground.current?.on) press(); else void down(to); }
    };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); };
  }, [down, press]);
  useEscape(() => { if (list) setList(false); else if (stage === "fly" || stage === "none" || stage === "wait" || stage === "held") out(); });

  const now = today(), ship = shipNamed(now.world, flownShip(now.world)?.kind), own = ship?.key === OWN_DESIGN, flying = stage === "fly";
  return createPortal(<section className="oh-flight" data-stage={stage} data-steers={flying && !list ? "" : undefined} data-stands={below && below.stage !== "air" && below.mode === "ship" ? "" : undefined} aria-label={ship && !own ? `Flying the ${ship.name}` : "Flying your ship"}>
    <canvas ref={canvas} onContextMenu={(event) => event.preventDefault()} onMouseDown={(event) => { if (!flying || list) return; const foot = below?.mode === "foot"; if (event.button === 0) { if (!foot) held.current.fire = true; else if (!document.pointerLockElement) Promise.resolve(canvas.current.requestPointerLock?.()).catch(() => {}); } else if (event.button === 2 && !foot) { held.current.eyes = { right: 0, up: 0 }; pointer.current = { x: 0, y: 0 }; } }} /><canvas ref={over} className="oh-flight-over" aria-hidden="true" />
    <i className="oh-flight-veil" aria-hidden="true" />
    {stage === "wait" && <p className="oh-flight-word" role="status">Getting your ship ready</p>}
    {stage === "none" && <p className="oh-flight-word" role="alert">Your ship can&apos;t be drawn: this browser gives the game no 3D.</p>}
    {stage === "trip" && <div className="oh-flight-trip"><p role="status">{bound ? <>On the way to <span data-no-translate="">{bound}</span></> : "On the way"}</p><YearsGoing small /></div>}
    {stage === "held" && <div className="oh-flight-ask" role="alertdialog" aria-label="Something needs you"><p>Something up here needs you before you are there. Answer it on the card, then press Fly on.</p><button type="button" className="oh-space-go" onClick={() => { onEnd(); go({ level: 2, star: "sun" }); }}>See what it is</button></div>}
    {flying && <p className="oh-flight-speed"><b data-no-translate={own ? undefined : ""}>{ship?.name}</b><span ref={speed} /></p>}
    {flying && <p className="oh-flight-low" ref={low} hidden>Too low to go further down</p>}
    <nav className="oh-flight-ways">{flying && !below && <button type="button" aria-expanded={list} onClick={() => { held.current = {}; setList(!list); }}>Where to <kbd>M</kbd></button>}{flying && land && <button type="button" data-gold="" onClick={() => void down(land)}>Land at <span data-no-translate="">{land.name}</span> <kbd>E</kbd></button>}{!["trip", "down"].includes(stage) && <button type="button" onClick={out}>Leave the ship <kbd>Esc</kbd></button>}</nav>
    {flying && below && (below.hint || below.does) && <div className="oh-flight-does">{below.hint && <p role="status">{below.hint}</p>}{below.does && <button type="button" onClick={press}>{below.does} <kbd>E</kbd></button>}</div>}
    {flying && !list && (!below || below.stage === "air" || below.mode === "foot") && <p className="oh-flight-keys">{below?.mode === "foot" ? <><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>Space</kbd> jump <span>The mouse looks round</span></> : <><kbd>W</kbd> forward <kbd>S</kbd> back <kbd>A</kbd> <kbd>D</kbd> sideways <kbd>Shift</kbd> faster <span>The mouse steers, its left button shoots. Hold the right one to look and shoot any way</span></>}</p>}
    {talk && flying && <p className="oh-flight-talk" role="alert">{talk}</p>}
    {list && flying && <Ways world={now.world} when={now.when} at={at} pick={pick} onPick={setPick} onGo={leave} onClose={() => setList(false)} />}
  </section>, document.body);
}

// The worlds he can go to from here, with the day he would be there.
function Ways({ world, when, pick, onPick, onGo, onClose }) {
  const { date } = when, rows = useMemo(() => waysToFly(world, date).filter((one) => !one.here), [world, date]), one = rows.find(({ place }) => place === pick), stopped = Boolean(stoppedOf(world)), up = himOn(world, date);
  const named = (row) => (row.place === "earth" ? "The Earth" : row.place === "ceres" ? "The asteroids, at Ceres" : moonOf(row.place) ? `${row.name}, by its moon ${moonOf(row.place)}` : row.name);
  return <aside className="oh-flight-list" aria-label="Where to">
    <h2>Where to</h2>
    <div>{rows.map((row) => <button type="button" key={row.place} aria-pressed={pick === row.place} disabled={Boolean(row.problem)} onClick={() => onPick(row.place)}><span>{named(row)}</span><em data-no-translate="">{row.problem || (row.arrives === date ? "Today" : daySaid(row.arrives))}</em></button>)}</div>
    {one && <>
      {one.leaves > date && <p>The way opens on <b data-no-translate="">{daySaid(one.leaves)}</b>. Your ship waits up here till then.</p>}
      <p>{one.place === "earth" ? (stopped || up ? "The Earth catches up with everything it missed, in one skip." : "") : stopped || up ? "Only space moves on. The Earth is stopped till you go home." : "The Earth stops as you leave it, and catches up when you come home."}</p>
      <button type="button" className="oh-flight-go" onClick={() => void onGo(one.place, one.name === "The Earth" ? "the Earth" : one.name)}>{one.place === "earth" ? "Go home" : "Go"}</button>
    </>}
    <button type="button" className="oh-flight-quiet" onClick={onClose}>Stay here</button>
  </aside>;
}

// What is marked over the picture: where he aims, the drones, what he can land at, and the way to what he can't see.
const arrow = (pen, [x, y], said, tint) => { const w = window.innerWidth, h = window.innerHeight, far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, k = Math.min((w / 2 - 60) / Math.abs(dx || 1e-6), (h / 2 - 130) / Math.abs(dy || 1e-6)), px = w / 2 + dx * k, py = h / 2 + dy * k; pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); pen.fillText(said, px - dx * 26, py - dy * 22 + 5); };
const draw = (pen, { marks, places, home, over: above, ready }, pointer, state) => {
  const w = window.innerWidth, h = window.innerHeight, large = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; pen.clearRect(0, 0, w, h); pen.font = `600 ${Math.round(large * 0.9)}px Figtree, system-ui, sans-serif`; pen.textAlign = "center"; pen.shadowColor = "rgb(0 0 0 / 80%)"; pen.shadowBlur = 4; let seen = false;
  for (const one of marks) {
    if (!one.front || one.hidden) continue; const r = Math.max(9, one.wide * 1.15), on = one.x > 0 && one.x < w && one.y > 0 && one.y < h; if (one.kind === "drone" && on) seen = true;
    pen.strokeStyle = one.aimed ? GOLD : RED; pen.lineWidth = one.aimed ? 2 : 1.25; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.45); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.45, one.y + b * r); } pen.stroke();
    if (one.kind === "drone" || one.aimed) { pen.fillStyle = one.aimed ? GOLD : RED; pen.fillText(`${number.format(Math.round(one.far / 10) * 10)} km`, one.x, one.y + r + 18); }
  }
  let there = false;
  for (const one of places) { if (!one.front || one.hidden || one.x < 0 || one.x > w || one.y < 0 || one.y > h) continue; there = true; pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(one.x, one.y - 8); pen.lineTo(one.x + 8, one.y); pen.lineTo(one.x, one.y + 8); pen.lineTo(one.x - 8, one.y); pen.closePath(); pen.stroke(); pen.fillStyle = INK; pen.fillText(one.name, one.x, one.y - 32); pen.fillStyle = GOLD; pen.fillText(`${number.format(Math.round(one.far / 10) * 10)} km`, one.x, one.y - 15); }
  const near = marks.filter((one) => one.kind === "drone").sort((a, b) => a.far - b.far)[0]; if (!seen && near) arrow(pen, near.to, "Drone", RED); if (!home.seen) arrow(pen, home.to, above.replace(/^the /, "The "), INK); else if (!there && places[0]) arrow(pen, places[0].to, places[0].name, GOLD);
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, on = marks.some((one) => one.aimed && one.front && !one.hidden); pen.shadowBlur = 0; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; ring(); pen.strokeStyle = on ? GOLD : INK; pen.lineWidth = 1.75; ring(); pen.fillStyle = on ? GOLD : INK; pen.beginPath(); pen.arc(x, y, 1.75, 0, Math.PI * 2); pen.fill();
  // (The big gun takes a second to load again: the ring round the pointer fills as it does.)
  if (state.row.shot.kind === "slug" && ready < 1) { pen.strokeStyle = "#8fbfff"; pen.lineWidth = 3; pen.beginPath(); pen.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + ready * Math.PI * 2); pen.stroke(); }
};
