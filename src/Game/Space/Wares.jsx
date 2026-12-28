/*! Open Historia — his rare goods: what he has of each, where it comes from, and what to do with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them on the overview, once he has a colony; and each where it is used, with its button. What they do is runtime/space/age/wares.js.
import React from "react";
import { barsOf, canGreen, stageOfWorld } from "../../runtime/space/age/green.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { comesIn, crystalDays, crystalPrice, crystalsFor, hasOf, holesNear, loadsSaid, seedsFor, seedWorlds, sowDays, WARES, withCrystals, withCrystalWorks, withSown } from "../../runtime/space/age/wares.js";
import { holesIn } from "../../runtime/space/age/holes.js";
import { REGIONS } from "../../runtime/space/age/galaxyShape.js";
import { regionName } from "../../runtime/space/age/galaxy.js";
import { placeName } from "../../runtime/space/places.js";
import { daySaid, moneySaid } from "./spaceView.js";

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
    {holesNear(world).map(({ hole, on }) => <button type="button" className="oh-win-row" key={hole.key} onClick={() => go({ star: hole.key })}><span>{on ? "Crystal works at" : "Grow crystals at"} {hole.name}</span></button>)}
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
// At a black hole: his works there, or what they cost him.
export function HoleWorks({ hole, world, player, when, said, go }) {
  if (!hole) return null;
  const near = holesNear(world).find((one) => one.hole.key === hole.key);
  return <article>
    <small>Black hole crystals</small>
    <p>{WARES.crystals.does}</p>
    {!near ? <><p>Your people have to be in {hole.region ? regionName(world, hole.region) : "its region"} first.</p>{hole.region > 0 && <button type="button" className="oh-win-quiet" onClick={() => go({ region: hole.region, level: 4 })}>See {REGIONS[hole.region - 1].name}</button>}</>
      : near.on ? <p>Your works here have stood since <span data-no-translate="">{daySaid(near.on)}</span>. They grow {loadsSaid(near.loads)} a month.</p>
        : <><p>Works here grow {loadsSaid(near.loads)} a month.</p><button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withCrystalWorks(was, player, hole.key, when))}>Build crystal works here, {moneySaid(crystalPrice(world))}</button></>}
    {near && <div className="oh-space-line"><span>You have</span><b>{loadsSaid(hasOf(world, "crystals"))}</b></div>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
// On the card of a region: the black hole in it.
export function HolesHere({ n, go }) { const all = holesIn(n); return all.length ? <article><small>Black hole</small>{all.map((one) => <button type="button" className="oh-win-row" key={one.key} onClick={() => go({ star: one.key })}><span>{one.name}</span><em>Crystals grow there</em></button>)}</article> : null; }
// Beside his research: how many to use on it, once he has any.
export function Crystals({ world, player, when, said }) {
  const has = Math.floor(hasOf(world, "crystals")); if (!has) return null;
  const wants = crystalsFor(world, player, when.date), most = Math.min(has, wants), use = (many) => void said.write((was) => withCrystals(was, player, many, when));
  return <article>
    <small>Black hole crystals</small>
    <div className="oh-space-line"><span>You have</span><b>{loadsSaid(has)}</b></div>
    <p>{wants ? `Each load does ${daysOfWork(crystalDays(world))} of research at once, in everything under way. ${loadsSaid(wants)} ${wants === 1 ? "brings" : "bring"} the next find.` : "They work on whatever is under way. Nothing is now."}</p>
    {most >= 1 && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => use(most)}>{most === 1 ? "Use 1 load" : `Use ${most} loads`}</button>}
    {most > 1 && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => use(1)}>Use only 1</button>}
  </article>;
}
