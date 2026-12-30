/*! Open Historia — what he needs next in space, on the card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rows of nextUp.js, the most pressing first. A press goes to where on the one map it is done, or to the Earth's own.
import React, { useMemo, useState } from "react";
import { nextUp, shortRound } from "../../runtime/space/age/nextUp.js";
import { goOnEarth } from "./earthMaps.js";

// `brief`: on the small card of the solar system, the first of them alone and in few words. `here`: a place whose own card this stands on, so that it never sends him to where he is, but for a part of that card he may not have seen (`form`). `star`: the card of a star, which says only what its people go short of.
export function NextUp({ world, player, when, go, onTree, here = "", star = "", most, brief = false }) {
  const rows = useMemo(() => (star ? shortRound(world, star, when.date) : nextUp(world, player, when.date).filter((row) => !here || row.go.place !== here || row.go.form || row.go.colony)), [world, player, when.date, here, star]), [all, setAll] = useState(false);
  if (!rows.length) return null;
  return <article className="oh-next" data-form="short">
    <small>{star ? "What they need here" : "What you need next"}</small>
    {(all ? rows : rows.slice(0, most)).map((row) => <button type="button" key={row.key} onClick={() => (row.go.page === "research" ? onTree(row.go.pick) : row.go.map || row.go.screen ? goOnEarth(row.go) : go(row.go))}><span>{(brief && row.brief) || row.words}</span><i aria-hidden="true">›</i></button>)}
    {!brief && rows.length > most && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${rows.length}`}</button>}
  </article>;
}
