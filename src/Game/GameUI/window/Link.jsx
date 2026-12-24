/*! Open Historia — a name that leads to its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// <Link to={{ kind: "person", id, name, country }}>Emmanuel Macron</Link>: a press opens what the game keeps of it, and Back comes back
// (spots.js, trail.js). With nothing kept, the name alone.
import React from "react";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { usesPhoneForChats } from "../hudDock.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import "./openSpot.js";
import { spotOf } from "./spots.js";
import { goTo } from "./trail.js";
// (The window's look stands on Politics' and after it, whichever of them is asked for first.)
import "../politics/politics.css";
import "./window.css";

// (Power is a screen of a game played as one person: in any other, somebody in power is only a name.)
const dateOf = (game) => String(game?.gameDate ?? "");
export function Link({ to, children }) {
  const date = useRuntimeState("game", dateOf) || "", said = children || to?.name;
  const events = useRuntimeState("events", (all) => (to?.kind === "event" ? all : null), to?.kind);
  const key = useRuntimeState("world", (world) => { const spot = spotOf(world, to, { date, beats: getActiveWorldDirection()?.scriptedEvents || [], events }); return spot && (spot.screen !== "power" || usesPhoneForChats(world)) ? JSON.stringify(spot) : ""; }, `${JSON.stringify(to)}:${date}:${events?.length || 0}`) || "";
  if (!key || !said) return <span data-no-translate>{said}</span>;
  return <button type="button" className="oh-link" onClick={(event) => { event.stopPropagation(); goTo(JSON.parse(key)); }} data-no-translate>{said}</button>;
}
export default Link;
