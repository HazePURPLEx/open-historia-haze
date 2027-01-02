/*! Open Historia — the page to walk through Ismere, the Liss' town under glass, with a made-up save © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. build.mjs makes a folder of files out of it. The town is made for one time of day, so it is made anew when he goes down again.
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../../src/Game/GameUI/window/window.css";
import "../../../../src/Game/GameUI/window/rows.css";
import "../../../../src/Game/GameUI/power/power.css";
import "../../../../src/Game/Space/space.css";
import "../../../../src/Game/Space/walk/walk.css";
import "../../../../src/Game/Space/stations/station.css";
import CityWalk from "../../../../src/Game/Space/made/doings/CityWalk.jsx";
import city, { ismereCrowd } from "../../../../src/Game/Space/made/doings/liss/ismere.js";
import people from "../../../../src/Game/Space/made/street/folk.js";
import { Measure } from "../../city-life/measure.jsx";
import { residents } from "../../made-worlds/residents.js";
import { game } from "../../trade/routes.mjs";

const DAY = "2040-02-01", ask = new URLSearchParams(location.search), base = new URL("./", location.href).href, station = { id: "st-liss", name: "Celestial Ring" }, player = "Alex Carter", still = ask.has("still"), start = game(400), when = { date: DAY, round: 1 }, HOURS = { day: ["By day", 12], dusk: ["At dusk", 19], night: ["By night", 23] };
start.hisSpace.on = start.hisSpace.age.on = DAY;
const optionsFor = (hour) => ({ hour, clock: HOURS[hour][1], graphics: ask.get("graphics") || "high", worker: () => new Worker(`${base}landWorker.js`, { type: "module" }), base, many: Number(ask.get("many") ?? 240), crowd: ismereCrowd({ file: (name) => fetch(`${base}space-age/made/${name}`).then((got) => got.arrayBuffer()), residents: ask.has("light") ? null : (made, dressed) => residents(made, base, dressed)() }) });
// Played by a script (`?still`): pictures are made only when it asks, and time goes as it says.
if (still) { let clock_ = performance.now(), waiting = []; const true_ = performance.now.bind(performance); performance.now = () => (window.walk ? clock_ : true_()); const real = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (go) => { if (!window.walk) return real(go); waiting.push(go); return waiting.length; }; window.cancelAnimationFrame = () => {}; window.pump = (ms = 33) => { clock_ += ms; const now = waiting; waiting = []; for (const go of now) go(clock_); return now.length; };
  // (Everybody of this people once, so that collect.mjs sees which files they are made of.)
  window.everybody = async () => { const { made, crowd } = window.walk, all = await residents(made, base, people.dressed)(), rows = crowd.pack.looks.map(people.body).filter(Boolean); await all.fill(rows.map((row, n) => ({ ...row, x: 400 + n, z: 400, turn: 0, stays: true }))); return rows.length; }; }

function Page() {
  const [hour, setHour] = useState(HOURS[ask.get("hour")] ? ask.get("hour") : "dusk"), [there, setThere] = useState(still), [world, setWorld] = useState(start), [error, setError] = useState(""), [walks, setWalks] = useState(false);
  const said = { busy: false, error, clear: () => setError(""), write: async (change) => { const got = change(world); if (got.problem) setError(got.problem); else setWorld(got.world); } };
  if (there) return <><CityWalk {...{ city, options: optionsFor(hour), world, player, when, said, station }} still={still} onUp={() => { window.walk = null; setWalks(false); setThere(false); }} onReady={(walk) => { window.walk = walk; setWalks(true); }} />{walks && !still && <Measure walk={window.walk} />}</>;
  return <main className="chooser"><div><h1>Ismere</h1><p>The Liss’ first town on Calal IV: warm and green under a shell of glass, with the frozen sea all round it. You weigh about a quarter of what you do at home, so jumps go high.</p>
    <p className="hours" role="group" aria-label="Time of day">{Object.entries(HOURS).map(([id, [name]]) => <button key={id} type="button" aria-pressed={hour === id} onClick={() => setHour(id)}>{name}</button>)}</p><button type="button" className="go" onClick={() => setThere(true)}>Go down there</button>
    <p className="keys"><b>W A S D</b> walk, <b>Shift</b> run, <b>Space</b> jump, mouse to look. <b>C</b> opens the map: pick a place and lights on the ground lead there. <b>F6</b> changes the graphics, <b>F7</b> hides the numbers at the left.</p><p className="keys">The shops can only be looked into so far, and nothing is sold. It needs a computer with a keyboard.</p></div></main>;
}
createRoot(document.getElementById("root")).render(<Page />);
