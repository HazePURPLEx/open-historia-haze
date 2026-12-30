/*! Open Historia — the jobs he took, while he flies: which waits at this world, and how it goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { jobPlay, jobSaid, jobsHere, withJobFlown } from "../../../../runtime/space/age/jobs.js";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { creditSaid } from "../../spaceView.js";
import { createFlown } from "./flown.js";
import "./jobs.css";

const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), date: String(game?.gameDate ?? "").slice(0, 10), player: String(game?.country ?? "") }; };
const waiting = () => { const { world, date } = today(); return world && date ? jobsHere(world, date).map((job) => ({ job, ...jobSaid(world, job, date) })) : []; };

// For Flight.jsx: `made(fly, canvas)` once there is a flight, `step`, `heard` and `draw` as flown.js has them, `on()` while one is flown, `press()` begins the first that waits, or
// the one of that id (true if it did), and `view`, what stands on the screen. `flying`: he has the controls; `away`: out between the worlds, where no other job begins, but the one he flies goes on, and how it ends is said; `lands`: E takes him down here first; `onFight(job)`: he has found the ship he
// hunts, and it turns on him. `flies`: one is flown now.
export const useJobFlight = ({ said, flying, away = false, lands, onFight }) => {
  const flown = useRef(null), says = useRef(said), fights = useRef(onFight), apart = useRef(away), [here, setHere] = useState([]), [now, setNow] = useState(null), [came, setCame] = useState(null), ends = useRef(null);
  useEffect(() => { says.current = said; fights.current = onFight; apart.current = away; });
  const end = useCallback((play) => {
    const { world, date, player } = today(), job = ends.current; ends.current = null; setNow(null); if (!job) return; if (play.over === "found") { fights.current(job); return; } let money = 0;
    void says.current.write((was) => { const next = withJobFlown(was, player, job.id, play, date); money = next.money || 0; return next; }, () => { setCame({ good: play.over === "done", title: jobSaid(world, job, date).title, why: play.why, money, again: play.ended === "again" ? job.id : "" }); setHere(waiting()); }, { stay: true });
  }, []);
  const made = useCallback((fly, canvas) => { flown.current?.dispose(); flown.current = createFlown({ fly, canvas, onEnd: end }); }, [end]), gone = useCallback(() => { flown.current?.dispose(); flown.current = null; ends.current = null; }, []);
  const press = useCallback((id = "") => {
    if (!flown.current || flown.current.play || apart.current) return false; const all = waiting(), it = all.find(({ job }) => job.id === id) || all[0]; if (!it) return false;
    ends.current = it.job; setCame(null); flown.current.begin(it.job.kind, jobPlay(today().world, it.job)); setNow(flown.current.told()); return true;
  }, []);
  // (What waits is read again whenever he takes the controls; how it goes, ten times a second.)
  useEffect(() => { if (!flying) return undefined; setHere(waiting()); const clock = window.setInterval(() => { const told = flown.current?.told() || null; setNow((had) => (!had && !told ? had : told)); }, 100); return () => window.clearInterval(clock); }, [flying]);
  // (How it went is said for a while; till he begins again where he can.)
  useEffect(() => { if (!came || came.again) return undefined; const clock = window.setTimeout(() => setCame(null), 10000); return () => window.clearTimeout(clock); }, [came]);
  const view = !flying ? null : now ? <div className="oh-job-task"><p role="status">{now.now}</p>{now.bars.map((one) => <div key={one.name}><span>{one.name}</span><b>{one.says}</b><i style={{ "--much": one.much, "--tint": one.tint }} /></div>)}</div>
    : came || (!away && here.length > 0) ? <div className="oh-job-task" data-waits="">
      {came && <><p role="status"><b>{came.good ? "Done" : "Not this time"}.</b> {came.why}</p>{came.money > 0 && <p className="oh-job-pay">{creditSaid(came.money)} is yours</p>}</>}
      {!away && here.map(({ job, title }, at) => <React.Fragment key={job.id}>{came?.again !== job.id && <p>{title}</p>}<button type="button" onClick={() => press(job.id)}>{came?.again === job.id ? <span>Try again</span> : <span>Begin</span>}{at === 0 && !lands && <> <kbd>E</kbd></>}</button></React.Fragment>)}
    </div> : null;
  return { made, gone, press, view, flies: Boolean(now), on: () => Boolean(flown.current?.play), step: (dt) => flown.current?.step(dt), heard: (one) => flown.current?.heard(one), draw: (pen) => flown.current?.draw(pen, window.innerWidth, window.innerHeight) };
};
