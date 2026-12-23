/*! Open Historia — an army of his own, on the Wars page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Your own army is the Warlord's path ... make it a side of its own" (docs/integration/war-rework/plan.md; HazePURPLEx said yes to it).
// Who he has, where they could go, and how it would stand, said before he sends them. It goes in the next time skip and the war decides
// the rest (runtime/hisPart.js `march`, runtime/wars.js `own`). He gives the word and never moves a unit.
import React, { useMemo, useState } from "react";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { armyName, canMarchOn, forcesOf, marchOdds, marchesOf, whoGoes, withoutMarch, withWarOrder } from "../../../runtime/hisPart.js";
import { withThe } from "../../../runtime/hisOffice.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { conditionWord } from "../../../runtime/warForces.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";

const count = (value) => Number(value || 0).toLocaleString("en-GB");
const about = (value) => count(value >= 1000 ? Number(value.toPrecision(2)) : value);

export function OwnArmy({ world, date, player, beats, round, names }) {
  const [open, setOpen] = useState(false), [country, setCountry] = useState(""), [who, setWho] = useState(""), [said, setSaid] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const forces = useMemo(() => forcesOf(world, { date }), [world, date]), free = forces.filter((one) => one.free > 0), waiting = marchesOf(world);
  const lands = useMemo(() => (open ? canMarchOn(world) : []), [open, world]);
  const going = useMemo(() => whoGoes(world, { name: who }, date).map((one) => ({ ...one, count: one.goes })), [world, who, date]), odds = useMemo(() => (country ? marchOdds(world, country, going) : null), [world, country, going]);
  const name = said ?? armyName(world, player);
  const write = async (change) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      let problem = "";
      await mutateWorldState((now) => { const done = change(now); problem = done.problem || ""; return done.world === now ? now : withRecordChange(now, done.world, { source: "You (Wars)", date, round, player }); });
      if (problem) setError(problem); else { setOpen(false); setCountry(""); }
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  if (!forces.length && !waiting.length) return null;
  const land = country ? withThe(names(country)) : "";
  return <article className="ohc-card oh-own-army">
    <div className="war-name"><b>Your own army</b></div>
    {forces.map((one) => <div className="pol-line" key={one.id}><span><b data-no-translate>{one.name}</b><em><span data-no-translate>{count(one.count)}</span> <span>{one.kind === "guards" ? "guards" : one.count === 1 ? "robot" : "robots"}</span></em></span><b>{one.free < one.count ? <span className="oh-power-badge">{one.free ? "some away" : "away"}</span> : <span className="oh-power-badge">{conditionWord(one.condition)}</span>}</b></div>)}
    {waiting.map((one) => <div className="pol-line" key={one.war}><span><b data-no-translate>{one.as}</b><em data-no-translate>{`goes into ${withThe(names(one.country))} on the next day: ${one.what.join(", ")}`}</em></span><b><button type="button" className="oh-power-quiet" disabled={busy} onClick={() => void write((now) => ({ world: withoutMarch(now, one.war) }))}>Call it off</button></b></div>)}
    {free.length > 0 && !open && <div className="oh-person-press"><button type="button" onClick={() => setOpen(true)}>Send it into a country</button></div>}
    {open && <form className="oh-war-form" onSubmit={(event) => { event.preventDefault(); if (country) void write((now) => withWarOrder(now, { do: "march", country, name: who, as: name }, { date, player, beats })); }}>
      <select aria-label="Which country" value={country} onChange={(event) => setCountry(event.target.value)}><option value="">Which country?</option>{lands.map((one) => <option key={one} value={one} data-no-translate="">{names(one)}</option>)}</select>
      {free.length > 1 && <select aria-label="Who goes" value={who} onChange={(event) => setWho(event.target.value)}><option value="">Everybody you have</option>{free.map((one) => <option key={one.id} value={one.name}>{`${one.name} (${count(one.free)})`}</option>)}</select>}
      <input aria-label="What your army is called" value={name} maxLength={80} onChange={(event) => setSaid(event.target.value)} />
      {odds && <p className="oh-march-odds">
        <span>Yours are worth about</span> <b data-no-translate>{about(odds.yours)}</b> <span>soldiers.</span> <span data-no-translate>{names(country)}</span> <span>at home is worth about</span> <b data-no-translate>{about(odds.theirs)}</b>.{" "}
        {odds.friends.length > 0 && <><b data-no-translate>{odds.friends.length}</b> <span>{odds.friends.length === 1 ? "friend would come to its help, and together they're worth about" : "friends would come to its help, and together they're worth about"}</span> <b data-no-translate>{about(odds.all)}</b>.{" "}</>}
        <span className={odds.friends.length ? (odds.enoughForAll ? "is-good" : "is-bad") : odds.enough ? "is-good" : "is-bad"}>{odds.friends.length ? (odds.enoughForAll ? "You're stronger than all of them." : odds.enough ? "You'd take ground, until its friends get there." : "You're not strong enough yet.") : odds.enough ? "You're strong enough to take ground." : "You're not strong enough yet."}</span>
      </p>}
      <div className="oh-person-press"><button type="submit" disabled={busy || !country || !going.length || !name.trim()}>{country ? <><span>Go into</span> <span data-no-translate>{land}</span></> : "Send them in"}</button><button type="button" className="oh-power-quiet" onClick={() => setOpen(false)}>Not now</button></div>
      <p>What they take, they hold. A country they take does what you say. They wear out as they fight, and come home before they break: none is lost.</p>
    </form>}
    {error && <p role="alert" className="oh-war-error" data-no-translate>{error}</p>}
  </article>;
}
