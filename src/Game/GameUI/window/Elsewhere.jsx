/*! Open Historia — what a page does for the rest of his game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the page of his streets, his companies, his religions and his Fame: what each does elsewhere today, a press away (runtime/elsewhere.js).
import React, { useMemo } from "react";
import { elsewhereOf } from "../../../runtime/elsewhere.js";
import { goTo } from "./trail.js";

export function Elsewhere({ world, part, date, player, country = "", bare = false }) {
  const rows = useMemo(() => elsewhereOf(world, part, { date, player, country }), [world, part, date, player, country]); if (!rows.length) return null;
  return <section className={bare ? undefined : "ohc-card"} aria-label="What this does elsewhere">
    <small>What this does elsewhere</small>
    {rows.map((row) => <button type="button" className="oh-win-row" key={row.name} onClick={() => goTo(row.to)}><span data-no-translate>{row.name}</span><b data-no-translate>{row.does}</b></button>)}
  </section>;
}
