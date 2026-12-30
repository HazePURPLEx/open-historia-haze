/*! Open Historia — a war on a country's card on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who is winning, how much each has there and in what state, on the day the map shows.
import React from "react";
import { conditionWord } from "../../runtime/warForces.js";

const thousands = (value) => (value >= 1 ? `${Math.round(value).toLocaleString("en-GB")},000` : Math.max(100, Math.round(value * 10) * 100).toLocaleString("en-GB"));
// Whoever has units of his own there is as many as they are, like their counters, and not what they are worth (runtime/regions/film.js).
const howMany = (army) => (army.units ? army.units.reduce((sum, unit) => sum + unit.count, 0).toLocaleString("en-GB") : thousands(army.thousands));
const beside = (army) => !army.lead && Boolean(army.units);
// `war`: a day of it (timeline.js); `held`: [{ who, taken, of, colour }], what each side has of the other's land.
// `yours`: what he has in it, in words (runtime/hisPart.js). `onOrders` opens the Wars page; `his`: one of its two sides does as he says.
export function WarBox({ war, held, names, yours = "", onWatch = null, onOrders = null, his = false }) {
  return <dl className="oh-flat-war">
    <div><dt>{war.over ? "The war" : "At war"}</dt><dd className={war.over ? undefined : "warn"} data-no-translate>{war.title}, <span>day</span> {war.day + 1}</dd></div>
    {(held || []).filter((one) => one.of > 0).map((one) => <div key={one.who}><dt><span data-no-translate>{names(one.who)}</span> <span>holds</span></dt><dd data-no-translate>{one.taken} <span>of</span> {one.of} <span>places</span></dd><span className="oh-flat-bar" aria-hidden="true"><i style={{ background: one.colour, width: `${(one.taken / one.of) * 100}%` }} /></span></div>)}
    {war.armies.filter((army) => !beside(army)).map((army) => <div key={`${army.side}:${army.who}`}><dt><span data-no-translate>{names(army.who)}</span> <span>{army.side === war.home && (!war.about || army.who === war.about) ? "has" : "sent"}</span></dt><dd data-no-translate>{howMany(army)}, {conditionWord(army.condition)}</dd></div>)}
    {war.armies.filter(beside).map((army) => <div key={`his:${army.side}`}><dt>You sent</dt><dd data-no-translate>{army.units.map((unit) => `${unit.count.toLocaleString("en-GB")} ${unit.name}`).join(", ")}, {conditionWord(army.condition)}</dd></div>)}
    {yours && !war.armies.some(beside) && <div><dt>You sent</dt><dd data-no-translate>{yours}</dd></div>}
    {war.armies.length > 0 && <p>On the map, each counter is part of an army: what it is, how many soldiers, and how worn out they are.</p>}
    {onOrders && <button type="button" className="oh-flat-more" onClick={onOrders}>{his || yours ? "Give orders" : "Who is winning, and why"}</button>}
    {onWatch && <button type="button" className="oh-flat-more" onClick={onWatch}>Watch the war</button>}
  </dl>;
}
