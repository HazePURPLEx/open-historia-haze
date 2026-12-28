/*! Open Historia — what he does with the superweapons of December 2026, on the cards of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On its star's card (`StarPart`, for Weapons.jsx): the Falling Legion into a war, a flare, the star folded, what is at work on a world and till when, and what the
// Listening Dark hears (`NextRaids`). On a world's: the Comet Rain and the Core Thief (`WorkIt`). On a region's: the Long Stone (`StrikeIt`). All of it is runtime/space/age/weapons.js.
import React, { useState } from "react";
import { devModeOn } from "../../../runtime/devMode.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { groundName, placeSaid } from "../../../runtime/space/places.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { regionName } from "../../../runtime/space/age/galaxy.js";
import { farPiratesOn } from "../../../runtime/space/age/farPirates.js";
import { landAt, landSaid, standsAt } from "../../../runtime/space/age/lands.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { goodSaid, longRoads, piratesOn } from "../../../runtime/space/age/pirates.js";
import { cratersOn } from "../../../runtime/space/age/gone.js";
import { hearsThem } from "../../../runtime/space/age/raids.js";
import { othersOn } from "../../../runtime/space/age/settled.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { allGetOut, monthsFor, outSaid, starSaid, unfolded, untouched, warsOn, weaponsAt, withDrop, withDropOff, withFlare, withFold, withWork, withWorkOff } from "../../../runtime/space/age/weapons.js";
import { peopleSaid } from "../colonySaid.js";
import { daySaid, spanSaid } from "../spaceView.js";

const MONTH = 30.4, No = ({ said }) => (said.error ? <p role="alert" className="oh-space-no">{said.error}</p> : null);
const Quiet = ({ said, change, children }) => <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write(change)}>{children}</button>;

// What a Listening Dark has heard: each raid that is coming, near and far.
export function NextRaids({ world, date }) {
  if (!hearsThem(world, date)) return null; const near = piratesOn(world, date)?.next, far = farPiratesOn(world, date), road = near && longRoads(world, date).find(({ id }) => id === near.road);
  const heard = [road && { on: near.on, says: `Pirates are after ${road.fleet ? road.fleet.name : `the ${goodSaid(world, road.line, date).toLowerCase()} from ${starSaid(road.from)} to ${starSaid(road.to)}`} next, on ${daySaid(near.on)}.` }, far?.next && { on: far.next, says: `Pirates come to ${regionName(world, far.region)} next, on ${daySaid(far.next)}.` }].filter(Boolean).sort((a, b) => a.on.localeCompare(b.on));
  return heard.length ? heard.map(({ says }) => <p key={says}>{says}</p>) : <p>No raid is coming that it can hear yet.</p>;
}

function Legion({ one, world, when, said }) {
  const wars = warsOn(world), [to, setTo] = useState("");
  if (one.drop) return <><p>{`It fights for ${polityDisplayName(one.drop.country) || one.drop.country} since ${daySaid(one.drop.on)}, and counts for ${ruleNumber(world, "n-legion-soldiers").toLocaleString("en-GB")} soldiers there.`}</p><Quiet said={said} change={(was) => withDropOff(was, one.id, when)}>Call it back up</Quiet></>;
  if (one.at !== "sun") return <p>Send it to the Sun, and it can go into a war on the Earth.</p>;
  if (!wars.length) return <p>There is no war on the Earth now that it can fight in.</p>;
  return <><label className="oh-space-line"><span>Drop it on</span><select value={to} disabled={said.busy} onChange={(event) => { said.clear(); setTo(event.target.value); }}><option value="">Choose a country at war</option>{wars.map(({ country, his }) => <option key={country} value={country}>{his ? `${polityDisplayName(country) || country}, at war with you` : polityDisplayName(country) || country}</option>)}</select></label>
    {wars.find(({ country }) => country === to)?.told && <p className="oh-space-under">They fight a movement there, with no country and no army of its own. It ends that war for them the day it lands, and is up again.</p>}
    {to && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withDrop(was, one.id, to, when), () => setTo(""))}>Drop it</button>}</>;
}
function Seed({ one, world, when, said }) {
  const [open, setOpen] = useState(false), no = unfolded(world, one.at); if (no) return <p>{no}</p>;
  return !open ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(true); }}><span>{`Make ${starSaid(one.at)} a black hole`}</span></button> : <>
    <p>{`${starSaid(one.at)} becomes a black hole today, for good. Its worlds stay, everybody on them lives on, and none of yours there is ever short of power again. ${one.name} is used up.`}</p>
    <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withFold(was, one.id, when), () => setOpen(false))}>Do it</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Leave it</button></>;
}
// What came of the last flare: the same line his news has.
const flareSaid = (world, one) => { const row = ageOf(world).told.findLast(({ on, what, id }) => on === one.flared && ((what === "weaponat" && id === one.id) || (what === "pirates" && id === one.at))); return row ? `${row.says}, on ${daySaid(one.flared)}.` : `The last one was on ${daySaid(one.flared)}.`; };
const REST = { comets: "Press a world here to bring comets down on it.", thief: "Press a world here to take its heart.", stone: "Press a world here, and then one of its regions, to throw it.", shore: "No pirate and no storm gets past it." };
export function StarPart(shared) {
  const { one, world, player, when, said } = shared; if (one.leg) return null;
  if (one.work) return <><p>{one.kind === "comets" ? `Comets come down on ${placeSaid(one.work.place)} until ${daySaid(one.work.ends)}.` : one.kind === "thief" ? `It has the heart of ${placeSaid(one.work.place)} on ${daySaid(one.work.ends)}.` : `It strikes ${landSaid(landAt(one.work.place, one.work.land))}, on ${placeSaid(one.work.place)}, on ${daySaid(one.work.ends)}.`}</p><Quiet said={said} change={(was) => withWorkOff(was, one.id, when)}>Call it off</Quiet></>;
  if (one.kind === "legion") return <Legion {...shared} />;
  if (one.kind === "seed") return <Seed {...shared} />;
  if (one.kind === "flare") return <><button type="button" className="oh-space-go" disabled={said.busy || one.flared === when.date} onClick={() => void said.write((was) => withFlare(was, player, one.id, when))}>Pull a flare out of the star</button>{one.flared && <p>{flareSaid(world, one)}</p>}</>;
  if (one.kind === "dark") return <NextRaids world={world} date={when.date} />;
  return REST[one.kind] ? <p>{REST[one.kind]}</p> : null;
}

// On the card of a world: one that is at work on it high on the card (`busy`), and at its foot what he can begin with those that are free.
export function WorkIt({ place, world, when, said, busy = false }) {
  const { date } = when, here = weaponsAt(world, starOf(place) || "sun").filter(({ kind, on: done, leg }) => ["comets", "thief"].includes(kind) && done && !leg), [open, setOpen] = useState("");
  if (busy) return here.filter(({ work }) => work?.place === place).map((one) => <article key={one.id}><small>{one.name}</small><p>{one.kind === "comets" ? `Comets come down here until ${daySaid(one.work.ends)}. Then it is a sea world.` : `It draws the heart out of this world, and has it on ${daySaid(one.work.ends)}.`}</p><Quiet said={said} change={(was) => withWorkOff(was, one.id, when)}>Call it off</Quiet></article>);
  const free = ["comets", "thief"].map((kind) => here.find((one) => one.kind === kind && !one.work)).filter((one) => one && !untouched(world, one.kind, place, date) && !here.some(({ kind, work }) => kind === one.kind && work?.place === place)); if (!free.length) return null;
  const homes = coloniesOf(world, date).filter((one) => one.place === place), people = homes.reduce((sum, one) => sum + one.people, 0);
  return free.map((one) => { const dev = devModeOn(world), months = spanSaid(monthsFor(world, one.kind) * MONTH), rain = one.kind === "comets"; return <article key={one.id}>
    <small>{one.name}</small>
    {open !== one.id ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(one.id); }}><span>{rain ? "Bring comets down on this world" : "Take the heart out of this world"}</span></button> : <>
      <p>{rain ? `${dev ? "Comets fall at once. Then it is full" : `Comets fall for ${months}. By then it is full`} of water, with air and warmth enough for rain.` : `${dev ? "At once it has" : `In ${months} it has`} as much metal as all your colonies use in ${ruleNumber(world, "n-thief-years").toLocaleString("en-GB")} years. Air, water, warmth and life are gone from here then, and nothing will ever grow.`}</p>
      {people > 0 && <p>{rain ? `The ${peopleSaid(people)} here stay, and nothing happens to them.` : `The ${peopleSaid(people)} here stay, under their domes.`}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.id, place, when), () => setOpen(""))}>{rain ? "Bring them down" : "Take it"}</button><button type="button" className="oh-win-quiet" onClick={() => setOpen("")}>Leave it</button>
    </>}
    <No said={said} />
  </article>; });
}

// On the card of a region: the Long Stone on its way there, or thrown at it; and the crater of one that struck.
export function StrikeIt({ place, land: id, world, when, said, map }) {
  const { date } = when, here = weaponsAt(world, starOf(place) || "sun").filter(({ kind, on: done, leg }) => kind === "stone" && done && !leg), on = here.find(({ work }) => work?.place === place && work.land === id), one = here.find(({ work }) => !work), struck = cratersOn(world, place)[id], [open, setOpen] = useState(false), land = landAt(place, id);
  const mark = struck ? <article><p>{`A Long Stone struck here on ${daySaid(struck)}. You can see the crater from space.`}</p><button type="button" className="oh-space-go" data-quiet="" onClick={() => map.act({ kind: "stone", place, land })}>See it happen</button></article> : null;
  if (on) return <>{mark}<article><small>{on.name}</small><p>{`It strikes here on ${daySaid(on.work.ends)}. ${allGetOut(world, "stone") ? "Everybody is getting out." : outSaid(world, "stone")}`}</p><Quiet said={said} change={(was) => withWorkOff(was, on.id, when)}>Call it off</Quiet></article></>;
  if (!one || untouched(world, "stone", place, date)) return mark;
  const homes = coloniesOf(world, date).filter((each) => each.place === place && standsAt(each).land?.id === id), people = homes.reduce((sum, each) => sum + each.people, 0), others = othersOn(world, place, date).filter((each) => each.land === id);
  return <>{mark}<article>
    <small>{one.name}</small>
    {!open ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(true); }}><span>Throw it at this region</span></button> : <>
      <p>{`${devModeOn(world) ? "At once it strikes" : `In ${spanSaid(monthsFor(world, "stone") * MONTH)} it strikes`} ${landSaid(land)}, on ${groundName(place)}. ${outSaid(world, "stone")} Nothing is left standing, and you can settle there again. It is used up.`}</p>
      {homes.length > 0 && <p>{`You lose ${homes.map(({ name }) => name).join(", ")}. The ${peopleSaid(people)} there ${allGetOut(world, "stone") ? "move to your nearest world" : "die"}.`}</p>}
      {others.length > 0 && <p>{`${others.map(({ name }) => name).join(", ")} is gone then.`}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.id, place, when, id), () => setOpen(false))}>Throw it</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Leave it</button>
    </>}
    <No said={said} />
  </article></>;
}
