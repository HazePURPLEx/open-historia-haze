/*! Open Historia — taking the seat: its keys, and what a mode asks for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { coverAtPress, isTyping, useEscape } from "../../GameUI/useEscape.js";
import { goOn, holdTime, slowTime } from "../../Live/clock.js";
import { comes, freeMouse, isComing, keyTo, onMouseLost, onSeat, overtaken, seatNow, setMode, takeSeat } from "./seat.js";
import "./seat.css";

export const useSeatNow = () => useSyncExternalStore(onSeat, seatNow, seatNow);
export const useComing = () => useSyncExternalStore(onSeat, isComing, isComing);
// One press of Escape can come twice: as the key, and as the mouse that the browser gives back for it.
const TWICE_MS = 350;
// `kind`: "ship" or "foot"; `can`: the keys work now (not on the way to another world, nor while he talks to somebody or has his things open); `closes()`: Escape shuts what is open in the picture itself, a talk or a question, and says true if there was
// something. With nothing open Escape opens the small menu (SeatPause.jsx), and closes it again: it never takes him out of what he plays. `spot()`: where in it he is, to be found there again (kept.js).
// Gives the mode. Whoever uses it has the class `oh-seat` and `data-mode` on what it draws (seat.css), draws and moves nothing but in "in", takes the pointer again itself as he comes back, and gives it back by seat.js freeMouse alone.
// `waits`: it is still being made. It lies unseen over where he comes from (`data-coming`, seat.css), which goes on meanwhile: it takes no seat yet, no key reaches what lies under it, and Escape calls it off (`off()`).
// The mode is "gone" once another has the seat: its last picture stays till that one has come up over it.
export function useSeat({ kind, can = true, closes, spot, waits = false, off }) {
  const [mine] = useState(() => ({ kind })), seat = useSeatNow(), mode = waits || !seat ? "in" : overtaken(mine) ? "gone" : seat.mine === mine ? seat.mode : "in", latest = useRef({}), pressed = useRef(0); useEffect(() => { latest.current = { can, closes, spot, mode, waits, off }; });
  useEffect(() => (waits ? comes() : takeSeat({ kind, mine, spot: () => latest.current.spot?.() || null })), [kind, mine, waits]);
  useEffect(() => { if (mode !== "in" && mode !== "gone") freeMouse(); }, [mode]);
  // With a menu or the map open, time stands still as his picture does; on the maps of the Earth it is the Earth's again.
  const still = !["in", "earth", "gone"].includes(mode); useEffect(() => { if (!still) return undefined; holdTime(); return goOn; }, [still]);
  const escape = useRef(() => {
    const now = performance.now(), { can: may, closes: shuts, mode: is } = latest.current; if (now - pressed.current < TWICE_MS) return; pressed.current = now;
    if (is !== "in") { if (!coverAtPress()) setMode("in"); } else if (!shuts?.() && may) setMode("pause");
  });
  // (Before anything else of the game hears them.)
  useEffect(() => {
    const onKey = (event) => {
      const { can: may, mode: is, waits: made, off: call } = latest.current; if (is === "gone") return;
      if (made) { if (event.ctrlKey || event.metaKey || event.altKey) return; event.preventDefault(); event.stopPropagation(); if (event.key === "Escape" && !event.repeat) call?.(); return; }
      if (event.key === "Escape" && event.repeat) { event.preventDefault(); event.stopPropagation(); return; }
      if (!may || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.isComposing || isTyping(event.target)) return;
      const next = keyTo(event.code, is); if (next) { event.preventDefault(); event.stopPropagation(); setMode(next); return; }
      if (event.key === "Escape" && is === "in") { event.preventDefault(); event.stopPropagation(); escape.current(); }
    };
    window.addEventListener("keydown", onKey, true); return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  useEffect(() => onMouseLost(() => { if (latest.current.mode === "in" && latest.current.can && !latest.current.waits) escape.current(); }), []);
  // (With a window of the game open over it, Escape shuts that first. On the maps the key is theirs: SpaceMap.jsx.)
  useEscape(() => { if (latest.current.waits) latest.current.off?.(); else escape.current(); }, !["map", "earth", "gone"].includes(mode));
  return mode;
}
// An hour of the day takes a minute while he plays, till he leaves or goes to the maps of the Earth.
export const useSlowTime = (mode) => { const slow = mode !== "earth"; useEffect(() => (slow ? slowTime() : undefined), [slow]); };
