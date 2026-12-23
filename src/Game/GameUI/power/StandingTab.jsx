/*! Open Historia — how he stands in a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where he is on the climb and why, what is coming up, what he has done, and how he stands everywhere else
// (docs/integration/politics-rework/plan.md, "The Power screen"). Words first; the number is a press away.
import React, { useState } from "react";
import { STEPS } from "../../../runtime/grip.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { withThe } from "../../../runtime/hisOffice.js";

const CLIMB = STEPS.slice(1);
const width = (value, at) => { const from = STEPS[at].at, to = STEPS[at + 1].at; return Math.max(0, Math.min(100, ((value - from) / (to - from)) * 100)); };

export function StandingTab({ grip, coming, done, elsewhere, names, onPlace, onTab, children = null }) {
  const [why, setWhy] = useState(false);
  return <div className="oh-power-two">
    <article className="ohc-card oh-power-wide">
      <h3><span>{grip.leads ? "You lead" : grip.title}</span>{grip.leads ? " " : <> <span>in</span> </>}<span data-no-translate>{withThe(names(grip.country))}</span></h3>
      <p>{grip.office && !grip.leads ? <><span>You hold an office here:</span> <span data-no-translate>{grip.office}</span>. </> : null}<span>{grip.says}</span></p>
      <ol className="oh-power-climb" aria-label="The climb">
        {CLIMB.map((step, at) => <li key={step.title} data-now={grip.step === at + 1 ? "" : undefined}><i><b style={{ width: `${width(grip.value, at)}%` }} /></i><span>{step.title}</span></li>)}
      </ol>
    </article>
    <article className="ohc-card">
      <small>Why</small>
      {grip.rows.map((row) => <div key={row.key} className="pol-line"><span>{row.name}{why && row.why.length > 0 && <em data-no-translate>{row.why.slice(0, 4).join(", ")}</em>}</span><b data-no-translate>{row.got} <span>of</span> {row.most}</b></div>)}
      {grip.office && <div className="pol-line"><span>Your office</span><b data-no-translate>{grip.office}</b></div>}
      {grip.seat && <div className="pol-line"><span>Your seat</span><b data-no-translate>{grip.seat}</b></div>}
      <div className="pol-line oh-power-sum"><span>Your grip</span><b data-no-translate>{grip.value}</b></div>
      {grip.rows.some((row) => row.why.length > 0) && <button type="button" className="oh-power-quiet" aria-expanded={why} onClick={() => setWhy(!why)}>{why ? "Less" : "What's in it"}</button>}
    </article>
    {children}
    {coming.length > 0 && <article className="ohc-card">
      <small>Coming up</small>
      {coming.map((one) => <button type="button" key={one.id} className="oh-power-row" onClick={() => onTab("votes")}>
        <span><b data-no-translate>{one.name}</b>{one.say && <em data-no-translate>{one.say}</em>}</span><b>{one.days === null ? <span data-no-translate>{one.when}</span> : one.days === 1 ? "Tomorrow" : `${one.days} days`}</b>
      </button>)}
    </article>}
    {done.length > 0 && <article className="ohc-card">
      <small>What you've done here</small>
      {done.map((one, at) => <p key={at} data-no-translate><b>{one.date ? formatGameDateReadable(one.date, "D MMM") : ""}</b> {one.what}</p>)}
    </article>}
    {elsewhere.length > 0 && <article className="ohc-card">
      <small>Everywhere else</small>
      {elsewhere.map((one) => <button type="button" key={one.country} className="oh-power-row" onClick={() => onPlace(one.country)}><span data-no-translate>{names(one.country)}</span><b>{one.title}</b></button>)}
    </article>}
  </div>;
}
