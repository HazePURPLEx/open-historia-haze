/*! Open Historia — an army of his own, on the Wars page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Your own army is the Warlord's path ... make it a side of its own" (docs/integration/war-rework/plan.md; HazePURPLEx said yes to it).
// Who he has, where they could go, and how it would stand, said before he sends them. It goes in the next time skip and the war decides
// the rest (runtime/hisPart.js `march`, runtime/wars.js `own`). He gives the word and never moves a unit.
import React, { useMemo, useState } from "react";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { armyName, awayOf, canMarchOn, forcesOf, marchOdds, marchesOf, whoGoes, withoutMarch, withWarOrder } from "../../../runtime/hisPart.js";
import { withThe } from "../../../runtime/hisOffice.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { comingOf, keepPart, normalizeUnits, readyOf, soldiers, unitTerms } from "../../../runtime/units.js";
import { pounds, withUnitsGone, withUnitsMade } from "../../../runtime/unitsMade.js";
import { conditionWord } from "../../../runtime/warForces.js";
import { landsHeld } from "../../../runtime/wars.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { normalizeFormations, SHAPES } from "../../../runtime/formations.js";
import { Formations } from "./Formations.jsx";
import { UnitBadge } from "./UnitBadge.jsx";
import { FromResearch } from "../../Space/WorthNow.jsx";

const count = (value) => Number(value || 0).toLocaleString("en-GB");
const about = (value) => count(value >= 1000 ? Number(value.toPrecision(2)) : value);

// One he designed: how many there are and are coming; and, opened, more of the same or none of them.
function Unit({ unit, world, date, force, busy, write, player }) {
  const [more, setMore] = useState(null), ready = readyOf(unit, date), coming = comingOf(unit, date), many = Number(String(more || "").replace(/\D/g, "")) || 0, away = awayOf(world, unit.name);
  return <div>
    <div className="pol-line oh-army-line">
      <span><i className="oh-army-badge"><UnitBadge badge={unit.badge} /></i><span><b data-no-translate>{unit.name}</b><em data-no-translate>{[ready ? `${count(ready)}, each worth ${soldiers(unitTerms(unit).each).replace("ordinary ", "")}` : "", ...coming.map((lot) => `${count(lot.count)} ready on ${formatGameDateReadable(lot.ready, "D MMMM") || lot.ready}`)].filter(Boolean).join(" · ")}</em></span></span>
      <b><button type="button" className="oh-win-quiet" aria-expanded={more !== null} onClick={() => setMore(more === null ? "1,000" : null)}>Make more</button>{force && <span className="oh-win-badge">{force.free < force.count ? (force.free ? "some away" : "away") : conditionWord(force.condition)}</span>}</b>
    </div>
    {more !== null && <form className="oh-war-form" onSubmit={(event) => { event.preventDefault(); void write((now) => withUnitsMade(now, player, unit, many, { date })).then((made) => made && setMore(null)); }}>
      <input aria-label="How many" inputMode="numeric" value={more} onChange={(event) => { const digits = event.target.value.replace(/\D/g, "").slice(0, 8); setMore(digits ? count(Number(digits)) : ""); }} />
      <p><span data-no-translate>{pounds(unitTerms(unit, many).price)}</span> <span>to make, and</span> <span data-no-translate>{pounds(unitTerms(unit, many).keep * keepPart(world))}</span> <span>a month to keep.</span></p>
      <div className="oh-person-press"><button type="submit" disabled={busy || !many}>Make them</button>{ready > away && <button type="button" className="oh-win-quiet" disabled={busy} onClick={() => void write((now) => withUnitsGone(now, unit.name, "", { away: awayOf(now, unit.name) }))}><span>Let all</span> <span data-no-translate>{count(ready - away)}</span> <span>go</span></button>}</div>
    </form>}
  </div>;
}

export function OwnArmy({ world, date, player, beats, round, names, onDesign }) {
  const [open, setOpen] = useState(false), [country, setCountry] = useState(""), [who, setWho] = useState(""), [said, setSaid] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const forces = useMemo(() => forcesOf(world, { date }), [world, date]), free = forces.filter((one) => one.free > 0), waiting = marchesOf(world), holds = useMemo(() => landsHeld(world), [world]);
  const lands = useMemo(() => (open ? canMarchOn(world) : []), [open, world]);
  const going = useMemo(() => whoGoes(world, { name: who }, date).map((one) => ({ ...one, count: one.goes })), [world, who, date]), odds = useMemo(() => (country ? marchOdds(world, country, going) : null), [world, country, going]);
  const formations = normalizeFormations(world?.hisFormations).filter((one) => whoGoes(world, { name: one.name }, date).length > 0), chosen = formations.find((one) => one.name === who), name = said ?? armyName(world, player), units = normalizeUnits(world?.hisUnits), others = forces.filter((one) => one.kind !== "units");
  const write = async (change) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      let problem = "";
      await mutateWorldState((now) => { const done = change(now, { date, player, beats }); problem = done.problem || ""; return done.world === now ? now : withRecordChange(now, done.world, { source: "You (Wars)", date, round, player }); });
      if (problem) setError(problem); else { setOpen(false); setCountry(""); return true; }
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
    return false;
  };
  const land = country ? withThe(names(country)) : "";
  return <article className="ohc-card oh-own-army">
    <div className="war-name"><b>Your own army</b></div>
    <FromResearch of={["soldiers", "holding", "guardsHold", "robots", "recovery", "lasting"]} />
    {!forces.length && !units.length && <p>Nobody yet. Design a unit of your own: people, clones, robots, anything. Robots from your Workshop and the guards of a security firm can go too.</p>}
    {others.map((one) => <div className="pol-line oh-army-line" key={one.id}><span><i className="oh-army-badge"><UnitBadge badge={one.badge} /></i><span><b data-no-translate>{one.name}</b><em><span data-no-translate>{count(one.count)}</span> <span>{one.kind === "guards" ? "guards" : one.count === 1 ? "robot" : "robots"}</span></em></span></span><b>{one.free < one.count ? <span className="oh-win-badge">{one.free ? "some away" : "away"}</span> : <span className="oh-win-badge">{conditionWord(one.condition)}</span>}</b></div>)}
    {units.map((unit) => <Unit key={unit.id} unit={unit} world={world} date={date} player={player} force={forces.find((one) => one.id === unit.id)} busy={busy} write={write} />)}
    {!open && <Formations world={world} forces={forces} busy={busy} write={write} />}
    {waiting.map((one) => <div className="pol-line" key={one.war}><span><b data-no-translate>{one.as}</b><em data-no-translate>{`goes into ${withThe(names(one.country))} on the next day: ${one.what.join(", ")}`}</em></span><b><button type="button" className="oh-win-quiet" disabled={busy} onClick={() => void write((now) => ({ world: withoutMarch(now, one.war) }))}>Call it off</button></b></div>)}
    {holds.map((one) => <div className="pol-line" key={`${one.army}|${one.country}`}><span><b data-no-translate>{names(one.country)}</b><em data-no-translate>{`${one.army} holds ${one.held >= one.of ? "all of it" : `${one.held} of its ${one.of} regions`}`}</em></span><b><span className="oh-win-badge">{one.yours ? "yours" : "in part"}</span></b></div>)}
    {!open && <div className="oh-person-press"><button type="button" data-strong={units.length ? undefined : ""} onClick={onDesign}>Design a unit</button>{free.length > 0 && <button type="button" onClick={() => setOpen(true)}>Send it into a country</button>}</div>}
    {open && <form className="oh-war-form" onSubmit={(event) => { event.preventDefault(); if (country) void write((now) => withWarOrder(now, { do: "march", country, name: who, as: name }, { date, player, beats })); }}>
      <select aria-label="Which country" value={country} onChange={(event) => setCountry(event.target.value)}><option value="">Which country?</option>{lands.map((one) => <option key={one} value={one} data-no-translate="">{names(one)}</option>)}</select>
      {free.length + formations.length > 1 && <select aria-label="Who goes" value={who} onChange={(event) => setWho(event.target.value)}><option value="">Everybody you have</option>{formations.map((one) => <option key={one.id} value={one.name}>{one.name}</option>)}{free.map((one) => <option key={one.id} value={one.name}>{`${one.name} (${count(one.free)})`}</option>)}</select>}
      <input aria-label="What your army is called" value={name} maxLength={80} onChange={(event) => setSaid(event.target.value)} />
      {odds && <p className="oh-march-odds">
        <span>Yours are worth about</span> <b data-no-translate>{about(odds.yours)}</b> <span>soldiers.</span> <span data-no-translate>{names(country)}</span> <span>at home is worth about</span> <b data-no-translate>{about(odds.theirs)}</b>.{" "}
        {odds.friends.length > 0 && <><b data-no-translate>{odds.friends.length}</b> <span>{odds.friends.length === 1 ? "friend would come to its help, and together they're worth about" : "friends would come to its help, and together they're worth about"}</span> <b data-no-translate>{about(odds.all)}</b>.{" "}</>}
        <span className={odds.friends.length ? (odds.enoughForAll ? "is-good" : "is-bad") : odds.enough ? "is-good" : "is-bad"}>{odds.friends.length ? (odds.enoughForAll ? "You're stronger than all of them." : odds.enough ? "You'd take ground, until its friends get there." : "You're not strong enough yet.") : odds.enough ? "You're strong enough to take ground." : "You're not strong enough yet."}</span>
        {chosen && <>{" "}<b data-no-translate>{chosen.name}</b>: <span>{SHAPES[chosen.shape].says}</span></>}
        {odds.friends.length > 0 && odds.later > 0 && <>{" "}<span>Nobody will find yours at first, so its friends come</span> <b data-no-translate>{odds.later}</b> <span>{odds.later === 1 ? "day later." : "days later."}</span></>}
      </p>}
      <div className="oh-person-press"><button type="submit" disabled={busy || !country || !going.length || !name.trim()}>{country ? <><span>Go into</span> <span data-no-translate>{land}</span></> : "Send them in"}</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Not now</button></div>
      <p>What they take, they hold. A country they take does what you say. They wear out as they fight, and come home before they break: none is lost.</p>
    </form>}
    {error && <p role="alert" className="oh-war-error" data-no-translate>{error}</p>}
  </article>;
}
