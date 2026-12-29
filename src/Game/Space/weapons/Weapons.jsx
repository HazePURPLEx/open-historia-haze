/*! Open Historia — the superweapons on the cards of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a star's card: those that stand there or are being built, and those he can begin there (`WeaponsHere`). On the galaxy's: both, and what each needs (`AllWeapons`).
// On a world's: destroying it (`DestroyIt`), freezing it (`FreezeIt`), what is left of one that is gone (`GoneCard`), and the Errant Moon, which is a world itself (`MoonCard`). What is done with the
// others is AtWork.jsx's. What they are, cost and do is runtime/space/age/weapons.js.
import React, { useState } from "react";
import { fortuneOf } from "../../../runtime/space/purse.js";
import { devModeOn } from "../../../runtime/devMode.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { placeName, placeSaid } from "../../../runtime/space/places.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { fleetsOf } from "../../../runtime/space/age/fleets.js";
import { goneOn, isEaten } from "../../../runtime/space/age/gone.js";
import { landAt } from "../../../runtime/space/age/lands.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { hisStars, seenOn } from "../../../runtime/space/age/starMap.js";
import { moonPlace, starOf } from "../../../runtime/space/age/stars.js";
import { allGetOut, atSaid, firePrice, legSaid, monthsToFire, outSaid, roadFor, spared, starSaid, unshaded, weaponBrings, weaponKinds, weaponNamed, weaponsAt, weaponsFor, weaponsIn, withAim, withAimOff, withVeil, withVeilOff, withWeapon, withWeaponSent } from "../../../runtime/space/age/weapons.js";
import { peopleSaid } from "../colonySaid.js";
import { Governor, whoGoes } from "../Governor.jsx";
import { daySaid, moneySaid, spanSaid } from "../spaceView.js";
import { SendHere } from "../stars/SendHere.jsx";
import { WorkPicture } from "../works/WorkPicture.jsx";
import { StarPart, WorkIt } from "./AtWork.jsx";
import "../works/works.css";

const MONTH = 30.4, No = ({ said }) => (said.error ? <p role="alert" className="oh-space-no">{said.error}</p> : null);
const drawn = (one) => ({ key: one.kind || one.key, name: one.name });

// One that is being built.
function Building({ one }) {
  const share = (one.paid || 0) / one.months;
  return <>
    <div className="oh-galaxy-share" role="img" aria-label={`${Math.round(share * 100)}% built`}><i style={{ width: `${Math.max(1, share * 100)}%` }} /></div>
    <div className="oh-space-line"><span>Finished in</span><b>{spanSaid((one.months - (one.paid || 0)) * MONTH)}</b></div>
    <div className="oh-space-line"><span>It costs you</span><b>{moneySaid(one.price / one.months)} a month</b></div>
    {one.still && <p className="oh-space-no">{`It has stood still since ${daySaid(one.still)}: there wasn't the money for it. It goes on by itself once there is.`}</p>}
  </>;
}
// Sending one to another star.
function Send({ one, world, when, said }) {
  const stars = ["sun", ...Object.keys(hisStars(world, when.date)).filter((key) => key !== "sun" && (devModeOn(world) || seenOn(world, key, when.date)))].filter((key) => key !== one.at), [to, setTo] = useState(""), road = to ? roadFor(world, one, to, when.date) : null;
  if (one.leg) return <p>{`On its way to ${legSaid(one.leg)}, there on ${daySaid(one.leg.due)}.`}</p>;
  if (!stars.length) return null;
  return <>
    <label className="oh-space-line"><span>Send it to</span><select value={to} disabled={said.busy} onChange={(event) => { said.clear(); setTo(event.target.value); }}><option value="">Choose a star</option>{stars.map((key) => <option key={key} value={key}>{key === "sun" ? "The Sun" : starSaid(key)}</option>)}</select></label>
    {to && !road && <p className="oh-space-under">Nothing you have can reach it.</p>}
    {road && <><div className="oh-space-line"><span>There on</span><b data-no-translate="">{daySaid(road.due)}</b></div><button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWeaponSent(was, one.id, to, when), () => setTo(""))}>Send it</button>{(one.aim || one.over || one.work) && <p className="oh-space-under">{`It leaves ${one.aim || one.over || one.work.place ? atSaid(one.aim?.place || one.over || one.work.place) : "the pirates"} alone then.`}</p>}{one.drop && <p className="oh-space-under">{one.kind === "legion" ? "It comes back up from the war first." : `It leaves ${polityDisplayName(one.drop.country) || one.drop.country} alone then.`}</p>}</>}
  </>;
}

// Shows one at its work: over the world it is at work on, or else in a picture of its own (ActFilm.jsx).
export const SeeIt = ({ one, map }) => <button type="button" className="oh-space-go" data-quiet="" onClick={() => map.act({ kind: one.kind, place: ["stone", "sunderer", "maw"].includes(one.kind) ? "" : one.work?.place || one.over || (one.drop ? "orbit" : ""), ...(one.kind === "scythe" && one.work ? { land: landAt(one.work.place, one.work.land) } : {}), ...(one.kind === "grasp" && one.work ? { how: one.work.how || "carry" } : {}), ...(one.drop && one.kind !== "legion" ? { country: one.drop.country } : {}) })}>See it at work</button>;

// Picks it, to be sent by a press on the map (mover.js).
export const UseIt = ({ one, go }) => <button type="button" className="oh-space-go" onClick={() => go({ page: "", pick: one.id })}>Use it on the map</button>;

export function WeaponsHere({ world, player, when, said, star, go, map }) {
  const { date } = when, dev = devModeOn(world), here = weaponsAt(world, star), can = weaponsFor(world, star, date), [open, setOpen] = useState(""); if (!here.length && !can.length) return null;
  return <article className="oh-works">
    <small>Superweapons</small>
    {here.map((one) => <div key={one.id} className="oh-work">
      <WorkPicture one={drawn(one)} built={one.on ? 1 : (one.paid || 0) / one.months} /><h3>{one.name}</h3>
      {!one.on ? <Building one={one} /> : one.kind === "moon" && !one.leg ? <button type="button" className="oh-space-go" onClick={() => go({ place: moonPlace(star) })}>Go to it</button> : <>
        {one.kind === "sunderer" && !one.leg && (one.aim ? <><p>{`It destroys ${placeSaid(one.aim.place)} on ${daySaid(one.aim.fires)}.`}</p><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withAimOff(was, one.id, when))}>Call it off</button><p className="oh-space-under">The fuel is not paid back.</p></> : null)}
        {one.kind === "winter" && !one.leg && (one.over ? <><p>{`It hangs before ${placeSaid(one.over)}, which is frozen.`}</p><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withVeilOff(was, one.id, when))}>Take it away</button></> : null)}
        <StarPart {...{ one, world, player, when, said }} />
        {!one.leg && !weaponNamed(one.kind).fixed && <UseIt one={one} go={go} />}
        {!one.leg && <SeeIt one={one} map={map} />}
        {!weaponNamed(one.kind).fixed && <Send {...{ one, world, when, said }} />}</>}
    </div>)}
    {can.map((one) => <div key={one.key} className="oh-work" data-can="">
      {open !== one.key ? <button type="button" className="oh-win-row oh-space-find" onClick={() => setOpen(one.key)}><span>{`Build ${here.some(({ kind }) => kind === one.key) ? `another ${one.name.replace(/^The /, "")}` : one.name.replace(/^The /, "the ")}`}</span><em>{one.brings}</em></button> : <>
        <WorkPicture one={drawn(one)} /><h3>{one.name}</h3><p>{one.says}</p><p className="oh-work-brings">{one.brings}</p>
        {dev ? <p className="oh-space-under">Dev mode is on: it costs nothing and is ready at once.</p> : <>
          <div className="oh-space-line"><span>It takes</span><b>{spanSaid(one.months * MONTH)}</b></div>
          <div className="oh-space-line"><span>It costs</span><b>{moneySaid(one.month)} a month, {moneySaid(one.price)} in all</b></div>
        </>}
        <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWeapon(was, one.key, star, when), () => setOpen(""))}>Build it here</button>
        {!dev && <p className="oh-space-under">A month you can&apos;t pay it stands still, and nothing is lost.</p>}
      </>}
    </div>)}
    <No said={said} />
  </article>;
}

const needSaid = ({ lacks, regions }) => [lacks.tech, lacks.regions > 0 && `${regions} regions`].filter(Boolean).join(" and ");
// On the card of the technology that opens one.
export const OpensWeapon = ({ name, world, date }) => weaponKinds(world, date).filter(({ tech, also }) => [tech, also].includes(name)).map((one) => <p key={one.key} className="oh-space-under">{`${one.regions ? `With ${one.regions} regions of the galaxy you can build` : "You can build"} ${one.name.replace(/^The /, "the ")}. ${one.brings}`}</p>);
export function AllWeapons({ world, when, go }) {
  const kinds = weaponKinds(world, when.date).filter(({ status }) => status !== "had"), his = weaponsIn(world); if (!kinds.length && !his.length) return null;
  return <article className="oh-works">
    <small>Superweapons</small>
    {his.map((one) => <button type="button" key={one.id} className="oh-win-row oh-space-find" data-his={one.on ? "" : undefined} onClick={() => go({ star: one.at, level: 2, ...(one.on ? { pick: one.id } : {}) })}><span>{one.name}</span><em>{!one.on ? `${Math.round(((one.paid || 0) / one.months) * 100)}% built` : one.leg ? `On its way to ${legSaid(one.leg)}` : `At ${starSaid(one.at)}`}</em></button>)}
    {kinds.map((one) => <p key={one.key} className="oh-work-row"><b>{one.name}</b><span>{one.brings} {one.status === "open" ? (devModeOn(world) ? "Go to any star, and build it there." : "Go to a star where people of yours live, and build it there.") : `Your builders need ${needSaid(one)} first.`}</span></p>)}
  </article>;
}

// On the card of a world with a Sunderer at its star: high on it once one is aimed (`aimed`), and else at its foot.
export function DestroyIt({ place, world, player, when, said, aimed: high = false }) {
  const { date } = when, dev = devModeOn(world), star = starOf(place) || "sun", ships = weaponsAt(world, star).filter(({ kind, on: done, leg }) => kind === "sunderer" && done && !leg), on = ships.find(({ aim }) => aim?.place === place), free = ships.find(({ aim }) => !aim), [open, setOpen] = useState(false);
  if (spared(world, place, date) || Boolean(on) !== high || (!on && !free)) return null;
  if (on) return <article><small>{on.name}</small><p>{`It destroys ${placeSaid(place)} on ${daySaid(on.aim.fires)}. ${allGetOut(world) ? "Everybody is getting out." : outSaid(world)}`}</p><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withAimOff(was, on.id, when))}>Call it off</button><p className="oh-space-under">The fuel is not paid back.</p></article>;
  const factions = ageOf(world).factions.length > 0, mood = ruleNumber(world, "n-sunderer-mood"), homes = coloniesOf(world, date).filter((one) => one.place === place), people = homes.reduce((sum, one) => sum + one.people, 0), price = firePrice(world, date), holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price;
  return <article>
    <small>{free.name}</small>
    {!open ? <button type="button" className="oh-win-row" aria-expanded={false} onClick={() => { said.clear(); setOpen(true); }}><span>Destroy this world</span></button> : <>
      <p>{dev ? `Its beam breaks ${placeSaid(place)} apart at once. ${outSaid(world)} A field of asteroids is left, for good.` : `In ${spanSaid(monthsToFire(world) * MONTH)} its beam breaks ${placeSaid(place)} apart. ${outSaid(world)} A field of asteroids is left, for good.`}</p>
      {homes.length > 0 && <p>{`You lose ${homes.length === 1 ? homes[0].name : `your ${homes.length} colonies here`}. The ${peopleSaid(people)} there ${allGetOut(world) ? "move to your nearest world" : "die"}.`}</p>}
      {factions && mood > 0 && <p>{`Those in space who want something of their own like you ${mood} points less for it.`}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy || poor} onClick={() => void said.write((was) => withAim(was, player, free.id, place, when), () => setOpen(false))}>{dev ? `Destroy ${placeSaid(place)}` : `Destroy ${placeSaid(place)}, ${moneySaid(price)}`}</button>
      {poor && <p className="oh-space-under">You have {moneySaid(holds)}.</p>}
      <button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Leave it</button>
    </>}
    <No said={said} />
  </article>;
}

// The same of a Long Winter: high on the card while it hangs there (`hung`), and else at its foot.
export function FreezeIt({ place, world, when, said, hung = false }) {
  const { date } = when, shades = weaponsAt(world, starOf(place) || "sun").filter(({ kind, on: done, leg }) => kind === "winter" && done && !leg), on = shades.find(({ over }) => over === place), free = shades.find(({ over }) => !over);
  if (unshaded(world, place, date) || Boolean(on) !== hung || (!on && !free)) return null;
  if (on) return <article><small>{on.name}</small><p>It hangs before this world and takes its star away. Everything is frozen, and nothing here turns green.</p><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withVeilOff(was, on.id, when))}>Take it away</button><p className="oh-space-under">All it had come to is back the same day.</p></article>;
  return <article><small>{free.name}</small><button type="button" className="oh-win-row" disabled={said.busy} onClick={() => void said.write((was) => withVeil(was, free.id, place, when))}><span>Freeze this world</span><em>For as long as you like. You can take it away again.</em></button><No said={said} /></article>;
}

export function GoneCard({ place, ...shared }) {
  const { world, map } = shared;
  if (isEaten(world, place)) return <article><p className="oh-space-says">{`${placeName(place)} was destroyed on ${daySaid(goneOn(world, place))}. The Maw ate the asteroids that were left.`}</p></article>;
  return <>
    <WorkIt busy place={place} {...shared} />
    <article>
      <p className="oh-space-says">{`${placeName(place)} was destroyed on ${daySaid(goneOn(world, place))}. Only asteroids are left.`}</p>
      <p>Freighters can fetch metal here, for as long as you like.</p>
      <button type="button" className="oh-space-go" data-quiet="" onClick={() => map.breakUp(place)}>See it happen</button>
    </article>
    {fleetsOf(world).length > 0 && <SendHere place={place} {...shared} />}
    <WorkIt place={place} {...shared} />
  </>;
}

export function MoonCard({ place, ...shared }) {
  const { world, when, said, go, map } = shared, one = weaponsIn(world).find(({ kind, at, leg }) => kind === "moon" && moonPlace(at) === place && !leg), home = one && coloniesOf(world, when.date).find(({ id }) => id === one.colony);
  if (!one) return <article><p>It is not here any more.</p></article>;
  return <>
    <article className="oh-works"><p className="oh-space-says">{weaponNamed("moon").says}</p><p className="oh-work-brings">{weaponBrings(world, "moon")}</p>
      {home && <><div className="oh-space-line"><span>Living there</span><b>{peopleSaid(home.people)}</b></div><button type="button" className="oh-space-go" onClick={() => go({ colony: home.id })}>Go down to it</button></>}
      <SeeIt one={one} map={map} /><Send {...{ one, world, when, said }} /><No said={said} /></article>
    <Governor world={world} post={place} when={when} said={said} go={go} onUp={(post) => go(whoGoes(post))} />
    {fleetsOf(world).length > 0 && <SendHere place={place} {...shared} />}
  </>;
}
