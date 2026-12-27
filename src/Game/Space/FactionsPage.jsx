/*! Open Historia — those up there who want something of their own, on the Space screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them at the left, each with its flag, its mood in a word, what it wants and what it brings. Press one and the card at the right says why they feel
// as they do and what he can do about it. All of it is runtime/space/age/factions.js, each press has its Undo, and none of it is told to the AI.
import React from "react";
import { answersOf, factionBy, factionName, factionsOf, giftFor, headsFor, moodSaid, monthOfFaction, reasonsOf, sizeOf, WANTS, winBack, withFactionAnswer, withGift, withWonBack } from "../../runtime/space/age/factions.js";
import { colonyBy } from "../../runtime/space/age/colony.js";
import { FACTIONS } from "../../runtime/space/age/dials.js";
import { regionName } from "../../runtime/space/age/galaxy.js";
import { onStrike } from "../../runtime/space/age/theirs.js";
import { placeSaid } from "../../runtime/space/places.js";
import { FactionFlag } from "./FactionFlag.jsx";
import { peopleSaid } from "./colonySaid.js";
import { daySaid, moneySaid } from "./spaceView.js";
import "./factions.css";

const big = (value) => (value >= 1e9 ? `${Number((value / 1e9).toPrecision(2))} billion` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(2))} million` : Math.round(value).toLocaleString("en-GB")), and = (rows) => (rows.length > 1 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows[0] || "");
const level = (one) => (one.mood >= FACTIONS.happy ? "high" : one.mood < FACTIONS.strikes ? "low" : "");
// What they are, in a line: "80,000 people, on Mars".
export const whoSaid = (world, one) => {
  const { people, worlds, countries } = sizeOf(world, one), home = colonyBy(world, one.of[0]);
  if (one.kind === "company") return `Carries for others on your rockets, ${one.of[0] === "orbit" ? "into orbit" : `to ${placeSaid(one.of[0])}`}`;
  if (one.kind === "countries") return `${countries} ${countries === 1 ? "country" : "countries"} with a base on the Moon`;
  return [people ? peopleSaid(people) : "", worlds ? `${big(worlds)} ${worlds === 1 ? "world" : "worlds"}` : ""].filter(Boolean).join(" and ") + (one.of.length === 1 && home && home.place !== "orbit" ? `, on ${placeSaid(home.place)}` : "");
};
const Mood = ({ one }) => <div className="oh-faction-mood" data-mood={level(one) || undefined}><b>{moodSaid(one)}</b><i><u style={{ width: `${one.mood}%` }} /></i></div>;
const bringsSaid = (world, one, date) => { const month = monthOfFaction(world, one, date); return onStrike(one, date) ? `Not at work until ${daySaid(one.strike)}` : month >= 1 ? `${moneySaid(month)} a month${one.left ? ", in trade" : ""}` : "Nothing yet"; };

export function FactionsPage({ world, date, pick, onPick }) {
  const rows = [...factionsOf(world)].sort((a, b) => Number(Boolean(a.left)) - Number(Boolean(b.left)) || Number(Boolean(b.wants)) - Number(Boolean(a.wants)));
  return <div className="oh-factions">{rows.map((one) => <button type="button" key={one.id} data-left={one.left ? "" : undefined} aria-pressed={pick === one.id} onClick={() => onPick(pick === one.id ? "" : one.id)}>
    <FactionFlag one={one} />
    <h3 data-no-translate="">{factionName(world, one)}</h3>
    <p>{whoSaid(world, one)}</p>
    <Mood one={one} />
    <p>{onStrike(one, date) ? <b>{bringsSaid(world, one, date)}</b> : <>Brings you <b>{bringsSaid(world, one, date)}</b></>}</p>
    {one.goes ? <p data-asks="">Say they will go on {daySaid(one.goes)}</p> : one.wants ? <p data-asks="">They {WANTS[one.kind][one.wants].asks}</p> : null}
  </button>)}</div>;
}

// What they ask for, with its three answers, and what each does. (On the Space screen's own page as well: Choices.jsx.)
export function FactionAsk({ one, world, said, date, answer }) {
  const go = one.wants === "go", how = answersOf(world, one, one.wants, date), { cut } = WANTS[one.kind][one.wants], money = ({ costs, gets }) => (costs ? moneySaid(costs) : gets ? `You get ${moneySaid(gets)}` : "");
  const names = go ? { give: one.kind === "city" || one.kind === "stars" ? "Let them rule themselves" : "Let them go their own way with you", trade: "Pay them to stay", no: "Say no" } : { give: "Give it to them", trade: cut || how.trade.gets ? "Trade it" : "Let them build it", no: "Refuse" };
  return <>
    {go && one.goes && <p>They go on <b data-no-translate="">{daySaid(one.goes)}</b> with what is theirs, unless you win them round.</p>}
    {["give", "trade", "no"].map((key) => <button type="button" className="oh-faction-answer" key={key} disabled={said.busy} onClick={() => answer(key)}><b>{names[key]}</b><em>{money(how[key])}</em><span>{how[key].does}.</span></button>)}
  </>;
}

export function FactionsCard({ world, player, when, said, pick, onPick, onColony, onWorldOf }) {
  const all = factionsOf(world), one = pick ? factionBy(world, pick) : null, asking = all.filter(({ wants }) => wants);
  if (one) return <FactionCard key={one.id} {...{ one, world, player, when, said, onPick, onColony, onWorldOf }} />;
  return <>
    <article>
      <small>Who speaks for themselves</small>
      <p className="oh-space-says">The more there is out there, the more of them want something of their own. None of them ever attacks you.</p>
      <p>Happy ones bring you more and grow faster. Unhappy ones stop work for a season, and in the end they go, with what is theirs. They always say so a year before.</p>
    </article>
    <article>
      <small>What they ask you for</small>
      {asking.map((each) => <button type="button" className="oh-win-row" key={each.id} onClick={() => onPick(each.id)}><span><b data-no-translate="">{factionName(world, each)}</b> {each.wants === "go" ? "say they will go" : WANTS[each.kind][each.wants].asks}</span><em>Answer</em></button>)}
      {!asking.length && <p>Nothing now.</p>}
    </article>
  </>;
}

function FactionCard({ one, world, player, when, said, onPick, onColony, onWorldOf }) {
  const { date } = when, why = reasonsOf(world, one, date), towards = headsFor(world, one, date), gift = giftFor(world, one, date), back = one.left ? winBack(world, one, date) : null, homes = one.of.filter((key) => colonyBy(world, key)), regions = one.of.filter((key) => /^r\d+$/.test(key)), had = one.has.map((key) => WANTS[one.kind][key].thing);
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ All of them</button>
      <FactionFlag one={one} big />
      <h3 data-no-translate="">{factionName(world, one)}</h3>
      <p className="oh-space-says">{whoSaid(world, one)}. {one.left ? <>They have gone their own way since {daySaid(one.left)}.</> : <>With you since {daySaid(one.since)}.</>}</p>
      <Mood one={one} />
      <div className="oh-space-line"><span>They bring you</span><b>{bringsSaid(world, one, date)}</b></div>
      {one.kind === "countries" && <p>{and(one.of)}.</p>}
      {homes.map((key) => <button type="button" className="oh-win-row" key={key} onClick={() => onColony(key)}><span data-no-translate="">{colonyBy(world, key).name}</span><em>See it</em></button>)}
      {regions.length > 0 && <p>Theirs: {and(regions.map((key) => regionName(world, key.slice(1))))}.{onWorldOf && <> <button type="button" className="oh-link" onClick={onWorldOf}>See the galaxy</button></>}</p>}
    </article>
    {one.wants && <article><small>{one.wants === "go" ? "They say they will leave you" : `They ${WANTS[one.kind][one.wants].asks}`}</small><FactionAsk {...{ one, world, said, date }} answer={(how) => void said.write((was) => withFactionAnswer(was, player, one.id, how, when))} /></article>}
    {!one.wants && one.goes && <article><small>They are going</small><p>They leave on <b data-no-translate="">{daySaid(one.goes)}</b>, with what is theirs. A present or a visit can still change their minds.</p></article>}
    {back && <article>
      <small>Winning them back</small>
      <p>What was theirs stands where it stood. They come back to you as they were, and forget what you refused them.</p>
      <button type="button" className="oh-space-go" disabled={said.busy || Boolean(back.from)} onClick={() => void said.write((was) => withWonBack(was, player, one.id, when))}>{back.costs ? <>Win them back, {moneySaid(back.costs)}</> : "Ask them back"}</button>
      {back.from && <p className="oh-space-under">They will talk to you from {daySaid(back.from)}.</p>}
    </article>}
    <article>
      <small>What they think of you</small>
      {why.map((row) => <div className="oh-space-line" key={row.says}><span>{row.says}</span><b>{row.worth > 0 ? `+${row.worth}` : `−${-row.worth}`}</b></div>)}
      {!why.length && <p>Nothing for you or against you yet.</p>}
      <p className="oh-space-under">{towards > one.mood ? "They like you a little better every month." : towards < one.mood ? "They like you a little less every month." : "It stays as it is."}</p>
      {had.length > 0 && <p>They have had of you: {and(had)}.</p>}
    </article>
    {!one.left && <article>
      <small>What you can do</small>
      <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(gift.from)} onClick={() => void said.write((was) => withGift(was, player, one.id, when))}>Send them a present, {moneySaid(gift.costs)}</button>
      <p className="oh-space-under">{gift.from ? `They can have another from ${daySaid(gift.from)}.` : "They like you better at once. Once a year."}</p>
      {one.kind !== "countries" && <p>Go and see them, and they remember it for five years.</p>}
      {(one.kind === "city" || one.kind === "stars") && !one.has.includes("lead") && <p>They like it when somebody you know runs what is theirs, and not a robot.</p>}
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
// Whose a colony or a region is, in a row that opens their page.
export const FactionRow = ({ one, world, onOpen }) => <button type="button" className="oh-faction-row" onClick={onOpen}><FactionFlag one={one} /><span><span data-no-translate="">{factionName(world, one)}</span><em>{one.left ? "They rule themselves" : moodSaid(one)}</em></span></button>;
