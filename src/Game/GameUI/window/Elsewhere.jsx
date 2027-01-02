/*! Open Historia — what a page does for the rest of his game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the page of his streets, his companies, his religions and his Fame: what each does elsewhere today, a press away (runtime/elsewhere.js).
import React, { useMemo } from "react";
import { elsewhereOf } from "../../../runtime/elsewhere.js";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { openSpace } from "../../Space/openSpace.js";
import { goTo } from "./trail.js";

const NONE = Object.freeze([]);
// (Space is no screen of the one window: it opens on the map.)
const show = (to) => { if (to.screen !== "space") { goTo(to); return; } window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } })); openSpace({ place: to.place || "" }); };
export function Elsewhere({ world, part, date, player, country = "", beats = NONE, bare = false }) {
  const rows = useMemo(() => elsewhereOf(world, part, { date, player, country, beats }), [world, part, date, player, country, beats]); if (!rows.length) return null;
  return <section className={bare ? undefined : "ohc-card"} aria-label="What this does elsewhere">
    <small>What this does elsewhere</small>
    {rows.map((row) => <button type="button" className="oh-win-row" key={row.name} onClick={() => show(row.to)}><span data-no-translate>{row.name}</span><b data-no-translate>{row.does}</b></button>)}
  </section>;
}

// The last thing on a page of the one window (OneWindow.jsx), on each in the same spot: which part of his game the page is, by its screen and the page of it. A page that isn't here, or has nothing to
// say today, shows nothing. One more is a line here, and its sum in runtime/elsewhere.js.
const PAGES = { "business:companies": "companies", "business:money": "money", "people:circle": "people" };
const whole = (value) => value;
function AtTheEnd({ part }) {
  const world = useRuntimeState("world", whole), game = useRuntimeState("game", whole);
  return world && game ? <Elsewhere world={world} part={part} date={game.gameDate} player={game.country} beats={getActiveWorldDirection()?.scriptedEvents} /> : null;
}
// (`who`: whose page it is, where it is one person's: the list is of all of them.)
export const PageElsewhere = ({ screen = "", tab = "", who = "" }) => { const part = PAGES[`${screen}:${tab}`]; return part && !who ? <AtTheEnd part={part} /> : null; };
