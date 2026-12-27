/*! Open Historia — what he needs next in space, on the card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rows of nextUp.js, the most pressing first. A press goes to where on the one map it is done, or to the Earth's own.
import React, { useMemo } from "react";
import { nextUp, shortRound } from "../../runtime/space/age/nextUp.js";
import { goOnEarth } from "./earthMaps.js";

// `here`: a place whose own card this stands on, so that it never sends him to where he is. `star`: the card of a star, which says only what its people go short of.
export function NextUp({ world, player, when, go, onTree, here = "", star = "", most }) {
  const rows = useMemo(() => (star ? shortRound(world, star, when.date) : nextUp(world, player, when.date).filter((row) => !here || row.go.place !== here || row.go.colony)).slice(0, most), [world, player, when.date, here, star, most]);
  if (!rows.length) return null;
  return <article className="oh-next">
    <small>{star ? "What they need here" : "What you need next"}</small>
    {rows.map((row) => <button type="button" key={row.key} onClick={() => (row.go.page === "research" ? onTree(row.go.pick) : row.go.map ? goOnEarth(row.go) : go(row.go))}><span>{row.words}</span><i aria-hidden="true">›</i></button>)}
  </article>;
}
