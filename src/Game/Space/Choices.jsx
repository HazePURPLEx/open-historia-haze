/*! Open Historia — what he is asked to decide in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// First on the Space screen's own page: a name for a sea, who runs a town, which of two finds comes first, what people out there ask for (runtime/space/age/choices.js). Every answer is one
// press, says what it brings, and has its Undo like the rest of what he does there. Nothing is lost by leaving one for later.
import React, { useState } from "react";
import { choicesOf, findBrings, findSaid, FINDS, withChoice } from "../../runtime/space/age/choices.js";
import { whoCanRun } from "../../runtime/space/age/people.js";
import { SEA_NAMES } from "./greenSaid.js";
import { factionBy, factionName } from "../../runtime/space/age/factions.js";
import { WANTS } from "../../runtime/space/age/theirs.js";
import { FactionAsk } from "./FactionsPage.jsx";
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
function Faction({ one, world, when, said, answer, onFactions }) {
  const who = factionBy(world, one.about); if (!who) return null;
  return <>
    <h3><span data-no-translate="">{factionName(world, who)}</span> {one.want === "go" ? "say they will leave you" : WANTS[who.kind][one.want].asks}</h3>
    <FactionAsk {...{ one: who, world, said, answer }} date={when.date} />
    {onFactions && <button type="button" className="oh-win-quiet" onClick={() => onFactions(who.id)}>See who they are</button>}
  </>;
}
const KIND = { sea: Sea, runner: Runner, dig: Dig, faction: Faction };
export function Choices({ world, player, when, said, onColony, onWorld, onFactions }) {
  const { open } = choicesOf(world); if (!open.length) return null;
  // (What can't wait for ever comes first.)
  return <>{[...open].sort((a, b) => Number(Boolean(b.stops)) - Number(Boolean(a.stops))).map((one) => { const Ask = KIND[one.kind]; return <article className="oh-lands-first" key={one.id}><small>For you to decide</small><Ask {...{ one, world, when, said, onColony, onWorld, onFactions }} answer={(how) => void said.write((was) => withChoice(was, player, one.id, how, when))} /></article>; })}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}</>;
}
