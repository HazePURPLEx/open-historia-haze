/*! Open Historia — taking the seat: the two keys, and what a mode asks for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { isTyping, useEscape } from "../../GameUI/useEscape.js";
import { goOn, holdTime } from "../../Live/clock.js";
import { keyTo, onSeat, seatNow, setMode, takeSeat } from "./seat.js";
import "./seat.css";

export const useSeatNow = () => useSyncExternalStore(onSeat, seatNow, seatNow);
// `kind`: "ship" or "foot"; `can`: the keys work now (not on the way to another world, nor while he talks to somebody or has his things open); `onEsc`: what Escape does while he plays.
// Gives the mode. Whoever uses it has the class `oh-seat` and `data-mode` on what it draws (seat.css), draws and moves nothing but in "in", and takes the pointer again itself as he comes back.
export function useSeat({ kind, can = true, onEsc }) {
  const seat = useSeatNow(), mode = seat?.mode || "in", latest = useRef({}); useEffect(() => { latest.current = { can, onEsc, mode }; });
  useEffect(() => takeSeat({ kind }), [kind]);
  useEffect(() => { if (mode !== "in" && document.pointerLockElement) document.exitPointerLock(); }, [mode]);
  // With the map or his menus open, time stands still as his picture does.
  const plays = mode === "in"; useEffect(() => { if (plays) return undefined; holdTime(); return goOn; }, [plays]);
  // (Before anything else of the game hears them.)
  useEffect(() => {
    const onKey = (event) => {
      const { can: may, onEsc: esc, mode: is } = latest.current; if (!may || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.isComposing || isTyping(event.target)) return;
      const next = keyTo(event.code, is); if (next) { event.preventDefault(); event.stopPropagation(); setMode(next); return; }
      if (event.key === "Escape" && is === "in") { event.preventDefault(); event.stopPropagation(); esc?.(); }
    };
    window.addEventListener("keydown", onKey, true); return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  // (With a window of the game open over it, Escape shuts that first.)
  useEscape(() => { if (latest.current.mode !== "in") setMode("in"); else latest.current.onEsc?.(); });
  return mode;
}
