/*! Open Historia — a war at one look, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who is winning and why, what the last skip brought, and how much of whose land is held, before anything else is said of a war
// (runtime/warGlance.js). It only draws.
import React from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";

const DOES = { attack: "attacking", hold: "holding", leave: "going home", talk: "talking" };
const day = (date) => formatGameDateReadable(date, "D MMMM") || date;

export function WarGlance({ war, glance, last, names }) {
  const sides = glance?.sides, tone = (side) => (glance?.mine === side ? "yours" : glance?.mine >= 0 ? "theirs" : side ? "second" : "first");
  return <div className="oh-war-glance">
    {sides && <>
      <div className="oh-war-sides">{sides.map((one, side) => <div key={one.who} data-side={tone(side)}>
        <span><b data-no-translate>{names(one.who)}</b>{glance.mine === side && <i>your side</i>}</span>
        <span><span>{DOES[one.does]}</span>, <span>{one.condition}</span></span>
      </div>)}</div>
      <div className="oh-war-bar" aria-hidden="true">{sides.map((one, side) => <i key={one.who} data-side={tone(side)} style={{ flexGrow: Math.max(0.03, Math.min(0.97, one.part)) }} />)}</div>
      {glance.odds && <p className="oh-war-odds" data-no-translate>{glance.odds}</p>}
      {glance.doing.map((line) => <p key={line} data-no-translate>{line}</p>)}
    </>}
    {war.held && !war.over && <p data-no-translate>{war.held}.</p>}
    {last && <div className="oh-war-last"><small><span>Since</span> <span data-no-translate>{day(last.from)}</span></small>{last.lines.map((line) => <p key={line} data-no-translate>{line}</p>)}</div>}
  </div>;
}
