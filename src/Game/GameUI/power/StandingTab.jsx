/*! Open Historia — how he stands in a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One screen (docs/integration/politics-rework/plan.md, "The Power screen"): where he is on the climb and why; the ways to the top, one
// press each, of which one is open at a time (ways.js); and what is coming up. What is in each number, and what he has done there, are a
// press away.
import React, { useEffect, useRef, useState } from "react";
import { STEPS } from "../../../runtime/grip.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { withThe } from "../../../runtime/hisOffice.js";

const CLIMB = STEPS.slice(1);
const width = (value, at) => { const from = STEPS[at].at, to = STEPS[at + 1].at; return Math.max(0, Math.min(100, ((value - from) / (to - from)) * 100)); };

// How he stands, and why.
function Standing({ grip, done, names }) {
  const [more, setMore] = useState(false), roles = [grip.office, grip.seat].filter(Boolean), said = grip.rows.map((row) => ({ ...row, why: [...(row.above || []), ...row.why] })).filter((row) => row.why.length > 0);
  return <article className="ohc-card oh-win-wide oh-standing">
    {(said.length > 0 || done.length > 0) && <button type="button" className="oh-win-quiet" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Less" : "What's in it"}</button>}
    <h3><span>{grip.leads ? "You lead" : grip.title}</span>{grip.leads ? " " : <> <span>in</span> </>}<span data-no-translate>{withThe(names(grip.country))}</span></h3>
    <p><span>{grip.says}</span>{roles.length > 0 && <> <b data-no-translate>{roles.join(", ")}.</b></>}</p>
    <ol className="oh-power-climb" aria-label="The climb">
      {CLIMB.map((step, at) => <li key={step.title} data-now={grip.step === at + 1 ? "" : undefined}><i><b style={{ width: `${width(grip.value, at)}%` }} /></i><span>{step.title}</span></li>)}
    </ol>
    <dl className="oh-power-why">{grip.rows.map((row) => <div key={row.key}><dt>{row.name}</dt><dd data-no-translate>{row.got}<em>/{row.most}</em></dd></div>)}</dl>
    {more && <div className="oh-power-more">
      {said.map((row) => <div key={row.key} className="pol-line"><span>{row.name}</span><b data-no-translate>{row.why.slice(0, 4).join(", ")}</b></div>)}
      <div className="pol-line oh-power-sum"><span>Your grip, of 100</span><b data-no-translate>{grip.value}</b></div>
      {done.length > 0 && <><small>What you&apos;ve done here</small>{done.map((one, at) => <p key={at} data-no-translate><b>{one.date ? formatGameDateReadable(one.date, "D MMM") : ""}</b> {one.what}</p>)}</>}
    </div>}
  </article>;
}

export function StandingTab({ grip, coming, done, elsewhere, names, onPlace, onTab, ways, way, onWay, children = null }) {
  const there = elsewhere.filter((one) => one.foothold), panel = useRef(null);
  // (On a phone what he opens is under the four: it is brought up to where he can read it.)
  useEffect(() => { if (way) panel.current?.scrollIntoView({ block: "nearest" }); }, [way]);
  return <div className="oh-win-two">
    <Standing grip={grip} done={done} names={names} />
    <section className="oh-win-wide oh-ways" aria-label="Ways to the top">
      <small>Ways to the top</small>
      <div className="oh-ways-row">
        {ways.map((one) => <button type="button" key={one.key} aria-expanded={one.key === way} data-on={one.on ? "" : undefined} data-alert={one.alert ? "" : undefined} onClick={() => onWay(one.key === way ? "" : one.key)}>
          <b>{one.name}</b><span data-no-translate>{one.say}</span>
        </button>)}
      </div>
      {children && <div className="oh-ways-open" ref={panel}>{children}</div>}
    </section>
    {coming.length > 0 && <article className={`ohc-card${there.length ? "" : " oh-win-wide"}`}>
      <small>Coming up</small>
      {coming.map((one) => <button type="button" key={one.id} className="oh-win-row" onClick={() => onTab("votes")}>
        <span><b data-no-translate>{one.name}</b>{one.say && <em data-no-translate>{one.say}</em>}</span><b>{one.days === null ? <span data-no-translate>{one.when}</span> : one.days === 1 ? "Tomorrow" : `${one.days} days`}</b>
      </button>)}
    </article>}
    {there.length > 0 && <article className="ohc-card">
      <small>Everywhere else</small>
      {there.map((one) => <button type="button" key={one.country} className="oh-win-row" onClick={() => onPlace(one.country)}><span data-no-translate>{names(one.country)}</span><b>{one.title}</b></button>)}
    </article>}
  </div>;
}
