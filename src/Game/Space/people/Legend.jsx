/*! Open Historia — his legend, on the People page of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What they call him, how well he is known up there, and every great day; one that is pressed says what he can do with it: put a monument up where it happened, and have the day
// kept every year. All of it is runtime/space/age/legend.js, every number of it is on the Rules & AI page, and each press has its Undo. What the AI is told of it: legendTold.js.
import React, { useMemo, useState } from "react";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { looksHere } from "../../../runtime/figureMatch.js";
import { useMade } from "../../../runtime/makerKeep.js";
import { ownLook } from "../../../runtime/sceneMoves.js";
import { choicesFor, didIt, holidayNames, homeNamed, nameOf, spotsFor, stonePrice, stoneSaid, withHoliday, withLeftAlone, withStone } from "../../../runtime/space/age/legend.js";
import { calledOf, GREAT, greatDay, hisRenown, holidaysAt, legendOf, STONES, stonesAt, undecided } from "../../../runtime/space/age/legendKept.js";
import { drawnAs } from "../../../runtime/space/age/locals.js";
import { everNamed } from "../../../runtime/space/age/named.js";
import { drawnAge, familyFrom } from "../../../runtime/space/age/officers.js";
import { normalizeSpace } from "../../../runtime/space/atWork.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { creditSaid, daySaid } from "../spaceView.js";
import { useMonument } from "./monumentDrawn.js";
import "../green.css";
import "../colony.css";
import "./legend.css";

export const DAY_PICK = "day-", LEGEND_PICK = "legend";
const up = (text) => text.slice(0, 1).toUpperCase() + text.slice(1), dayOnly = (date) => daySaid(date).replace(/ \d+$/, ""), signed = (by) => (by > 0 ? `+${by}` : `−${-by}`);
/** What has been done with a day, in a line: "A statue of you, and Landing Day", or "". */
export const doneSaid = (world, one) => [one.stone ? stoneSaid(world, one) : "", one.yearly ? one.name : ""].filter(Boolean).join(", and ");

/** The days as a list, the newest first; a press opens one. */
export function LegendRows({ world, days, onDay }) {
  return <div className="oh-legend-rows">{days.map((one) => <button type="button" key={one.id} onClick={() => onDay(one.id)}><em data-no-translate="">{daySaid(one.on)}</em><strong>{one.says}</strong><span data-none={doneSaid(world, one) ? undefined : ""}>{doneSaid(world, one) || (one.quiet ? "Left as it is" : "Nothing stands for it yet")}</span></button>)}</div>;
}
/** What they call him, and how well he is known. */
export function LegendTop({ world }) {
  const called = calledOf(world), { value, why } = hisRenown(world);
  return <>
    {called && <><p className="oh-space-under">What they call you</p><h3>{called}</h3></>}
    <span className="oh-aloft-bar" data-kind="renown"><b>{`Your renown ${Math.round(value)}`}</b><i><u style={{ width: `${value}%` }} /></i></span>
    {why.map(({ says, by }) => <div className="oh-space-line" key={says}><span>{says}</span><b>{says === "At the start" ? by : signed(by)}</b></div>)}
  </>;
}
const FEW = 12;
export function LegendCard({ world, onPick }) {
  const all = [...legendOf(world)].reverse(), [shown, setShown] = useState(FEW), days = (id) => onPick(`${DAY_PICK}${id}`);
  return <>
    <article><button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ People</button><small>Your legend</small><LegendTop world={world} /></article>
    <article>
      <small>Your great days</small>
      {all.length ? <LegendRows world={world} days={all.slice(0, shown)} onDay={days} /> : <p>None yet. The first of your people on another world, a new star, somebody not of the Earth, a world turned green and a pirates&apos; base taken are great days. Each stays here for good.</p>}
      {all.length > shown && <button type="button" className="oh-win-quiet" onClick={() => setShown(all.length)}>{`Show all ${all.length}`}</button>}
    </article>
  </>;
}
/** On the People page: the last of them, and the way to all. */
export function LegendPart({ world, onPick }) {
  const all = legendOf(world), waits = undecided(world);
  return <article>
    <small>Your legend</small>
    {all.length ? <>
      {calledOf(world) && <h3>{calledOf(world)}</h3>}
      <LegendRows world={world} days={(waits.length ? waits : [...all].reverse()).slice(0, 2)} onDay={(id) => onPick(`${DAY_PICK}${id}`)} />
      <button type="button" className="oh-space-go" data-quiet="" onClick={() => onPick(LEGEND_PICK)}>{`All your great days, ${all.length}`}</button>
    </> : <p>Your great days up there are kept here, from the first landing on. You can put up a monument for each, and have the day kept every year.</p>}
  </article>;
}
/** On the cards of the Sun and the Earth: the newest great day, while he has done nothing with it. (The older ones wait on their page, and never stand in line here.) `wide`: along the top of the Earth's own page. */
export function GreatDay({ world, when, said, onPeople, wide = false }) {
  const one = legendOf(world).at(-1); if (!one || !onPeople || !undecided(world).includes(one)) return null;
  const how = () => onPeople(`${DAY_PICK}${one.id}`), leave = () => void said.write((was) => withLeftAlone(was, one.id, when));
  if (wide) return <article className="ohc-card oh-great-day"><img src={`${import.meta.env.BASE_URL}space-age/legend/statue.webp`} alt="" draggable={false} /><div><small><span data-no-translate="">{daySaid(one.on)}</span>, a great day</small><h3>{one.says}</h3><p>People will remember this. You can put up a statue for it, or keep the day as a holiday each year.</p></div><span><button type="button" onClick={how}>Choose how to mark it</button><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={leave}>No thanks</button></span></article>;
  return <article className="oh-lands-first"><small>A great day</small><h3>{one.says}</h3><p className="oh-space-under" data-no-translate="">{daySaid(one.on)}</p>
    <button type="button" className="oh-space-go" onClick={how}>Put something up for it</button>
    <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={leave}>Leave it as it is</button>
  </article>;
}

// --- One day --------------------------------------------------------------------------------------------------------------------------------------------
const plateSaid = (one) => (one.what === "you" ? (one.over ? "Flew here" : "Stood here") : one.what === "met" ? `First met ${one.home}` : up(GREAT[one.what].told(one)));
// Who stands there in bronze: { who, name, age, from }, or his own look.
const inBronze = (world, date, of, player, own) => {
  if (of === "you") return [{ who: "him", name: player, ...(own ? { shape: own.shape || {}, look: own.look || {} } : { age: null, from: "" }) }];
  if (of === "people") return [{ who: "her", name: "Mara Lindqvist", age: 35, from: "" }, { who: "him", name: "Tomas Okoye", age: 40, from: "" }];
  const one = everNamed(world).find(({ id }) => id === of), name = nameOf(world, of); return name ? [{ who: one?.who || drawnAs(name), name, age: one ? drawnAge(one.born, date) : null, from: familyFrom(name) }] : [];
};
export function MonumentPicture({ world, player, one, stone, home }) {
  const made = useMade("people"), own = useMemo(() => (stone.of === "you" && stone.kind === "statue" ? ownLook(made, player, looksHere(world, player, one.on)) : null), [made, stone, player, world, one.on]);
  const name = stone.of === "you" ? player : stone.of === "people" ? (one.what === "lost" ? one.home || "Those who lived there" : home) : nameOf(world, stone.of), place = colonyBy(world, stone.at)?.place || normalizeSpace(world.hisSpace).bases.find(({ id }) => id === stone.at)?.place;
  const url = useMonument(useMemo(() => ({ kind: stone.kind, lines: [name, plateSaid(one), daySaid(one.on)].filter(Boolean), people: stone.kind === "statue" ? inBronze(world, one.on, stone.of, player, own) : [], red: place === "mars" }), [world, one, stone, name, place, player, own]));
  return <span className="oh-monument" data-waits={url === null ? "" : undefined} role="img" aria-label={STONES.find(({ key }) => key === stone.kind).name}>{url ? <img alt="" src={url} draggable={false} /> : url === null ? <span>Drawing it</span> : null}</span>;
}
function Holiday({ one, world, when, said }) {
  const [name, setName] = useState(""), spots = spotsFor(world, one, when.date), names = holidayNames(world, one), write = (at) => void said.write((was) => withHoliday(was, one.id, { name, at }, when));
  if (one.yearly) return <article><small>Kept every year</small><h3 data-no-translate="">{one.name}, {dayOnly(one.on)}</h3><p>{one.yearly.at ? <>At <span data-no-translate="">{homeNamed(world, one.yearly.at, when.date) || "a place that is no more"}</span>.</> : "In all your colonies."}</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withHoliday(was, one.id, {}, when))}>No longer keep it</button></article>;
  if (!spots.length) return null;
  return <article>
    <small>Keep the day, every year</small>
    <label className="oh-space-line"><span>Its name</span><input value={name} maxLength={40} placeholder="Not named yet" onChange={(event) => setName(event.target.value)} /></label>
    <div className="oh-green-names" role="group" aria-label="Names it could have">{names.map((each) => <button type="button" key={each} data-no-translate="" onClick={() => setName(each)}>{each}</button>)}</div>
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !name.trim()} onClick={() => write(spots[0].id)}>Keep it at <span data-no-translate="">{spots[0].name}</span></button>
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !name.trim()} onClick={() => write("")}>Keep it in all your colonies</button>
    <p className="oh-space-under">{`Every ${dayOnly(one.on)}. Those who keep it like you ${ruleNumber(world, "l-day")} points better, ${ruleNumber(world, "l-days")} at most for all their holidays.`}</p>
  </article>;
}
export function DayCard({ id, world, player, when, said, onPick }) {
  const one = greatDay(world, id), { date } = when, who = one ? choicesFor(world, one) : [], spots = one ? spotsFor(world, one, date) : [], [kind, setKind] = useState("statue"), [of, setOf] = useState(who[0]?.of || "you"), [at, setAt] = useState(spots[0]?.id || "");
  if (!one) return <article><p>That day is not there any more.</p><button type="button" className="oh-win-quiet" onClick={() => onPick(LEGEND_PICK)}>‹ Your legend</button></article>;
  const did = didIt(world, one), price = stonePrice(world), stands = one.stone && homeNamed(world, one.stone.at, date), spot = spots.find((each) => each.id === at) || spots[0], shown = one.stone || (spot ? { kind, of, at: spot.id } : null), a = kind === "arch" ? "an" : "a";
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick(LEGEND_PICK)}>‹ Your legend</button>
      <h3>{one.says}</h3>
      <p className="oh-space-under" data-no-translate="">{daySaid(one.on)}</p>
      {did.map((each) => <button type="button" className="oh-win-row" key={each.id} disabled={!each.still} onClick={() => onPick(each.id)}><span>Who did it</span><em data-no-translate="">{each.name}</em></button>)}
      {shown && <MonumentPicture {...{ world, player, one }} stone={shown} home={one.stone ? stands : spot.name} />}
      {one.stone && <><h3>{stoneSaid(world, one)}</h3><p>{stands ? <>It stands at <span data-no-translate="">{stands}</span>, since <span data-no-translate="">{daySaid(one.stone.on)}</span>.</> : "It stood in a place that is no more."}</p></>}
    </article>
    {!one.stone && (spot ? <article>
      <small>Put something up</small>
      <div className="oh-colony-kinds" role="group" aria-label="What to put up">{STONES.map(({ key, name }) => <button type="button" key={key} aria-pressed={kind === key} onClick={() => setKind(key)}><b>{name}</b></button>)}</div>
      <p className="oh-legend-ask">Who is it for?</p>
      <div className="oh-legend-who" role="group" aria-label="Who is it for?">{who.map((each) => <button type="button" key={each.of} aria-pressed={of === each.of} onClick={() => setOf(each.of)}><b data-no-translate={["you", "people"].includes(each.of) ? undefined : ""}>{each.name}</b><span>{each.does}.</span></button>)}</div>
      {spots.length > 1 ? <label className="oh-space-line"><span>Where</span><select value={spot.id} onChange={(event) => setAt(event.target.value)}>{spots.map((each) => <option key={each.id} value={each.id} data-no-translate="">{each.name}</option>)}</select></label> : <div className="oh-space-line"><span>Where</span><b data-no-translate="">{spot.name}</b></div>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withStone(was, player, one.id, { kind, of, at: spot.id }, when))}>{price ? `Put up ${a} ${kind}, ${creditSaid(price)}` : `Put up ${a} ${kind}`}</button>
      {!one.quiet && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withLeftAlone(was, one.id, when), () => onPick(LEGEND_PICK))}>Leave it as it is</button>}
    </article> : <article><p>There is nowhere to put anything up yet. It takes a base or a colony that people of yours live in.</p></article>)}
    <Holiday {...{ one, world, when, said }} />
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}

/** What stands in a colony of his, and the days it keeps. */
export function LegendHere({ world, id, onPeople }) {
  const stones = stonesAt(world, id), days = holidaysAt(world, id); if ((!stones.length && !days.length) || !onPeople) return null;
  return <article><small>What they remember here</small>
    {stones.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => onPeople(`${DAY_PICK}${one.id}`)}><span>{stoneSaid(world, one)}</span><em data-no-translate="">{daySaid(one.on)}</em></button>)}
    {days.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => onPeople(`${DAY_PICK}${one.id}`)}><span data-no-translate="">{one.name}</span><em>{`Every ${dayOnly(one.on)}`}</em></button>)}
  </article>;
}
