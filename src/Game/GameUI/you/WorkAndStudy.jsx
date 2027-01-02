/*! Open Historia — You, Work and study: what he does, the jobs going where he lives and the courses he can take © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is going, what each asks of him and what comes of taking one are runtime/workAndStudy.js's. His own jobs and studies are the sheet's lists as they
// were (`List`: character.jsx RecordList), where he can still write one in by hand.
import React, { useMemo, useState } from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { flightOf, freightRead } from "../../../runtime/freight.js";
import { getLibraryState } from "../../../runtime/library.js";
import { nativeEventsSwitchOn } from "../../../runtime/nativeEvents/host/switch.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { byACourse, byAMonth, coursesGoing, howFar, jobNamed, jobOf, jobsGoing, nextJobs, onCourse, withCourseStarted, withJobLeft, withJobTaken } from "../../../runtime/workAndStudy.js";
import { BARS, hasYourStats } from "../../../runtime/yourStats.js";
import "./workAndStudy.css";

const BAR = Object.fromEntries(BARS.map((bar) => [bar.key, bar]));
const day = (date) => formatGameDateReadable(date, "D MMMM");
const whole = (value) => value;
// The small cards of daily life are on, and the game's own number for whoever he meets on them.
const cardsNow = () => ({ cards: nativeEventsSwitchOn(), seed: String(getLibraryState()?.activeGameId ?? "") });
// What a job leads on to, and after how long.
const Leads = ({ one }) => (one?.leads.length ? <p className="oh-going-hours"><span>Leads to</span> <b data-no-translate>{one.leads.map((key) => jobNamed(key).role).join(", ")}</b><span>{one.after === 1 ? ", after a month" : <>, <span>after</span> <span data-no-translate>{one.after}</span> <span>months</span></>}</span></p> : null);
// A delivery of that job, and the rocket it is booked on.
function Delivery({ world, record }) {
  const order = freightRead(world?.freight).orders.filter((one) => one.job === record.id).at(-1), flight = order && flightOf(world, order);
  if (!flight) return null;
  const late = order.missed.length > 0;
  return <p className="oh-going-hours" data-oh-delivery={order.state}><span data-no-translate>{order.what}</span>: {order.state === "flown" ? <><span>it flew on</span> <b data-no-translate>{day(flight.leaves)}</b></> : <><span>{late ? "missed its rocket, and is booked on the one of" : "booked on the rocket of"}</span> <b data-no-translate>{day(flight.leaves)}</b>{order.there && !late && order.state === "on the way" && <><span>, at the launch site on</span> <b data-no-translate>{day(order.there)}</b></>}</>}</p>;
}
// What he does now before what is over.
const nowFirst = (records, status) => [...records.filter((one) => one.status === status), ...records.filter((one) => one.status !== status)];

const Builds = ({ stat, by, when }) => <p className="oh-going-builds" style={{ "--bar": BAR[stat].color }}><i aria-hidden="true" data-no-translate>{BAR[stat].icon}</i><span>{BAR[stat].label}</span> <b data-no-translate>{`+${by}`}</b> <span>{when}</span></p>;

function Going({ one, fmt, busy, bars, onTake }) {
  const { stats, degree } = one.lacks;
  return <article className="oh-going-one" data-fits={one.fits} data-oh-going={one.key}>
    <header><h4>{one.role}</h4><b data-no-translate>{fmt(one.pay)}</b></header>
    <p><span data-no-translate>{one.employer}</span><em>a year</em></p>
    <p className="oh-going-hours">{one.hours}</p>
    {bars && <Builds stat={one.builds} by={byAMonth(one)} when="a month" />}
    <Leads one={one} />
    {one.fits
      ? <footer><button type="button" disabled={busy} onClick={() => onTake(one)}>Take the job</button>{one.leaves && <small><span>You leave</span> <span data-no-translate>{one.leaves.name}</span>.</small>}</footer>
      : <ul aria-label="What they still want">{stats.map(({ stat, need, has }) => <li key={stat}><span>Needs</span> <span>{BAR[stat].label}</span> <b data-no-translate>{need}</b><span>, you have</span> <span data-no-translate>{has}</span></li>)}{degree && <li>Needs a degree</li>}{!degree && one.ways.map((way) => <li key={way.key} data-way=""><span>Or</span> <b data-no-translate>{way.after}</b> <span>{way.after === 1 ? "month as" : "months as"}</span> <span>{way.role}</span>{way.worked > 0 && <><span>, you have</span> <span data-no-translate>{way.worked}</span></>}</li>)}</ul>}
  </article>;
}

export function WorkAndStudy({ game, sheet, fmt, locked, busy, writeWorld, List, common }) {
  const world = useRuntimeState("world", whole), date = String(game?.gameDate || ""), player = String(game?.country || "");
  const [said, setSaid] = useState(null);
  const jobs = useMemo(() => (locked ? [] : jobsGoing(world, date)), [world, date, locked]), courses = useMemo(() => (locked ? [] : coursesGoing(world, date)), [world, date, locked]);
  const away = Boolean(world && date && himOn(world, date)), bars = hasYourStats(world), now = onCourse(world);
  // One order: done, and what came of it said; or why it couldn't be.
  const order = async (act, words) => {
    let done = null;
    const wrote = await writeWorld((was) => { done = act(was); return done.problem ? was : done.world; });
    if (wrote && done) setSaid(done.problem ? { wrong: done.problem } : typeof words === "function" ? words(done) : words);
  };
  const FIRST = "You start today. Your first day waits for you in Today, and your wages come on the 1st of each month.", PLAIN = "You start today. Your wages come on the 1st of each month.";
  const take = (one) => void order((was) => withJobTaken(was, one.key, date, cardsNow()), (done) => ({ at: "work", who: one.employer, text: done.firstDay ? FIRST : PLAIN }));
  const start = (one) => void order((was) => withCourseStarted(was, player, one.key, date), { at: "study", who: one.subject, text: "You have your place, and the fee is paid." });
  const told = (at) => said && (said.wrong ? at === "work" && <p role="alert" className="oh-going-said" data-wrong="">{said.wrong}</p> : said.at === at && <p role="status" className="oh-going-said"><b data-no-translate>{said.who}</b> <span>{said.text}</span></p>);
  const group = (part, space) => jobs.filter((one) => one.part === part && one.space === space);
  return <div className="oh-going">
    <h3>Your work</h3>
    {told("work")}
    <List {...common} collection="jobs" records={nowFirst(sheet.jobs, "working")} empty="No job yet. Take one of those below, and its wages come on the 1st of each month." addLabel="Write one in by hand" defaults={{ status: "working" }}
      extra={(record) => (!locked && record.status === "working" && jobOf(record) ? <><Leads one={jobOf(record)} /><Delivery world={world} record={record} /><button type="button" className="oh-going-leave" disabled={busy} onClick={() => void order((was) => withJobLeft(was, record.id, date), { at: "work", who: record.name, text: "You have left. Your wages stop today." })}>Leave this job</button></> : null)} />
    {!locked && away && <p className="oh-going-note">You are away from the Earth. The jobs and courses are here when you are home.</p>}
    {!locked && !away && jobs.length > 0 && [["Jobs going near you", false, false], ["Where rockets and satellites are made", false, true], ["Beside a full-time job", true, false]].map(([name, part, space]) => group(part, space).length > 0 && <section key={name} aria-label={name}>
      <h3>{name}{!part && !space && <em><span>New ones on</span> <span data-no-translate>{day(nextJobs(date))}</span></em>}</h3>
      <div className="oh-going-grid">{group(part, space).map((one) => <Going key={one.key} one={one} fmt={fmt} busy={busy} bars={bars} onTake={take} />)}</div>
    </section>)}
    <h3>Your studies</h3>
    {told("study")}
    <List {...common} collection="studies" records={nowFirst(sheet.studies, "attending")} empty="Not studying." addLabel="Write one in by hand" defaults={{ kind: "university", status: "attending" }}
      extra={(record) => { const far = howFar(record, date); return far && <div className="oh-going-far"><div role="progressbar" aria-label="How far along it is" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(far.part * 100)}><i style={{ width: `${far.part * 100}%` }} /></div><small><span data-no-translate>{far.left}</span> <span>{far.left === 1 ? "day left" : "days left"}</span></small></div>; }} />
    {!locked && !away && courses.length > 0 && <section aria-label="Courses you can take">
      <h3>Courses you can take{now && <em>One at a time: finish yours first</em>}</h3>
      <div className="oh-going-grid">{courses.map((one) => <article key={one.key} className="oh-going-one" data-fits={!now} data-oh-course={one.key}>
        <header><h4>{one.subject}</h4><b data-no-translate>{fmt(one.fee)}</b></header>
        <p><span>{one.school}</span></p>
        <p className="oh-going-hours"><span>{one.when}</span>, <span data-no-translate>{one.weeks}</span> <span>weeks</span></p>
        {bars && <Builds stat={one.builds} by={byACourse(one)} when="when you finish" />}
        {!now && <footer><button type="button" disabled={busy} onClick={() => start(one)}>Start the course</button><small><span>Ends</span> <span data-no-translate>{day(one.ends)}</span></small></footer>}
      </article>)}</div>
    </section>}
  </div>;
}
