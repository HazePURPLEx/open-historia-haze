/*! Open Historia — what he is asked to decide in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// First on the Space screen's own page: a name for a sea, who governs a world, which of two finds comes first, whose a rich one is, what a governor of his or people out there want (runtime/space/age/choices.js). Every answer is one
// press, says what it brings, and has its Undo like the rest of what he does there. Nothing is lost by leaving one for later.
import React, { useMemo, useState } from "react";
import { choicesOf, findBrings, findSaid, FINDS, withChoice } from "../../runtime/space/age/choices.js";
import { RICH, richBrings } from "../../runtime/space/age/surprises.js";
import { skillsOf } from "../../runtime/space/age/governed.js";
import { whoCanGovern } from "../../runtime/space/age/governors.js";
import { placeSaid } from "../../runtime/space/places.js";
import { SEA_NAMES } from "./greenSaid.js";
import { asksSaid, factionAt, factionBy, factionName } from "../../runtime/space/age/factions.js";
import { FactionAsk } from "./Factions.jsx";
import { moneySaid } from "./spaceView.js";
import "./green.css";
import "./countries.css";
import "./choices.css";

function Sea({ one, said, answer, onWorld }) {
  const [name, setName] = useState(""), names = SEA_NAMES[one.about] || ["The First Water", "The Long Water", "The Quiet Sea"];
  return <>
    <h3>The first sea on <span data-no-translate="">{one.name}</span> wants a name</h3>
    <label className="oh-space-line"><span>Its name</span><input value={name} maxLength={40} placeholder="Not named yet" onChange={(event) => setName(event.target.value)} /></label>
    <div className="oh-green-names" role="group" aria-label="Names it could have">{names.map((each) => <button type="button" key={each} data-no-translate="" onClick={() => setName(each)}>{each}</button>)}</div>
    <button type="button" className="oh-space-go" disabled={said.busy || !name.trim()} onClick={() => answer(name)}>Call it that</button>
    {onWorld && <button type="button" className="oh-win-quiet" onClick={() => onWorld(one.about)}>See it from space</button>}
  </>;
}
function Runner({ one, world, when, said, answer, onWorld }) {
  const [all, setAll] = useState(false), people = useMemo(() => whoCanGovern(world, one.about, when.date), [world, one.about, when.date]), shown = all ? people : people.filter(({ from }, n) => n < 4 || from !== "known"), skills = skillsOf();
  return <>
    <h3>Who governs <span data-no-translate="">{placeSaid(one.about)}</span>?</h3>
    <p>Enough people live there now. Whoever you choose builds the small things by themselves, and asks you before anything big. You can let them do more.</p>
    {shown.map((each) => <button type="button" className="oh-win-row" key={each.id} disabled={said.busy} onClick={() => answer(each.id)}><span>{each.from === "robots" ? "An AI" : <span data-no-translate="">{each.name}</span>}</span><em>{each.from === "robots" ? "Steady, but takes more power" : `${each.from === "local" ? "Lives there" : "You know them"}. Good at ${skills.find(({ key }) => key === each.good)?.name.toLowerCase()}`}</em></button>)}
    {shown.length < people.length && <button type="button" className="oh-win-quiet" onClick={() => setAll(true)}>{`Show ${people.length - shown.length} more`}</button>}
    <button type="button" className="oh-win-row" disabled={said.busy} onClick={() => answer("")}><span>Nobody but you</span><em>You build it yourself</em></button>
    {onWorld && <button type="button" className="oh-win-quiet" onClick={() => onWorld(one.about)}>See it first</button>}
  </>;
}
// What a governor asks: something big, or what is always his to say.
function Wish({ one, said, answer, onWorld }) {
  return <>
    <h3>{one.says}</h3>
    <p>{one.more}</p>
    <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => answer("yes")}>Yes, go on</button>
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => answer("no")}>No</button>
    {onWorld && <button type="button" className="oh-win-quiet" onClick={() => onWorld(one.about)}>See it first</button>}
  </>;
}
function Dig({ one, world, when, said, answer }) {
  return <>
    <h3>They made two finds at <span data-no-translate="">{one.name}</span></h3>
    <p>Which do they dig first? The other follows in a year by itself.</p>
    {one.finds.map((key) => <button type="button" className="oh-win-row oh-space-find" key={key} disabled={said.busy} onClick={() => answer(key)}><span>{FINDS[key].name}</span><em>{findSaid(findBrings(world, one.about, key, when.date), moneySaid)}</em></button>)}
  </>;
}
function Faction({ one, world, when, said, answer, onFactions }) {
  const who = factionBy(world, one.about); if (!who) return null;
  return <>
    <h3><span data-no-translate="">{factionName(world, who)}</span> {asksSaid(world, who, one.want, when.date)}</h3>
    <FactionAsk {...{ one: who, world, said, answer }} date={when.date} />
    {onFactions && <button type="button" className="oh-win-quiet" onClick={() => onFactions(who.id)}>See who they are</button>}
  </>;
}
function Rich({ one, world, said, answer }) {
  const { money, given, shared } = richBrings(world, one), people = (many) => many.toLocaleString("en-GB");
  return <>
    <h3>{RICH[one.find]} was found at <span data-no-translate="">{one.name}</span></h3>
    <p>People of <span data-no-translate="">{one.other.name}</span> found it, and both say it is theirs. It brings you {moneySaid(money)} whatever you say.</p>
    {[one.about, one.other.id].some((id) => factionAt(world, id)) && <p>Those who speak for themselves think better of you for getting it, and worse for losing it.</p>}
    {[[one.about, one.name], [one.other.id, one.other.name]].map(([id, name], n) => <button type="button" className="oh-win-row oh-space-find" key={id} disabled={said.busy} onClick={() => answer(id)}><span>It belongs to <span data-no-translate="">{name}</span></span><em>{people(given[n])} more people go to live there</em></button>)}
    <button type="button" className="oh-win-row oh-space-find" disabled={said.busy} onClick={() => answer("share")}><span>They share it</span><em>{people(shared[0])} more people go to <span data-no-translate="">{one.name}</span>, and {people(shared[1])} to <span data-no-translate="">{one.other.name}</span></em></button>
  </>;
}
const KIND = { sea: Sea, runner: Runner, dig: Dig, wish: Wish, rich: Rich, faction: Faction };
// The first stands open, and the rest are a line each until he presses one: so what he needs next is never pushed off the card by what can wait.
export function Choices({ world, player, when, said, onWorld, onFactions }) {
  const [chosen, setChosen] = useState(""), { open } = choicesOf(world); if (!open.length) return null;
  // (What can't wait for ever comes first.)
  const all = [...open].sort((a, b) => Number(Boolean(b.stops)) - Number(Boolean(a.stops))), shown = all.some(({ id }) => id === chosen) ? chosen : all[0].id;
  return <>{all.map((one, n) => { const Ask = KIND[one.kind], folded = one.id !== shown; return <article className="oh-lands-first oh-choice" data-folded={folded ? "" : undefined} key={one.id}>
    {n === 0 && <small>{all.length === 1 ? "For you to decide" : `${all.length} things for you to decide`}</small>}
    <Ask {...{ one, world, when, said, onWorld, onFactions }} answer={(how) => void said.write((was) => withChoice(was, player, one.id, how, when))} />
    {folded && <button type="button" className="oh-win-quiet oh-choice-open" aria-expanded="false" onClick={() => setChosen(one.id)}>Decide</button>}
  </article>; })}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}</>;
}
