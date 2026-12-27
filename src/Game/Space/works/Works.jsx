/*! Open Historia — the great works on the cards of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of a star or a region: what stands there or is being built, and what he can begin there (`WorksHere`). On the galaxy's: all there are, as far as
// he has heard of them (`AllWorks`). What each is, what it takes and what it does are runtime/space/age/works.js.
import React, { useEffect, useState } from "react";
import { standsAt, starSaid, worksAt, worksFor, worksOf, withWork } from "../../../runtime/space/age/works.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { knownHere } from "./worksSaid.js";
import { planWork } from "../zoom/worksOn.js";
import { daySaid, moneySaid, spanSaid } from "../spaceView.js";
import { WorkPicture } from "./WorkPicture.jsx";
import "./works.css";

const MONTH = 30.4;
export function WorksHere({ world, when, said, at }) {
  const where = at.region ? `r${at.region}` : at.star || "sun", { date } = when, here = worksAt(world, where, date), can = worksFor(world, where, date), [open, setOpen] = useState("");
  // (What it would reach is on the map while he reads of it.)
  const read = can.find(({ key }) => key === open) || (can.length === 1 && !here.length ? can[0] : null), plan = read ? `${read.key}|${standsAt(read, where)}` : "";
  useEffect(() => { const [key, star] = plan.split("|"); planWork(key ? { key, at: star } : null); return () => planWork(null); }, [plan]);
  if (!here.length && !can.length) return null;
  return <article className="oh-works">
    <small>Great works</small>
    {here.map((one) => <div key={one.key} className="oh-work"><WorkPicture one={one} built={one.status === "done" ? 1 : (one.paid || 0) / one.months} />
      <h3>{one.name}</h3><p>{one.says}</p>
      {one.status === "done" ? <p className="oh-work-brings">{one.brings}</p> : <>
        <div className="oh-galaxy-share" role="img" aria-label={`${Math.round(((one.paid || 0) / one.months) * 100)}% built`}><i style={{ width: `${Math.max(1, ((one.paid || 0) / one.months) * 100)}%` }} /></div>
        <div className="oh-space-line"><span>Finished in</span><b>{spanSaid(one.left * MONTH)}</b></div>
        <div className="oh-space-line"><span>It costs you</span><b>{moneySaid(one.month)} a month</b></div>
        {one.still && <p className="oh-space-no">{`It has stood still since ${daySaid(one.still)}: there wasn't the money for it. It goes on by itself once there is.`}</p>}
      </>}
    </div>)}
    {can.map((one) => { const shown = one === read; return <div key={one.key} className="oh-work" data-can="">
      {!shown ? <button type="button" className="oh-win-row oh-space-find" onClick={() => setOpen(one.key)}><span>{one.name}</span><em>{one.brings}</em></button> : <>
        <WorkPicture one={one} /><h3>{one.name}</h3><p>{one.says}</p><p className="oh-work-brings">{one.brings}</p>
        <div className="oh-space-line"><span>It takes</span><b>{spanSaid(one.months * MONTH)}</b></div>
        <div className="oh-space-line"><span>It costs</span><b>{moneySaid(one.month)} a month, {moneySaid(one.price)} in all</b></div>
        <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withWork(was, one.key, where, when))}>Build it here</button>
        <p className="oh-space-under">There is only ever one. A month you can't pay it stands still, and nothing is lost.</p>
      </>}
    </div>; })}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

const needSaid = ({ lacks, need }) => [lacks.regions && `${need.regions} regions`, lacks.works && `${need.works} great works`].filter(Boolean).join(" and ");
export function AllWorks({ world, when, go }) {
  const all = worksOf(world, when.date), shown = Object.keys(ageOf(world).regions).length ? knownHere(all) : []; if (!shown.length) return null;
  return <article className="oh-works">
    <small>Great works</small>
    {shown.map((one) => (one.at ? <button type="button" key={one.key} className="oh-win-row oh-space-find" data-his={one.status === "done" ? "" : undefined} onClick={() => go({ star: one.at, level: 2 })}><span>{one.name}</span><em>{one.status === "done" ? `At ${starSaid(one.at)}. ${one.brings}` : `${Math.round(((one.paid || 0) / one.months) * 100)}% built, finished in ${spanSaid(one.left * MONTH)}`}</em></button>
      : <p key={one.key} className="oh-work-row"><b>{one.name}</b><span>{one.brings} {one.status === "open" ? (one.in === "region" ? "Press a region of yours, and build it there." : "Go to a star of yours, and build it there.") : `Your builders need ${needSaid(one)} first.`}</span></p>))}
  </article>;
}
