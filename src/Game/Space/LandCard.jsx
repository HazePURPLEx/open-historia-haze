/*! Open Historia — one land of a world, and the list of them all © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each is good for, who is there, and everything he can do in it: build a base, send an Ark, go down to what he has. Whose it is and where it is
// are settled.js's and lands.js's; the map draws them (`spotsSeen`), and a press on one there or here is the same `at.spot`.
import React, { useMemo, useState } from "react";
import { useCountryDisplayName } from "../../runtime/polityNames.js";
import { storySpace } from "../../runtime/space/atWork.js";
import { groundName, moonOf } from "../../runtime/space/places.js";
import { homeWorldOf } from "../../runtime/space/age/homes.js";
import { factionBy, factionName } from "../../runtime/space/age/factions.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { starOf } from "../../runtime/space/age/stars.js";
import { landAt } from "../../runtime/space/age/lands.js";
import { holderOf, homeAt, othersOn, spotsSeen } from "../../runtime/space/age/settled.js";
import { GOODS } from "../../runtime/space/age/spots.js";
import { BasesHere, GoodFor, NewBase } from "./Bases.jsx";
import { peopleSaid } from "./colonySaid.js";
import { daySaid } from "./spaceView.js";
import { SendHere } from "./stars/SendHere.jsx";
import { StrikeIt } from "./weapons/AtWork.jsx";

const NEAR_SAID = { ice: "Beside the ice.", crater: "Beside a great crater.", canyon: "Above a canyon.", mountain: "Under a mountain.", shore: "By a shore.", plain: "Open, level land." };
export const Country = ({ code }) => { const name = useCountryDisplayName(code); return <span data-no-translate="">{name || code}</span>; };

const FEW = 6;
// Folded, those somebody else is in and the first free one of each kind (his own stand above it, YoursHere in Bases.jsx); or every one, his first. A far-off
// world is run as one, so there they are all folded away until he wants them.
export function LandsList({ place, world, when, go }) {
  const { date } = when, [all, setAll] = useState(false), { rows, few } = useMemo(() => {
    const rank = (one) => (one.his.length ? 0 : one.others.length ? 1 : 2), seen = spotsSeen(world, place, date).filter((one) => one.id).sort((a, b) => rank(a) - rank(b) || b.people - a.people), free = starOf(place) ? [] : seen.filter((one) => rank(one) === 2);
    return { rows: seen, few: [...seen.filter((one) => rank(one) === 1), ...free.filter((one, n) => free.length <= FEW || free.findIndex(({ good }) => good === one.good) === n)] };
  }, [world, place, date]), shown = all ? rows : few;
  if (rows.length < 2) return null;
  return <article>
    <small>{moonOf(place) ? <>The {rows.length} regions of {moonOf(place)}</> : `Its ${rows.length} regions`}</small>
    {shown.map((one) => <button type="button" className="oh-win-row" key={one.id} data-his={one.his.length ? "" : undefined} onClick={() => go({ spot: one.id })}><span>{one.name}{one.his.length > 0 ? <i>{one.his[0].wide ? <span data-no-translate="">{one.his[0].name}</span> : one.people ? <><span data-no-translate="">{one.his[0].name}</span>, {peopleSaid(one.people)}</> : <>Yours, on its way</>}</i> : one.holder.name ? <i>{one.others.length > 1 ? [...new Set(one.others.map(({ owner }) => owner))].filter(Boolean).map((owner, n) => <React.Fragment key={owner}>{n > 0 && ", "}<Country code={owner} /></React.Fragment>) : <Country code={one.holder.name} />}</i> : null}</span><em>{GOODS[one.good].name}</em></button>)}
    {rows.length > shown.length || all ? <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${rows.length}`}</button> : null}
  </article>;
}

// A base of somebody else's.
export const Theirs = ({ one }) => <article>
  <small><Country code={one.owner} /></small><h3 data-no-translate="">{one.name}</h3>
  {one.note && <p data-no-translate="">{one.note}</p>}
  {one.from && <div className="oh-space-line"><span>There since</span><b data-no-translate="">{daySaid(one.from)}</b></div>}
  {one.faint && <p className="oh-space-under">Nobody works there now.</p>}
</article>;
// (Those that stand in no land have no other place to be shown.)
export const TheirsHere = ({ place, land = "", world, player, when }) => { const run = new Set(storySpace(world, player).map(({ marker }) => marker.id || marker.name)); return othersOn(world, place, when.date).filter((one) => one.land === land && !run.has(one.id)).map((one) => <Theirs key={one.id} one={one} />); };

// What a land is, and whose.
export function LandHead({ place, land, world, date, go }) {
  const holder = holderOf(world, place, land.id, date), lived = homeWorldOf(world, place, date);
  return <article>
    <button type="button" className="oh-win-quiet" onClick={() => go({ spot: "" })}>‹ All of {groundName(place)}</button>
    {place !== "venus" && <p>{NEAR_SAID[land.near]}</p>}
    <div className="oh-space-line"><span>Whose it is</span><b>{holder.kind === "his" ? "Yours" : holder.kind === "left" ? <span data-no-translate="">{factionName(world, factionBy(world, holder.name))}</span> : holder.kind ? <Country code={holder.name} /> : homeAt(world, place, land.id) ? "Yours soon" : lived ? <span data-no-translate="">The {lived.name}</span> : "Nobody's yet"}</b></div>
    <GoodFor land={land} />
  </article>;
}

export function LandCard({ place, land: id, form, world, player, when, said, go, map, onTree }) {
  const { date } = when, land = landAt(place, id), home = homeAt(world, place, id), star = Boolean(starOf(place)), shared = { place, land: id, world, player, when, said, go, map, onTree };
  return <>
    <LandHead {...{ place, land, world, date, go }} />
    <BasesHere {...shared} />
    <TheirsHere place={place} land={id} world={world} player={player} when={when} />
    {!home && !star && <NewBase key={form} {...shared} sent={form === "base"} />}
    {(star || fleetsOf(world).length > 0) && <SendHere {...shared} />}
    <StrikeIt {...{ place, land: id, world, when, said, map }} />
  </>;
}
