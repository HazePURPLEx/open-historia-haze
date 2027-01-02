/*! Open Historia — back to what he was playing, from the maps, his menus or a game just opened © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useSyncExternalStore } from "react";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { findHim } from "../findHim.js";
import { openSpace } from "../openSpace.js";
import { keptFor, onKept, stillThere } from "./kept.js";
import { setMode } from "./seat.js";
import { useComing, useSeatNow } from "./useSeat.js";

const Back = ({ foot, onBack, children }) => <button type="button" className="oh-seat-back" onClick={onBack}><span>{foot ? "Back to your walk" : "Back to your ship"}</span>{children}</button>;
/** `game`: its id. */
export function SeatBack({ game }) {
  const seat = useSeatNow(), coming = useComing(), { plays } = useSyncExternalStore(onKept, () => keptFor(game)), world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (value) => String(value?.gameDate ?? "").slice(0, 10)) || "";
  if (coming) return null;
  if (seat) return ["in", "pause"].includes(seat.mode) ? null : <Back foot={seat.kind === "foot"} onBack={() => setMode("in")}>{seat.mode !== "earth" && <> <kbd>{seat.mode === "map" ? "M" : "Tab"}</kbd></>}</Back>;
  // (He has left the game in it, or its page was loaded again: there it is made anew, as he left it.)
  return plays && stillThere(world, date, plays) ? <Back foot={!["ship", "fleet", "weapon"].includes(plays.as)} onBack={() => { const at = findHim(world, date); openSpace({ back: true, place: typeof at === "string" ? at : "" }); }} /> : null;
}
