/*! Open Historia — what he is asked to decide in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// First on the Space screen's own page: a name for a sea, who runs a town, which of two finds comes first, whose a rich one is (runtime/space/age/choices.js). Every answer is one
// press, says what it brings, and has its Undo like the rest of what he does there. Nothing is lost by leaving one for later.
import React, { useState } from "react";
import { choicesOf, findBrings, findSaid, FINDS, withChoice } from "../../runtime/space/age/choices.js";
import { whoCanRun } from "../../runtime/space/age/people.js";
import { RICH, richBrings } from "../../runtime/space/age/surprises.js";
import { SEA_NAMES } from "./greenSaid.js";
import { moneySaid } from "./spaceView.js";
import "./green.css";
import "./countries.css";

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
function Runner({ one, world, when, said, answer, onColony }) {
  const people = whoCanRun(world, when.date), [who, setWho] = useState("");
  return <>
    <h3><span data-no-translate="">{one.name}</span> has grown up. Who runs it?</h3>
    <p>Whoever does builds it up month by month, out of your money.</p>
    {people.length > 0 && <label className="oh-space-line"><span>Somebody you know</span><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">Choose</option>{people.map((each) => <option key={each.id} value={each.id} data-no-translate="">{each.name}</option>)}</select></label>}
    {who && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => answer(who)}>Ask them</button>}
    <button type="button" className="oh-win-row" disabled={said.busy} onClick={() => answer("robots")}><span>Your robots</span><em>They never sleep</em></button>
    <button type="button" className="oh-win-row" disabled={said.busy} onClick={() => answer("")}><span>Nobody but you</span><em>You build it yourself</em></button>
    {onColony && <button type="button" className="oh-win-quiet" onClick={() => onColony(one.about)}>See it first</button>}
  </>;
}
function Dig({ one, world, when, said, answer }) {
  return <>
    <h3>They made two finds at <span data-no-translate="">{one.name}</span></h3>
    <p>Which do they dig first? The other follows in a year by itself.</p>
    {one.finds.map((key) => <button type="button" className="oh-win-row oh-space-find" key={key} disabled={said.busy} onClick={() => answer(key)}><span>{FINDS[key].name}</span><em>{findSaid(findBrings(world, one.about, key, when.date), moneySaid)}</em></button>)}
  </>;
}
function Rich({ one, world, said, answer }) {
  const { money, given, shared } = richBrings(world, one), people = (many) => many.toLocaleString("en-GB");
  return <>
    <h3>{RICH[one.find]} was found at <span data-no-translate="">{one.name}</span></h3>
    <p>People of <span data-no-translate="">{one.other.name}</span> found it, and both say it is theirs. It brings you {moneySaid(money)} whatever you say.</p>
    {[[one.about, one.name], [one.other.id, one.other.name]].map(([id, name], n) => <button type="button" className="oh-win-row oh-space-find" key={id} disabled={said.busy} onClick={() => answer(id)}><span>It belongs to <span data-no-translate="">{name}</span></span><em>{people(given[n])} more people go to live there</em></button>)}
    <button type="button" className="oh-win-row oh-space-find" disabled={said.busy} onClick={() => answer("share")}><span>They share it</span><em>{people(shared[0])} more people go to <span data-no-translate="">{one.name}</span>, and {people(shared[1])} to <span data-no-translate="">{one.other.name}</span></em></button>
  </>;
}
const KIND = { sea: Sea, runner: Runner, dig: Dig, rich: Rich };
export function Choices({ world, player, when, said, onColony, onWorld }) {
  const { open } = choicesOf(world); if (!open.length) return null;
  return <>{open.map((one) => { const Ask = KIND[one.kind]; return <article className="oh-lands-first" key={one.id}><small>For you to decide</small><Ask {...{ one, world, when, said, onColony, onWorld }} answer={(how) => void said.write((was) => withChoice(was, player, one.id, how, when))} /></article>; })}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}</>;
}
