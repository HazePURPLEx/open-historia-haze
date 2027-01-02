/*! Open Historia — the page to walk through the Liss' city and do everything there, with a made-up save © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. build.mjs makes a folder of files out of it. Nothing done here goes anywhere: the save lives as long as the page does.
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../src/Game/GameUI/window/window.css";
import "../../../src/Game/GameUI/window/rows.css";
import "../../../src/Game/GameUI/power/power.css";
import "../../../src/Game/Space/space.css";
import "../../../src/Game/Space/walk/walk.css";
import "../../../src/Game/Space/stations/station.css";
import Sea from "../../../src/Game/Space/boat/Sea.jsx";
import { lissCrowd } from "../../../src/Game/Space/made/doings/liss/city.js";
import { ownClock } from "../../../src/Game/Space/made/doings/ownClock.js";
import people from "../../../src/Game/Space/made/crowd/peoples/liss.js";
import { withPrison } from "../../../src/runtime/space/age/prison.js";
import { prisonCrowd } from "../../../src/Game/Space/made/doings/liss/prison.js";
import { jobsPart } from "../../../src/runtime/space/age/jobs.js";
import { Measure } from "./measure.jsx";
import { residents } from "../made-worlds/residents.js";
import { addGameDays } from "../../../src/runtime/gameDates.js";
import { game } from "../trade/routes.mjs";

const DAY = "2040-02-01", ask = new URLSearchParams(location.search), base = new URL("./", location.href).href, station = { id: "st-liss", name: "Celestial Ring" }, player = "Alex Carter";
const parts = ["dock", "market", "jobs"].map((kind) => ({ kind, since: "2039-01-01" })), first = game(Number(ask.get("credits") ?? 1500000)); first.hisSpace.on = first.hisSpace.age.on = DAY;
first.hisSpace.age.stations = first.hisSpace.age.stations.map((one) => (one.place === "moon" ? { ...one, id: station.id, name: station.name, owner: "liss", parts } : { ...one, name: { earth: "Earth Port", mars: "Mars Station", venus: "Venus Station", ceres: "Ceres Station", jupiter: "Jupiter Station", saturn: "Saturn Station", neptune: "Neptune Station" }[one.place] }));
// (What he brought along, so that the law can be tried at once; the weapons of the Liss are in their shop.)
first.character = { ...first.character, possessions: [...(first.character?.possessions || []), ...[["pistol", "Pistol", "holster"], ["rifle", "Rifle", "back"], ["coil", "Coil rifle", "back"], ["launcher", "Rocket launcher", "back"]].map(([arm, name, place]) => ({ id: `own-${arm}`, name, category: "Weapons", arm, quantity: 1, carried: true, place: "pockets", slot: place }))] };
// (`?powers`: with the four powers on foot, each known by what it does.)
if (ask.has("powers")) first.character.powers = [["Lightning", "leaps"], ["Shield", "bubble"], ["Slow Time", "slows"], ["Null-Gravity Aura", "floats"]].map(([name, space]) => ({ name, space, does: name, settings: "Off, On", setting: "On" }));
if (ask.get("place") === "liss-prison") Object.assign(first, withPrison({ ...first, character: { ...first.character, possessions: first.character.possessions.filter(({ arm }) => !arm) } }, "liss", { years: 25, killed: 1, arms: first.character.possessions.filter(({ arm }) => arm) }, { date: DAY }).world);
const start = jobsPart.onDay(first, DAY, { player }).world; // (The work of the month on its board, as the game writes it.)
const folk = ({ made }) => residents(made, base, people.dressed)(), from = { x: 4, z: -44, turn: 0, up: 0.02 };
// (The time of day he wants to see it at: the city is made for one, so the page begins again for another.)
const HOURS = { night: ["By night", 21, "by night"], dusk: ["At dusk", 18.2, "at dusk"], day: ["By day", 12, "by day"] }, said_ = location.hash.slice(1), hour = ask.get("hour") || (HOURS[said_] ? said_ : "night"), begins = (at) => { if (at === hour) return; location.hash = at; location.reload(); };
// (The light goes on from there with the clock. Played by a script it stands, unless `goes` is asked for.)
const clock = ownClock(Number(ask.get("clock") ?? HOURS[hour][1])), clocked = !ask.has("still") || ask.has("goes") ? { clock: clock.hour, onBusy: clock.stands } : {}, options = { moves: true, get clock() { return clocked.clock ? clock.hour() : Number(ask.get("clock") ?? HOURS[hour][1]); }, graphics: ask.get("graphics") || "high", start: ask.has("at") ? { x: Number(ask.get("at").split(",")[0]), z: Number(ask.get("at").split(",")[1]), turn: Number(ask.get("at").split(",")[2] || 0) } : from, worker: () => new Worker(`${base}landWorker.js`, { type: "module" }), base, many: Number(ask.get("many") ?? 750), folk, crowd: lissCrowd({ file: (name) => fetch(`${base}space-age/made/${name}`).then((got) => got.arrayBuffer()), residents: ask.has("light") ? null : (made, dressed) => residents(made, base, dressed)() }) };
// (The other islands have no people yet; only the city has.)
const crossing = { worker: () => new Worker(`${base}crossingWorker.js`, { type: "module" }), land: `${base}landWorker.js` }, plain = { ...options }; for (const key of ["start", "folk", "crowd", "many"]) delete plain[key]; const HOUR = { capital: { ...options, crossing }, isle: { ...plain, crossing }, prison: { ...plain, many: 60, crowd: prisonCrowd({ file: (name) => fetch(`${base}space-age/made/${name}`).then((got) => got.arrayBuffer()), residents: ask.has("light") ? null : (made, dressed) => residents(made, base, dressed)() }) } }; for (const one of Object.values(HOUR)) Object.defineProperty(one, "clock", { get: () => options.clock, enumerable: true }); const optionsFor = (key) => (key === "capital" ? HOUR.capital : key === "liss-prison" ? HOUR.prison : HOUR.isle);
// Played by a script (`?still`): pictures are made only when it asks, and time goes as it says.
if (ask.has("still")) { let clock_ = performance.now(), real_ = clock_, waiting = []; const true_ = performance.now.bind(performance); performance.now = () => { const now = true_(); if (!window.walk) clock_ += now - real_; real_ = now; return clock_; }; const real = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (go) => { if (!window.walk) return real(go); waiting.push(go); return waiting.length; }; window.cancelAnimationFrame = () => {}; window.pump = (ms = 33) => { clock_ += ms; const now = waiting; waiting = []; for (const go of now) go(clock_); return now.length; };
  // (Everybody of this people once, so that build.mjs sees which files they are made of.)
  window.everybody = async () => { const all = await folk({ made: window.walk.made }), rows = window.walk.crowd.pack.looks.map(people.body).filter(Boolean); await all.fill(rows.map((row, n) => ({ ...row, x: 400 + n, z: 400, turn: 0, stays: true }))); return rows.length; }; }
// (The scripts that play the page read it there.)
const keeps = (to) => { window.world = to; };
function Page() {
  const [world, setWorld] = useState(start), [when, setWhen] = useState({ date: DAY, round: 1 }), [error, setError] = useState(""), [stage, setStage] = useState("first"), [ready, setReady] = useState(false), [does] = useState(() => ({ clear: () => setError(""), write: async (change) => { const got = change(window.world); if (got.problem) setError(got.problem); else { setError(""); keeps(got.world); setWorld(got.world); } } })), said = React.useMemo(() => ({ busy: false, error, ...does }), [error, does]); keeps(world);
  return <>{stage !== "up" && <Sea {...{ first: ask.get("place") || "capital", options: optionsFor, world, player, when, said, station, ...clocked }} still={ask.has("still")} onUp={() => setStage("up")} onDays={(days) => setWhen((was) => ({ ...was, date: addGameDays(was.date, days) }))} onReady={(walk) => { window.walk = walk; window.all = true; setReady(true); }} />}{stage === "walk" && !ask.has("still") && <Measure walk={window.walk} />}
    {(stage === "first" || stage === "up") && !ask.has("still") && <section className="first" data-ready={ready || undefined}><article><h1>The city of the Liss, {HOURS[hour][2]}</h1>{stage === "up" ? <><p>You are back up at the station. In the game you would walk on there.</p><button type="button" onClick={() => location.reload()}>Beam down again</button></> : <><p className="hours" role="group" aria-label="Time of day">{Object.entries(HOURS).map(([id, [name]]) => <button type="button" key={id} aria-pressed={id === hour} onClick={() => begins(id)}>{name}</button>)}</p><p>Walk with W A S D, run with Shift, look with the mouse. E does what the line at the bottom says. C opens the city map: pick a place and lights on the ground lead you there.</p><p>You have a pistol, a rifle, a coil rifle and a rocket launcher with you, 1 to 4 draw and put them away. More are in the weapon shop. I opens your equipment.</p><p>At the top left you see how fast it runs. F2 to F5 leave parts out one at a time, F6 changes the graphics, and F7 puts it away.</p><p>You have {Math.round(world.hisSpace.age.credits)} credits of play money. Turn your sound on for the dance club.</p><button type="button" disabled={!ready} onClick={() => { window.walk?.music.start(); setStage("walk"); }}>{ready ? "Walk into the city" : "The city is being built"}</button></>}</article></section>}</>;
}
// (`?ahead`: as in the game, where he comes from his flight: the ring's shapes are there, and the people were opened meanwhile.)
if (ask.has("ahead")) { const { peopleAhead } = await import("../../../src/Game/Space/made/join/aheadIn.js"), { cityUnder } = await import("../../../src/Game/Space/made/join/cities.js"); await peopleAhead(cityUnder({ owner: "other:liss", place: "p:r165-3:3" }, true), { base, assets: `${base}scene-maker/assets/` }); await (await import("../../../src/Game/Space/made/planet/ring/ring.js")).shapesReady(); window.opened = Math.round(performance.now()); }
// (`?early`: the whole city is made beside a flight, as in the game: join/cityAhead.js. Nothing is shown; `window.early` has how long each picture of that flight took, and `window.hurries` ends the flight.)
if (ask.has("early")) { const [{ cityAhead, hurriesCity, takesCity }, { cityUnder }, { craftFor }, { fetchPlace }] = await Promise.all([import("../../../src/Game/Space/made/join/cityAhead.js"), import("../../../src/Game/Space/made/join/cities.js"), import("../../../src/Game/Space/fly/craft.js"), import("../../../src/Game/Space/made/planet/list.js")]), now = () => ({ world: start, when: { date: DAY, round: 1 } }), early = window.early = { began: performance.now(), took: [] }; let was = early.began;
  const flies = (at) => { early.took.push([Math.round(at - early.began), Math.round(at - was)]); was = at; if (!early.over) requestAnimationFrame(flies); }; requestAnimationFrame(flies); window.hurries = () => { early.hurried = performance.now() - early.began; hurriesCity(); };
  await cityAhead(cityUnder({ owner: "other:liss", place: "p:r165-3:3" }, true), now); early.over = performance.now() - early.began; const got = takesCity((await fetchPlace("capital")).default, { comes: craftFor(start), ...now() }); early.walk = got?.walk; early.canvas = got?.canvas; }
else createRoot(document.getElementById("root")).render(<Page />);
