/*! Open Historia — how much of a country's House is his, on Power © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A line for each house, or for the circle where nobody votes, and the way to it on the Architect's page (openWeb.js).
import React from "react";
import { CIRCLE_HIS, holdOf, kindOf, membersOf, seatsNow } from "../../../runtime/theHouse.js";
import { EUROPE, inEurope } from "../../../runtime/theUnion.js";
import { openWeb } from "./openWeb.js";

export function YoursInTheHouse({ world, place, date }) {
  const members = membersOf(world, place, { date }), circle = kindOf(world, place) === "circle";
  return <article className="ohc-card"><small>{circle ? "Yours in the circle" : "Yours in the House"}</small>
    {circle ? <div className="pol-line"><span>Voices</span><b data-no-translate>{`${holdOf(world, place, { date }).voices} / ${CIRCLE_HIS}`}</b></div>
      : seatsNow(world, place, { date }).map((one) => <div className="pol-line" key={one.house}><span data-no-translate>{one.house}</span><b data-no-translate>{`${members.filter((each) => each.house === one.house).reduce((sum, each) => sum + each.votes, 0)} / ${one.of}`}</b></div>)}
    <p>Women of yours in politics vote as you ask, and bring friends. You bring laws, and bring governments down, from there.</p>
    <span className="oh-person-press">
      <button type="button" onClick={() => openWeb({ view: "house", land: place })}>{circle ? "Open the circle" : "Open the House"}</button>
      {inEurope(world, place) && <button type="button" onClick={() => openWeb({ view: "house", land: EUROPE })}>Europe</button>}
      <button type="button" onClick={() => openWeb()}>Your web</button>
    </span>
  </article>;
}
