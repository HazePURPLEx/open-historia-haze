/*! Open Historia — the small menu Escape opens over what he plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His ship, his walk, a city: Escape stops it and asks what he wants (useSeat.js). "Leave to the map" goes to the map of space and no further, and SeatBack.jsx brings him back from there to the very spot.
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { askSettings } from "../../GameUI/askSettings.js";
import { setMode } from "./seat.js";
import { useSeatNow } from "./useSeat.js";

/** `onSave()`: writes down the days that have gone by and where he is. */
export function SeatPause({ onSave }) { const seat = useSeatNow(); return seat?.mode === "pause" ? <Menu onSave={onSave} /> : null; }
function Menu({ onSave }) {
  const first = useRef(null), [saves, setSaves] = useState(""); useEffect(() => { first.current?.focus({ preventScroll: true }); }, []);
  const save = async () => { setSaves("busy"); try { await onSave(); setSaves("done"); } catch (error) { console.warn("[seat]", error); setSaves("failed"); } };
  return createPortal(<section className="oh-seat-pause" role="dialog" aria-label="Paused"><div>
    <h2>Paused</h2>
    <button type="button" ref={first} onClick={() => setMode("in")}>Go on <kbd>Esc</kbd></button>
    <button type="button" onClick={askSettings}>Settings</button>
    <button type="button" disabled={saves === "busy"} onClick={() => void save()}>{saves === "busy" ? "Saving…" : "Save"}</button>
    <button type="button" onClick={() => setMode("map")}>Leave to the map</button>
    {saves === "done" && <p role="status">Saved. You come back to this very spot.</p>}
    {saves === "failed" && <p role="alert">It couldn&apos;t be saved. Try again.</p>}
  </div></section>, document.body);
}
