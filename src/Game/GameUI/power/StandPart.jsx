/*! Open Historia — standing for something, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A seat, a party, Number 10 (docs/integration/the-map/README.md, step 6): what he holds, what he is standing for, and what he could stand
// for, or put somebody of his up for. Each press is a line of his own, the same his Advisor would write for him (runtime/races.js
// withStand), with its Undo in the history of changes. Nothing is sent to the AI by it.
import React, { useState } from "react";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { getPoliticalProfile } from "../../../runtime/politicalActors.js";
import { hisSeats, ladderOf, raceFor, seatsOf, withStand } from "../../../runtime/races.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { citiesIn, mapKnown, provincesOf } from "../../../runtime/regions/provinces.js";
import { openVotes, sharesOf } from "../../../runtime/votes.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";

const TOWNS = 6, NEW = "new";
const weeks = (days) => (days > 120 ? "" : days <= 1 ? "Tomorrow" : days < 14 ? `In ${days} days` : `In ${Math.round(days / 7)} weeks`);
const percent = (share) => share.toFixed(1);

// The party he leads there, which he stands for unless he says otherwise.
const ledBy = (world, place) => hisSeats(world, place).find((seat) => seat.kind === "party")?.party || "none";

export function StandPart({ world, place, when, player, round, leads, mine, wanted }) {
  const { date } = when;
  const [form, setForm] = useState(() => (wanted ? { kind: "parliament", in: wanted, party: ledBy(world, place) } : null)), [calling, setCalling] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const ladder = ladderOf(world, place, { date }), held = seatsOf(world).filter((seat) => seat.country === place), running = openVotes(world, when).filter((vote) => vote.country === place && vote.race?.who);
  if (!ladder.length && !held.length) return null;
  const parties = (getPoliticalProfile(world, place)?.parties || []).filter((party) => party.support?.percent > 0), own = held.find((seat) => seat.him && seat.kind === "party");
  const say = async (row) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      let problem = "";
      await mutateWorldState((now) => {
        const done = withStand(now, { country: place, ...row }, when);
        problem = done.problem || "";
        return done.world === now ? now : withRecordChange(now, done.world, { source: "You (Power)", date, round, player });
      });
      if (problem) setError(problem); else { setForm(null); setCalling(false); }
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  const row = form && { for: form.kind, country: place, in: form.in || "", party: form.party === NEW ? form.name || "" : form.party || "", who: form.who || "" };
  const ready = row && !(form.party === NEW && !row.party.trim()), tried = ready ? raceFor(world, row, when) : null, race = tried?.race, set = (change) => setForm({ ...form, ...change });
  const places = form && ["council", "parliament"].includes(form.kind) && mapKnown(world) ? provincesOf(world).filter((one) => one.country === place).flatMap((one) => [one.name, ...citiesIn(one.id).slice(0, TOWNS).map((city) => city.name)]) : [];
  const next = ladder.find((one) => one.kind === "country");
  return <article className="ohc-card oh-stand">
    <small>Stand for something</small>
    {held.map((seat) => <div className="pol-line" key={seat.id}><span><b data-no-translate>{seat.title}</b><em>{!seat.him && <span data-no-translate>{seat.who}</span>}{seat.since && <> <span>since</span> <span data-no-translate>{formatGameDateReadable(seat.since)}</span></>}</em></span>
      <b><button type="button" className="oh-power-quiet" disabled={busy} onClick={() => void say({ do: "resign", for: seat.kind, party: seat.kind === "party" ? seat.party : "", ...(seat.him ? {} : { who: seat.who }) })}>Give it up</button></b></div>)}
    {running.map((vote) => <div className="pol-line" key={vote.id}><span><b data-no-translate>{vote.race.title}</b><em data-no-translate>{sharesOf(vote, world).slice(0, 3).map((side) => `${vote.sides.find((one) => one.name === side.name)?.short || side.name} ${percent(side.share)}`).join(", ")}</em></span>
      <b><span data-no-translate>{formatGameDateReadable(vote.date, "D MMM")}</span> <button type="button" className="oh-power-quiet" disabled={busy} onClick={() => void say({ do: "withdraw", for: vote.race.kind, ...(vote.race.him ? {} : { who: vote.race.who }) })}>Step down</button></b></div>)}
    {ladder.map((one) => {
      const leadsIt = one.kind === "country" && !one.president && own, opens = one.kind === "country" && !one.president ? "party" : one.kind, on = form?.rung === one.kind || (!form?.rung && form?.kind === one.kind);
      const about = one.kind === "council" ? "A seat on a town's council" : one.kind === "parliament" ? "One place sends you there" : one.kind === "party" ? "Its own people choose" : one.president ? "The whole country votes" : own ? "You lead your party into it" : "Lead a party into the general election";
      return <React.Fragment key={one.kind}>
        <button type="button" className="oh-power-row" aria-expanded={leadsIt ? undefined : on} disabled={Boolean(leadsIt)} onClick={() => { setError(""); setForm(on ? null : { rung: one.kind, kind: opens, party: opens === "party" ? "" : ledBy(world, place) }); }}>
          <span><b>{one.name}</b><em>{about}</em></span><b>{one.date ? <span data-no-translate>{formatGameDateReadable(one.date)}</span> : weeks(one.days)}</b>
        </button>
        {on && !leadsIt && <form className="oh-war-form" onSubmit={(event) => { event.preventDefault(); if (race) void say(row); }}>
          <div className="oh-stand-ask">
            {["council", "parliament"].includes(form.kind) && <label><span>Where</span><input value={form.in || ""} list="oh-stand-places" onChange={(event) => set({ in: event.target.value })} placeholder={race?.town || ""} /><datalist id="oh-stand-places">{[...new Set(places)].map((name) => <option key={name} value={name} />)}</datalist></label>}
            <label><span>Party</span><select value={form.party || ""} onChange={(event) => set({ party: event.target.value })}>
              {form.kind === "party" ? <option value="">Choose one</option> : <option value="none">On your own</option>}{parties.map((party) => <option key={party.id} value={party.name} data-no-translate="">{party.name}</option>)}{form.kind === "party" && <option value={NEW}>A new one of my own</option>}
            </select></label>
            {form.party === NEW && <label><span>Its name</span><input value={form.name || ""} maxLength={60} onChange={(event) => set({ name: event.target.value })} /></label>}
            {mine.length > 0 && <label><span>Who</span><select value={form.who || ""} onChange={(event) => set({ who: event.target.value })}><option value="">You</option>{mine.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
          </div>
          {race && !race.own && <p><span>It would begin like this:</span> <b data-no-translate>{race.sides.filter((side) => !side.rest).map((side) => `${side.short || side.name} ${percent(side.start)}`).join(", ")}</b></p>}
          {race?.own && <p>It&apos;s yours from today.</p>}
          {tried?.problem && (form.kind !== "party" || form.party) && <p>{tried.problem}</p>}
          <button type="submit" disabled={busy || !race}>{race?.own ? "Found it" : race ? `Stand. The vote is on ${formatGameDateReadable(race.date)}` : "Stand"}</button>
        </form>}
      </React.Fragment>;
    })}
    {leads && next && <div className="oh-person-press">{calling
      ? <><button type="button" data-strong="" disabled={busy} onClick={() => void say({ do: "call" })}>Yes, in six weeks</button><button type="button" onClick={() => setCalling(false)}>Cancel</button></>
      : <button type="button" onClick={() => setCalling(true)}>Call the election early</button>}</div>}
    {error && <p className="oh-war-error" role="alert">{error}</p>}
    <p>Time stops on the day. What you do before it moves the vote.</p>
  </article>;
}
