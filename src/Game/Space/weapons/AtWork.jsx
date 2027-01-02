/*! Open Historia — what he does with the superweapons of December 2026, on the cards of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On its star's card (`StarPart`, for Weapons.jsx): the Falling Legion into a war, a flare, the star folded, what is at work on a world and till when, and what the
// Listening Dark hears (`NextRaids`). On a world's: the Comet Rain, the Core Thief, the Knell, the Grasp and the Maw (`WorkIt`), on a field's the Maw. On a region's: the Long Stone and the Scythe (`StrikeIt`). All of it is runtime/space/age/weapons.js.
import React, { useState } from "react";
import { devModeOn } from "../../../runtime/devMode.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { groundName, moonOf, placeAt, placeSaid } from "../../../runtime/space/places.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { fieldNamed } from "../../../runtime/space/age/fields.js";
import { regionName } from "../../../runtime/space/age/galaxy.js";
import { farPiratesOn } from "../../../runtime/space/age/farPirates.js";
import { landAt, landSaid, landsOn, standsAt } from "../../../runtime/space/age/lands.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { goodSaid, longRoads, piratesOn } from "../../../runtime/space/age/pirates.js";
import { cratersOn, isGone } from "../../../runtime/space/age/gone.js";
import { hearsThem } from "../../../runtime/space/age/raids.js";
import { othersOn } from "../../../runtime/space/age/settled.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { allGetOut, atSaid, dropped, endsOn, outSaid, starSaid, trenchFrom, unfolded, untouched, warsFor, weaponsAt, withDrop, withDropOff, withFlare, withFold, withWork, withWorkOff } from "../../../runtime/space/age/weapons.js";
import { peopleSaid } from "../colonySaid.js";
import { daySaid } from "../spaceView.js";

const No = ({ said }) => (said.error ? <p role="alert" className="oh-space-no">{said.error}</p> : null);
const Quiet = ({ said, change, children }) => <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write(change)}>{children}</button>;

// What a Listening Dark has heard: each raid that is coming, near and far.
export function NextRaids({ world, date }) {
  if (!hearsThem(world, date)) return null; const near = piratesOn(world, date)?.next, far = farPiratesOn(world, date), road = near && longRoads(world, date).find(({ id }) => id === near.road);
  const heard = [road && { on: near.on, says: `Pirates are after ${road.fleet ? road.fleet.name : `the ${goodSaid(world, road.line, date).toLowerCase()} from ${starSaid(road.from)} to ${starSaid(road.to)}`} next, on ${daySaid(near.on)}.` }, far?.next && { on: far.next, says: `Pirates come to ${regionName(world, far.region)} next, on ${daySaid(far.next)}.` }].filter(Boolean).sort((a, b) => a.on.localeCompare(b.on));
  return heard.length ? heard.map(({ says }) => <p key={says}>{says}</p>) : <p>No raid is coming that it can hear yet.</p>;
}

// The Falling Legion, the Storm Crown and the Hush, over a country at war. (A movement has no land and no army of its own: the first two end that war at once, and the Hush has nothing to do there.)
const OVER = Object.freeze({
  legion: { on: "Drop it on", go: "Drop it", off: "Call it back up", far: "Send it to the Sun, and it can go into a war on the Earth.", soldiers: "n-legion-soldiers", ends: "They fight a movement there, with no country and no army of its own. It ends that war for them the day it lands, and is up again." },
  storm: { on: "Hang it over", go: "Hang it there", off: "Take it away", far: "Send it to the Sun, and it can hang over a country on the Earth.", soldiers: "n-storm-soldiers", ends: "They fight a movement there, with no land of its own. It ends that war for them the same day." },
  hush: { on: "Hang it over", go: "Hang it there", off: "Take it away", far: "Pirates who live at this star can't raid while it is here. Send it to the Sun, and it can hang over a country on the Earth." },
});
export const WARS = new Set(Object.keys(OVER));
function OverCountry({ one, world, when, said }) {
  const its = OVER[one.kind], wars = warsFor(world, one.kind), [to, setTo] = useState(""), other = one.kind !== "legion" && dropped(world, one.kind, one.id), nameOf = (country) => polityDisplayName(country) || country, soldiers = its.soldiers && ruleNumber(world, its.soldiers).toLocaleString("en-GB");
  if (one.drop) return <><p>{one.kind === "legion" ? `It has fought against ${nameOf(one.drop.country)} since ${daySaid(one.drop.on)}, and counts for ${soldiers} soldiers there.` : one.kind === "storm" ? `It has hung over ${nameOf(one.drop.country)} since ${daySaid(one.drop.on)}, and counts for ${soldiers} soldiers against it.` : `It has hung over ${nameOf(one.drop.country)} since ${daySaid(one.drop.on)}, and its army can't fight. Countries that came to help it still can.`}</p><Quiet said={said} change={(was) => withDropOff(was, one.id, when)}>{its.off}</Quiet></>;
  if (one.at !== "sun") return <p>{its.far}</p>;
  if (other) return <p>{`${other.name} hangs over ${nameOf(other.drop.country)}. Only one of them works on the Earth at a time.`}</p>;
  if (!wars.length) return <p>{one.kind === "hush" ? "No country on the Earth is in a war now with an army it could stop." : "There is no war on the Earth now that it can fight in."}</p>;
  return <><label className="oh-space-line is-under"><span>{its.on}</span><select value={to} disabled={said.busy} onChange={(event) => { said.clear(); setTo(event.target.value); }}><option value="">Choose a country</option>{wars.map(({ country, his }) => <option key={country} value={country}>{his ? `${nameOf(country)}, at war with you` : nameOf(country)}</option>)}</select></label>
    {wars.find(({ country }) => country === to)?.told && <p className="oh-space-under">{its.ends}</p>}
    {to && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withDrop(was, one.id, to, when), () => setTo(""))}>{its.go}</button>}</>;
}
function Seed({ one, world, when, said }) {
  const [open, setOpen] = useState(false), no = unfolded(world, one.at); if (no) return <p>{no}</p>;
  return !open ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(true); }}><span>{`Make ${starSaid(one.at)} a black hole`}</span></button> : <>
    <p>{`${starSaid(one.at)} becomes a black hole today, for good. Its worlds stay, everybody on them lives on, and none of yours there is ever short of power again. ${one.name} is used up.`}</p>
    <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withFold(was, one.id, when), () => setOpen(false))}>Do it</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Leave it</button></>;
}
// What came of the last flare: the same line his news has.
const flareSaid = (world, one) => { const row = ageOf(world).told.findLast(({ on, what, id }) => on === one.flared && ((what === "weaponat" && id === one.id) || (what === "pirates" && id === one.at))); return row ? `${row.says}, on ${daySaid(one.flared)}.` : `The last one was on ${daySaid(one.flared)}.`; };
const REST = { comets: "Right-click a world here to bring comets down on it.", thief: "Right-click a world here to take its heart.", stone: "Right-click a world here, and then one of its regions, to throw it.", shore: "No pirate and no storm gets past it.", scythe: "Right-click a world here, and then one of its regions, to burn a trench through it.", knell: "Right-click a world here to flatten everything on it.", grasp: "Right-click a world here to take its moon." };
const listed = (all) => (all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || "");
const trenchSaid = (world, place, land) => listed(trenchFrom(world, place, land).map(landSaid));
// (Whether one of its moons is left: then the words go on after a comma.)
const isKept = (place) => Boolean(moonOf(place) || placeAt(place)?.kind === "giant");
const moonsSaid = (place) => (moonOf(place) ? `the moons of ${placeSaid(place)}, all but ${moonOf(place)}` : placeAt(place)?.kind === "giant" ? `the moons of ${placeSaid(place)}, all but the one where ships land` : `the moons of ${placeSaid(place)}`);
// What one is doing now, and till when.
const workSaid = (world, { kind, at, work: { place = "", land, how, ends } }) => {
  const day = daySaid(ends), stones = place && (!placeAt(place) || place === "ceres" || isGone(world, place));
  return kind === "comets" ? `Comets come down on ${placeSaid(place)} until ${day}.` : kind === "thief" ? `It has the heart of ${placeSaid(place)} on ${day}.` : kind === "stone" ? `It strikes ${landSaid(landAt(place, land))}, on ${placeSaid(place)}, on ${day}.`
    : kind === "scythe" ? `It burns a trench through ${trenchSaid(world, place, land)}, on ${groundName(place)}, on ${day}.` : kind === "knell" ? `It flattens everything on ${groundName(place)} on ${day}.` : kind === "grasp" ? (how === "drop" ? `It drops the moon of ${placeSaid(place)} on ${day}.` : `It carries the moon of ${placeSaid(place)} off on ${day}.`)
      : !place ? `It eats the pirates at ${starSaid(at)} until ${day}.` : `It eats ${stones ? (isGone(world, place) ? `the field that ${placeSaid(place)} left` : place === "ceres" ? "the asteroid belt" : atSaid(place)) : `${moonsSaid(place)}${isKept(place) ? "," : ""}`} until ${day}.`;
};
// The Maw where it lies: the pirates of its star, found or not.
function Meals({ one, world, player, when, said }) {
  return <><p>Right-click a planet with moons here, or a field of asteroids, for it to eat.</p>{!untouched(world, "maw", "", when.date, { star: one.at }) && <Quiet said={said} change={(was) => withWork(was, one.id, "", when, "", { player })}>Eat the pirates who live here</Quiet>}</>;
}
export function StarPart(shared) {
  const { one, world, player, when, said } = shared; if (one.leg) return null;
  if (one.work) return <><p className="oh-space-says">{workSaid(world, one)}</p><Quiet said={said} change={(was) => withWorkOff(was, one.id, when)}>Call it off</Quiet></>;
  if (OVER[one.kind]) return <OverCountry {...shared} />;
  if (one.kind === "maw") return <Meals {...shared} />;
  if (one.kind === "seed") return <Seed {...shared} />;
  if (one.kind === "flare") return <><button type="button" className="oh-space-go" disabled={said.busy || one.flared === when.date} onClick={() => void said.write((was) => withFlare(was, player, one.id, when))}>Pull a flare out of the star</button>{one.flared && <p>{flareSaid(world, one)}</p>}</>;
  if (one.kind === "dark") return <NextRaids world={world} date={when.date} />;
  return REST[one.kind] ? <p>{REST[one.kind]}</p> : null;
}

// On the card of a world, or of a field of asteroids: one that is at work on it high on the card (`busy`), and at its foot what he can begin with those that are free.
// (By the day, as it is said once it has begun: "in 4 weeks" was 19 days when a month was half over.)
const soon = (world, kind, date, now, then) => (devModeOn(world) ? now : `On ${daySaid(endsOn(world, kind, date))} ${then}`), yearsOf = (world, kind) => ruleNumber(world, `n-${kind}-years`).toLocaleString("en-GB");
// `asks`: the row he presses; `says`: what it does; `there`: what becomes of those who live there; `go`: the button.
const WORKS = Object.freeze([
  { kind: "comets", asks: () => "Bring comets down on this world", says: (world, _place, date) => `${devModeOn(world) ? "Comets fall at once. Then it is full" : `Comets fall until ${daySaid(endsOn(world, "comets", date))}. By then it is full`} of water, with air and warmth enough for rain.`, there: (_world, people) => `The ${people} here stay, and nothing happens to them.`, go: "Bring them down" },
  { kind: "thief", asks: () => "Take the heart out of this world", says: (world, _place, date) => `${soon(world, "thief", date, "At once it has", "it has")} as much metal as all your colonies use in ${yearsOf(world, "thief")} years. Air, water, warmth and life are gone from here then, and nothing will ever grow.`, there: (_world, people) => `The ${people} here stay, under their domes.`, go: "Take it" },
  { kind: "maw", asks: (world, place) => (!placeAt(place) || place === "ceres" || isGone(world, place) ? "Eat the asteroids" : "Eat its moons"), says: (world, place, date) => { const stones = !placeAt(place) || place === "ceres" || isGone(world, place), ships = ruleNumber(world, "n-maw-ships").toLocaleString("en-GB"); return `${soon(world, "maw", date, "At once it has eaten", "it has eaten")} ${stones ? "the whole field" : moonsSaid(place)}, and made ${ships} Cruisers of ${stones ? "it" : "them"}. What it eats is gone for good.`; }, go: "Let it eat" },
  { kind: "knell", empties: true, asks: () => "Flatten everything on this world", says: (world, place, date) => `${soon(world, "knell", date, "At once everything", "everything")} on ${groundName(place)} is flat. ${outSaid(world, "knell")} The planet stays as green as it was, and you can settle there again. Stations above it aren't touched.`, go: "Do it" },
  { kind: "grasp", asks: () => "Carry its moon off", says: (world, _place, date) => `${soon(world, "grasp", date, "At once it has", "it has")} the moon, for as much metal as all your colonies use in ${yearsOf(world, "grasp")} years.`, go: "Carry it off" },
  { kind: "grasp", how: "drop", empties: true, asks: () => "Drop its moon on it", says: (world, place, date) => `${soon(world, "grasp", date, "At once the moon falls", "the moon falls")} on ${groundName(place)}. ${outSaid(world, "grasp")} Everything on the ground is destroyed, and it is dead rock again. You can settle there and make it green again.`, go: "Drop it" },
]);
const KINDS = [...new Set(WORKS.map(({ kind }) => kind))], starHere = (place) => fieldNamed(place)?.star || starOf(place) || "sun";
export function WorkIt({ place, world, player, when, said, busy = false }) {
  const { date } = when, here = weaponsAt(world, starHere(place)).filter(({ kind, on: done, leg }) => KINDS.includes(kind) && done && !leg), [open, setOpen] = useState("");
  if (busy) return here.filter(({ work }) => work?.place === place).map((one) => <article key={one.id}><small>{one.name}</small><p>{one.kind === "comets" ? `Comets come down here until ${daySaid(one.work.ends)}. Then it is a sea world.` : one.kind === "thief" ? `It draws the heart out of this world, and has it on ${daySaid(one.work.ends)}.` : workSaid(world, one)}</p><Quiet said={said} change={(was) => withWorkOff(was, one.id, when)}>Call it off</Quiet></article>);
  const free = WORKS.map((does) => ({ ...does, one: here.find((one) => one.kind === does.kind && !one.work), id: `${does.kind}${does.how || ""}` })).filter(({ one, kind, how }) => one && !untouched(world, kind, place, date) && !(how && !landsOn(place).length) && !here.some((each) => each.kind === kind && each.work?.place === place)); if (!free.length) return null;
  const homes = coloniesOf(world, date).filter((one) => one.place === place), people = homes.reduce((sum, one) => sum + one.people, 0);
  // (One part to a weapon: what the Grasp can do is in one place.)
  return [...new Set(free.map(({ kind }) => kind))].map((each) => <article key={each}>
    <small>{here.find((one) => one.kind === each).name}</small>
    {free.filter(({ kind }) => kind === each).map(({ one, id, kind, how = "", asks, says, there, empties, go }) => (open !== id ? <button key={id} type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(id); }}><span>{asks(world, place)}</span></button> : <React.Fragment key={id}>
      <p>{says(world, place, date)}</p>
      {people > 0 && there && <p>{there(world, peopleSaid(people))}</p>}
      {empties && homes.length > 0 && <p>{`You lose ${homes.length === 1 ? homes[0].name : `your ${homes.length} colonies here`}. The ${peopleSaid(people)} there ${allGetOut(world, kind) ? "move to your nearest world" : "die"}.`}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.id, place, when, "", { how, player }), () => setOpen(""))}>{go}</button><button type="button" className="oh-win-quiet" onClick={() => setOpen("")}>Leave it</button>
    </React.Fragment>))}
    <No said={said} />
  </article>);
}

// On the card of a region: the Long Stone and the Scythe.
export const StrikeIt = (shared) => <><StoneHere {...shared} /><TrenchHere {...shared} /></>;
// The Long Stone on its way there, or thrown at it; and the crater of one that struck.
function StoneHere({ place, land: id, world, when, said, map }) {
  const { date } = when, here = weaponsAt(world, starOf(place) || "sun").filter(({ kind, on: done, leg }) => kind === "stone" && done && !leg), on = here.find(({ work }) => work?.place === place && work.land === id), one = here.find(({ work }) => !work), struck = cratersOn(world, place)[id], [open, setOpen] = useState(false), land = landAt(place, id);
  const mark = struck ? <article><p>{`A Long Stone struck here on ${daySaid(struck)}. You can see the crater from space.`}</p><button type="button" className="oh-space-go" data-quiet="" onClick={() => map.act({ kind: "stone", place, land })}>See it happen</button></article> : null;
  if (on) return <>{mark}<article><small>{on.name}</small><p>{`It strikes here on ${daySaid(on.work.ends)}. ${allGetOut(world, "stone") ? "Everybody is getting out." : outSaid(world, "stone")}`}</p><Quiet said={said} change={(was) => withWorkOff(was, on.id, when)}>Call it off</Quiet></article></>;
  if (!one || untouched(world, "stone", place, date)) return mark;
  const homes = coloniesOf(world, date).filter((each) => each.place === place && standsAt(each).land?.id === id), people = homes.reduce((sum, each) => sum + each.people, 0), others = othersOn(world, place, date).filter((each) => each.land === id);
  return <>{mark}<article>
    <small>{one.name}</small>
    {!open ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(true); }}><span>Throw it at this region</span></button> : <>
      <p>{`${devModeOn(world) ? "At once it strikes" : `On ${daySaid(endsOn(world, "stone", date))} it strikes`} ${landSaid(land)}, on ${groundName(place)}. ${outSaid(world, "stone")} Nothing is left standing, and you can settle there again. It is used up.`}</p>
      {homes.length > 0 && <p>{`You lose ${listed(homes.map(({ name }) => name))}. The ${peopleSaid(people)} there ${allGetOut(world, "stone") ? "move to your nearest world" : "die"}.`}</p>}
      {others.length > 0 && <p>{others.length > 1 ? `Gone then: ${others.map(({ name }) => name).join(", ")}.` : `${others[0].name} is gone then.`}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.id, place, when, id), () => setOpen(false))}>Throw it</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Leave it</button>
    </>}
    <No said={said} />
  </article></>;
}
// The Scythe, through that region and those beside it.
function TrenchHere({ place, land: id, world, when, said }) {
  const { date } = when, here = weaponsAt(world, starOf(place) || "sun").filter(({ kind, on: done, leg }) => kind === "scythe" && done && !leg), on = here.find(({ work }) => work?.place === place), cut = trenchFrom(world, place, on ? on.work.land : id), ids = new Set(cut.map((each) => each.id)), one = here.find(({ work }) => !work), [open, setOpen] = useState(false);
  if (on) return ids.has(id) ? <article><small>{on.name}</small><p>{`${workSaid(world, on)} ${allGetOut(world, "scythe") ? "Everybody is getting out." : outSaid(world, "scythe")}`}</p><Quiet said={said} change={(was) => withWorkOff(was, on.id, when)}>Call it off</Quiet></article> : null;
  if (!one || untouched(world, "scythe", place, date)) return null;
  const inIt = (each) => ids.has(standsAt(each).land?.id), homes = coloniesOf(world, date).filter((each) => each.place === place && inIt(each)), people = homes.reduce((sum, each) => sum + each.people, 0), others = othersOn(world, place, date).filter((each) => ids.has(each.land));
  return <article>
    <small>{one.name}</small>
    {!open ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(true); }}><span>Burn a trench from here</span></button> : <>
      <p>{`${soon(world, "scythe", date, "At once it burns", "it burns")} a trench through ${listed(cut.map(landSaid))}, on ${groundName(place)}. ${outSaid(world, "scythe")} You can settle there again.`}</p>
      {homes.length > 0 && <p>{`You lose ${listed(homes.map(({ name }) => name))}. The ${peopleSaid(people)} there ${allGetOut(world, "scythe") ? "move to your nearest world" : "die"}.`}</p>}
      {others.length > 0 && <p>{others.length > 1 ? `Gone then: ${others.map(({ name }) => name).join(", ")}.` : `${others[0].name} is gone then.`}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.id, place, when, id), () => setOpen(false))}>Burn it</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Leave it</button>
    </>}
    <No said={said} />
  </article>;
}
