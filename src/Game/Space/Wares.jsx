/*! Open Historia — his rare goods: what he has of each, where it comes from, and what to do with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them on the overview, once he has a colony; and each where it is used, with its button. What they do is runtime/space/age/wares.js.
import React from "react";
import { barsOf, canGreen, stageOfWorld } from "../../runtime/space/age/green.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { comesIn, hasOf, loadsSaid, seedsFor, seedWorlds, sowDays, WARES, withSown } from "../../runtime/space/age/wares.js";
import { placeName } from "../../runtime/space/places.js";

export function WaresCard({ world, date, go }) {
  const homes = coloniesOf(world, date), comes = comesIn(world, date); if (!homes.length) return null;
  const sow = [...new Set(homes.map(({ place }) => place))].filter((place) => canGreen(place, world) && seedsFor(world, place, date)), has = hasOf(world, "seeds");
  return <article>
    <small>Rare goods</small>
    {Object.values(WARES).map((one) => { const many = hasOf(world, one.key); return <div key={one.key}>
      <div className="oh-space-line"><span>{one.name}</span><b>{many ? loadsSaid(many) : "None yet"}</b></div>
      <p className="oh-space-under">{comes[one.key] ? `${loadsSaid(comes[one.key])} more each month.` : one.from} {one.does}</p>
    </div>; })}
    {has >= 1 && sow.map((place) => <button type="button" className="oh-win-row" key={place} onClick={() => go({ place })}><span>Sow seeds on {placeName(place)}</span><em>{stageOfWorld(barsOf(world, place)).name}</em></button>)}
  </article>;
}
const daysOfWork = (n) => `${n.toLocaleString("en-GB")} ${n === 1 ? "day" : "days"}`;
// On a green world: that it gives them.
export function SeedsGiven({ place, world, date }) { const one = seedWorlds(world, date).find((each) => each.place === place); return one ? <p>It gives you {loadsSaid(one.loads)} of living seeds a month.</p> : null; }
// On a world that is being made green: how many to sow, once he has any.
export function Seeds({ place, world, when, said }) {
  const has = Math.floor(hasOf(world, "seeds")), wants = seedsFor(world, place, when.date), most = Math.min(has, wants), sow = (many) => void said.write((was) => withSown(was, place, many, when));
  if (!has || stageOfWorld(barsOf(world, place)).key === "earth" && !wants) return <SeedsGiven place={place} world={world} date={when.date} />;
  return <article>
    <small>Living seeds</small>
    <div className="oh-space-line"><span>You have</span><b>{loadsSaid(has)}</b></div>
    <p>{wants ? `Each load does ${daysOfWork(sowDays(world))} of the work here at once.` : "Seeds take here once something is at work on this world."}</p>
    {most >= 1 && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => sow(most)}>{most === 1 ? "Sow 1 load" : `Sow ${most} loads`}</button>}
    {most > 1 && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => sow(1)}>Sow only 1</button>}
  </article>;
}
