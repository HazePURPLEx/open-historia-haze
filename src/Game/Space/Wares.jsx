/*! Open Historia — his rare goods: what he has of each, where it comes from, and what to do with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them on the overview, once he has a colony; and each where it is used, with its button. What they do is runtime/space/age/wares.js.
import React, { useId, useState } from "react";
import { ruleNumber } from "../../runtime/rules/numbers.js";
import { barsOf, canGreen, stageOfWorld } from "../../runtime/space/age/green.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { comesIn, crystalDays, crystalPrice, crystalsFor, hasOf, holesNear, loadsSaid, seedsFor, seedWorlds, sowDays, WARES, withCrystals, withCrystalWorks, withSown } from "../../runtime/space/age/wares.js";
import { holesIn } from "../../runtime/space/age/holes.js";
import { REGIONS } from "../../runtime/space/age/galaxyShape.js";
import { regionName } from "../../runtime/space/age/galaxy.js";
import { luxuriesFor, luxuriesOn, luxuryOf, luxuryPull } from "../../runtime/space/age/luxuries.js";
import { bidsFor, chartPrice, nextChart, nextRelic, relicPlaces, relicsKnown, relicsOf, relicWorld, showrooms, withChart, withRelicShown, withRelicSold } from "../../runtime/space/age/relics.js";
import { canMake, feastMood, fuelBuyers, fuelEach, fuelPays, MADE_OF, takesOf, wantFuel, withFeast, withFuelSold, withFuelStopped, withMade } from "../../runtime/space/age/spareGoods.js";
import { starOf } from "../../runtime/space/age/stars.js";
import { placeName } from "../../runtime/space/places.js";
import { lightYears } from "./galaxy/galaxySaid.js";
import { daySaid, moneySaid } from "./spaceView.js";

// What was said to a press on one card is read there, and not on every card of the page.
let pressed = "";
const useOwn = (said) => { const id = useId(); return { busy: said.busy, error: pressed === id ? said.error : "", clear: said.clear, write: (...all) => { pressed = id; return said.write(...all); } }; };
export function WaresCard({ world, date, when, said, go }) {
  const homes = coloniesOf(world, date), comes = comesIn(world, date), [bad, setBad] = useState(""); if (!homes.length) return null;
  const sow = [...new Set(homes.map(({ place }) => place))].filter((place) => canGreen(place, world) && seedsFor(world, place, date)), has = hasOf(world, "seeds");
  return <article>
    <small>Rare goods</small>
    {Object.values(WARES).map((one) => { const many = hasOf(world, one.key), can = MADE_OF[one.key] ? canMake(world, one.key, date) : 0, make = (loads) => { setBad(one.key); void said.write((was) => withMade(was, one.key, loads, when)); }; return <div key={one.key}>
      <div className="oh-space-line"><span>{one.name}</span><b>{many ? loadsSaid(many) : "None yet"}</b></div>
      <p className="oh-space-under">{comes[one.key] ? `${loadsSaid(comes[one.key])} more each month.` : one.from} {one.does}</p>
      {can > 0 && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => make(1)}>Make 1 load, from {loadsSaid(takesOf(world, one.key))} of {MADE_OF[one.key].of}</button>}
      {can > 1 && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => make(can)}>Make {loadsSaid(can)}, from all you can spare</button>}
      {bad === one.key && said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </div>; })}
    {has >= 1 && sow.map((place) => <button type="button" className="oh-win-row" key={place} onClick={() => go({ place })}><span>Sow seeds on {placeName(place)}</span><em>{stageOfWorld(barsOf(world, place)).name}</em></button>)}
    {holesNear(world).map(({ hole, on }) => <button type="button" className="oh-win-row" key={hole.key} onClick={() => go({ star: hole.key })}><span>{on ? "Crystal works at" : "Grow crystals at"} {hole.name}</span></button>)}
  </article>;
}
// Who buys his starlight fuel, once he has had any.
export function FuelCard({ world, when, said: every }) {
  const said = useOwn(every), { date } = when, buys = fuelBuyers(world, date), has = hasOf(world, "fuel"), [to, setTo] = useState(""), wants = wantFuel(world, date); if (!buys.length && !has) return null;
  return <article>
    <small>Starlight fuel for countries</small>
    <p>Each takes {loadsSaid(fuelEach(world))} on the 1st of a month and pays {moneySaid(fuelPays(world))} a month. The more they fly on it, the more they need you.</p>
    {buys.map((one) => <div className="oh-space-line" key={one.country}><span data-no-translate="">{one.country}</span><b>{one.sent ? "Has it this month" : "Waits for more"} <button type="button" className="oh-link" disabled={said.busy} onClick={() => void said.write((was) => withFuelStopped(was, one.country, when))}>Stop</button></b></div>)}
    {wants.length > 0 && <label className="oh-space-line"><span>Sell it to</span><select value={to} disabled={said.busy} onChange={(event) => setTo(event.target.value)}><option value="">Choose</option>{wants.map((one) => <option key={one} value={one} data-no-translate="">{one}</option>)}</select></label>}
    {to && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withFuelSold(was, to, when), () => setTo(""))}>Sell it to them</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
// The charts he has bought and may buy, and where they lead.
export function ChartsCard({ world, player, when, said: every, go }) {
  const said = useOwn(every), { date } = when, places = relicPlaces(world, date), next = nextChart(world, date); if (!coloniesOf(world, date).length) return null;
  return <article>
    <small>Star charts</small>
    <p>Somebody lived round a few of the far stars long ago, and left things in the ground. Each chart leads you to the next of them, further out than the last.</p>
    {places.map((one) => <button type="button" className="oh-win-row" key={one.star} onClick={() => go({ place: one.place })}><span>Relics on {one.name}</span><em>{one.his ? "Your people dig there" : lightYears(one.ly)}</em></button>)}
    {next && <button type="button" className="oh-space-go" data-quiet={places.length ? "" : undefined} disabled={said.busy} onClick={() => void said.write((was) => withChart(was, player, when))}>Buy a star chart, {moneySaid(chartPrice(world))}</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
// What his people have dug up: whom to sell it to, and where it stands.
export function RelicsCard({ world, player, when, said: every }) {
  const said = useOwn(every), { date } = when, all = relicsOf(world), rooms = showrooms(world), [open, setOpen] = useState(""); if (!all.length) return null;
  return <article>
    <small>Alien relics</small>
    {all.map((one) => { const at = rooms.find(({ id }) => id === one.home); return <div key={one.id}>
      <button type="button" className="oh-win-row" aria-expanded={open === one.id} onClick={() => { said.clear(); setOpen(open === one.id ? "" : one.id); }}><span>{one.name}</span><em>{at ? <>On show at <span data-no-translate="">{at.name}</span></> : `From ${placeName(one.place)}`}</em></button>
      {open === one.id && <div className="oh-fleet-in">
        <p>Dug up on {placeName(one.place)} on <span data-no-translate="">{daySaid(one.on)}</span>. Others bid each month.</p>
        {bidsFor(world, one.id, date).map((bid) => <button type="button" className="oh-win-row" key={bid.key} disabled={said.busy} onClick={() => void said.write((was) => withRelicSold(was, player, one.id, bid.key, when), () => setOpen(""))}><span>Sell it: {bid.who}</span><em>{moneySaid(bid.amount)}</em></button>)}
        {rooms.length > 0 && <label className="oh-space-line"><span>Show it at</span><select value={at ? at.id : ""} disabled={said.busy} onChange={(event) => { const home = event.target.value; void said.write((was) => withRelicShown(was, one.id, home, when)); }}><option value="">Put away</option>{rooms.map((room) => <option key={room.id} value={room.id} data-no-translate="">{room.name}</option>)}</select></label>}
        {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
      </div>}
    </div>; })}
  </article>;
}
// On the card of a world that has relics, once he knows of them.
export function RelicsHere({ place, world, date }) {
  const star = starOf(place); if (!star || relicWorld(star) !== place || !relicsKnown(world, star, date)) return null;
  const next = nextRelic(world, place, date);
  return <article><small>Alien relics</small><p>Somebody lived here once, and is long gone. What they made is still in the ground.</p><p>{next ? <>Your people dig. The next is up on <span data-no-translate="">{daySaid(next)}</span>.</> : "Send people to live here, and they will dig it up."}</p></article>;
}
// On the card of a colony: what its world makes that no other does, and what it has of the others.
export function LuxuriesHere({ colony, world, date }) {
  const name = luxuryOf(colony.place); if (!name) return null;
  const makes = luxuriesOn(world, date).some(({ place }) => place === colony.place), has = luxuriesFor(world, colony, date), more = Math.round((luxuryPull(world, colony, date) - 1) * 100), from = ruleNumber(world, "g-lux-from"), city = ruleNumber(world, "g-lux-city");
  return <article>
    <small>Luxuries</small>
    <div className="oh-space-line"><span>Made here, and nowhere else</span><b>{name}</b></div>
    {!makes && Number.isFinite(from) && <p className="oh-space-under">It is made once {from.toLocaleString("en-GB")} people live on this world.</p>}
    {has.length ? <><p>People here have {has.slice(0, 6).map((one) => one.name).join(", ")}{has.length > 6 ? ` and ${has.length - 6} more` : ""}.</p><p className="oh-space-under">{more}% more people move here for that.</p></>
      : colony.people < city && Number.isFinite(city) ? <p className="oh-space-under">From {city.toLocaleString("en-GB")} people it wants those of your other worlds, and more people move here for each.</p> : null}
  </article>;
}
// On the card of a faction: some feast food for them.
export function FeastFor({ id, world, when, said }) { const has = Math.floor(hasOf(world, "feast")); return has >= 1 ? <><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withFeast(was, id, when))}>Send them a load of feast food</button><p className="oh-space-under">You have {loadsSaid(has)}. Each makes them think {feastMood(world)} of 100 better of you at once.</p></> : null; }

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
