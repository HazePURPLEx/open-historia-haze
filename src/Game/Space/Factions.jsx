/*! Open Historia — those up there who want something of their own, on the card of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them in a list, each with its flag, its mood in a word and what it asks for; one that is pressed says what he has done for it, what it wants next,
// why it feels as it does and what he can do about it. The map stays beside them: who has gone their own way is sea green there. All of it is
// runtime/space/age/factions.js, each press has its Undo. What the AI is told of them: factionsTold.js.
import React from "react";
import { answersOf, asksSaid, factionBy, factionName, factionsOf, giftFor, headsFor, moodSaid, monthOfFaction, nextWish, reasonsOf, sizeOf, WANTS, winBack, withFactionAnswer, withGift, withWonBack } from "../../runtime/space/age/factions.js";
import { colonyBy } from "../../runtime/space/age/colony.js";
import { FACTION_DIALS } from "../../runtime/space/age/dials.js";
import { regionName } from "../../runtime/space/age/galaxy.js";
import { STAGES } from "../../runtime/space/age/standing.js";
import { onStrike } from "../../runtime/space/age/theirs.js";
import { placeSaid } from "../../runtime/space/places.js";
import { FeastFor } from "./Wares.jsx";
import { FactionFlag } from "./FactionFlag.jsx";
import { everNamed } from "../../runtime/space/age/named.js";
import { PersonFace } from "./people/PersonFace.jsx";
import { peopleSaid } from "./colonySaid.js";
import { creditSaid, daySaid } from "./spaceView.js";
import "./factions.css";

const big = (value) => (value >= 1e9 ? `${Number((value / 1e9).toPrecision(2))} billion` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(2))} million` : Math.round(value).toLocaleString("en-GB")), and = (rows) => (rows.length > 1 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows[0] || "");
const level = (one) => (one.mood >= FACTION_DIALS.happy ? "high" : one.mood < FACTION_DIALS.strikes ? "low" : ""), monthSaid = (date) => daySaid(date).replace(/^\d+ /, "");
// What they are, in a line: "80,000 people, on Mars".
const whoSaid = (world, one) => {
  const { people, worlds, countries } = sizeOf(world, one), home = colonyBy(world, one.of[0]);
  if (one.kind === "company") return `Carries for others on your rockets, ${one.of[0] === "orbit" ? "into orbit" : `to ${placeSaid(one.of[0])}`}`;
  if (one.kind === "countries") return `${countries} ${countries === 1 ? "country" : "countries"} with a base on the Moon`;
  return [people ? peopleSaid(people) : "", worlds ? `${big(worlds)} ${worlds === 1 ? "world" : "worlds"}` : ""].filter(Boolean).join(" and ") + (one.of.length === 1 && home && home.place !== "orbit" ? `, on ${placeSaid(home.place)}` : "");
};
const Mood = ({ one }) => <span className="oh-faction-mood" data-mood={level(one) || undefined}><b>{moodSaid(one)}</b><i><u style={{ width: `${one.mood}%` }} /></i></span>;
const bringsSaid = (world, one, date) => { const month = monthOfFaction(world, one, date); return onStrike(one, date) ? `Not at work until ${daySaid(one.strike)}` : month >= 1 ? `${creditSaid(month)} a month${one.left ? ", in trade" : ""}` : "Nothing yet"; };
const nowSaid = (world, one, date) => (one.goes ? `Leaving on ${daySaid(one.goes)}` : one.wants ? `They ${asksSaid(world, one, one.wants, date)}` : onStrike(one, date) ? bringsSaid(world, one, date) : one.left ? "" : "Asks for nothing now");

// Those who left with somebody have the face of whoever they followed, and no flag.
const face = (world, one, date) => { const who = one.kind === "person" && everNamed(world).find(({ id }) => id === one.who); return who ? <PersonFace one={who} date={date} /> : null; };
// What brings each kind about, for as long as there is none of it.
const TO_COME = [
  ["company", "Companies", "Once your rockets have carried for others for a year."],
  ["countries", "Groups of countries", "Once two countries have a base on the Moon."],
  ["city", "The people of your cities", `Once ${STAGES.find(({ key }) => key === "city").people.toLocaleString("en-GB")} people live in one, or a town has gone hungry for a year.`],
  ["stars", "People born round other stars", `${Math.round(FACTION_DIALS.stars.after / 365.25)} years after the first of them came there. None of them has ever seen the Earth.`],
  ["governor", "Those behind a governor", `Once somebody who governs a region of the galaxy has heard nothing from you for ${Math.round(FACTION_DIALS.governor.quiet / 365.25)} years, and has had enough.`],
];

// What they ask for, with its three answers, and what each does. (On the solar system's card as well: Choices.jsx.)
export function FactionAsk({ one, world, said, date, answer }) {
  const go = one.wants === "go", how = answersOf(world, one, one.wants, date), { goods, cut } = WANTS[one.kind][one.wants], money = ({ costs, gets }) => (costs ? creditSaid(costs) : gets ? `You get ${creditSaid(gets)}` : "");
  const names = go ? { give: ["city", "stars", "governor"].includes(one.kind) ? "Let them rule themselves" : "Let them go their own way with you", trade: "Pay them to stay", no: "Say no" } : { give: goods ? "Send it to them" : "Give it to them", trade: goods ? "Sell it to them" : cut || how.trade.gets ? "Trade it" : "Let them build it", no: "Refuse" };
  return <>
    {go && one.goes && <p>They go on <b data-no-translate="">{daySaid(one.goes)}</b> with what is theirs, unless you win them round.</p>}
    {["give", "trade", "no"].map((key) => <button type="button" className="oh-faction-answer" key={key} disabled={said.busy} onClick={() => answer(key)}><b>{names[key]}</b><em>{money(how[key])}</em><span>{how[key].does}.</span></button>)}
  </>;
}

export function FactionsCard({ world, player, when, said, pick, onPick, go }) {
  const { date } = when, all = factionsOf(world), one = pick ? factionBy(world, pick) : null, rows = [...all].sort((a, b) => Number(Boolean(b.goes)) - Number(Boolean(a.goes)) || Number(Boolean(a.left)) - Number(Boolean(b.left)) || Number(Boolean(b.wants)) - Number(Boolean(a.wants))), coming = TO_COME.filter(([kind]) => !all.some((each) => each.kind === kind));
  if (one) return <FactionCard key={one.id} {...{ one, world, player, when, said, onPick, go }} />;
  return <>
    <article>
      <small>Factions</small>
      <p className="oh-space-says">{all.length ? "They want something of their own. None of them ever attacks you." : "Nobody up there wants anything of their own yet. In time they will."}</p>
      <div className="oh-faction-list">{rows.map((each) => <button type="button" key={each.id} data-left={each.left ? "" : undefined} onClick={() => onPick(each.id)}>
        {face(world, each, date) || <FactionFlag one={each} />}<strong data-no-translate="">{factionName(world, each)}</strong><Mood one={each} />
        {nowSaid(world, each, date) && <span data-asks={each.wants || each.goes ? "" : undefined}>{nowSaid(world, each, date)}</span>}
      </button>)}</div>
      <p>Happy ones bring you more and grow faster. Unhappy ones stop work for a season, and their goods stop with them. In the end they may leave, and always say so a year before.</p>
    </article>
    {coming.length > 0 && <article>
      <small>{all.length ? "Who may come yet" : "Who they will be"}</small>
      {coming.map(([kind, name, says]) => <div className="oh-faction-coming" key={kind}><FactionFlag one={{ id: "", kind }} /><b>{name}</b><span>{says}</span></div>)}
    </article>}
  </>;
}

function FactionCard({ one, world, player, when, said, onPick, go }) {
  const { date } = when, why = reasonsOf(world, one, date), towards = headsFor(world, one, date), gift = giftFor(world, one, date), back = one.left ? winBack(world, one, date) : null, homes = one.of.filter((key) => colonyBy(world, key)), regions = one.of.filter((key) => /^r\d+$/.test(key)), next = one.wants ? null : nextWish(world, one, date), who = one.kind === "person" ? everNamed(world).find(({ id }) => id === one.who) : null;
  const had = [...(one.fed ? [[`The goods they asked for, ${monthSaid(one.fed)}`, true]] : []), ...one.has.map((key) => [WANTS[one.kind][key].thing, true]), ...(one.gift ? [[`A present, ${monthSaid(one.gift)}`, true]] : []), ...one.no.map(({ what, on }) => [`You refused them ${WANTS[one.kind][what].thing}, ${monthSaid(on)}`, false])];
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ All of them</button>
      <div className="oh-faction-head">{face(world, one, date) || <FactionFlag one={one} big />}<h3 data-no-translate="">{factionName(world, one)}</h3></div>
      <p className="oh-space-says">{whoSaid(world, one) && `${whoSaid(world, one)}. `}{one.left ? <>They left you on {daySaid(one.left)}{one.kind === "person" ? ", because you kept your job" : ""}.</> : <>They have spoken for themselves since {daySaid(one.since)}.</>}</p>
      <Mood one={one} />
      <div className="oh-space-line"><span>They bring you</span><b>{bringsSaid(world, one, date)}</b></div>
      {one.kind === "countries" && <p data-no-translate="">{and(one.of)}.</p>}
      {homes.map((key) => <button type="button" className="oh-win-row" key={key} onClick={() => go({ colony: key })}><span data-no-translate="">{colonyBy(world, key).name}</span><em>Show it</em></button>)}
      {regions.map((key) => <button type="button" className="oh-win-row" key={key} onClick={() => go({ region: Number(key.slice(1)), level: 4 })}><span>{regionName(world, key.slice(1))}</span><em>See it</em></button>)}
    </article>
    {one.wants && <article className="oh-lands-first"><small>What they want now</small><h3>They {asksSaid(world, one, one.wants, date)}</h3><FactionAsk {...{ one, world, said, date }} answer={(how) => void said.write((was) => withFactionAnswer(was, player, one.id, how, when))} /></article>}
    {!one.wants && one.goes && <article className="oh-lands-first"><small>They are going</small><p>They leave on <b data-no-translate="">{daySaid(one.goes)}</b>, with what is theirs. A present or a visit can still change their minds.</p></article>}
    {back && <article>
      <small>Winning them back</small>
      <p>What was theirs stands where it stood. They come back to you as they were, and forget what you refused them.{who && <> <span data-no-translate="">{who.name}</span> comes back with them.</>}</p>
      <button type="button" className="oh-space-go" disabled={said.busy || Boolean(back.from)} onClick={() => void said.write((was) => withWonBack(was, player, one.id, when))}>{back.costs ? <>Win them back, {creditSaid(back.costs)}</> : "Ask them back"}</button>
      {back.from && <p className="oh-space-under">They will talk to you from {daySaid(back.from)}.</p>}
    </article>}
    <article>
      <small>What you did for them</small>
      {had.length ? <ul className="oh-faction-had">{had.map(([says, yes]) => <li key={says} data-no={yes ? undefined : ""}>{says.slice(0, 1).toUpperCase() + says.slice(1)}</li>)}</ul> : <p>Nothing yet.</p>}
      {next && <p>{`Next they will want ${WANTS[one.kind][next.key].goods ? "goods" : WANTS[one.kind][next.key].thing}, ${next.on > date ? `from about ${monthSaid(next.on)}` : "before long"}.`}</p>}
    </article>
    <article>
      <small>What they think of you</small>
      {why.map((row) => <div className="oh-space-line" key={row.says}><span>{row.says}</span><b>{row.worth > 0 ? `+${row.worth}` : `−${-row.worth}`}</b></div>)}
      <p className="oh-space-under">{towards > one.mood ? "They like you a little better every month." : towards < one.mood ? "They like you a little less every month." : "It stays as it is."}</p>
    </article>
    {!one.left && <article>
      <small>What you can do</small>
      <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(gift.from)} onClick={() => void said.write((was) => withGift(was, player, one.id, when))}>Send them a present, {creditSaid(gift.costs)}</button>
      <p className="oh-space-under">{gift.from ? `They can have another from ${daySaid(gift.from)}.` : "They like you better at once. Once a year."}</p>
      <FeastFor {...{ id: one.id, world, when, said }} />
      {one.kind !== "countries" && <p>Go and see them, and they remember it for five years.</p>}
      {one.kind === "governor" && <p>Whatever they have of you, their governor has as well. Another governor, one who stands by you, calms them too.</p>}
      {(one.kind === "city" || one.kind === "stars") && !one.has.includes("lead") && <p>They like it when one of their own governs them, or somebody you know, and not an AI.</p>}
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
// Whose a colony or a region is, in a row that opens their card.
export const FactionRow = ({ one, world, onOpen }) => <button type="button" className="oh-faction-row" onClick={onOpen}><FactionFlag one={one} /><span><span data-no-translate="">{factionName(world, one)}</span><em>{one.left ? "They rule themselves" : one.goes ? "They say they will leave you" : one.wants ? `They ${asksSaid(world, one)}` : moodSaid(one)}</em></span></button>;
