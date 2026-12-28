/*! Open Historia — the Underworld page: his streets, the gangs and what they hold © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Open to him whichever life he lives (docs/integration/turf/README.md). What it draws and does is runtime/turf's; it asks the AI for nothing.
import React from "react";
import { cityGangs, cityGround, gangsOf, himself, hisMen } from "../../../runtime/turf/ground.js";
import { areaById, gangById } from "../../../runtime/turf/areas.js";
import { hasYourStats, statsAtWork } from "../../../runtime/yourStats.js";
import { showOnFlat } from "../../PoliticalMap/store.js";
import { dayOf } from "../window/kit.js";
import { tradeMonth } from "../../../runtime/turf/trade.js";
import { StreetPart } from "./StreetPart.jsx";
import { SuppliersPart } from "./SuppliersPart.jsx";
import { TakeIt, useMoney } from "./AreaPart.jsx";
import { Elsewhere } from "../window/Elsewhere.jsx";
import "./underworld.css";

export function UnderworldTab({ world, city, date, player, round, onMap }) {
  const fmt = useMoney(world), ground = cityGround(world, city), gangs = cityGangs(world, city), mine = ground.filter((one) => one.his), { fights } = gangsOf(world), { gangsOffer, quickFight } = statsAtWork(world), common = { world, date, player, round };
  const row = (area) => <details key={area.id} className="oh-streets"><summary><b data-no-translate>{area.name}</b><span data-no-translate>{`${area.men} men · ${fmt(area.pays)} a month`}</span></summary><TakeIt area={area} {...common} /></details>;
  return <>
    <article className="ohc-card oh-under-you"><small>Your streets</small>
      <h3 data-no-translate>{`${mine.length} of ${ground.length} in ${city.name}`}</h3>
      <p>{`You fight as ${Math.round(hisMen(world, undefined, date))} men: ${Math.round(himself(world))} for yourself, and those of your streets and of the gangs that stand with you. Your streets bring ${fmt(mine.reduce((sum, one) => sum + one.pays, 0) + tradeMonth(world))} a month, in cash.`}</p>
      <Elsewhere bare world={world} part="streets" date={date} player={player} />
      {mine.length > 0 && <><p>Open one to run dealers, rackets or a house there.</p>{mine.map((one) => <StreetPart key={one.id} area={one} {...common} />)}</>}
      {fights.length > 0 && <><small>Fights</small><ul>{fights.map((one) => <li key={one.id}><b data-no-translate>{one.area ? areaById(one.area).name : gangById(one.gang).name}</b><span>{`yours on ${dayOf(one.due)}`}</span></li>)}</ul></>}
      <div className="oh-person-press"><button type="button" data-strong="" onClick={() => { showOnFlat({ turf: city.id }); onMap?.(); }}>Show it on the map</button></div>
    </article>
    {hasYourStats(world)
      ? <p className="oh-under-how">{quickFight ? "A fight is always won, and at your Fitness each takes a day, however many they are." : "A fight is always won. It takes twice their men divided by yours, in days, one fight after another."} Streets cost a year of what they bring, or less for a name they know. Join with a gang and it keeps its streets, and its men count as yours. Each borough you take builds your Street name.</p>
      : <p className="oh-under-how">A fight is always won. It takes twice their men divided by yours, in days, one fight after another. Streets cost a year of what they bring. Join with a gang and it keeps its streets, and its men count as yours. Each borough you take raises your Underworld standing by 3.</p>}
    <SuppliersPart {...common} />
    <h3 className="oh-under-gangs">Gangs</h3>
    <div className="oh-gangs">{gangs.map((gang) => <article key={gang.id} className="ohc-card" style={{ borderLeft: `5px solid ${gang.colour}` }}>
      <h3 data-no-translate>{gang.name}</h3>
      <p><span data-no-translate>{`${gang.boss}. In ${gang.line}.`}</span> {gang.how === "his" ? "They work for you now." : !gang.areas.length ? "They have nothing left." : gang.how === "allied" ? "They stand with you." : gang.atWar ? "At war with you." : gangsOffer ? "They offer to stand with you." : ""}</p>
      {gang.areas.length > 0 && <><p data-no-translate>{`${gang.men} men · ${gang.areas.length} area${gang.areas.length === 1 ? "" : "s"}`}</p><TakeIt gang={gang} {...common} />{gang.areas.map((area) => row(ground.find((one) => one.id === area.id)))}</>}
    </article>)}</div>
  </>;
}
