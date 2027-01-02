/*! Open Historia — the galaxy's card: what is his in all of it, and which way his people spread © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map of space, while he looks at the whole of the galaxy. He may look at it from the first day; what it takes to settle it is said here.
// All of it is galaxy.js's own sums, and each press has its Undo in the history of changes.
import React, { useState } from "react";
import { setDiplomaticMapState } from "../../../runtime/diplomaticMapSettings.js";
import { firstWaits, freeRegions, galaxySum, goneRegions, GREAT_PLACES, greatSaid, PRIZES, REGION_COUNT, regionName, regionsOf, sendsOn, withTowards } from "../../../runtime/space/age/galaxy.js";
import { regionAt } from "../../../runtime/space/age/galaxyShape.js";
import { farPiratesOn } from "../../../runtime/space/age/farPirates.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { starSaid } from "../../../runtime/space/age/pirates.js";
import { engineNeeds } from "../../../runtime/space/age/starMap.js";
import { leftWith } from "../../../runtime/space/age/theirs.js";
import { heldBy } from "../../../runtime/space/age/theirSpace.js";
import { useDiplomaticMapState } from "../../Map/useDiplomaticView.js";
import { creditSaid } from "../spaceView.js";
import { NextRaids } from "../weapons/AtWork.jsx";
import { AllWeapons } from "../weapons/Weapons.jsx";
import { AllWorks } from "../works/Works.jsx";
import { manySaid, shareSaid } from "./galaxySaid.js";
import { sightOfRegion } from "../../../runtime/space/map/sight.js";
import { DarkRest } from "./Dark.jsx";
import "./galaxy.css";

// The great places he knows of.
const greatKnown = (world, date) => GREAT_PLACES.filter((one) => sightOfRegion(world, regionAt(one.x, one.y).n, date) !== "dark");

// How many of his regions are listed before he asks for them all.
const FIRST = 6;

export function GalaxyCard({ world, when, said, go, onTree }) {
  const sum = galaxySum(world), waits = firstWaits(world, when.date), [all, setAll] = useState(false), rows = regionsOf(world).sort((a, b) => b.share - a.share || a.n - b.n), gone = goneRegions(world), his = new Set(rows.map((one) => one.n)), needs = engineNeeds(world, when.date), left = freeRegions(world, when.date), pirates = farPiratesOn(world, when.date), great = greatKnown(world, when.date).filter(({ key }) => PRIZES[key]);
  return <>
    <article>
      <h3>{!sum.begun ? `None of its ${REGION_COUNT} regions is yours yet` : !left ? (sum.begun < REGION_COUNT ? `Every region no other people holds is yours, ${sum.full} of ${sum.begun} full` : sum.full === REGION_COUNT ? "All of it is yours, and full" : `Your people are in every region, ${sum.full} of them full`) : `${sum.begun - gone} of ${REGION_COUNT} regions yours`}</h3>
      {sum.begun > 0 ? <p>{manySaid(sum.worlds)} {sum.worlds === 1 ? "world" : "worlds"} with your people on them{sum.brings > 0 && <>, <b>{creditSaid(sum.brings)}</b> a month</>}.</p>
        : <p>Your first region begins by itself, for nothing, where you settled another star first.{waits ? <> It needs {waits.says}: you have {waits.has}.</> : null}</p>}
      {gone > 0 && <p>{gone === 1 ? "One region more rules itself now, and trades with you." : `${gone} regions more rule themselves now, and trade with you.`}</p>}
      {!sum.begun && needs && <button type="button" className="oh-win-quiet" onClick={() => onTree(needs)}>{`See what ${needs} takes`}</button>}
      {sum.begun > 0 && left > 0 && (sendsOn(world, when.date) ? <Towards {...{ world, when, said }} />
        : <><p>Your people fill the regions you open. With Seed Ships they go on to more by themselves.</p><button type="button" className="oh-win-quiet" onClick={() => onTree("Seed Ships")}>See what Seed Ships take</button></>)}
      {said.error && <p className="oh-space-no" role="alert">{said.error}</p>}
    </article>
    {pirates && <article><small>Pirates</small><button type="button" className="oh-win-row" onClick={() => go(pirates.base ? { star: pirates.base, level: 2 } : { region: pirates.region, level: 4 })}><span>{pirates.base ? `They live at ${starSaid(pirates.base)}` : `They are in ${regionName(world, pirates.region)}`}</span><em>{pirates.guard ? "Safe for now" : "Nobody guards it"}</em></button><NextRaids world={world} date={when.date} /></article>}
    <AllWorks {...{ world, when, go }} />
    <AllWeapons {...{ world, when, go }} />
    {rows.length > 0 && <article>
      <small>Your regions</small>
      {(all ? rows : rows.slice(0, FIRST)).map((one) => <button type="button" className="oh-win-row" key={one.n} onClick={() => go({ region: one.n, level: 4 })}><span>{regionName(world, one.n)}</span><em>{leftWith(world, `r${one.n}`) ? "Rules itself" : shareSaid(one.share)}</em></button>)}
      {rows.length > FIRST && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </article>}
    {left > 0 && <article><DarkRest /></article>}
    {great.length > 0 && <article>
      <small>Great places</small>
      {great.map((one) => { const { n } = regionAt(one.x, one.y), held = heldBy(world, n, when.date); return <button type="button" className="oh-win-row oh-space-find" key={one.key} onClick={() => go({ region: n, level: 4 })}><span>{one.name}</span><em>{his.has(n) ? "Yours. " : held ? `${held.name ? `${held.name} space` : "Another people holds it"}. ` : ""}{PRIZES[one.key]}</em></button>; })}
    </article>}
    <Opens />
  </>;
}
export default GalaxyCard;

// Which way his people spread: with the region he has sent them to by its own card among them.
function Towards({ world, when, said }) {
  const { towards } = ageOf(world), other = /^r\d+$/.test(towards);
  return <label className="oh-space-line"><span>They spread</span><select value={towards} disabled={said.busy} onChange={(event) => { const to = event.target.value; void said.write((was) => withTowards(was, to, when)); }}>
    <option value="">Everywhere</option>{GREAT_PLACES.filter((one) => one.key !== "sun" && (one.key === towards || greatKnown(world, when.date).includes(one))).map((one) => <option key={one.key} value={one.key}>{`Towards ${greatSaid(one)}`}</option>)}{other && <option value={towards}>{`Towards ${regionName(world, towards.slice(1))}`}</option>}<option value="stop">Nowhere: they stay</option>
  </select></label>;
}
// Which map this game opens on. (Kept for each game, on this device: runtime/diplomaticMapSettings.js.)
function Opens() {
  const { opens } = useDiplomaticMapState();
  return <article><div className="oh-space-line" role="group" aria-label="Which map the game opens on"><span>The game opens on</span><div>{[["", "The Earth"], ["galaxy", "The galaxy"]].map(([key, name]) => <button type="button" key={name} aria-pressed={(opens || "") === key} onClick={() => setDiplomaticMapState({ opens: key })}>{name}</button>)}</div></div></article>;
}
