/*! Open Historia — those who matter up there, on the card of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His admirals and governors in a list, each with a face, what they do, what they are after and how well they are known; one that is pressed says all there is to know: what they ask, what they
// think of him and what is said of them, each with every reason, and what he can do. Below them the fleets nobody leads, with the three who offer. All of it is
// runtime/space/age/names.js, every number of it is on the Rules & AI page, and each press has its Undo. What the AI is told of them: namesTold.js.
import React, { useMemo, useState } from "react";
import { ageOn } from "../../../runtime/ages.js";
import { withChoice } from "../../../runtime/space/age/choices.js";
import { fleetNamed } from "../../../runtime/space/age/fleets.js";
import { answersTo, goodSaid, jobSaid, leaderless, loyalSaid, loyalWhy, noRoom, renownWhy, wantOf, withLetGo, withMet, withOfficer, wordsFor } from "../../../runtime/space/age/names.js";
import { everNamed, jobOf, nameBy, namesNow } from "../../../runtime/space/age/named.js";
import { officersFor } from "../../../runtime/space/age/officers.js";
import { postOf, rankOf } from "../../../runtime/space/age/governed.js";
import { standsNow, withStandAnswer } from "../../../runtime/space/age/stands.js";
import { factionsOf } from "../../../runtime/space/age/factions.js";
import { choicesOf } from "../../../runtime/space/age/waits.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { openPeople, openPersonPage, openTextsWith } from "../../GameUI/personOpen.js";
import { creditSaid, daySaid } from "../spaceView.js";
import { DAY_PICK, DayCard, LEGEND_PICK, LegendCard, LegendPart } from "./Legend.jsx";
import { PersonFace } from "./PersonFace.jsx";
import { StandAsk, StandHead, standSaid } from "./Stands.jsx";
import { Bar, signed, up } from "./bars.jsx";
import "../factions.css";
import "./people.css";

const monthSaid = (date) => daySaid(date).replace(/^\d+ /, "");
const LEFT = { retired: "Retired", home: "Went home", died: "Died", own: "Left you" };
const loyalOf = (world, one) => { const { post } = jobOf(world, one.id); return Math.round(((post ? postOf(world, post).loyal : null) ?? one.loyal) * 10) / 10; };
export const asksNow = (world, id) => choicesOf(world).open.find((one) => one.kind === "person" && one.about === id) || null;

const spotOf = (post) => (rankOf(post) === "sector" ? { level: 4, region: Number(post.slice(1)), page: "" } : rankOf(post) === "star" ? { star: post.slice(2), page: "" } : { place: post, page: "" });

const levelOf = (loyal) => (loyal < 25 ? "low" : loyal < 50 ? "" : "high");
const Why = ({ rows }) => rows.map((row, n) => <div className="oh-space-line" key={`${row.says}:${row.on || ""}:${n}`}><span>{row.says}{row.on && <>, <span data-no-translate="">{monthSaid(row.on)}</span></>}</span><b>{n === rows.length - 1 && row.says === "At the start" ? row.by : signed(row.by)}</b></div>);

// --- What one of them asks: three answers, and what each costs and does. (On the solar system's card as well: Choices.jsx.) -------------------------------
export function PersonAsk({ one, world, player, date, said, answer }) {
  const how = answersTo(world, player, one, date);
  if (!how) return <><p>That can&apos;t be done any more, and is forgotten.</p><button type="button" className="oh-faction-answer" disabled={said.busy} onClick={() => answer("no")}><b>All right</b></button></>;
  return <>{["give", "trade", "no"].filter((key) => how[key]).map((key) => <button type="button" className="oh-faction-answer" key={key} disabled={said.busy} onClick={() => answer(key)}><b>{how[key].name}</b><em>{how[key].costs ? creditSaid(how[key].costs) : ""}</em><span>{how[key].does}.</span></button>)}</>;
}

// --- The three who offer to lead a fleet. (In a fleet's own card and on the solar system's as well.) --------------------------------------------------------
export function LeaderChoice({ fleet, world, date, said, onPick }) {
  const three = useMemo(() => officersFor(world, fleet, date), [world, fleet, date]);
  return <div className="oh-aloft-three">{three.map((one) => <button type="button" key={one.id} disabled={said.busy} onClick={() => onPick(one.id)}>
    <PersonFace one={one} date={date} />
    <span><strong><span data-no-translate="">{one.name}</span>, {ageOn(one.born, date)}</strong><span>From <span data-no-translate="">{one.from}</span></span><span>{goodSaid(world, one)}</span><em>Wants: {wantOf(one).name.toLowerCase()}</em></span>
  </button>)}</div>;
}
const roomSaid = (full) => (full?.from ? <>Somebody new can come from <span data-no-translate="">{daySaid(full.from)}</span>.</> : full);

/** The fleets nobody leads: press one, and choose. */
function Leaderless({ world, player, when, said }) {
  const { date } = when, fleets = leaderless(world), full = noRoom(world, date), [open, setOpen] = useState(""); if (!fleets.length) return null;
  return <article>
    <small>Fleets nobody leads</small>
    {full ? <p>{fleets.length === 1 ? <><span data-no-translate="">{fleets[0].name}</span> waits for somebody.</> : `${fleets.length} of them wait for somebody.`} {roomSaid(full)}</p> : <p>Three offer to lead each of them.</p>}
    {!full && fleets.map(({ id, name }) => <React.Fragment key={id}>
      <button type="button" className="oh-win-row" aria-expanded={open === id} onClick={() => setOpen(open === id ? "" : id)}><span data-no-translate="">{name}</span><em>Choose somebody</em></button>
      {open === id && <LeaderChoice fleet={id} world={world} date={date} said={said} onPick={(who) => void said.write((was) => withOfficer(was, player, id, who, when), () => setOpen(""))} />}
    </React.Fragment>)}
  </article>;
}

export function PeopleCard({ world, player, when, said, pick, onPick, go }) {
  const { date } = when, one = nameBy(world, pick), now = namesNow(world), gone = everNamed(world).filter(({ left }) => left), most = ruleNumber(world, "p-most");
  if (pick === LEGEND_PICK) return <LegendCard {...{ world, onPick }} />;
  if (String(pick).startsWith(DAY_PICK)) return <DayCard key={pick} id={pick.slice(DAY_PICK.length)} {...{ world, player, when, said, onPick }} />;
  if (one) return <PersonCard key={one.id} {...{ one, world, player, when, said, onPick, go }} />;
  const stands = standsNow(world), rows = [...now].sort((a, b) => Number(b.id === stands?.id) - Number(a.id === stands?.id) || Number(Boolean(asksNow(world, b.id))) - Number(Boolean(asksNow(world, a.id))) || b.renown - a.renown || (a.id < b.id ? -1 : 1));
  return <>
    <article>
      <small>People</small>
      {now.length ? <div className="oh-aloft-list">{rows.map((each) => <button type="button" key={each.id} onClick={() => onPick(each.id)}>
        <PersonFace one={each} date={date} />
        <span><strong><span data-no-translate="">{each.name}</span>, {ageOn(each.born, date)}</strong><span>{jobSaid(world, each)}</span>
          <em>{each.id === stands?.id ? <>Wants your job. {standSaid(stands, date)}</> : asksNow(world, each.id) ? up(answersTo(world, player, each, date)?.says || `wants: ${wantOf(each).name.toLowerCase()}`) : `Wants: ${wantOf(each).name.toLowerCase()}`}</em>
          <Bar says={`Renown ${Math.round(each.renown)}`} value={each.renown} kind="renown" /></span>
      </button>)}</div> : <>
        <p className="oh-space-says">Nobody up there has a name people know yet.</p>
        <p>They come with what you build. Once you have a fleet, three offer to lead it and you choose one. Once somebody who lives on a world of yours governs it, people begin to talk about them.</p>
      </>}
      <p className="oh-space-under">{`You can have ${most} of them.`}</p>
      <button type="button" className="oh-win-quiet" onClick={() => openPeople({ tab: now.length ? "space" : "circle" })}>All your people</button>
    </article>
    <Leaderless {...{ world, player, when, said }} />
    <LegendPart {...{ world, onPick }} />
    {gone.length > 0 && <article>
      <small>No longer with you</small>
      {[...gone].reverse().map((each) => { const theirs = factionsOf(world).find(({ who, left }) => left && who === each.id); return theirs ? <button type="button" className="oh-win-row" key={each.id} onClick={() => go({ page: "factions", pick: theirs.id })}><span data-no-translate="">{each.name}</span><em>Left you, <span data-no-translate="">{monthSaid(each.left.on)}</span></em></button> : <div className="oh-space-line" key={each.id}><span data-no-translate="">{each.name}</span><b>{LEFT[each.left.how] || "Left"}, <span data-no-translate="">{monthSaid(each.left.on)}</span></b></div>; })}
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}

function PersonCard({ one, world, player, when, said, onPick, go }) {
  const { date } = when, [sure, setSure] = useState(false), { fleet, post } = jobOf(world, one.id), ask = asksNow(world, one.id), says = wordsFor(one), loyal = loyalOf(world, one), wants = wantOf(one), at = fleet && fleetNamed(world, fleet), now = standsNow(world), stands = now?.id === one.id ? now : null, waits = choicesOf(world).open.find(({ kind, about }) => kind === "stands" && about === one.id);
  const talk = () => { const go1 = () => openTextsWith({ name: one.name, role: jobSaid(world, one) }); if (one.circle && world.circle?.people?.some(({ id }) => id === one.circle)) go1(); else void said.write((was) => withMet(was, one.id, when), go1); };
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ All of them</button>
      <div className="oh-aloft-head"><PersonFace one={one} date={date} big /><div><h3 data-no-translate="">{one.name}</h3><p>{ageOn(one.born, date)}, from <span data-no-translate="">{one.from}</span></p><p>{jobSaid(world, one)}, with you since <span data-no-translate="">{monthSaid(one.since)}</span></p></div></div>
      {(fleet || !post) && <div className="oh-space-line"><span>Good at</span><b>{goodSaid(world, one)}</b></div>}
      <div className="oh-space-line"><span>Wants</span><b>{wants.name}</b></div>
      <p className="oh-space-under">{wants.says}</p>
      {fleet && <button type="button" className="oh-win-row" onClick={() => go({ page: "fleets", pick: fleet })}><span data-no-translate="">{at.name}</span><em>See the fleet</em></button>}
      {post && <button type="button" className="oh-win-row" onClick={() => go(spotOf(post))}><span>Where {says.sub} governs</span><em>Show it</em></button>}
    </article>
    {stands && <article className="oh-lands-first"><small>For you to decide</small><StandHead now={stands} date={date} /><StandAsk {...{ world, date, said }} onColony={(id) => go({ colony: id })} answer={(how) => void said.write((was) => (waits ? withChoice(was, player, waits.id, how, when) : withStandAnswer(was, player, how, when)), how === "no" ? () => onPick("") : undefined)} /></article>}
    {ask && <article className="oh-lands-first"><small>What {says.sub} asks now</small><h3>{up(answersTo(world, player, one, date)?.says || ask.says)}</h3><PersonAsk {...{ one, world, player, date, said }} answer={(how) => void said.write((was) => withChoice(was, player, ask.id, how, when))} /></article>}
    <article>
      <small>What {says.sub} thinks of you</small>
      <Bar says={`${loyalSaid(loyal)}, ${loyal}`} value={loyal} kind={levelOf(loyal)} />
      <Why rows={[...loyalWhy({ ...one, loyal })].reverse()} />
    </article>
    <article>
      <small>What they say of {says.ob}</small>
      <Bar says={`Renown ${Math.round(one.renown)}`} value={one.renown} kind="renown" />
      <Why rows={renownWhy(one)} />
      <p className="oh-space-under">{fleet ? "A new star, a new colony or a pirates' base taken makes an admiral known." : post ? "A greener world and a growing city make a governor known." : ""}</p>
    </article>
    <article>
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={talk}>Talk to {says.ob}</button>
      {one.circle && world.circle?.people?.some(({ id, name }) => id === one.circle && name === one.name) && <button type="button" className="oh-win-quiet" onClick={() => openPersonPage(one.name)}>See {says.ob} among your people</button>}
      {!one.circle && <p className="oh-space-under">From then on {says.sub} is among your People, like anybody you know.</p>}
      {sure && !stands ? <><p>{`${up(says.sub)} goes home for good, and ${fleet ? `${at.name} has nobody to lead it` : post ? "nobody governs there" : "you can have somebody else"}.`}</p>
        <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withLetGo(was, one.id, when), () => onPick(""))}>Yes, let {says.ob} go</button>
        <button type="button" className="oh-win-quiet" onClick={() => setSure(false)}>No, keep {says.ob}</button></>
        : !stands && <button type="button" className="oh-win-quiet" onClick={() => setSure(true)}>Let {says.ob} go</button>}
    </article>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}

/** One of them in a line, on the card of a world or a fleet: a press opens their page. */
export const PersonRow = ({ one, world, date, onOpen }) => <button type="button" className="oh-aloft-row" onClick={onOpen}><PersonFace one={one} date={date} /><span><strong data-no-translate="">{one.name}</strong><em>{asksNow(world, one.id) ? "Asks you for something" : `Wants: ${wantOf(one).name.toLowerCase()}`}</em></span></button>;
