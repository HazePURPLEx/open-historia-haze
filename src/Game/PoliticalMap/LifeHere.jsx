/*! Open Historia — who and what stands together on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The list a mark with a number opens (lifeMarks.js): each a press from its page, as its icon by itself is, on this map and on the Atlas.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PhotoOr } from "../GameUI/people/FacePhoto.jsx";
import { openPersonPage } from "../GameUI/personOpen.js";
import { LIFE_ICONS } from "../Map/lifeIcons.js";

const PEOPLE = new Set(["circle", "friend", "agent", "people"]);
export const openLife = ({ kind, name }) => {
  if (PEOPLE.has(kind)) openPersonPage(name);
  else window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "you" } }));
};
const Icon = ({ kind }) => <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{(LIFE_ICONS[kind] || LIFE_ICONS.people).paths.map((path) => <path key={path} d={path} />)}</svg>;

// A small box by a place on the map, `at` on the screen: under it, or over it where there is no room, and never off the edge
// (nor, on a phone, on the bar at the bottom).
export function HereBox({ at: [x, y], label, className = "", onClose, children }) {
  const box = useRef(null), [spot, setSpot] = useState({ left: x, top: y, visibility: "hidden" });
  useLayoutEffect(() => {
    const own = box.current, settle = () => { const { offsetWidth: wide, offsetHeight: high } = own, under = y + 18, bar = document.querySelector(".oh-bar")?.getBoundingClientRect().top || window.innerHeight, low = Math.min(bar, window.innerHeight - (window.innerWidth <= 760 ? 64 : 0)) - 8; setSpot({ left: Math.max(8, Math.min(window.innerWidth - wide - 8, x - wide / 2)), top: under + high < low ? under : Math.max(8, Math.min(y - 18 - high, low - high)) }); };
    settle();
    own.querySelector("button")?.focus({ preventScroll: true });
    // (What is in it can grow: a price asked about before it is paid.)
    const watch = new ResizeObserver(settle);
    watch.observe(own);
    return () => watch.disconnect();
  }, [x, y]);
  // (Escape closes this alone, and not the country behind it.)
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") { event.preventDefault(); onClose(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return <div className={`oh-flat-here ${className}`} ref={box} style={spot} role="group" aria-label={label}>{children}</div>;
}

export function LifeHere({ rows, at, onClose }) {
  return <HereBox at={at} label="Who and what is here" className="oh-flat-life" onClose={onClose}>
    {rows.map((row, n) => <button type="button" key={`${row.kind}:${row.name}:${n}`} onClick={() => { onClose(); openLife(row); }}>
      <i style={{ borderColor: (LIFE_ICONS[row.kind] || LIFE_ICONS.people).colour }}>{PEOPLE.has(row.kind) ? <PhotoOr name={row.name}><Icon kind={row.kind} /></PhotoOr> : <Icon kind={row.kind} />}</i>
      <span data-no-translate><b>{row.name}</b>{(row.detail || row.where) && <small>{row.detail || row.where}</small>}</span>
    </button>)}
  </HereBox>;
}
