/*! Open Historia — what he is asked to decide in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// First on the Space screen's own page: a name for a sea, who governs a world, which of two finds comes first, whose a rich one is, what a governor of his or people out there want (runtime/space/age/choices.js). Every answer is one
// press, says what it brings, and has its Undo like the rest of what he does there. Nothing is lost by leaving one for later.
import React, { useMemo, useState } from "react";
import { alwaysKey, alwaysOf, alwaysSaid, withAlways } from "../../runtime/space/age/always.js";
import { askTerms, withAskAnswered } from "../../runtime/space/age/asks.js";
import { choicesOf, findBrings, findSaid, FINDS, withAskAlways, withChoice, withChoiceAlways } from "../../runtime/space/age/choices.js";
import { remembered, worthOf } from "../../runtime/space/age/meetings.js";
import { asksOf, askSaid, KINDS } from "../../runtime/space/age/programmes.js";
import { RICH, richBrings } from "../../runtime/space/age/surprises.js";
import { skillsOf } from "../../runtime/space/age/governed.js";
import { whoCanGovern } from "../../runtime/space/age/governors.js";
import { placeSaid } from "../../runtime/space/places.js";
import { Raid } from "./Battles.jsx";
import { SEA_NAMES } from "./greenSaid.js";
import { asksSaid, factionAt, factionBy, factionName } from "../../runtime/space/age/factions.js";
import { FactionAsk } from "./Factions.jsx";
import { doesNow } from "./Governor.jsx";
import { nameBy } from "../../runtime/space/age/named.js";
import { answersTo } from "../../runtime/space/age/names.js";
import { LeaderChoice, PersonAsk } from "./people/People.jsx";
import { PersonFace } from "./people/PersonFace.jsx";
import { StandAsk, StandHead } from "./people/Stands.jsx";
import { standsNow } from "../../runtime/space/age/stands.js";
import { rivalEnded, rivalsWaiting } from "../../runtime/space/owners/waits.js";
import { DebtAsk, RivalAsk } from "./rivals/RivalCard.jsx";
import { LissAsk } from "./rivals/LissWant.jsx";
import { creditSaid, daySaid, moneySaid } from "./spaceView.js";
import "./green.css";
import "./countries.css";
import "./choices.css";

function Sea({ one, said, answer, always, onWorld }) {
  const [name, setName] = useState(""), names = SEA_NAMES[one.about] || ["The First Water", "The Long Water", "The Quiet Sea"];
  return <>
    <h3>The first sea on <span data-no-translate="">{one.name}</span> wants a name</h3>
    <label className="oh-space-line"><span>Its name</span><input value={name} maxLength={40} placeholder="Not named yet" onChange={(event) => setName(event.target.value)} /></label>
    <div className="oh-green-names" role="group" aria-label="Names it could have">{names.map((each) => <button type="button" key={each} data-no-translate="" onClick={() => setName(each)}>{each}</button>)}</div>
    <button type="button" className="oh-space-go" disabled={said.busy || !name.trim()} onClick={() => answer(name)}>Call it that</button>
    <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => always(`The Sea of ${one.name}`)}>Let those who live there name it, and every sea after it</button>
    {onWorld && <button type="button" className="oh-win-quiet" onClick={() => onWorld(one.about)}>See it from space</button>}
  </>;
}
function Runner({ one, world, when, said, answer, always, onWorld }) {
  const [all, setAll] = useState(false), people = useMemo(() => whoCanGovern(world, one.about, when.date), [world, one.about, when.date]), shown = all ? people : people.filter(({ from }, n) => n < 4 || from !== "known"), skills = skillsOf();
  return <>
    <h3>Who governs <span data-no-translate="">{placeSaid(one.about)}</span>?</h3>
    <p>Enough people live there now. Whoever you choose builds the small things by themselves, and asks you before anything big. You can let them do more.</p>
    {shown.map((each) => <button type="button" className="oh-win-row" key={each.id} disabled={said.busy} onClick={() => answer(each.id)}><span>{each.from === "robots" ? "An AI" : <span data-no-translate="">{each.name}</span>}</span><em>{each.from === "robots" ? "Steady, but takes more power" : `${each.from === "local" ? "Lives there" : doesNow(world, each) || "You know them"}. Good at ${skills.find(({ key }) => key === each.good)?.name.toLowerCase()}`}</em></button>)}
    {shown.length < people.length && <button type="button" className="oh-win-quiet" onClick={() => setAll(true)}>{`Show ${people.length - shown.length} more`}</button>}
    <button type="button" className="oh-win-row" disabled={said.busy} onClick={() => answer("")}><span>Nobody but you</span><em>You build it yourself</em></button>
    <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => always("robots")}>An AI on Automatic, here and wherever nobody governs</button>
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
    {one.finds.map((key) => <button type="button" className="oh-win-row oh-space-find" key={key} disabled={said.busy} onClick={() => answer(key)}><span>{FINDS[key].name}</span><em>{findSaid(findBrings(world, one.about, key, when.date), creditSaid)}</em></button>)}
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
// An admiral or a governor asks for what they want.
function Person({ one, world, player, when, said, answer, onPeople }) {
  const who = nameBy(world, one.about); if (!who) return null;
  return <>
    <div className="oh-aloft-head"><PersonFace one={who} date={when.date} /><h3><span data-no-translate="">{who.name}</span> {answersTo(world, player, who, when.date)?.says || "has changed their mind"}</h3></div>
    <PersonAsk {...{ one: who, world, player, said, answer }} date={when.date} />
    {onPeople && <button type="button" className="oh-win-quiet" onClick={() => onPeople(who.id)}>See who they are</button>}
  </>;
}
// One of them wants his job. (Folded, only the heading of it stands there.)
function Stands({ one, world, when, said, answer, onPeople, onColony }) {
  const now = standsNow(world); if (!now) return null;
  return <><StandHead now={now} date={when.date} /><StandAsk {...{ world, said, answer, onColony }} date={when.date} />{onPeople && <button type="button" className="oh-win-quiet" onClick={() => onPeople(one.about)}>See who they are</button>}</>;
}
// A fleet has nobody to lead it.
function Leader({ one, world, when, said, answer, always }) {
  return <>
    <h3>Who leads <span data-no-translate="">{one.name}</span>?</h3>
    <p>Each of the three is good at something else, and after something else.</p>
    <LeaderChoice fleet={one.about} world={world} date={when.date} said={said} onPick={answer} />
    <button type="button" className="oh-win-row" disabled={said.busy} onClick={() => answer("no")}><span>Nobody</span><em>You can choose somebody later</em></button>
    <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => always("no")}>Nobody, and don&apos;t ask me about any fleet</button>
  </>;
}
function Rich({ one, world, said, answer, always }) {
  const { money, given, shared } = richBrings(world, one), people = (many) => many.toLocaleString("en-GB");
  return <>
    <h3>{RICH[one.find]} was found at <span data-no-translate="">{one.name}</span></h3>
    <p>People of <span data-no-translate="">{one.other.name}</span> found it, and both say it is theirs. It brings you {creditSaid(money)} whatever you say.</p>
    {[one.about, one.other.id].some((id) => factionAt(world, id)) && <p>Those who speak for themselves think better of you for getting it, and worse for losing it.</p>}
    {[[one.about, one.name], [one.other.id, one.other.name]].map(([id, name], n) => <button type="button" className="oh-win-row oh-space-find" key={id} disabled={said.busy} onClick={() => answer(id)}><span>It belongs to <span data-no-translate="">{name}</span></span><em>{people(given[n])} more people go to live there</em></button>)}
    <button type="button" className="oh-win-row oh-space-find" disabled={said.busy} onClick={() => answer("share")}><span>They share it</span><em>{people(shared[0])} more people go to <span data-no-translate="">{one.name}</span>, and {people(shared[1])} to <span data-no-translate="">{one.other.name}</span></em></button>
    <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => always("share")}>They share it, now and every time</button>
  </>;
}
// The white ship that watches (runtime/space/age/meetings.js).
function Ship({ world, said, answer }) {
  const years = remembered(world) / 12, waited = worthOf(world, "wait"), guns = -worthOf(world, "guns");
  return <>
    <h3>A white ship stands at the edge of the solar system, and doesn't answer</h3>
    <p>It is nobody's on the Earth. It has no guns that anybody can see, and it only watches.</p>
    <button type="button" className="oh-win-row oh-space-find" disabled={said.busy} onClick={() => answer("wait")}><span>Let it watch</span><em>{`Whoever they are, they think better of you for ${years} years: ${waited} points of 100`}</em></button>
    <button type="button" className="oh-win-row oh-space-find" disabled={said.busy} onClick={() => answer("guns")}><span>Raise your guns</span><em>{`It leaves at once, and they think worse of you for ${years} years: ${guns} points of 100`}</em></button>
  </>;
}
// What a country asks. (The same as on its own page: CountriesPage.jsx.)
function Country({ one, world, when, said, answer, onOthers }) {
  const { ask } = one, { sale } = KINDS[ask.kind], { cost, month } = askTerms(world, ask, when.date);
  return <>
    <h3>{askSaid(ask)}</h3>
    {cost > 0 && <p>It pays you {moneySaid(month)} a month once it is up.</p>}
    <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => answer("sell")}>{cost > 0 ? <>Build it, {moneySaid(cost)}</> : month > 0 ? <>Sell it, {moneySaid(month)} a month</> : "Let them have it"}</button>
    {!sale && <button type="button" className="oh-win-quiet" title="They come to need you half as much again for it" disabled={said.busy} onClick={() => answer("give")}>Give it for nothing</button>}
    <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => answer("no")}>Say no</button>
    {onOthers && <button type="button" className="oh-win-quiet" onClick={() => onOthers(ask.country)}>See how far they are</button>}
  </>;
}
// (Where any of the answers can stand for good, a tick does it; the others have a button of their own that says what stands.)
const TICKS = new Set(["dig", "wish", "faction", "country", "person", "raid"]);
/** What he has answered for good, each with a button to be asked again. */
export function StandingAnswers({ world, when, said }) {
  const all = alwaysOf(world); if (!all.length) return null;
  return <article className="oh-standing">
    <small>What you always answer</small>
    {all.map(({ key, answer, times, last }) => { const one = alwaysSaid(key); return <div key={key}><span>{one.says}<em>{one.answers[answer]}</em>{times > 0 && <em>{times === 1 ? "Done once for you, on" : `Done ${times} times for you, last on`} <span data-no-translate="">{daySaid(last)}</span></em>}</span><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withAlways(was, key, "", when))}>Ask me again</button></div>; })}
  </article>;
}
const KIND = { country: Country, sea: Sea, runner: Runner, dig: Dig, wish: Wish, rich: Rich, faction: Faction, leader: Leader, person: Person, stands: Stands, ship: Ship, raid: Raid, rival: RivalAsk, debt: DebtAsk, liss: LissAsk };
const keyOf = (one) => (one.kind === "country" ? `country:${one.ask.kind}` : alwaysKey(one));
// The first stands open, and the rest are a line each until he presses one: so what he needs next is never pushed off the card by what can wait.
export function Choices({ world, player, when, said, onWorld, onFactions, onPeople, onOthers, onColony, wanted = "" }) {
  const [chosen, setChosen] = useState(wanted), [forGood, setForGood] = useState(""), open = [...rivalsWaiting(world), ...choicesOf(world).open, ...asksOf(world).map((ask) => ({ id: ask.id, kind: "country", ask }))], ended = rivalEnded(world, when.date), news = ended ? <article className="oh-lands-first oh-choice" key="ended"><small>What came of it</small><p>{`${ended}.`}</p></article> : null; if (!open.length) return news;
  const write = (one, how, always) => void said.write((was) => { const [once, forGood] = one.kind === "country" ? [withAskAnswered, withAskAlways] : [withChoice, withChoiceAlways]; return (always ? forGood : once)(was, player, one.id, how, when); });
  // (The one he pressed on his way here comes first, and then what can't wait for ever.)
  const all = [...open].sort((a, b) => Number(b.id === wanted) - Number(a.id === wanted) || Number(Boolean(b.stops)) - Number(Boolean(a.stops))), shown = all.some(({ id }) => id === chosen) ? chosen : all[0].id;
  return <>{news}{all.map((one, n) => { const Ask = KIND[one.kind], folded = one.id !== shown; return <article className="oh-lands-first oh-choice" data-folded={folded ? "" : undefined} key={one.id}>
    {n === 0 && <small>{all.length === 1 ? "For you to decide" : `${all.length} things for you to decide`}</small>}
    <Ask {...{ one, world, player, when, said, onWorld, onFactions, onPeople, onOthers, onColony }} answer={(how) => write(one, how, forGood === one.id)} always={(how) => write(one, how, true)} />
    {!folded && TICKS.has(one.kind) && keyOf(one) && <label className="oh-space-tick"><input type="checkbox" checked={forGood === one.id} disabled={said.busy} onChange={(event) => setForGood(event.target.checked ? one.id : "")} /><span>Answer the same every time you are asked this</span></label>}
    {folded && <button type="button" className="oh-win-quiet oh-choice-open" aria-expanded="false" onClick={() => setChosen(one.id)}>Decide</button>}
  </article>; })}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}</>;
}
