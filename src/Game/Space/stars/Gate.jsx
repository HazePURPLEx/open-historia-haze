/*! Open Historia — the gate at a star, or at the Sun © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { knows } from "../../../runtime/space/program.js";
import { gateOpen, gatePrice, hisStar, hisStars, withGate } from "../../../runtime/space/age/starMap.js";
import { spaceHolds } from "../../../runtime/space/age/credits.js";
import { YouHave } from "../ChangeMoney.jsx";
import { creditSaid, daySaid } from "../spaceView.js";

// Whole fleets step through on the day they set off, between any two that are open.
export function Gate({ star, world, player, when, said, onTree }) {
  const { date } = when, sun = star === "sun", can = knows(world, "Star Gates", date), on = hisStar(world, star, date).gate, open = gateOpen(world, star, date), tried = can && !on ? withGate(world, player, star, when) : null;
  return <article>
    <small>Star gate</small>
    {on ? <p>{open ? "It is open. Whole fleets step through it to any other gate of yours, the day they set off." : <>It is being built, and opens on <span data-no-translate="">{daySaid(on)}</span>.</>}</p>
      : <p>{sun ? "One here and one at a star, and it is a single step between them." : "With one here and one at the Sun, it is a single step between them."}</p>}
    {!can && <button type="button" className="oh-win-quiet" onClick={() => onTree("Star Gates")}>You need Star Gates first</button>}
    {can && !on && <>{tried.problem && <p className="oh-space-under">{tried.problem}</p>}<button type="button" className="oh-space-go" disabled={said.busy || Boolean(tried.problem)} onClick={() => void said.write((was) => withGate(was, player, star, when))}>Build a gate here, {creditSaid(gatePrice())}</button>{!tried.problem && <YouHave holds={spaceHolds(world, player)} />}</>}
    {on && open && !Object.entries(hisStars(world, date)).some(([key, one]) => key !== star && one.gate) && <p className="oh-space-under">It leads nowhere until there is another.</p>}
  </article>;
}
