/*! Open Historia — what a page does for the rest of his game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the page of his streets, his companies, his religions and his Fame: what each does elsewhere today, a press away (runtime/elsewhere.js).
import React, { useMemo } from "react";
import { elsewhereOf } from "../../../runtime/elsewhere.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { goTo } from "./trail.js";

export function Elsewhere({ world, part, date, player, country = "", bare = false }) {
  const rows = useMemo(() => elsewhereOf(world, part, { date, player, country }), [world, part, date, player, country]); if (!rows.length) return null;
  return <section className={bare ? undefined : "ohc-card"} aria-label="What this does elsewhere">
    <small>What this does elsewhere</small>
    {rows.map((row) => <button type="button" className="oh-win-row" key={row.name} onClick={() => goTo(row.to)}><span data-no-translate>{row.name}</span><b data-no-translate>{row.does}</b></button>)}
  </section>;
}

// The last thing on a page of the one window (OneWindow.jsx), on each in the same spot: which part of his game the page is, by its screen and the page of it. A page that isn't here, or has nothing to
// say today, shows nothing. One more is a line here, and its sum in runtime/elsewhere.js.
const PAGES = { "business:companies": "companies" };
const whole = (value) => value;
function AtTheEnd({ part }) {
  const world = useRuntimeState("world", whole), game = useRuntimeState("game", whole);
  return world && game ? <Elsewhere world={world} part={part} date={game.gameDate} player={game.country} /> : null;
}
export const PageElsewhere = ({ screen = "", tab = "" }) => { const part = PAGES[`${screen}:${tab}`]; return part ? <AtTheEnd part={part} /> : null; };
