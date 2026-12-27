/*! Open Historia — the galaxy as a map mode: what stands over it, and the region he has open © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mode beside Political, not a window over it, so that the Advisor and the rest can be open next to it (docs/integration/space-age/fits.md). It is the
// empty galaxy for now, a trial: nothing in it is his yet, and it writes nothing to his game. `drawer`: how wide the one open on the right is.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useBackToClose } from "../../../runtime/backToClose.js";
import { mapNeeds } from "../../../runtime/space/age/starMap.js";
import { openSpace } from "../openSpace.js";
import { spaceTrial } from "../trial.js";
import { GREAT_PLACES, REGION_COUNT, REGION_STARS, REGION_WORLDS } from "../../../runtime/space/age/galaxyShape.js";
import { createGalaxyView } from "./view.js";
import "../../PoliticalMap/politicalMap.css";
import "./galaxy.css";

const dateOf = (game) => String(game?.gameDate ?? "");
const million = (value) => `${Math.round(value / 1e6).toLocaleString("en-GB")} million`;
const lightYears = (value) => `${(Math.round(value / 100) * 100).toLocaleString("en-GB")} light years`;
// Where he left it, for as long as the page is open: he comes back from the Earth to the place he was looking at.
let left = null;

// How smoothly it moves, for the trial: only while something does, as it isn't drawn otherwise.
const usePace = () => {
  const said = useRef(null), kept = useRef({ sum: 0, count: 0, worst: 0, on: 0 });
  const pace = useCallback((gap) => {
    const one = kept.current; if (gap > 500) return; one.sum += gap; one.count += 1; one.worst = Math.max(one.worst, gap);
    if (one.sum < 400) return; if (said.current) said.current.textContent = `${Math.round(1000 * one.count / one.sum)} frames a second, the slowest ${Math.round(one.worst)} ms`; Object.assign(one, { sum: 0, count: 0, worst: 0 });
  }, []);
  return [said, pace];
};

export default function Galaxy({ drawer = 0, events = false }) {
  const canvas = useRef(null), marks = useRef(null), view = useRef(null), [open, setOpen] = useState(null), [over, setOver] = useState(null), [none, setNone] = useState(false), [said, pace] = usePace();
  const date = useRuntimeState("game", dateOf) || "", world = useRuntimeState("world", (value) => value), needs = mapNeeds(world, date), near = useRef(null);
  // (The near stars are one map, the Space screen's: from here it opens as he goes closer to the Sun than this one does.)
  useEffect(() => { near.current = () => { if (!needs) openSpace({ place: "stars" }); }; });
  useEffect(() => {
    const labels = [...marks.current.children], root = document.documentElement;
    // The names stay on their places as it moves: put there by hand, once a picture, and not by React.
    const look = ({ screenOf, width, height }) => GREAT_PLACES.forEach((one, n) => { const { x, y, on } = screenOf(one.x, one.y), seen = on && x > -160 && y > -40 && x < width + 40 && y < height + 40; labels[n].style.visibility = seen ? "visible" : "hidden"; if (seen) labels[n].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; });
    let own = null;
    try { own = createGalaxyView(canvas.current, { onLook: look, onHover: setOver, onPick: setOpen, onPace: pace, onSun: () => near.current?.(), still: reduceMotionEnabled }); } catch (error) { console.warn("[galaxy]", error); setNone(true); return undefined; }
    view.current = own; root.classList.add("oh-flat-map"); if (left) own.goTo(left);
    return () => { left = own.where(); own.dispose(); view.current = null; root.classList.remove("oh-flat-map"); };
  }, [pace]);
  useEffect(() => { view.current?.choose(open); }, [open]);
  useEffect(() => { const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; view.current?.room({ left: events ? Math.min(37.5 * rem, Math.max(27 * rem, window.innerWidth * .34)) : 0, right: drawer }); }, [drawer, events]);
  const shut = useCallback(() => setOpen(null), []);
  useBackToClose(Boolean(open), shut);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape" && !event.defaultPrevented && (event.target === document.body || event.target.closest?.("[data-oh-map-bar], .oh-galaxy"))) shut(); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [shut]);
  const keys = (event) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (way) view.current?.nudge(...way); else if (event.key === "+" || event.key === "=") view.current?.zoom(1 / 1.5); else if (event.key === "-") view.current?.zoom(1.5); else return;
    event.preventDefault();
  };
  return <div className="oh-flat oh-galaxy" data-card={open ? "" : undefined} data-events={events ? "" : undefined}>
    <canvas ref={canvas} tabIndex={0} onKeyDown={keys} aria-label="The galaxy, from above. Arrow keys move it, plus and minus zoom." />
    <div className="oh-galaxy-marks" ref={marks} aria-hidden="true">{GREAT_PLACES.map((one) => <span key={one.key} data-at={one.key}><i /><b>{one.name}</b><small>{one.says}</small></span>)}</div>
    <div className="oh-galaxy-top">
      <h1>The galaxy</h1>
      <p><span data-no-translate="">{date && formatGameDateReadable(date)}</span> · <span>{`None of its ${REGION_COUNT} regions is yours yet`}</span></p>
      {none && <p role="alert">The galaxy can't be drawn: this browser gives the game no 3D.</p>}
      {over && over !== open && <p className="oh-galaxy-over">{over.name}</p>}
    </div>
    {spaceTrial("galaxy") && <p className="oh-galaxy-pace">Trial: <span ref={said}>move it to see how smoothly it runs</span></p>}
    <div className="oh-flat-zoom">
      <button type="button" aria-label="Zoom in" onClick={() => view.current?.zoom(1 / 1.5)}>+</button>
      <button type="button" aria-label="Zoom out" onClick={() => view.current?.zoom(1.5)}>−</button>
      <button type="button" onClick={() => { shut(); view.current?.whole(); }}>Whole galaxy</button>
      <button type="button" onClick={() => view.current?.toSun()}>The Sun</button>
    </div>
    {open && <aside className="oh-flat-card" aria-live="polite" key={open.n}>
      <button type="button" className="oh-flat-close" aria-label="Close" onClick={shut}>✕</button>
      <h2>{open.name}</h2>
      {open.fromSun < 1 ? <p>The Earth is in it, and every star near it.</p> : <p>Nobody has been here.</p>}
      <dl>
        <div><dt>From the Sun</dt><dd>{open.fromSun < 1 ? "Around it" : lightYears(open.fromSun)}</dd></div>
        <div><dt>Across</dt><dd>4,500 light years</dd></div>
        <div><dt>Stars</dt><dd>{`About ${million(REGION_STARS)}`}</dd></div>
        <div><dt>Worlds worth living on</dt><dd>{`About ${million(REGION_WORLDS)}`}</dd></div>
      </dl>
      <button type="button" className="oh-flat-more" onClick={() => view.current?.toRegion(open)}>Look closer</button>
      {open.fromSun < 1 && (needs ? <p>{needs} opens the map of the stars near the Sun.</p> : <button type="button" className="oh-flat-more" onClick={() => openSpace({ place: "stars" })}>The near stars</button>)}
    </aside>}
  </div>;
}
