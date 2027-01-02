/*! Open Historia — his movements, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An idea of his that grows (runtime/movements.js; docs/integration/the-map/README.md, step 10): how many are behind it here, where it is
// strongest, and what it can do: begin somewhere else, become a party, take a side in a vote. It only ever starts because he starts it.
import React, { useState } from "react";
import { compareGameDates } from "../../../runtime/gameDates.js";
import { behindIt, movementsOf, sideTaken, withMovementIn, withMovementSide } from "../../../runtime/movements.js";
import { channelsFor, withChannel } from "../../../runtime/links/channels.js";
import { elects, withStand } from "../../../runtime/races.js";
import { citiesIn, mapKnown, provincesOf } from "../../../runtime/regions/provinces.js";
import { openVotes, yearsOff } from "../../../runtime/votes.js";
import { useSaid } from "./useSaid.js";

const TOWNS = 6;
const count = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : n.toLocaleString("en-GB"));
const WORD = Object.freeze({ founded: "Just begun", growing: "Growing", national: "Known everywhere", party: "A party", "in government": "In government", banned: "Banned", split: "Split", faded: "Faded" });

function Places({ world, place }) {
  const names = mapKnown(world) ? provincesOf(world).filter((one) => one.country === place).flatMap((one) => [one.name, ...citiesIn(one.id).slice(0, TOWNS).map((city) => city.name)]) : [];
  return <datalist id="oh-movement-places">{[...new Set(names)].map((name) => <option key={name} value={name} />)}</datalist>;
}

export function MovementPart({ world, place, when, player, round }) {
  const { date } = when, { busy, error, write } = useSaid({ player, date, round });
  const [form, setForm] = useState(null);
  const mine = movementsOf(world), set = (change) => setForm({ ...form, ...change });
  if (!mapKnown(world)) return null;
  const votes = openVotes(world, when).filter((vote) => vote.country === place && !vote.race?.who && !yearsOff(vote, date) && (!vote.known || compareGameDates(vote.known, date) <= 0));
  const begin = (event) => { event.preventDefault(); void write((now) => withMovementIn(now, form, { date }), () => setForm(null)); };
  return <article className="ohc-card oh-stand">
    <small>Your movements</small>
    {!mine.length && <p>An idea of yours that grows by itself once you begin it: people first, then votes, then seats.</p>}
    {mine.map((one) => {
      const { n, share } = behindIt(world, one, place, date), here = one.countries.find((each) => each.name === place), best = here && Object.entries(one.backers?.by || {}).filter(([id]) => id.startsWith(`${place}|`)).sort((a, b) => b[1] - a[1])[0];
      const party = here && ["party", "in government"].includes(here.strength), free = here ? votes.filter((vote) => !sideTaken(one, vote)) : [];
      return <div className="oh-movement" key={one.name}>
        <div className="pol-line"><span><b data-no-translate>{one.name}</b><em>{WORD[one.status]}</em></span><b>{here ? <><span data-no-translate>{count(n)}</span> <span>behind it</span></> : "Not here yet"}</b></div>
        {here && <p>{share >= 0.001 && <><span data-no-translate>{(share * 100).toFixed(1)}%</span> <span>of the country.</span> </>}{best && <><span>Strongest in</span> <span data-no-translate>{best[0].split("|")[1]}</span>.</>}</p>}
        <div className="oh-person-press">
          <button type="button" aria-expanded={form?.name === one.name} onClick={() => setForm(form?.name === one.name ? null : { name: one.name, place: "" })}>{here ? "Begin somewhere else" : "Begin it here"}</button>
          {here && !party && elects(world, place) && <button type="button" disabled={busy} onClick={() => void write((now) => withStand(now, { for: "party", party: one.name, country: place }, when))}>Make it a party</button>}
        </div>
        {form?.name === one.name && <form className="oh-war-form" onSubmit={begin}><label><span>Where</span><input list="oh-movement-places" value={form.place} onChange={(event) => set({ place: event.target.value })} /></label><Places world={world} place={place} /><button type="submit" disabled={busy || !form.place.trim()}>Begin</button></form>}
        {here && channelsFor(world, { movement: one.name }, place, date).map((each) => <div className="oh-person-press" style={{ alignItems: "center" }} key={each.id}><button type="button" disabled={busy || Boolean(each.off)} onClick={() => void write((now) => withChannel(now, { movement: one.name, channel: each.id, country: place }, { date }))}><span>Let your channel speak for it</span>: <span data-no-translate>{each.name}, +{count(each.brings)}</span></button>{each.off && <em>{each.off}</em>}</div>)}
        {free.map((vote) => <div className="oh-movement-side" key={vote.id}><span><span data-no-translate>{vote.name}</span>: <span>who does it come out for?</span></span>
          <div className="oh-person-press">{vote.sides.filter((side) => !side.rest).map((side) => <button type="button" key={side.name} disabled={busy} data-no-translate onClick={() => void write((now) => withMovementSide(now, { name: one.name, vote: vote.id, side: side.name }, { date, open: openVotes(now, when) }))}>{side.short || side.name}</button>)}</div></div>)}
      </div>;
    })}
    {form?.fresh ? <form className="oh-war-form" onSubmit={begin}>
      <div className="oh-stand-ask">
        <label><span>What it&apos;s called</span><input value={form.called || ""} maxLength={60} onChange={(event) => set({ called: event.target.value, name: event.target.value })} /></label>
        <label><span>Where it begins</span><input list="oh-movement-places" value={form.place || ""} onChange={(event) => set({ place: event.target.value })} placeholder="Your own town" /></label><Places world={world} place={place} />
      </div>
      <label><span>What it stands for</span><textarea rows={2} value={form.creed || ""} maxLength={160} onChange={(event) => set({ creed: event.target.value })} placeholder="Work for everyone, and honest books" /></label>
      <div className="oh-person-press"><button type="submit" data-strong="" disabled={busy || !(form.called || "").trim()}>Begin</button><button type="button" onClick={() => setForm(null)}>Cancel</button></div>
    </form> : <div className="oh-person-press"><button type="button" onClick={() => setForm({ fresh: true, name: "" })}>Start a movement</button></div>}
    {error && <p className="oh-war-error" role="alert">{error}</p>}
    {mine.length > 0 && <p>A rally, a speech or a good deed in its name wins it more. Tell your Advisor.</p>}
  </article>;
}
