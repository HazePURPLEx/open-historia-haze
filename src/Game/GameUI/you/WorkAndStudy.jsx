/*! Open Historia — You, Work and study: what he does, the jobs going where he lives and the courses he can take © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is going, what each asks of him and what comes of taking one are runtime/workAndStudy.js's. His own jobs and studies are the sheet's lists as they
// were (`List`: character.jsx RecordList), where he can still write one in by hand.
import React, { useMemo, useState } from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { byACourse, byAMonth, coursesGoing, howFar, jobOf, jobsGoing, nextJobs, onCourse, withCourseStarted, withJobLeft, withJobTaken } from "../../../runtime/workAndStudy.js";
import { BARS, hasYourStats } from "../../../runtime/yourStats.js";
import "./workAndStudy.css";

const BAR = Object.fromEntries(BARS.map((bar) => [bar.key, bar]));
const day = (date) => formatGameDateReadable(date, "D MMMM");
const whole = (value) => value;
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
    {one.fits
      ? <footer><button type="button" disabled={busy} onClick={() => onTake(one)}>Take the job</button>{one.leaves && <small><span>You leave</span> <span data-no-translate>{one.leaves.name}</span>.</small>}</footer>
      : <ul aria-label="What they still want">{stats.map(({ stat, need, has }) => <li key={stat}><span>Needs</span> <span>{BAR[stat].label}</span> <b data-no-translate>{need}</b><span>, you have</span> <span data-no-translate>{has}</span></li>)}{degree && <li>Needs a degree</li>}</ul>}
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
    if (wrote && done) setSaid(done.problem ? { wrong: done.problem } : words);
  };
  const take = (one) => void order((was) => withJobTaken(was, one.key, date), { at: "work", who: one.employer, text: "You start today. Your wages come on the 1st of each month." });
  const start = (one) => void order((was) => withCourseStarted(was, player, one.key, date), { at: "study", who: one.subject, text: "You have your place, and the fee is paid." });
  const told = (at) => said && (said.wrong ? at === "work" && <p role="alert" className="oh-going-said" data-wrong="">{said.wrong}</p> : said.at === at && <p role="status" className="oh-going-said"><b data-no-translate>{said.who}</b> <span>{said.text}</span></p>);
  const group = (part) => jobs.filter((one) => one.part === part);
  return <div className="oh-going">
    <h3>Your work</h3>
    {told("work")}
    <List {...common} collection="jobs" records={nowFirst(sheet.jobs, "working")} empty="No job yet. Take one of those below, and its wages come on the 1st of each month." addLabel="Write one in by hand" defaults={{ status: "working" }}
      extra={(record) => (!locked && record.status === "working" && jobOf(record) ? <button type="button" className="oh-going-leave" disabled={busy} onClick={() => void order((was) => withJobLeft(was, record.id), { at: "work", who: record.name, text: "You have left. Your wages stop today." })}>Leave this job</button> : null)} />
    {!locked && away && <p className="oh-going-note">You are away from the Earth. The jobs and courses are here when you are home.</p>}
    {!locked && !away && jobs.length > 0 && [["Jobs going near you", false], ["Beside a full-time job", true]].map(([name, part]) => group(part).length > 0 && <section key={name} aria-label={name}>
      <h3>{name}{!part && <em><span>New ones on</span> <span data-no-translate>{day(nextJobs(date))}</span></em>}</h3>
      <div className="oh-going-grid">{group(part).map((one) => <Going key={one.key} one={one} fmt={fmt} busy={busy} bars={bars} onTake={take} />)}</div>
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
