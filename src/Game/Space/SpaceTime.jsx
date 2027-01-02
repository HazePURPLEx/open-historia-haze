/*! Open Historia — "Stop the Earth": the presses on the date bar and on the Space screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each does and where it lands is runtime/space/age/stopped.js's; the Timeline runs them (spaceTimePress.js). While the Earth is stopped they stand
// on the date bar in place of the ordinary skips.
import React, { useState } from "react";
import { himOn } from "../../runtime/space/age/him.js";
import { runsShort, shortSaid } from "../../runtime/space/age/runsShort.js";
import { cantStop, goingHome, stepsAhead, stoppedOf } from "../../runtime/space/age/stopped.js";
import { rivalsWaiting } from "../../runtime/space/owners/waits.js";
import { choicesOf } from "../../runtime/space/age/waits.js";
import { whatChangedOn } from "../../runtime/whatChanged.js";
import { openSpace } from "./openSpace.js";
import { Reports } from "./Reports.jsx";
import { pressSpaceTime } from "./spaceTimePress.js";
import { daySaid } from "./spaceView.js";
import { YearsGoing } from "./YearsGoing.jsx";

const lengthSaid = ({ years, months }) => (years === 1 ? "A year in space" : years ? `${years} years in space` : months === 1 ? "A month in space" : `${months} months in space`);
// What he can press today: { since, skips, home: { due, problem } | null, asks }, or null where the Earth goes round.
const ways = (world, date) => {
  const now = stoppedOf(world);
  if (!now) return null;
  const up = himOn(world, date), { due, problem = "" } = up ? goingHome(world, date) : { due: date };
  return { since: now.since, up: Boolean(up), skips: stepsAhead(world, date), home: up && !problem ? due : "", asks: [...rivalsWaiting(world), ...choicesOf(world).open].some((one) => one.stops), short: runsShort(world, date), reports: whatChangedOn(world, date).find((one) => one.reports)?.reports || [] };
};

const NODE = { background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.18))", borderRadius: "10px", color: "white", cursor: "pointer", padding: "0.38rem 0.6rem", textAlign: "center", width: "12.5rem" };
const Line = () => <div className="oh-tl-join" style={{ background: "rgba(255,255,255,0.1)", height: "0.9rem", width: "2px" }} />;
const Node = ({ name, under, disabled, onClick, warm = false }) => <button type="button" className="oh-tap-row oh-tl-step" disabled={disabled} onClick={onClick} style={{ ...NODE, ...(warm ? { background: "rgba(180,83,9,0.18)", border: "1px solid rgba(245,158,11,0.5)", color: "#fcd9a8" } : {}), cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.7 : 1 }}>
  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>{name}</div>
  <div style={{ color: warm ? "#fcd9a8" : "#e4e4e7", fontSize: "0.72rem", lineHeight: 1.35 }}>{under}</div>
</button>;

// On the date bar. `left`: the day he left, where it is still kept.
export default function SpaceTime({ world, date, left = "", busy = false, press, close = () => {} }) {
  // (It may take back a century, so it asks once more.)
  const now = ways(world, date), [sure, setSure] = useState(""), asked = sure === date, back = left && (now || left < date) ? <Node warm name={asked ? "Yes, take it all back" : "Back to the day you left"} under={<>{daySaid(left)}. Everything since is taken back.</>} disabled={busy} onClick={() => { if (!asked) return setSure(date); setSure(""); press({ what: "back" }); }} /> : null;
  if (!now) return cantStop(world, date) && !back ? null : <>
    {!cantStop(world, date) && <><Line /><Node name="Stop the Earth" under="Only space moves on, for as long as you like." disabled={busy} onClick={() => press({ what: "stop" })} /></>}
    {back && <><Line />{back}</>}
  </>;
  return <>
    <YearsGoing small />
    <Line />
    <div role="status" className="oh-tl-note" style={{ color: "#e4e4e7", fontSize: "0.78rem", lineHeight: 1.45, maxWidth: "15rem", textAlign: "center" }}><b>The Earth is stopped</b> since {daySaid(now.since)}. Only space moves on.</div>
    {now.asks && <><Line /><Node warm name="Something up there needs you" under="Open Space to answer it." disabled={busy} onClick={() => { close(); openSpace(); }} /></>}
    {now.short.slice(0, 2).map((one) => <React.Fragment key={one.key}><Line /><Node warm name={shortSaid(one)} under="See what it takes." disabled={busy} onClick={() => { close(); openSpace({ level: 2, star: one.stars[0], form: "short" }); }} /></React.Fragment>)}
    {now.up && now.skips.map((one, step) => <React.Fragment key={one.to}><Line /><Node name={lengthSaid(one)} under={daySaid(one.to)} disabled={busy} onClick={() => press({ what: "skip", step })} /></React.Fragment>)}
    {now.home && <><Line /><Node name="Go home" under={now.home > date ? <>There on {daySaid(now.home)}. The Earth catches up.</> : "The Earth catches up."} disabled={busy} onClick={() => press({ what: "home" })} /></>}
    <Line /><Node name={now.up ? "Start the Earth from here" : "Start the Earth again"} under={now.up ? "You stay up there. The Earth catches up." : "It catches up with today."} disabled={busy} onClick={() => press({ what: "here" })} />
    {back && <><Line />{back}</>}
  </>;
}

// On the Space screen, beside where he is.
// `brief`: on a world's own card, without the reports of all the others.
export function EarthStopped({ world, date, brief = false }) {
  const [busy, setBusy] = useState(""), [error, setError] = useState(""), now = ways(world, date), can = !now && !cantStop(world, date);
  if (!now && !can) return null;
  const go = async (press, name) => { setBusy(name); setError(""); const problem = await pressSpaceTime({ ...press, from: "space" }).catch((caught) => String(caught?.message || caught)); setBusy(""); setError(problem || ""); };
  return <article>
    <small>{now ? "The Earth is stopped" : "Time"}</small>
    {!now && <>
      <p>Stop the Earth, and only space moves on. It catches up when you go home.</p>
      <button type="button" className="oh-space-go" disabled={Boolean(busy)} onClick={() => void go({ what: "stop" }, "stop")}>Stop the Earth</button>
    </>}
    {now && <>
      <p>Since {daySaid(now.since)}. Today up here is {daySaid(date)}.</p>
      {now.short.slice(0, 2).map((one) => <button type="button" className="oh-win-row oh-runs-short" key={one.key} onClick={() => openSpace({ level: 2, star: one.stars[0], form: "short" })}><span>{shortSaid(one)}.</span><b aria-hidden="true">›</b></button>)}
      {now.up && now.skips.map((one, step) => <button type="button" className="oh-win-row" key={one.to} disabled={Boolean(busy)} onClick={() => void go({ what: "skip", step }, one.to)}><span>{lengthSaid(one)}</span><em>{busy === one.to ? "On the way there" : daySaid(one.to)}</em></button>)}
      {now.home && <button type="button" className="oh-space-go" disabled={Boolean(busy)} onClick={() => void go({ what: "home" }, "home")}>{now.home > date ? `Go home, there on ${daySaid(now.home)}` : "Go home"}</button>}
      <button type="button" className="oh-win-quiet" disabled={Boolean(busy)} onClick={() => void go({ what: "here" }, "here")}>{now.up ? "Start the Earth from here" : "Start the Earth again"}</button>
    </>}
    {!brief && now?.reports.length > 0 && <><small>Reports</small><Reports reports={now.reports} /></>}
    {error && <p role="alert" className="oh-space-no">{error}</p>}
  </article>;
}
