/*! Open Historia — his own markers: putting one on the map, changing it, taking it off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { MARKER_COLOURS, MARKER_NAME_MOST, withMarker, withoutMarker } from "../../../runtime/ownMarkers.js";
import { useSaid } from "../../GameUI/power/useSaid.js";
import { Close, Pin } from "./PlaceParts.jsx";

const NAMES = { gold: "Gold", red: "Red", green: "Green", blue: "Blue", teal: "Teal", white: "White" };
// `draft`: the one he is writing, { id, name, colour, lng, lat }, on the map as it is written; `made`: whether it is there already.
function Write({ draft, made, phone, said, onChange, onDone }) {
  const [sure, setSure] = useState(false);
  return <form className="oh-spot-form" onSubmit={(event) => { event.preventDefault(); void said.write((was) => withMarker(was, draft), onDone); }}>
    <h3>{made ? "Change it" : "New marker"}</h3>
    <input value={draft.name} maxLength={MARKER_NAME_MOST} aria-label="Its name" placeholder="Its name" autoFocus onChange={(event) => onChange({ ...draft, name: event.target.value })} />
    <div className="oh-spot-colours" role="group" aria-label="Its colour">{Object.entries(MARKER_COLOURS).map(([key, colour]) => <button type="button" key={key} aria-label={NAMES[key]} aria-pressed={draft.colour === key} style={{ background: colour }} onClick={() => onChange({ ...draft, colour: key })} />)}</div>
    <p>{phone ? "Tap the map to put it somewhere else." : "Click the map to put it somewhere else."}</p>
    <div className="oh-spot-does"><button type="submit" disabled={said.busy || !draft.name.trim()}>Save</button><button type="button" onClick={onDone}>Cancel</button>
      {made && <button type="button" disabled={said.busy} onClick={() => { if (sure) void said.write((was) => withoutMarker(was, draft.id), onDone); else setSure(true); }}>{sure ? "Yes, delete it" : "Delete"}</button>}</div>
  </form>;
}
// `rows`: [{ …marker, town }]. `onNew`: he picks its place on the map; `onShow(marker)`: the map goes there; `onDraft(marker or null)`: what he is writing.
export function MarkersCard({ rows, draft, phone, player, date, round, onNew, onShow, onDraft, onClose }) {
  const said = useSaid({ player, date, round, source: "You (The map)" }), done = () => { said.setError(""); onDraft(null); };
  return <>
    <Close press={onClose} label="Close your markers" />
    <h2>Your markers</h2>
    <p>Only you see these.</p>
    {draft ? <Write key={draft.id} draft={draft} made={rows.some((one) => one.id === draft.id)} phone={phone} said={said} onChange={onDraft} onDone={done} /> : <button type="button" className="oh-flat-more oh-flat-power" onClick={onNew}>New marker</button>}
    {said.error && <p role="alert" className="warn">{said.error}</p>}
    {rows.length > 0 ? <><h3>On the map</h3><div className="oh-spot-lines">{rows.map((one) => <div key={one.id} className="oh-spot-line"><Pin colour={one.colour} /><span><b data-no-translate="">{one.name}</b>{one.town && <small data-no-translate="">{one.town}</small>}</span><span className="oh-spot-acts"><button type="button" onClick={() => onShow(one)}>Show</button><button type="button" onClick={() => { said.setError(""); onDraft(one); }}>Edit</button></span></div>)}</div></>
      : !draft && <p className="oh-spot-note">{phone ? "Press New marker, then tap the map where it goes." : "Press New marker, then click the map where it goes."}</p>}
  </>;
}
