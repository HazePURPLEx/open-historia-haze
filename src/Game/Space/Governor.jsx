/*! Open Historia — who governs a world, a star or a region, and what they may do by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same on the card of a colony, a world, a star, the Sun and a region of the galaxy: `post` is whose it is (runtime/space/age/governed.js). Who can hold
// one, what they do and what they ask first are runtime/space/age/governors.js; every size is dials.js GOVERNOR_DIALS.
import React, { useEffect, useMemo, useState } from "react";
import { diffGameDays } from "../../runtime/gameDates.js";
import { GOVERNOR_DIALS as DIALS } from "../../runtime/space/age/dials.js";
import { fleetNamed } from "../../runtime/space/age/fleets.js";
import { GOALS, governorAt, holderOfPost, MODES, overIt, postOf, quietSince, rankOf, ruleAt, skillsOf } from "../../runtime/space/age/governed.js";
import { feelsForgotten, hasPost, heldUp, postName, presentFor, whoCanGovern, withGovernor, withPresent, withRule } from "../../runtime/space/age/governors.js";
import { didAt, didLines, lookOf } from "../../runtime/space/age/did.js";
import { nameBy } from "../../runtime/space/age/named.js";
import { lastLook, looked } from "./looks.js";
import { PersonRow } from "./people/People.jsx";
import { creditSaid, daySaid } from "./spaceView.js";
import { natureSaid } from "../../runtime/nature/index.js";
import "./colony.css";
import "./governor.css";

const SPEND = [1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12], MORE = [1, 2, 3, 5, 10], FIRST_SHOWN = 5;
const goodAtSaid = (key) => { const one = skillsOf().find((each) => each.key === key); return one ? `Good at ${one.name.toLowerCase()}: ${DIALS.good}% more of it` : ""; };
const loyalSaid = (loyal) => (loyal < DIALS.unhappy ? "Unhappy" : loyal < 50 ? "Restless" : loyal < 75 ? "Loyal" : "Very loyal");
const up = (text) => text.charAt(0).toUpperCase() + text.slice(1);
// Where a switch, a goal or a limit comes from, where it isn't set here.
const fromSaid = (world, key) => `As ${postName(world, key)}`;

/** What somebody who could govern a place does for him now and would leave for it, or "". */
export const doesNow = (world, { at, leads }) => (at ? `Governs ${postName(world, at)} now, and leaves it empty` : leads ? `Leads ${fleetNamed(world, leads)?.name} now, and leaves it` : "");
const seenFrom = (world, post, date) => { const now = didAt(world, post) ? lookOf(world, post, date) : null; return { now, told: now && didLines(world, post, date, lastLook(post, now)) }; };
/** What whoever governs a place did for him there, and what is better: since he last looked at it, or since they began. The same for a world, a star and a region. (From before the one who governs it now had it, it isn't said to be theirs.) */
export function Did({ world, post, date, waits = false }) {
  const { now, told } = useMemo(() => seenFrom(world, post, date), [world, post, date]);
  useEffect(() => { if (now) looked(post, now); }, [post, now]);
  if (!told) return waits ? <div className="oh-governor-did"><small>What they did for you</small><p>Nothing yet. They see what is needed on the first of each month.</p></div> : null;
  return <div className="oh-governor-did">
    <small>{told.since < (holderOfPost(world, post)?.since || "") ? "What was done here" : "What they did for you"}</small>
    <p className="oh-space-under">{told.looked ? "Since you last looked, on" : "Since"} <span data-no-translate="">{told.sinceSaid}</span></p>
    <ul>{told.lines.map((line) => <li key={line}>{line}</li>)}</ul>
  </div>;
}

/** `go`: opens the page of somebody people talk about (people/People.jsx). `onUp(key)`: goes to the card of the post over this one. `write`: how a change is made, where it isn't `said.write` (ColonyCard.jsx). */
export function Governor({ world, player, post, when, said, write = said.write, onUp = null, go = null }) {
  const { date } = when, [open, setOpen] = useState(false), [all, setAll] = useState(false), can = useMemo(() => hasPost(world, post, date), [world, post, date]), people = useMemo(() => (open && can ? whoCanGovern(world, post, date) : []), [open, can, world, post, date]), held = useMemo(() => (can ? heldUp(world, player, post, date) : ""), [can, world, player, post, date]);
  if (!can) return null;
  const like = (each) => natureSaid(world, { id: each.run || each.id, name: each.name }, date);
  const rank = rankOf(post), own = holderOfPost(world, post), named = nameBy(world, own?.run), mine = postOf(world, post), over = overIt(post), above = [over, over && overIt(over)].filter(Boolean).map((key) => holderOfPost(world, key)).find(Boolean), act = (change, done) => void write(change, done), name = postName(world, post);
  const by = own || above, rule = rank === "world" ? ruleAt(world, post) : aboveRule(world, post, Boolean(by)), sets = (part, value) => act((was) => withRule(was, post, { [part]: value }, when)), present = presentFor(world, post, date), forgotten = feelsForgotten(world, post, date), served = own && !own.ai ? diffGameDays(own.since, date) : 0;
  const pick = (id) => act((was) => withGovernor(was, post, id, when), () => setOpen(false)), shown = all ? people : people.filter((one, n) => n < FIRST_SHOWN || one.from === "local" || one.from === "robots");
  return <article className="oh-governor" data-form="governor">
    <small>Who governs {name}</small>
    {own ? <>
      {named && go ? <PersonRow one={named} world={world} date={date} onOpen={() => go({ page: "people", pick: named.id })} /> : <h3>{own.ai ? "An AI" : <span data-no-translate="">{own.name}</span>}</h3>}
      {own.ai ? <p>{`Steady, and never unhappy. It takes ${DIALS.aiPower}% more power, and people have ${DIALS.aiFewer}% fewer children.`}</p> : <>
        <p>{goodAtSaid(own.good)}.{own.keen ? " Wants to rise." : ""}</p>
        {like(own) && <p data-no-translate="">{like(own)}</p>}
        <div className="oh-space-line"><span>{loyalSaid(own.loyal)}</span><b className="oh-governor-loyal" data-low={own.loyal < DIALS.unhappy ? "" : undefined} role="img" aria-label={`Loyalty ${Math.round(own.loyal)} of 100`}><i style={{ width: `${own.loyal}%` }} /></b></div>
        <div className="oh-space-line"><span>Paid</span><b>{creditSaid(DIALS.pay[rank])} a month</b></div>
        {present && <>
          <p className={forgotten ? "oh-space-no" : "oh-space-under"}>{forgotten ? "They feel forgotten, and grow less loyal every month. In the end those they govern stand behind them." : "Governing so far away, they want to hear from you now and then: a visit, a present, or a yes to what they ask."} {mine.seen ? "They last had something of you on" : "They have been there since"} <span data-no-translate="">{daySaid(quietSince(mine))}</span>.</p>
          <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(present.from)} onClick={() => act((was) => withPresent(was, player, post, when))}>Send them a present, {creditSaid(present.costs)}</button>
          {present.from && <p className="oh-space-under">{`They can have another from ${daySaid(present.from)}.`}</p>}
        </>}
        {onUp && over && served >= DIALS.served && !holderOfPost(world, over) && <button type="button" className="oh-win-quiet" onClick={() => onUp(over)}>{`Promote them to govern ${postName(world, over)}`}</button>}
      </>}
    </> : above ? <p>{above.ai ? "An AI" : <span data-no-translate="">{above.name}</span>}{`, who governs ${postName(world, above.key)}, looks after it as well.`}</p> : <p>{rank === "world" ? "Nobody yet, so nothing is done here unless you do it." : "Nobody yet. Each of its worlds goes by whoever governs it."}</p>}
    <Did world={world} post={post} date={date} waits={Boolean(by) && rule.mode !== "hand"} />
    {held && <p>{held}</p>}
    <button type="button" className={own ? "oh-win-quiet" : "oh-space-go"} data-quiet={own ? undefined : ""} aria-expanded={open} onClick={() => setOpen(!open)}>{own ? "Choose somebody else" : "Choose a governor"}</button>
    {open && <div className="oh-colony-list">
      {shown.filter(({ id }) => id !== own?.run).map((one) => <button type="button" className="oh-win-row" key={one.id} disabled={said.busy} onClick={() => pick(one.id)}><span>{one.from === "robots" ? "An AI" : <b data-no-translate="">{one.name}</b>}<i>{one.from === "robots" ? "Steady, but takes more power" : one.from === "local" ? "Lives there" : doesNow(world, one) || "Somebody you know"}</i></span><em>{one.good ? `Good at ${skillsOf().find(({ key }) => key === one.good)?.name.toLowerCase()}` : ""}{one.keen ? ", wants to rise" : ""}{one.from !== "robots" && like(one) ? <small className="oh-governor-like" data-no-translate="">{like(one)}</small> : null}</em></button>)}
      {!all && shown.length < people.length && <button type="button" className="oh-win-quiet" onClick={() => setAll(true)}>{`Show ${people.length - shown.length} more`}</button>}
      {own && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => pick("")}>Nobody</button>}
      {rank !== "world" && !people.some(({ from }) => from === "post") && <p className="oh-space-under">Whoever has governed a world of it for a year can be promoted to it.</p>}
    </div>}
    {by && <>
      <div className="oh-colony-kinds oh-governor-modes" role="group" aria-label="What they do by themselves">{MODES.map((one) => <button type="button" key={one.key} disabled={said.busy} aria-pressed={rule.mode === one.key} onClick={() => sets("mode", mine.mode === one.key && above && above !== own ? null : one.key)}><b>{one.name}</b></button>)}</div>
      <p className="oh-space-under">{MODES.find(({ key }) => key === rule.mode).says}{rule.mode !== "hand" ? " You are asked before a world is made green or a new star is settled, until you have answered that for good." : ""}{rule.at.mode && rule.at.mode !== post ? ` ${fromSaid(world, rule.at.mode)}.` : ""}</p>
      {rule.mode !== "hand" && <>
        <label className="oh-space-line"><span>Working towards</span><select value={rule.goal} disabled={said.busy} onChange={(event) => sets("goal", event.target.value)}>{GOALS.map((one) => <option key={one.key} value={one.key}>{one.name}</option>)}</select></label>
        <label className="oh-space-line"><span>Spends at most</span><select value={rule.spend ?? ""} disabled={said.busy} onChange={(event) => sets("spend", event.target.value === "" ? null : Number(event.target.value))}><option value="">No limit</option><option value="0">Nothing</option>{[...new Set([...SPEND, ...(rule.spend ? [rule.spend] : [])])].sort((a, b) => a - b).map((one) => <option key={one} value={one}>{`${creditSaid(one)} a month`}</option>)}</select></label>
        <label className="oh-space-line"><span>New colonies</span><select value={rule.more ?? ""} disabled={said.busy} onChange={(event) => sets("more", event.target.value === "" ? null : Number(event.target.value))}><option value="">As there is room</option><option value="0">None</option>{[...new Set([...MORE, ...(rule.more ? [rule.more] : [])])].sort((a, b) => a - b).map((one) => <option key={one} value={one}>{`Up to ${one} more`}</option>)}</select></label>
        {own && rank !== "world" && <label className="oh-space-line"><span>Great works</span><select value={mine.works ? "1" : ""} disabled={said.busy} onChange={(event) => sets("works", event.target.value === "1")}><option value="">Leave them to me</option><option value="1">Begin them by themselves</option></select></label>}
        {["goal", "spend", "more"].some((part) => rule.at[part] && rule.at[part] !== post) && <p className="oh-space-under">{up(`${postName(world, ["goal", "spend", "more"].map((part) => rule.at[part]).find((key) => key && key !== post))} is set so, and this follows it until you choose here.`)}</p>}
        {rule.at.spend && postOf(world, rule.at.spend).spent > 0 && <p className="oh-space-under">{`${creditSaid(postOf(world, rule.at.spend).spent)} of it is spent this month.`}</p>}
      </>}
    </>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
// The same as ruleAt for a star or a region: what is set on it, or over it.
const aboveRule = (world, post, run) => {
  const chain = [post, overIt(post)].filter(Boolean), at = {}, of = (part, none) => { at[part] = chain.find((key) => postOf(world, key)[part] !== undefined) || ""; return at[part] ? postOf(world, at[part])[part] : none; };
  return { mode: run ? of("mode", "help") : "hand", goal: of("goal", ""), spend: of("spend", null), more: of("more", null), at };
};
/** One line for a card that only has to say it: "Mia Reed builds here too". Nothing where he does it all himself. */
export function GovernedLine({ world, place }) {
  const rule = ruleAt(world, place), by = rule.mode !== "hand" && governorAt(world, place); if (!by) return null;
  return <p className="oh-space-under">{by.ai ? "Your AI" : <span data-no-translate="">{by.name}</span>}{rule.mode === "auto" ? " chooses and builds on the first of each month, out of your money. You can still build here too." : " builds the small things on the first of each month, and asks you before anything big. You can still build here too."}</p>;
}
export const whoGoes = (post) => (rankOf(post) === "sector" ? { level: 4, region: Number(post.slice(1)) } : rankOf(post) === "star" ? { star: post.slice(2) } : { place: post });
