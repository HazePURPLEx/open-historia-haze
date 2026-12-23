/*! Open Historia — design a unit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a box where you can put what they are" (HazePURPLEx, 2026-12-23; docs/integration/units/plan.md and the picture he was shown,
// designer.webp, which this is built to match). What they are is his to write and is never read: the strengths he presses are what the war
// counts (runtime/units.js), and what each does is told as he presses it. Nothing is forbidden and nothing has to be shared out. They are
// made by runtime/unitsMade.js, with an Undo in the history of changes.
import React, { useMemo, useState } from "react";
import { fortuneOf } from "../../../runtime/character.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { CAN, GOOD, readyOn, soldiers, UNIT_KINDS, unitNamed, unitSays, unitTerms, WAYS } from "../../../runtime/units.js";
import { pounds, withUnitsMade } from "../../../runtime/unitsMade.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { UNIT_ICONS } from "../../PoliticalMap/unitIcons.js";
import "./units.css";

const count = (value) => Number(value || 0).toLocaleString("en-GB");
// As many as a counter on the map says it: 900, 4k, 1.2m.
const short = (value) => (value >= 1e6 ? `${Number((value / 1e6).toPrecision(2))}m` : value >= 1000 ? `${value >= 1e4 ? Math.round(value / 1000) : Number((value / 1000).toPrecision(2))}k` : String(value));
export const UnitBadge = ({ badge }) => <svg viewBox="0 0 512 512" aria-hidden="true"><path d={UNIT_ICONS[badge] || UNIT_ICONS.special} /></svg>;
// To pick from, as in the picture he was shown.
const BADGES = ["enhanced", "strong", "clone", "robot", "golem", "mask", "cyborg", "special", "helmet", "infantry", "armour", "air", "drone", "turret", "wolf", "lightning"];
const FIRST = "enhanced";
const begin = (kind) => ({ kind, badge: UNIT_KINDS[kind].badge, way: UNIT_KINDS[kind].way, good: { ...UNIT_KINDS[kind].good } });

// How they will look on the map, as the map draws them (PoliticalMap/counters.js).
function Preview({ unit, many }) {
  const name = unit.name.trim() || "Your unit";
  return <div className="oh-unit-map">
    <svg viewBox="0 0 554 448" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className="land" d="M0 0H554V448H0Z" />
      <path className="theirs" d="M374 0C368 42 368 78 378 124C392 190 398 232 384 292C376 330 394 356 412 380C430 404 430 428 420 448H554V0Z" />
      <path className="glow" d="M374 0C368 42 368 78 378 124C392 190 398 232 384 292C376 330 394 356 412 380C430 404 430 428 420 448" />
      <path className="front" d="M374 0C368 42 368 78 378 124C392 190 398 232 384 292C376 330 394 356 412 380C430 404 430 428 420 448" />
      <path className="edge" d="M286 0L300 92L368 150M0 368L134 394L408 370M134 394L120 448" />
    </svg>
    <div>
      <span>On the map</span>
      <b className="oh-unit-counter" data-no-translate><i><UnitBadge badge={unit.badge} /></i>{short(many)}</b>
      <span>Up close</span>
      <div className="oh-unit-card"><i><UnitBadge badge={unit.badge} /></i><div><b data-no-translate>{name}</b><em><span data-no-translate>{count(many)}</span> · <span>ready</span></em><u /></div></div>
    </div>
  </div>;
}

function Strength({ name, value, onPick }) {
  return <div className="oh-unit-good" role="radiogroup" aria-label={name}>
    <span>{name}</span>
    <div>{[1, 2, 3, 4, 5].map((step) => <button type="button" role="radio" key={step} aria-checked={value === step} data-on={step <= value || undefined} aria-label={`${step} of 5`} onClick={() => onPick(step)}><i /></button>)}</div>
  </div>;
}

export function UnitDesigner({ world, date, player, round, onDone }) {
  const [unit, setUnit] = useState(() => ({ name: "", what: "", can: [], own: "", ...begin(FIRST) })), [said, setSaid] = useState("1,000"), [adding, setAdding] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const many = Math.min(1e7, Number(said.replace(/\D/g, "")) || 0), terms = unitTerms(unit, many), says = useMemo(() => unitSays(unit), [unit]), ready = readyOn(unit, date);
  const holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < terms.price, taken = unitNamed(world?.hisUnits, unit.name);
  const set = (more) => setUnit((was) => ({ ...was, ...more }));
  const make = async () => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      let problem = "";
      await mutateWorldState((now) => { const done = withUnitsMade(now, player, unit, many, { date }); problem = done.problem || ""; return problem ? now : withRecordChange(now, done.world, { source: "You (Wars)", date, round, player }); });
      if (problem) setError(problem); else onDone();
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return <section className="ohc-screen oh-power oh-unit" role="dialog" aria-label="Design a unit">
    <header className="ohc-header"><h2>Design a unit</h2><button type="button" className="ohc-close oh-power-close" aria-label="Close" onClick={onDone}>✕</button></header>
    <form className="oh-unit-body" onSubmit={(event) => { event.preventDefault(); void make(); }}>
      <div className="oh-unit-side">
        <Preview unit={unit} many={many} />
        <div className="oh-unit-sums">
          <div><span>Each is worth</span><b data-no-translate>{soldiers(terms.each)}</b></div>
          <div><span>All together</span><b data-no-translate>{`${count(Math.round(terms.each * many))} soldiers`}</b></div>
          <div><span>To make them</span><b data-no-translate>{pounds(terms.price)}</b></div>
          <div><span>To keep them</span><b data-no-translate>{`${pounds(terms.keep)} a month`}</b></div>
          <div><span>Ready on</span><b data-no-translate>{formatGameDateReadable(ready, "D MMMM YYYY") || ready}</b></div>
          {says.length > 0 && <p data-no-translate>{says.join(" ")}</p>}
        </div>
        <div className="oh-unit-make">
          <button type="submit" disabled={busy || !unit.name.trim() || !many || poor || Boolean(taken)}>Make them</button>
          {taken ? <p>You have a unit with that name already. Give these another, or make more of it on the Wars page.</p> : poor ? <p><span>You have</span> <span data-no-translate>{pounds(holds)}</span>. <span>Write it as an Action, and they're yours whatever they cost.</span></p> : !unit.name.trim() ? <p>Give them a name first.</p> : null}
          {error && <p role="alert" className="oh-war-error" data-no-translate>{error}</p>}
        </div>
      </div>
      <div className="oh-unit-form">
        <label><span>Name</span><input value={unit.name} maxLength={80} placeholder="Titans" onChange={(event) => set({ name: event.target.value })} /></label>
        <label><span>What are they?</span><textarea value={unit.what} maxLength={400} rows={2} placeholder="Anything you like, in your own words" onChange={(event) => set({ what: event.target.value })} /></label>
        <div className="oh-unit-chips" role="group" aria-label="What are they?">{Object.entries(UNIT_KINDS).map(([key, one]) => <button type="button" key={key} aria-pressed={unit.kind === key} data-full="" onClick={() => set(begin(key))}>{one.label}</button>)}</div>
        <div><span className="oh-unit-title">Badge</span><div className="oh-unit-badges" role="radiogroup" aria-label="Badge">{BADGES.map((key, at) => <button type="button" role="radio" key={key} aria-checked={unit.badge === key} aria-label={`Badge ${at + 1}`} onClick={() => set({ badge: key })}><UnitBadge badge={key} /></button>)}</div></div>
        <div><span className="oh-unit-title">What they're good at</span><div className="oh-unit-goods">{Object.entries(GOOD).map(([key, name]) => <Strength key={key} name={name} value={unit.good[key]} onPick={(step) => set({ good: { ...unit.good, [key]: step } })} />)}</div></div>
        <div><span className="oh-unit-title">They can also</span><div className="oh-unit-chips" role="group" aria-label="They can also">
          {Object.entries(CAN).map(([key, name]) => <button type="button" key={key} aria-pressed={unit.can.includes(key)} onClick={() => set({ can: unit.can.includes(key) ? unit.can.filter((one) => one !== key) : [...unit.can, key] })}>{name}</button>)}
          <button type="button" aria-pressed={adding || Boolean(unit.own)} aria-expanded={adding} onClick={() => setAdding(!adding)}>Add your own</button>
        </div>{adding && <input className="oh-unit-own" aria-label="Add your own" value={unit.own} maxLength={160} placeholder="What else they can do. The story knows it; the war doesn't count it." onChange={(event) => set({ own: event.target.value })} />}</div>
        <div className="oh-unit-two">
          <label><span>How many</span><input inputMode="numeric" value={said} onChange={(event) => { const digits = event.target.value.replace(/\D/g, "").slice(0, 8); setSaid(digits ? count(Math.min(1e7, Number(digits))) : ""); }} /></label>
          <label><span>How you get them</span><select value={unit.way} onChange={(event) => set({ way: event.target.value })}>{Object.entries(WAYS).map(([key, one]) => <option key={key} value={key}>{one.label}</option>)}</select></label>
        </div>
      </div>
    </form>
  </section>;
}
