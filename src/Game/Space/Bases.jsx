/*! Open Historia — his bases and stations: who lives there, what it has, what it makes, and the next ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { fortuneOf } from "../../runtime/space/purse.js";
import { baseOn, clean, normalizeSpace, storySpace } from "../../runtime/space/atWork.js";
import { moonOf, PARTS, PLACES, placeSaid } from "../../runtime/space/places.js";
import { keepOf, monthOn, needsFor, priceOf, siteOf, supplyOf, waysTo, withAdded, withBase, withBaseShut, withStoryBase } from "../../runtime/space/program.js";
import { seedsOf } from "../../runtime/space/age/carry.js";
import { coloniesOf, colonyBy, colonyOn } from "../../runtime/space/age/colony.js";
import { districtOf } from "../../runtime/space/age/districts.js";
import { landAt, landSaid, landWhere } from "../../runtime/space/age/lands.js";
import { peopleSaid as manyPeople } from "./colonySaid.js";
import { freeLands, homesOn, standsIn } from "../../runtime/space/age/settled.js";
import { GOODS } from "../../runtime/space/age/spots.js";
import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { surfacePlaceOf } from "../../runtime/spaceSurface.js";
import { ENGINES } from "../../runtime/space/orbits.js";
import { useIntoView } from "./intoView.js";
import { FleetsFaster, Further } from "./OverviewCard.jsx";
import { creditSaid, daySaid, moneySaid } from "./spaceView.js";

// What does more on a piece of ground, and why.
export const GoodFor = ({ land }) => <><div className="oh-space-line"><span>Good for</span><b>{districtOf(GOODS[land.good].what).name}</b></div><p className="oh-space-under">There is {GOODS[land.good].says}, so it does a quarter more there.</p></>;
const landOfMarker = (place, marker) => { const { lng, lat } = surfacePlaceOf(marker); return landWhere(place, lng, lat)?.id || ""; };
const peopleSaid = (n) => (n === 1 ? "1 person" : `${n} people`);
// (`land`: only what stands in one of its lands, or with "" in none.)
export function BasesHere({ place, land, world, player, when, said, go }) {
  const { date } = when, own = land !== undefined ? new Set(homesOn(world, place).filter((one) => standsIn(one, land)).map((one) => one.id)) : null, here = (id) => !own || own.has(id), space = normalizeSpace(world?.hisSpace), bases = space.bases.filter((base) => base.place === place && here(base.id) && !(base.closed && base.closed <= date) && !(base.colony && colonyBy(world, base.colony))), run = new Set(space.bases.map((one) => one.marker).filter(Boolean)), idOf = (marker) => clean(marker.id) || clean(marker.name);
  const story = storySpace(world, player).filter((one) => one.place === place && (place !== "orbit" || one.station) && !run.has(idOf(one.marker)) && (land === undefined || landOfMarker(place, one.marker) === land));
  return <>
    {coloniesOf(world, date).filter((one) => one.place === place && here(one.id)).map((one) => <ColonyRow key={one.id} colony={one} world={world} date={date} onOpen={() => go({ colony: one.id })} />)}
    {bases.map((base) => <Base key={base.id} base={base} world={world} player={player} when={when} said={said} go={go} />)}
    {story.map(({ marker }) => <article key={idOf(marker)}><small>{place === "orbit" ? "In orbit" : "Yours already"}</small><h3 data-no-translate="">{marker.name}</h3>{marker.note && <p data-no-translate="">{marker.note}</p>}<p>Nobody runs it yet. Put four people there and it can grow.</p><button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withStoryBase(was, player, idOf(marker), when))}>Run it yourself</button></article>)}
  </>;
}
// In a row each: a colony is gone down to, a base is in its land.
export function YoursHere({ place, world, player, when, go }) {
  const homes = homesOn(world, place).filter((one) => one.land), run = new Set(normalizeSpace(world?.hisSpace).bases.map((one) => one.marker).filter(Boolean)), story = storySpace(world, player).map(({ marker }) => ({ id: clean(marker.id) || clean(marker.name), name: marker.name, land: landOfMarker(place, marker), at: spaceBodyOf(marker) })).filter((one) => one.at === place && one.land && !run.has(one.id));
  if (!homes.length && !story.length) return null;
  const row = (one, says, to) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go(to)}><span data-no-translate="">{one.name}{landAt(place, one.land).name !== one.name && <i>{landAt(place, one.land).name}</i>}</span><em>{says}</em></button>;
  return <article><small>Yours here</small>{homes.sort((a, b) => b.people - a.people).map((one) => row(one, one.left ? "They rule themselves" : one.since > when.date ? <>There on <span data-no-translate="">{daySaid(one.since)}</span></> : manyPeople(one.people), one.colony ? { colony: one.id } : { spot: one.land }))}{story.map((one) => row(one, "Nobody runs it", { spot: one.land }))}</article>;
}
function ColonyRow({ colony, world, date, onOpen }) {
  const now = colonyOn(world, colony, date), size = Math.max(now.size, now.built);
  return <article>
    <small>{now.stage.name}</small><h3 data-no-translate="">{colony.name}</h3>
    <div className="oh-space-line"><span>Living there</span><b>{manyPeople(colony.people)}</b></div>
    <div className="oh-space-line"><span>Districts</span><b>{now.built} of {size}</b></div>
    <div className="oh-space-line"><span>Makes</span><b>{creditSaid(now.made)} a month</b></div>
    <button type="button" className="oh-space-go" onClick={onOpen}>Go down to it</button>
  </article>;
}
const Sending = ({ base, room, options, world, player, when, said }) => <div className="oh-space-sites">
  <button type="button" className="oh-win-row" disabled={said.busy || room < 1} onClick={() => void said.write((was) => withAdded(was, player, { base: base.id, what: "people", many: Math.min(room, 10) }, when), null, { stay: true })}><span>{room < 1 ? "More people" : `${Math.min(room, 10)} more people`}</span><em>{room < 1 ? "No room yet" : moneySaid(priceOf.people(world, base.place, Math.min(room, 10), when.date))}</em></button>
  {options.map(([key, one]) => <button type="button" className="oh-win-row" key={key} disabled={said.busy} onClick={() => void said.write((was) => withAdded(was, player, { base: base.id, what: key }, when), null, { stay: true })}><span>{one.label}<i>{one.does}</i></span><em>{moneySaid(priceOf.part(world, base.place, key, when.date))}</em></button>)}
</div>;
// What it has and what is coming, how many more there is room for, and what else can be sent.
const plannedFor = (base, parts, people, coming) => {
  const planned = { ...parts }; for (const one of coming) if (one.what !== "people") planned[one.what] = (planned[one.what] || 0) + one.count;
  const room = 6 + (planned.homes || 0) * 10 - people - coming.filter((one) => one.what === "people").reduce((sum, one) => sum + one.count, 0), once = ["farm", "water", "lab"];
  return { room, options: Object.entries(PARTS).filter(([key, one]) => !(one.ground && base.place === "orbit") && !(once.includes(key) && planned[key])) };
};
const Coming = ({ coming }) => coming.map((one, n) => <p key={`${one.what}:${one.on}:${n}`} className="oh-space-under">{one.what === "people" ? peopleSaid(one.count) : PARTS[one.what].label}, there on <span data-no-translate="">{daySaid(one.on)}</span></p>);
function Leaving({ base, world, player, when, said }) {
  const { room, options } = plannedFor(base, {}, base.people, base.adds);
  return <article><small>Leaves soon</small><h3 data-no-translate="">{base.name}</h3><p>Leaves on <b data-no-translate="">{daySaid(base.left)}</b>. There on <b data-no-translate="">{daySaid(base.since)}</b>, with {peopleSaid(base.people)}.</p>
    <Coming coming={base.adds} />
    <p>What you send before then goes with them. What you send later waits for the next ship.</p>
    <Sending {...{ base, room, options, world, player, when, said }} />
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
function Base({ base, world, player, when, said, go }) {
  const { date } = when, now = baseOn(base, date), [adding, setAdding] = useState(false), [shutting, setShutting] = useState(false);
  // (Until it leaves, whatever he sends goes on the same ship: to another planet the next one may leave two years later.)
  if (!now && base.left > date) return <Leaving {...{ base, world, player, when, said }} />;
  if (!now) return <article><small>On its way</small><h3 data-no-translate="">{base.name}</h3><p>There on <b data-no-translate="">{daySaid(base.since)}</b>, with {peopleSaid(base.people)}.</p></article>;
  const month = monthOn(world, date).filter((row) => row.base === base.id), made = month.filter((row) => row.amount > 0).reduce((sum, row) => sum + row.amount, 0), kept = month.filter((row) => row.amount < 0).reduce((sum, row) => sum - row.amount, 0), ship = supplyOf(world, base, date), coming = base.adds.filter((one) => one.on > date), has = Object.entries(now.parts), { room, options } = plannedFor(base, now.parts, now.people, coming);
  return <article>
    <small>{base.place === "orbit" ? "Your station" : "Your base"}</small><h3 data-no-translate="">{base.name}</h3>
    {base.place !== "orbit" && <p data-no-translate="">{base.site}</p>}
    <div className="oh-space-line"><span>Living there</span><b>{peopleSaid(now.people)}, room for {now.room}</b></div>
    <div className="oh-space-line"><span>Costs to keep</span><b>{moneySaid(kept)} a month</b></div>
    {made > 0 && <div className="oh-space-line"><span>Makes</span><b>{moneySaid(made)} a month</b></div>}
    {ship && <div className="oh-space-line"><span>Next ship</span><b data-no-translate="">{ship.leaves <= date && ship.arrives > date ? `There on ${daySaid(ship.arrives)}` : `Leaves on ${daySaid(ship.leaves)}`}</b></div>}
    {has.length > 0 && <ul className="oh-space-parts">{has.map(([key, n]) => <li key={key}><b>{PARTS[key].label}{n > 1 ? ` (${n})` : ""}</b><span>{PARTS[key].does}</span></li>)}</ul>}
    <Coming coming={coming} />
    {base.place !== "orbit" && <><button type="button" className="oh-space-go" onClick={() => go({ colony: base.id })}>Build a colony here</button><p className="oh-space-under">See its ground and choose where each thing goes. It grows into a town, and then a city.{seedsOf(world, date) > now.people && ` ${manyPeople(seedsOf(world, date))} live there from its first day.`}</p></>}
    <button type="button" className="oh-win-quiet" aria-expanded={adding} onClick={() => setAdding(!adding)}>Send something there</button>
    {adding && <Sending {...{ base, room, options, world, player, when, said }} />}
    <button type="button" className="oh-win-quiet" onClick={() => setShutting(!shutting)}>Bring everybody home</button>
    {shutting && <p>It shuts today, and its people come back on the next ship. <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withBaseShut(was, base.id, when))}>Shut it</button></p>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
// (His own rockets leave from a launch site of his: built on the Earth's card.)
export const NeedsSite = ({ world, go }) => (siteOf(world) ? null : <p className="oh-space-under">Your rockets need a launch site of their own first. <button type="button" className="oh-win-quiet" onClick={() => go({ place: "orbit", form: "site" })}>Build one on the Earth</button></p>);
// What he had picked and typed for a new base, kept while he looks at another page: the form is made anew when he comes back, and had forgotten it.
const drafts = new Map();
try { globalThis.window?.addEventListener?.("oh:active-game-changed", () => drafts.clear()); } catch { /* no window: tests */ }
const useDraft = (key, part, first) => { const [now, set] = useState(() => drafts.get(key)?.[part] ?? first); return [now, (next) => { drafts.set(key, { ...drafts.get(key), [part]: next }); set(next); }]; };
export function NewBase({ place, land = "", world, player, when, said, onTree, go: goTo, sent = false }) {
  const { date } = when, site = siteOf(world), lived = land || place === "orbit" ? 0 : homesOn(world, place).reduce((sum, one) => sum + (one.left || one.since > date ? 0 : one.people), 0), needs = needsFor(world, place, { people: true, stay: true }), draft = `${place}|${land}`, [open, setOpen] = useDraft(draft, "open", sent || Boolean(drafts.get(draft)?.picked || drafts.get(draft)?.name)), [picked, setPicked] = useDraft(draft, "picked", ""), lands = place === "orbit" ? [] : freeLands(world, place), at = lands.find((one) => one.id === (land || picked)) || (land ? null : lands[0]), [name, setName] = useDraft(draft, "name", ""), go = waysTo(world, place, date, { people: true })[0], what = place === "orbit" ? "a space station" : land && at ? `a base in ${landSaid(at)}` : `${lived > 0 ? "another" : "a"} base on ${placeSaid(place)}`, price = priceOf.base(world, place, 6, date), holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price, box = useIntoView(open);
  if (place !== "orbit" && !at) return null;
  if (needs.length) return open ? <Further world={world} player={player} when={when} said={said} onTree={onTree} only={needs} form="base" /> : <article data-form="base"><small>Live there</small><p>Build {what}: people live there, and it makes things. You need {needs.join(" and ")} first.</p><button type="button" className="oh-win-quiet" onClick={() => setOpen(true)}>What that takes</button></article>;
  if (!go) return null;
  return <article data-form="base" ref={box}>
    <small>Live there</small>
    <p>{lived > 0 ? `${manyPeople(lived)} ${lived === 1 ? "lives" : "live"} there already. Six people go first to a new base, with a home, air and food. More follow when there is room.` : "Six people go first, with a home, air and food. More follow when there is room."}</p>
    {!open ? <button type="button" className="oh-space-go" data-quiet="" onClick={() => setOpen(true)}>Build {what}</button> : <>
      {!land && lands.length > 1 && <><label className="oh-space-line"><span>{moonOf(place) ? <>Where on {moonOf(place)}</> : "Where"}</span><select value={at.id} onChange={(event) => setPicked(event.target.value)}>{lands.map((one) => <option key={one.id} value={one.id}>{one.name}: {GOODS[one.good].name.toLowerCase()}</option>)}</select></label><GoodFor land={at} /></>}
      <label className="oh-space-line"><span>Call it</span><input value={name} maxLength={40} placeholder={place === "orbit" ? "Station One" : `${PLACES[place].name.replace(/^The /, "")} Base`} onChange={(event) => setName(event.target.value)} /></label>
      <div className="oh-space-line"><span>{go.now ? "Leaves" : "Next chance"}</span><b data-no-translate="">{go.now ? "Today" : daySaid(go.leaves)}</b></div>
      <div className="oh-space-line"><span>There on</span><b data-no-translate="">{daySaid(go.arrives)}</b></div>
      <div className="oh-space-line"><span>With a</span><b>{ENGINES[go.engine].label}</b></div>
      <div className="oh-space-line"><span>Costs to keep</span><b>{moneySaid(keepOf(world, place, 6, date))} a month</b></div>
      {!go.now && <p className="oh-space-under">Rockets leave for another planet only when the two stand right for it. What you send before then, a farm or homes, goes with them.</p>}
      {!PLACES[place].near && place !== "orbit" && <FleetsFaster world={world} place={place} date={date} than={go.arrives} />}
      <button type="button" className="oh-space-go" disabled={said.busy || poor || !site} onClick={() => void said.write((was) => withBase(was, player, { place, land: at?.id || "", name, engine: go.engine }, when), () => { setPicked(""); setName(""); drafts.delete(draft); setOpen(false); })}>{go.now ? "Launch today" : "Book it"}, {moneySaid(price)}</button>
      <button type="button" className="oh-win-quiet" onClick={() => { drafts.delete(draft); setOpen(false); }}>Cancel</button>
      {poor && <p className="oh-space-under">You have {moneySaid(holds)} in the bank.</p>}
      {place === "orbit" ? !site && <p className="oh-space-under">Your rockets need a launch site of their own first: it is below, under The way up.</p> : <NeedsSite world={world} go={goTo} />}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </>}
  </article>;
}
