/*! Open Historia — the card of one region of the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map of space, on the region he has pressed (`at.region`): how full it is and who runs it, or what it takes to begin it, and its stars.
import React from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { GALAXY_DIALS } from "../../../runtime/space/age/dials.js";
import { realOddIn, starsIn } from "../../../runtime/space/age/farStars.js";
import { daysToFull, doorPrice, firstWaits, greatIn, PRIZES, REGIONS, regionBrings, regionOf, sendsOn, settledIn, withDoor, withRegionName, withTowards } from "../../../runtime/space/age/galaxy.js";
import { REGION_WORLDS } from "../../../runtime/space/age/galaxyShape.js";
import { greatHomesIn } from "../../../runtime/space/age/homes.js";
import { knows } from "../../../runtime/space/age/knows.js";
import { sectorPost } from "../../../runtime/space/age/governed.js";
import { holderOf } from "../../../runtime/space/age/powers.js";
import { starName } from "../../../runtime/space/age/powerWars.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { hisStars } from "../../../runtime/space/age/starMap.js";
import { factionAt } from "../../../runtime/space/age/theirs.js";
import { noRegion } from "../../../runtime/space/age/theirSpace.js";
import { youngIn } from "../../../runtime/space/age/young.js";
import { FactionRow } from "../Factions.jsx";
import { Governor } from "../Governor.jsx";
import { RegionPirates } from "../Roads.jsx";
import { YoungRow } from "../life/LifePage.jsx";
import { creditSaid, farSaid, spanSaid } from "../spaceView.js";
import { sightOf } from "../../../runtime/space/map/sight.js";
import { HolesHere } from "../Wares.jsx";
import { WorksHere } from "../works/Works.jsx";
import { lightYears, manySaid, shareSaid } from "./galaxySaid.js";
import "./galaxy.css";

const Line = ({ says, children }) => <div className="oh-space-line"><span>{says}</span><b>{children}</b></div>;

export function RegionCard({ world, player, when, said, at, go, onTree, onFactions, onLife }) {
  const region = REGIONS[at.region - 1], { date } = when; if (!region) return null;
  const { n } = region, own = regionOf(world, n), holder = own && factionAt(world, `r${n}`), great = greatIn(n), days = own && !own.full ? daysToFull(world, n) : null, home = region.fromSun < 1, towards = ageOf(world).towards === `r${n}`, begun = Object.keys(ageOf(world).regions).length > 0;
  const waits = firstWaits(world, date), settled = !own && settledIn(world, n, date), shut = own ? "" : noRegion(world, n, date), can = settled || knows(world, "The Far Door", date), tried = !own && can ? withDoor(world, player, n, when) : null, act = (change) => void said.write(change), stars = hisStars(world, date), young = youngIn(world, n, date), theirs = holderOf(world, n, date), greatOnes = greatHomesIn(world, n, date), all = [...realOddIn(n), ...starsIn(n)], local = all.filter(({ key }) => sightOf(world, key, date) !== "dark"), dark = all.length - local.length, been = local.some(({ key }) => stars[key]?.seen) || greatOnes.some(({ star }) => stars[star]?.seen);
  return <>
    <article>
      {own?.name && own.name !== region.name && <p>{region.name}</p>}
      {own ? <><p>{home ? "The Earth is in it, and every star near it. " : ""}{own.by === "door" ? "You opened a door here on " : own.by === "ark" ? "Your people went out from their colony here on " : "Your people came on from another region on "}<span data-no-translate="">{formatGameDateReadable(own.begun)}</span>.</p>
        <div className="oh-galaxy-share" aria-hidden="true"><i style={{ width: `${Math.max(1, own.share * 100)}%` }} /></div></>
        : <p>{home ? "The Earth is in it, and every star near it. It begins to fill once your people live at enough other stars." : settled ? (shut ? "You have a colony here." : "You have a colony here. The rest of it is empty.") : been ? "Ships of yours have been here. None of your people live in it." : shut ? "None of your people have been here." : "Nobody has been here."}</p>}
      {great.map((one) => <p key={one.key} className="oh-galaxy-prize"><b>{one.name}.</b> {PRIZES[one.key]}{own ? " It is yours." : ""}</p>)}
      {own ? <>
        <Line says="How full">{shareSaid(own.share)}</Line>
        <Line says="Worlds with your people">{manySaid(own.worlds)}</Line>
        {days !== null && <Line says="Full in">{spanSaid(days)}</Line>}
        <Line says="Brings you">{own.share > 0.0001 ? <>{creditSaid(regionBrings(world, own, date))} a month</> : "Nothing yet"}</Line>
        <label className="oh-space-line"><span>Called</span><input key={own.name} defaultValue={own.name} maxLength={40} disabled={said.busy} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} onBlur={(event) => { const name = event.target.value; if (name.trim() !== own.name) act((was) => withRegionName(was, n, name, when)); }} /></label>
        {holder && <FactionRow one={holder} world={world} onOpen={() => onFactions(holder.id)} />}
      </> : <>
        <Line says="From the Sun">{home ? "Around it" : lightYears(region.fromSun)}</Line>
        <Line says="Worlds worth living on">{`About ${manySaid(REGION_WORLDS)}`}</Line>
      </>}
      {waits && !shut && <p>Your first region begins by itself, for nothing, where you settled another star first. It needs {waits.says}: you have {waits.has}.</p>}
      {shut ? <p>{shut}</p> : !own && (can ? <><button type="button" className="oh-space-go" disabled={said.busy || Boolean(tried.problem)} onClick={() => act((was) => withDoor(was, player, n, when))}>{settled ? "Fill it from your colony" : "Open a door here"}, {creditSaid(doorPrice(world, n, date))}</button><p className="oh-space-under">{tried.problem || (settled ? "People go out from there the same day. It costs half of what a door does." : "People go through the same day, and it begins to fill.")} The next region costs more.</p></>
        : !begun ? null
        : <><p>Send an Ark to one of its stars, and you can fill the region from your colony there, for {creditSaid(doorPrice(world, n, date) * GALAXY_DIALS.fromColony)}. The Far Door would open the way in a day.</p><button type="button" className="oh-win-quiet" onClick={() => onTree("The Far Door")}>See what The Far Door takes</button></>)}
      {!own && (!shut || towards) && begun && sendsOn(world, date) && <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} aria-pressed={towards} onClick={() => act((was) => withTowards(was, towards ? "" : `r${n}`, when))}>{towards ? "They are spreading this way" : "Spread this way"}</button>}
      {own?.sent > 0 && <p className="oh-space-under">{own.sent === 1 ? "It has sent people on to one more region." : `It has sent people on to ${own.sent} more.`}</p>}
      {said.error && <p className="oh-space-no" role="alert">{said.error}</p>}
    </article>
    {theirs && <article>
      <small>Who holds it</small>
      <button type="button" className="oh-win-row" onClick={() => go({ page: "peoples", pick: theirs.id })}><span data-no-translate="">{theirs.name}</span><em>See them</em></button>
      {theirs.war && <button type="button" className="oh-win-row" onClick={() => go({ star: theirs.war.star, level: 2 })}><span>{`There is a war over it, fought at ${starName(theirs.war.star)}`}</span><em>Go there</em></button>}
    </article>}
    {young.length + greatOnes.length > 0 && <article><small>Who lives here</small>{greatOnes.map((one) => <button type="button" className="oh-life-row" key={one.place} onClick={() => go({ place: one.place, level: 1 })}><span><b data-no-translate="">The {one.name}</b><em data-no-translate="">{one.world}</em></span></button>)}{young.map((one) => <YoungRow key={one.id} one={one} onOpen={() => onLife(one.id)} />)}</article>}
    {own && <RegionPirates {...{ world, player, when, said, at, go, onTree }} />}
    {own && !holder?.left && <WorksHere {...{ world, when, said, at }} />}
    {own && !holder?.left && <Governor world={world} player={player} post={sectorPost(n)} when={when} said={said} go={go} />}
    {own && !own.run && !holder?.left && <p className="oh-space-under">With a governor of its own a region brings in a quarter more.</p>}
    <HolesHere n={n} go={go} />
    <article>
      <small>{shut ? "Its stars" : "Stars to settle yourself"}</small>
      {home && <button type="button" className="oh-win-row" onClick={() => go({ star: "sun", level: 3 })}><span>The stars near the Sun</span><em>Forty real ones</em></button>}
      {local.map(({ key, name }) => { const { colonies = [], seen = "" } = stars[key] || {}; return <button type="button" className="oh-win-row" key={key} data-his={colonies.length ? "" : undefined} onClick={() => go({ star: key })}><span>{name}</span><em>{colonies.length ? <span data-no-translate="">{colonies[0].name}</span> : seen ? "Your ships have been here" : farSaid(key)}</em></button>; })}
      {dark > 0 && <p className="oh-space-under">{dark === 1 ? "One more star is here that nobody of yours has seen." : `${dark} more stars are here that nobody of yours has seen.`}</p>}
    </article>
  </>;
}
export default RegionCard;
