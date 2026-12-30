/*! Open Historia — the great works on the cards of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of a star or a region: what stands there or is being built, and what he can begin there (`WorksHere`). On the galaxy's: all there are, as far as
// he has heard of them (`AllWorks`). What each is, what it takes and what it does are runtime/space/age/works.js.
import React, { useEffect, useState } from "react";
import { centre, readingOf, standsAt, starSaid, withReading, withWork, worksAt, worksFor, worksOf } from "../../../runtime/space/age/works.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { REACHING, workDone } from "../../../runtime/space/age/workDone.js";
import { knownHere } from "./worksSaid.js";
import { useIntoView } from "../intoView.js";
import { planWork } from "../zoom/worksOn.js";
import { creditSaid, daySaid, spanSaid } from "../spaceView.js";
import { devModeOn } from "../../../runtime/devMode.js";
import { WorkPicture } from "./WorkPicture.jsx";
import "./works.css";

const MONTH = 30.4;
// `part`: only what stands or is being built ("here"), or only what he can begin ("can"), for a card with something between them.
export function WorksHere({ world, when, said, at, part = "" }) {
  const where = at.region ? `r${at.region}` : at.star || "sun", { date } = when, here = part === "can" ? [] : worksAt(world, where, date).sort((a, b) => (a.status === "done") - (b.status === "done")), can = part === "here" ? [] : worksFor(world, where, date), [open, setOpen] = useState(""), begin = useIntoView(open);
  // (What it would reach is on the map while he reads of it, and what one that stands here does reach.)
  const read = can.find(({ key }) => key === open) || (can.length === 1 && !here.length && !worksAt(world, where, date).length ? can[0] : null), stood = read ? null : here.find(({ key }) => REACHING.includes(key)), plan = read ? `${read.key}|${standsAt(read, where)}` : stood ? `${stood.key}|${stood.at}|1` : "";
  useEffect(() => { const [key, star, stands] = plan.split("|"); planWork(key ? { key, at: star, stands: Boolean(stands) } : null); return () => planWork(null); }, [plan]);
  if (!here.length && !can.length) return null;
  return <article className="oh-works">
    <small>{part === "can" ? "Great works you can build here" : "Great works"}</small>
    {/* What he can begin comes first, then what is being built: below the pictures of all that stands here already, nobody would find them. */}
    {can.map((one) => { const shown = one === read; return <div key={one.key} className="oh-work" data-can="">
      {!shown ? <button type="button" className="oh-win-row oh-space-find" onClick={() => setOpen(one.key)}><span>{one.name}</span><em>{one.brings}</em></button> : <>
        <WorkPicture one={one} /><h3>{one.name}</h3><p>{one.says}</p><p className="oh-work-brings">{one.brings}</p>
        {devModeOn(world) ? <p className="oh-space-under">Dev mode is on: it costs nothing and is ready at once.</p> : <>
          <div className="oh-space-line"><span>It takes</span><b>{spanSaid(one.months * MONTH)}</b></div>
          <div className="oh-space-line"><span>It costs</span><b>{creditSaid(one.month)} a month, {creditSaid(one.price)} in all</b></div>
        </>}
        <button type="button" ref={begin} className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.key, where, when))}>Build it here</button>
        <p className="oh-space-under">There is only ever one.{devModeOn(world) ? "" : " A month you can't pay it stands still, and nothing is lost."}</p>
      </>}
    </div>; })}
    {here.map((one) => <div key={one.key} className="oh-work"><WorkPicture one={one} built={one.status === "done" ? 1 : (one.paid || 0) / one.months} />
      <h3>{one.name}</h3><p>{one.says}</p>
      {one.status === "done" ? <><p className="oh-work-brings">{one.brings}</p>{one.key === "library" && <Reading {...{ world, when, said }} />}</> : <>
        <div className="oh-galaxy-share" role="img" aria-label={`${Math.round(((one.paid || 0) / one.months) * 100)}% built`}><i style={{ width: `${Math.max(1, ((one.paid || 0) / one.months) * 100)}%` }} /></div>
        <div className="oh-space-line"><span>Finished in</span><b>{spanSaid(one.left * MONTH)}</b></div>
        <div className="oh-space-line"><span>It costs you</span><b>{creditSaid(one.month)} a month</b></div>
        {one.still && <p className="oh-space-no">{`It has stood still since ${daySaid(one.still)}: there wasn't the money for it. It goes on by itself once there is.`}</p>}
      </>}
    </div>)}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// What the readers of the Library are to finish first.
function Reading({ world, when, said }) {
  const { wants = "" } = workDone(world, "library") || {}, year = Number(when.date.slice(0, 4)) + 1, can = readingOf(world, `${year}-01-01`);
  return <><label className="oh-space-line"><span>They finish next</span><select value={can.some(({ name }) => name === wants) ? wants : ""} disabled={said.busy} onChange={(event) => { const name = event.target.value; void said.write((was) => withReading(was, name, when)); }}><option value="">Whatever is furthest along</option>{can.map(({ name }) => <option key={name} value={name}>{name}</option>)}</select></label>
    <p className="oh-space-under">{can.length ? `On 1 January ${year}.` : `Nothing you are researching can be finished by them on 1 January ${year}.`} One of the steps past the end of a line only once in three years.</p></>;
}

const needSaid = ({ lacks, need }) => [lacks.regions && `${need.regions} regions`, lacks.works && `${need.works} great works finished`, lacks.centre && "the middle of the galaxy"].filter(Boolean).join(" and ");
export function AllWorks({ world, when, go }) {
  const all = worksOf(world, when.date), shown = Object.keys(ageOf(world).regions).length ? knownHere(all) : []; if (!shown.length) return null;
  return <article className="oh-works">
    <small>Great works</small>
    {shown.map((one) => (one.at ? <button type="button" key={one.key} className="oh-win-row oh-space-find" data-his={one.status === "done" ? "" : undefined} onClick={() => go({ star: one.at, level: 2 })}><span>{one.name}</span><em>{one.status === "done" ? `Stands at ${starSaid(one.at)}` : `${Math.round(((one.paid || 0) / one.months) * 100)}% built, finished in ${spanSaid(one.left * MONTH)}`}</em></button>
      // (The middle of the galaxy is one place, and another work may stand over it on the map: a press here goes to its card.)
      : one.status === "open" && one.in === "centre" ? <button type="button" key={one.key} className="oh-win-row oh-space-find" onClick={() => go({ level: 4, region: centre() })}><span>{one.name}</span><em>{one.brings} It is built in the middle of the galaxy: go there.</em></button>
      : <p key={one.key} className="oh-work-row"><b>{one.name}</b><span>{one.brings} {one.status === "open" ? (one.in === "region" ? "Press a region of yours, and build it there." : "Go to a star where people of yours live, and build it there.") : `Your builders need ${needSaid(one)} first.`}</span></p>))}
  </article>;
}
