/*! Open Historia — the places near him, in a list © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { PLACE_KINDS } from "../../../runtime/placeKinds.js";
import { farSaid } from "./inTown.js";
import { LOOKS } from "./looks.js";
import { Close, Line } from "./PlaceParts.jsx";

const FEW = 40;
// `list`: those of the town he is in, the nearest first (inTown.js), or null while the street map is on its way.
export function PlacesList({ town, list, onOpen, onClose }) {
  const [kind, setKind] = useState(""), [all, setAll] = useState(false), kinds = Object.keys(PLACE_KINDS).filter((key) => list?.some((one) => one.kind === key)), on = kinds.includes(kind) ? kind : "", rows = (list || []).filter((one) => !on || one.kind === on);
  return <>
    <Close press={onClose} label="Close places" />
    <h2>Places near you</h2>
    <p>{town && <><span>In</span> <span data-no-translate="">{town}</span><span>, nearest first</span></>}</p>
    {!list ? <p role="status">Reading the street map. It needs the internet.</p> : !list.length ? <p>The street map has no bars, banks or shops with a name here.</p> : <>
      <div className="oh-spot-kinds" role="group" aria-label="Which places">
        <button type="button" aria-pressed={!on} onClick={() => setKind("")}>All</button>
        {kinds.map((key) => <button type="button" key={key} aria-pressed={on === key} onClick={() => { setKind(key); setAll(false); }}><u style={{ background: LOOKS[key].colour }} />{PLACE_KINDS[key].name}</button>)}
      </div>
      <div className="oh-spot-lines">{rows.slice(0, all ? rows.length : FEW).map((one) => <Line key={one.id} kind={one.kind} title={one.name} own sub={one.one} right={farSaid(one.far)} press={() => onOpen(one)} />)}</div>
      {!all && rows.length > FEW && <button type="button" className="oh-flat-more" onClick={() => setAll(true)}>Show all</button>}
    </>}
  </>;
}
