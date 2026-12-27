/*! Open Historia — the card of the near stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map while he looks at the stars round the Sun: those he has to do with first. `at.pick`: a fleet on its way between two of them.
import React, { useState } from "react";
import { AGE_ENGINES } from "../../../runtime/space/orbits.js";
import { fleetAt, fleetsOf } from "../../../runtime/space/age/fleets.js";
import { roadOn } from "../../../runtime/space/age/roads.js";
import { piratesOn, starSaid } from "../../../runtime/space/age/pirates.js";
import { gateOpen, hisStars } from "../../../runtime/space/age/starMap.js";
import { NOVA, NOVA_STAR } from "../../../runtime/space/age/nova.js";
import { NOVA_WORLD } from "../../../runtime/space/age/novaWorld.js";
import { isFar, STARS, starNamed, starOf } from "../../../runtime/space/age/stars.js";
import { peopleSaid } from "../colonySaid.js";
import { farSaid, fleetLine, spanSaid } from "../spaceView.js";
import "./stars.css";

// His fleets on their way from one star to another.
const between = (world, date) => fleetsOf(world).map((one) => { const now = fleetAt(world, one.id, date); return { id: one.id, name: one.name, flying: now.state === "flying" && starOf(now.from) !== starOf(now.to), part: now.part, says: fleetLine(world, one, date) }; }).filter((one) => one.flying);

export const roadSaid = (road, date) => (!road ? "" : road.arrives === date ? "One step" : spanSaid((new Date(road.arrives) - new Date(road.leaves)) / 864e5));

export function StarsCard({ world, when, at, go, onTree }) {
  const { date } = when, his = hisStars(world, date), further = Object.keys(his).filter((key) => isFar(key) && (his[key].seen || his[key].colonies.length || his[key].fleets.length)).sort((a, b) => his[b].people - his[a].people || starNamed(a).ly - starNamed(b).ly), [all, setAll] = useState(false), seen = STARS.filter(({ key }) => his[key].seen).length, mine = STARS.filter(({ key }) => his[key].colonies.length || his[key].fleets.length || his[key].seen).sort((a, b) => his[b.key].people - his[a.key].people || a.ly - b.ly), rest = STARS.filter((one) => !mine.includes(one)), flying = between(world, date), pirates = piratesOn(world, date), road = roadOn(world, "earth", "p:proxima-centauri:1", date);
  const row = ({ key, name }) => { const one = his[key]; return <button type="button" className="oh-win-row" key={key} data-his={one.colonies.length ? "" : undefined} onClick={() => go({ star: key, level: 2 })}><span>{name}</span><em>{one.colonies.length ? <><span data-no-translate="">{one.colonies[0].name}</span>, {peopleSaid(one.people)}</> : one.seen ? "Your ships have been here" : farSaid(key)}</em></button>; };
  return <>
    <article>
      <p className="oh-space-says">{seen ? <>Your ships have been to {seen} of the forty.</> : "Nobody has been to any of them. Press one to see its worlds."}</p>
      <div className="oh-space-line"><span>The nearest star</span><b>{road ? roadSaid(road, date) === "One step" ? "One step" : `${roadSaid(road, date)} by ${AGE_ENGINES[road.engine]?.label || "ship"}` : "Out of reach"}</b></div>
      {!road && <button type="button" className="oh-win-quiet" onClick={() => onTree("Antimatter Engine")}>You need an engine that can leave for a star</button>}
    </article>
    {flying.length > 0 && <article><small>On the way</small>{flying.map((one) => <button type="button" className="oh-space-trip" key={one.id} aria-pressed={at.pick === one.id} onClick={() => go({ pick: at.pick === one.id ? "" : one.id })}><span data-no-translate="">{one.name}</span><em>{one.says}</em><i aria-hidden="true"><b style={{ width: `${Math.round(one.part * 100)}%` }} /></i></button>)}{at.pick && flying.some((one) => one.id === at.pick) && <button type="button" className="oh-win-quiet" onClick={() => go({ page: "fleets", pick: at.pick })}>Its orders and ships</button>}</article>}
    {pirates?.base && <article><small>Pirates</small><button type="button" className="oh-win-row" onClick={() => go({ star: pirates.base, level: 2 })}><span>They live at {starSaid(pirates.base)}</span><em>{farSaid(pirates.base)}</em></button></article>}
    {his[NOVA_STAR.key] && <article><small>The way only you know</small><button type="button" className="oh-win-row" onClick={() => go({ place: NOVA })}><span>{NOVA_WORLD.name}</span><em>{farSaid(NOVA_STAR.key)}</em></button></article>}
    {mine.length > 0 && <article><small>Where you have been</small>{mine.map(row)}</article>}
    {further.length > 0 && <article><small>Further out in the galaxy</small>{further.slice(0, 12).map((key) => row(starNamed(key)))}</article>}
    <article><small>{mine.length ? "The others" : "The nearest first"}</small>{(all ? rest : rest.slice(0, 8)).map(row)}{rest.length > 8 && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${rest.length}`}</button>}</article>
    <article><button type="button" className="oh-win-row" onClick={() => go({ star: "sun", level: 2 })}><span>The Sun</span><em>{gateOpen(world, "sun", date) ? "Its gate is open" : "Home"}</em></button></article>
  </>;
}
