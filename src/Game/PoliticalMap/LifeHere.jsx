/*! Open Historia — who and what stands together on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The list a mark with a number opens (lifeMarks.js): each a press from its page, as its icon by itself is, on this map and on the Atlas.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PhotoOr } from "../GameUI/people/FacePhoto.jsx";
import { LIFE_ICONS } from "../Map/lifeIcons.js";
import { placeBusiness, placeProperty, placeWork } from "../Map/placingProperty.js";
import { PEOPLE, lookOf } from "./lifeMarks.js";
import { openLife } from "./openHis.js";

export { openLife };
const Icon = ({ look }) => <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{LIFE_ICONS[look].paths.map((path) => <path key={path} d={path} />)}</svg>;

// A small box by a place on the map, `at` on the screen: under it, or over it where there is no room, and never off the edge
// (nor, on a phone, on the bar at the bottom). `tall`: how high what it belongs to stands over `at`.
export function HereBox({ at: [x, y, tall = 0], label, className = "", onClose, children }) {
  const box = useRef(null), [spot, setSpot] = useState({ left: x, top: y, visibility: "hidden" });
  useLayoutEffect(() => {
    const own = box.current, settle = () => { const { offsetWidth: wide, offsetHeight: high } = own, under = y + 18, bar = document.querySelector(".oh-bar, .oh-main-row")?.getBoundingClientRect().top || window.innerHeight, low = Math.min(bar, window.innerHeight - (window.innerWidth <= 760 ? 64 : 0)) - 8; setSpot({ left: Math.max(8, Math.min(window.innerWidth - wide - 8, x - wide / 2)), top: under + high < low ? under : Math.max(8, Math.min(y - 18 - tall - high, low - high)) }); };
    settle();
    own.querySelector("button")?.focus({ preventScroll: true });
    // (What is in it can grow: a price asked about before it is paid.)
    const watch = new ResizeObserver(settle);
    watch.observe(own);
    return () => watch.disconnect();
  }, [x, y, tall]);
  // (Escape closes this alone, and not the country behind it.)
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") { event.preventDefault(); onClose(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return <div className={`oh-flat-here ${className}`} ref={box} style={spot} role="group" aria-label={label}>{children}</div>;
}

// (`inCity`: opens his home and his work on a card of their own, and where they wait for a place a press on one gives it that.)
const PLACES = { business: placeBusiness, home: placeProperty, job: placeWork };
// (`waits`: it has no place on the map yet. A home's card and a car's have where to give it one; a business's page hasn't, so a press on it here is followed by one on the map.)
// `also(row)`: opens what has no page of its own there, and says whether it did.
const Rows = ({ rows, waits = false, inCity = null, also = null, onClose }) => rows.map((row, n) => { const look = lookOf(row), place = waits && (inCity || row.kind === "business") ? PLACES[row.kind] : null; return <button type="button" key={`${row.kind}:${row.name}:${n}`} onClick={() => { onClose(); if (place) place({ id: row.id }); else if (!inCity?.(row) && !also?.(row)) openLife(row); }}>
  <i style={{ borderColor: LIFE_ICONS[look].colour }}>{PEOPLE.has(row.kind) ? <PhotoOr name={row.name}><Icon look={look} /></PhotoOr> : <Icon look={look} />}</i>
  <span data-no-translate={place ? undefined : ""}><b data-no-translate>{row.name}{row.count > 1 && ` ×${row.count.toLocaleString("en-GB")}`}</b>{place ? <small>Place it</small> : (row.detail || row.where) && <small>{row.detail || row.where}</small>}</span>
</button>; });

export function LifeHere({ rows, at, label = "Who and what is here", waits = false, inCity = null, also = null, onClose }) {
  return <HereBox at={at} label={label} className="oh-flat-life" onClose={onClose}><Rows rows={rows} waits={waits} inCity={inCity} also={also} onClose={onClose} /></HereBox>;
}

// What he owns that has no place on the map yet, while Yours is pressed: how many, and a press lists them (`onOpen` is given what LifeHere takes). A press on one gives it a place, or opens it where that is done.
export function NotPlaced({ rows, onOpen }) {
  if (!rows.length) return null;
  return <button type="button" className="oh-flat-watch" onClick={(event) => { const box = event.currentTarget.getBoundingClientRect(); onOpen({ rows, at: [box.left + box.width / 2, box.bottom - 10], label: "Not on the map yet", waits: true }); }}><span>Not on the map yet</span>: {rows.length}</button>;
}
