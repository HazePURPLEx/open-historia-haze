/*! Open Historia — trying the ground of a colony in 3D © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `?spaceTrial=ground` in the address opens this and nothing else: a made-up city on Mars, to see on his own PC whether the ground runs smoothly and
// looks right before the colonies are built on it. It reads no game and keeps nothing. The frames a second stand in the corner.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DISTRICTS, districtOf } from "../../runtime/space/age/districts.js";
import { ensureScreenStyles } from "../GameUI/characterScreen.jsx";
import { Ground } from "./Ground.jsx";
import "../../assets/fonts/figtree.css";
import "../GameUI/window/window.css";
import "../GameUI/power/power.css";
import "./space.css";
import "./ground/trial.css";

// The bars as Mars turns green, from the plan's own film: [how far, air, warmth, water, life].
const WAY = [[0, 0.01, 0.3, 0.05, 0], [0.2, 0.26, 0.48, 0.14, 0.01], [0.42, 0.48, 0.66, 0.4, 0.1], [0.72, 0.76, 0.88, 0.76, 0.62], [1, 1, 1, 0.95, 1]];
const barsAt = (t) => { const n = Math.max(1, WAY.findIndex((one) => t <= one[0])), a = WAY[n - 1], b = WAY[n], k = (t - a[0]) / (b[0] - a[0]), of = (i) => a[i] + (b[i] - a[i]) * k; return { air: of(1), warmth: of(2), water: of(3), life: of(4) }; };
const MOMENTS = [["Today", 0], ["Thin air", 0.2], ["First rain", 0.42], ["Green", 0.72], ["A second Earth", 1]], BARS = [["Air", "air"], ["Warmth", "warmth"], ["Water", "water"], ["Life", "life"]];
const SIZES = [["Camp", 1], ["Outpost", 7], ["Town", 19], ["City", 37], ["World", 61]];
// What stands on each plot of the made-up city, from the middle outwards.
const CITY = "homes park homes homes homes homes lab water works homes homes park homes farm farm lab port shipyard works homes homes homes park homes farm farm farm water garrison power power mine mine air air shipyard port homes homes park homes homes homes farm farm farm water lab garrison power power mine works mine air works homes park homes homes homes".split(" ");
const cityOf = (many) => CITY.slice(0, many).map((what, at) => ({ at, what }));
const freeOf = (plots, size) => { const taken = new Set(plots.map((one) => one.at)); return Array.from({ length: size }, (_, at) => at).filter((at) => !taken.has(at)); };
const START = 31, PLAY_MS = 24000;

export function GroundTrial() {
  const [plots, setPlots] = useState(() => cityOf(START)), [size, setSize] = useState(37), [far, setFar] = useState(0.72), [flat, setFlat] = useState(false), [pick, setPick] = useState(33), [what, setWhat] = useState("homes"), [pace, setPace] = useState(null), [playing, setPlaying] = useState(false), raf = useRef(0);
  useEffect(() => { ensureScreenStyles(); document.title = "The ground, a trial"; }, []);
  useEffect(() => {
    if (!playing) return undefined; let last = performance.now();
    const go = (now) => { setFar((was) => { const next = Math.min(1, was + (now - last) / PLAY_MS); if (next >= 1) setPlaying(false); return next; }); last = now; raf.current = requestAnimationFrame(go); };
    raf.current = requestAnimationFrame(go); return () => cancelAnimationFrame(raf.current);
  }, [playing]);
  // (In hundredths: the land is drawn anew for each, and no eye sees a smaller step.)
  const shown = Math.round(far * 200) / 200, bars = useMemo(() => barsAt(shown), [shown]), free = useMemo(() => freeOf(plots, size), [plots, size]);
  const grow = useCallback((many) => { setSize(many); setPlots(cityOf(many)); setPick(-1); }, []);
  const choose = useCallback((at) => { setPick(at); const own = plots.find((one) => one.at === at); if (own) setWhat(own.what); }, [plots]);
  const here = plots.find((one) => one.at === pick), put = () => { setPlots((was) => [...was.filter((one) => one.at !== pick), { at: pick, what }].toSorted((a, b) => a.at - b.at)); };
  const own = districtOf(what);
  return <section className="ohc-screen oh-win oh-space oh-ground-trial" aria-label="The ground, a trial">
    <div className="oh-ground-trial-view">
      <Ground place="mars" plots={plots} free={free} pick={pick} bars={bars} towers={plots.length >= 19} flat={flat} onPick={choose} onPace={setPace} onFlat={() => { setPace(null); setFlat(true); }} patient label="A made-up city on Mars" />
      <header><h2>Ares, on Mars</h2><p>A trial, with a made-up city</p></header>
      {!flat && pace && <p className="oh-ground-trial-pace" data-no-translate="">{pace.fps ? <><b>{pace.fps}</b> frames a second</> : "Nothing moves, so nothing is drawn"}<br />{(pace.tris / 1e6).toFixed(1)} million triangles, {pace.draws} draw calls<br />{pace.trees.toLocaleString("en-GB")} trees, detail {pace.step + 1} of 5</p>}
    </div>
    <aside aria-label="What to try">
      <article>
        <h3>How green Mars is</h3>
        <div className="oh-ground-trial-chips">{MOMENTS.map(([name, at]) => <button type="button" key={name} aria-pressed={Math.abs(far - at) < 0.01} onClick={() => { setPlaying(false); setFar(at); }}>{name}</button>)}</div>
        <input type="range" min="0" max="1" step="0.005" value={far} aria-label="How green Mars is" onChange={(event) => { setPlaying(false); setFar(Number(event.target.value)); }} />
        <dl>{BARS.map(([name, key]) => <div key={key}><dt>{name}</dt><dd><i style={{ width: `${bars[key] * 100}%` }} /></dd></div>)}</dl>
        <button type="button" className="oh-space-go" data-quiet="" onClick={() => { if (!playing && far >= 1) setFar(0); setPlaying(!playing); }}>{playing ? "Stop" : "Watch it turn green"}</button>
      </article>
      <article>
        <h3>How big it is</h3>
        <div className="oh-ground-trial-chips">{SIZES.map(([name, many]) => <button type="button" key={name} aria-pressed={size === many && plots.length === many} onClick={() => grow(many)}>{name}</button>)}</div>
      </article>
      <article>
        <h3>{here ? districtOf(here.what).name : pick >= 0 ? "Put a district here" : "Press a plot"}</h3>
        {pick >= 0 ? <>
          <div className="oh-ground-trial-chips">{DISTRICTS.map(({ key, name }) => <button type="button" key={key} aria-pressed={what === key} onClick={() => setWhat(key)}>{name}</button>)}</div>
          <p>{own.does}{own.better.length ? ` Better beside ${districtOf(own.better[0]).name.toLowerCase()}.` : ""}</p>
          <button type="button" className="oh-space-go" disabled={here?.what === what} onClick={put}>{here ? `Make it ${own.name.toLowerCase()}` : `Build ${own.name.toLowerCase()}`}</button>
        </> : <p>Press a free plot to build on it, or one that is built to change it.</p>}
      </article>
      <article>
        <h3>How it is drawn</h3>
        <div className="oh-ground-trial-chips"><button type="button" aria-pressed={!flat} onClick={() => setFlat(false)}>In 3D</button><button type="button" aria-pressed={flat} onClick={() => { setFlat(true); setPace(null); }}>From above</button></div>
        <p>Drag to turn it, roll the wheel to come closer, and drag with the right button to move along.</p>
      </article>
    </aside>
  </section>;
}
export default GroundTrial;
