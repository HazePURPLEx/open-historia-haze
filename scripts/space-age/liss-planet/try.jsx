/*! Open Historia — the page to choose a place on the Liss' world and walk there, with a made-up save © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. build.mjs makes a folder of files out of it. Only the place he goes to is loaded: each is a file of its own (made/planet/list.js), and it is put away again when he leaves.
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../src/Game/GameUI/window/window.css";
import "../../../src/Game/GameUI/window/rows.css";
import "../../../src/Game/GameUI/power/power.css";
import "../../../src/Game/Space/space.css";
import "../../../src/Game/Space/walk/walk.css";
import "../../../src/Game/Space/stations/station.css";
import Sea from "../../../src/Game/Space/boat/Sea.jsx";
import { built, fetchPlace } from "../../../src/Game/Space/made/planet/list.js";
import { FOLK, townCrowd } from "../../../src/Game/Space/made/doings/liss/folk.js";
import { PLACES } from "../../../src/Game/Space/made/planet/liss.js";
import { createGlobe } from "../../../src/Game/Space/world/globeGl.js";
import { HOME_LOOKS } from "../../../src/Game/Space/world/exotic.js";
import { loadMaps } from "../../../src/Game/Space/world/worldMaps.js";
import { worldLook } from "../../../src/Game/Space/world/worldLook.js";
import { Measure } from "../city-life/measure.jsx";
import { game } from "../trade/routes.mjs";

const DAY = "2040-02-01", ask = new URLSearchParams(location.search), base = new URL("./", location.href).href, station = { id: "st-liss", name: "Celestial Ring" }, player = "Alex Carter", still = ask.has("still"), start = game(400), RAD = Math.PI / 180;
start.hisSpace.on = start.hisSpace.age.on = DAY;
const file = async (name) => { const got = await fetch(`${base}space-age/made/${name}`); if (!got.ok) throw new Error(`${name}: ${got.status}`); return got.arrayBuffer(); };
const crossing = { worker: () => new Worker(`${base}crossingWorker.js`, { type: "module" }), land: `${base}landWorker.js` };
const madeFor = (hour, key) => ({ crossing, ...(FOLK[key] && !ask.has("alone") ? { many: FOLK[key].many, crowd: async (more) => townCrowd({ city: (await fetchPlace(key)).default, file })(more) } : {}), hour, clock: { day: 12, dusk: 19, night: 23 }[hour], graphics: ask.get("graphics") || "high", worker: () => new Worker(`${base}landWorker.js`, { type: "module" }), base });
// (The same thing each time it is asked for the same place.)
const had = new Map(), optionsFor = (hour) => (key) => { const name = `${hour} ${key}`; if (!had.has(name)) had.set(name, madeFor(hour, key)); return had.get(name); };
// Played by a script (`?still`): pictures are made only when it asks, and time goes as it says.
if (still) { let clock_ = performance.now(), real_ = clock_, waiting = []; const true_ = performance.now.bind(performance); performance.now = () => { const now = true_(); if (!window.walk) clock_ += now - real_; real_ = now; return clock_; }; const real = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (go) => { if (!window.walk) return real(go); waiting.push(go); return waiting.length; }; window.cancelAnimationFrame = () => {}; window.pump = (ms = 33) => { clock_ += ms; const now = waiting; waiting = []; for (const go of now) go(clock_); return now.length; }; }

/** The planet, to be turned with the mouse, with a pin on every place. */
function Planet({ onPick, picked }) {
  const canvas = useRef(null), over = useRef(null), at = useRef({ lon: PLACES[0].at[0], lat: 14, turns: 0.0025, held: null }), pick = useRef(picked); useEffect(() => { pick.current = picked; if (picked) { const to = PLACES.find(({ key }) => key === picked); at.current.to = to.at; } }, [picked]);
  useEffect(() => {
    let gone = false, frame = 0, globe = null; const look = HOME_LOOKS.liss, WORLD = "p:r165-3:3", [air, warmth, water, life] = look.air.map((v) => v / 100), size = () => { const { clientWidth: w } = canvas.current, k = Math.min(1.5, window.devicePixelRatio || 1); canvas.current.width = canvas.current.height = Math.round(w * k); }; size(); window.addEventListener("resize", size);
    const draw = () => {
      if (gone) return; frame = requestAnimationFrame(draw); const own = at.current, w = canvas.current.width, R = (w * 0.47) / 1.3; if (own.to) { const [a, b] = own.to, d = ((a - own.lon + 540) % 360) - 180; own.lon += d * 0.09; own.lat += (Math.max(-50, Math.min(50, b)) - own.lat) * 0.09; if (Math.abs(d) < 0.2) own.to = null; } else if (!own.held && !pick.current) own.lon += own.turns * 12;
      const lon = own.lon * RAD, tilt = own.lat * RAD; globe.draw({ ...worldLook(WORLD, { air, warmth, water, life, frost: 0 }), odd: look.odd, seaTint: look.sea, R, x: w / 2, y: w / 2, lon, tilt, drift: performance.now() / 90000, sun: [-0.34, 0.30, 0.89] });
      for (const [n, { at: [lng, lat] }] of PLACES.entries()) { const pin = over.current.children[n], a = (lng - own.lon) * RAD, b = lat * RAD, x = Math.sin(a) * Math.cos(b), y0 = Math.sin(b), z0 = Math.cos(a) * Math.cos(b), y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt); pin.style.visibility = z > 0.08 ? "visible" : "hidden"; pin.style.left = `${50 + x * 47}%`; pin.style.top = `${50 - y * 47}%`; pin.style.opacity = Math.min(1, z * 4); }
    };
    void loadMaps(WORLD).then((maps) => { if (gone) return; globe = createGlobe(canvas.current); globe.wear(maps); draw(); }); return () => { gone = true; cancelAnimationFrame(frame); window.removeEventListener("resize", size); globe?.dispose?.(); };
  }, []);
  const holds = (e) => { at.current.held = [e.clientX, e.clientY]; at.current.to = null; e.currentTarget.setPointerCapture(e.pointerId); }, moves = (e) => { const { held } = at.current; if (!held) return; at.current.lon -= (e.clientX - held[0]) * 0.22; at.current.lat = Math.max(-70, Math.min(70, at.current.lat + (e.clientY - held[1]) * 0.22)); at.current.held = [e.clientX, e.clientY]; };
  return <div className="planet"><canvas ref={canvas} onPointerDown={holds} onPointerMove={moves} onPointerUp={() => { at.current.held = null; }} /><div ref={over}>{PLACES.map(({ key, name }) => <button key={key} type="button" data-on={picked === key || undefined} data-built={(built(key) && key !== "capital") || undefined} onClick={() => onPick(key)}><i /><span>{name}</span></button>)}</div></div>;
}

function Page() {
  const [picked, setPicked] = useState(null), [city, setCity] = useState(null), [hour, setHour] = useState(ask.get("hour") || "day"), [world, setWorld] = useState(start), [error, setError] = useState(""), [walks, setWalks] = useState(false), when = { date: DAY, round: 1 };
  const go = async (key) => { const { default: own } = await fetchPlace(key); if (ask.has("at")) { const [x, z, turn = 0] = ask.get("at").split(",").map(Number); own.start = { ...own.start, x, z, turn }; } setCity(key); }, said = { busy: false, error, clear: () => setError(""), write: async (change) => { const got = change(world); if (got.problem) setError(got.problem); else setWorld(got.world); } };
  useEffect(() => { if (ask.get("place")) void go(ask.get("place")); }, []);
  if (city) return <><Sea {...{ first: city, without: ["capital"], options: optionsFor(hour), world, player, when, said, station }} still={still} onUp={() => { window.walk = null; setWalks(false); setCity(null); }} onReady={(walk) => { window.walk = walk; window.all = true; setWalks(true); }} />{walks && !still && <Measure walk={window.walk} />}</>;
  const one = PLACES.find(({ key }) => key === picked), can = one && built(one.key) && one.key !== "capital";
  return <main className="chooser"><Planet picked={picked} onPick={setPicked} /><aside><h1>The home of the Liss</h1>{one ? <><h2>{one.name}</h2><p>{one.says}</p>{can ? <><p className="hours">{[["day", "By day"], ["dusk", "At dusk"], ["night", "By night"]].map(([key, name]) => <button key={key} type="button" data-on={hour === key || undefined} onClick={() => setHour(key)}>{name}</button>)}</p><button type="button" className="go" onClick={() => void go(one.key)}>Go down there</button></> : <p className="not">{one.key === "capital" ? "The capital has a page of its own for now." : "Not built yet. From space you already see where it will be."}</p>}</> : <p>Turn the planet with the mouse and pick a place. Turquoise pins can be walked.</p>}
    <ul>{PLACES.map(({ key, name }) => <li key={key}><button type="button" data-on={picked === key || undefined} onClick={() => setPicked(key)}>{name}<small>{key === "capital" ? "own page" : built(key) ? "can be walked" : "not built yet"}</small></button></li>)}</ul></aside></main>;
}
createRoot(document.getElementById("root")).render(<Page />);
