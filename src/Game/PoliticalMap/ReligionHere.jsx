/*! Open Historia — what he does for a religion, on the Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While the map is coloured by religion (runtime/religions/religions.js): one founded at the top of the map; on a place's card any religion there is begun
// there or given a place of worship; on a country's, what the followers of those he founded do for him: a side in a vote, a war, a call for peace.
import React, { useState } from "react";
import { Elsewhere } from "../GameUI/window/Elsewhere.jsx";
import { compareGameDates } from "../../runtime/gameDates.js";
import { channelsFor, withChannel } from "../../runtime/links/channels.js";
import { withFollowersSent, withRecognition } from "../../runtime/hisPart.js";
import { religionsOf, NAME_MOST, TEACHES_MOST } from "../../runtime/religions/kept.js";
import { COLOURS, NONE, OTHER } from "../../runtime/religions/names.js";
import { canCalm, comesAtFirst, fightersIn, followersOf, recognised, recognisesAt, religionBy, religionsIn, shareIn, withCallForPeace, withReligion, withReligionIn, withReligionSide, withWorship, worshipOf } from "../../runtime/religions/religions.js";
import { provincesOf } from "../../runtime/regions/provinces.js";
import { openVotes, yearsOff } from "../../runtime/votes.js";
import { leadsOf, liveWars, sideIn } from "../../runtime/wars.js";
import { useSaid } from "../GameUI/power/useSaid.js";

const count = (n) => Math.round(n).toLocaleString("en-GB"), MAP = "You (The map)";

// `at`: the place he has open, for where it begins.
export function FoundReligion({ world, at = "", date, player, round }) {
  const { busy, error, setError, write } = useSaid({ player, date, round, source: MAP }), [form, setForm] = useState(null), [done, setDone] = useState("");
  const set = (change) => setForm({ ...form, ...change });
  if (!form) return <><button type="button" className="oh-flat-watch" onClick={() => { setDone(""); setForm({ name: "", colour: COLOURS[religionsOf(world).founded.length % COLOURS.length], teaches: "", place: at }); }}>Found a religion</button>{done && <div className="oh-flat-founded" role="status" data-no-translate>{done}</div>}</>;
  const found = (event) => { event.preventDefault(); let note = ""; void write((now) => { const next = withReligion(now, form, { date }); note = next.note || ""; return next; }, () => { setForm(null); setDone(note); }); };
  return <form className="oh-flat-found" onSubmit={found} aria-label="Found a religion">
    <label><span>What it&apos;s called</span><input value={form.name} maxLength={NAME_MOST} onChange={(event) => set({ name: event.target.value })} /></label>
    <div role="group" aria-label="Its colour">{COLOURS.map((colour, index) => <button type="button" key={colour} aria-label={`Colour ${index + 1}`} aria-pressed={form.colour === colour} style={{ background: colour }} onClick={() => set({ colour })} />)}</div>
    <label><span>What it teaches</span><textarea rows={3} value={form.teaches} maxLength={TEACHES_MOST} onChange={(event) => set({ teaches: event.target.value })} /></label>
    <label><span>Where it begins</span><input list="oh-religion-places" value={form.place} onChange={(event) => set({ place: event.target.value })} /></label>
    <datalist id="oh-religion-places">{[...new Set(provincesOf(world).map((one) => one.name))].map((name) => <option key={name} value={name} />)}</datalist>
    <p><span data-no-translate>{count(comesAtFirst(world))}</span> <span>people follow it from the first day.</span></p>
    {error && <p role="alert">{error}</p>}
    <div><button type="submit" disabled={busy || !form.name.trim() || !form.place.trim()}>Found it</button><button type="button" onClick={() => { setError(""); setForm(null); }}>Cancel</button></div>
  </form>;
}

function InPlace({ world, id, date, write, busy }) {
  const all = religionsIn(world).filter(({ key }) => ![NONE, OTHER].includes(key)), [key, setKey] = useState(all[0].key), { cost, brings } = worshipOf(world, id, date), chosen = religionBy(world, key) ? key : all[0].key;
  return <>
    <select aria-label="Which religion" value={chosen} onChange={(event) => setKey(event.target.value)}>{all.map((one) => <option key={one.key} value={one.key} data-no-translate={one.own ? "" : undefined}>{one.name}</option>)}</select>
    <div role="group" aria-label="What to do for it">
      <button type="button" disabled={busy} onClick={() => write((now) => withReligionIn(now, { key: chosen, id }, { date }))}><span>Begin it here</span>, <span data-no-translate>+{count(comesAtFirst(world))}</span></button>
      <button type="button" disabled={busy} onClick={() => write((now, player) => withWorship(now, { key: chosen, id }, { date, player }))}><span>Build a place of worship</span>, <span data-no-translate>£{count(cost)}, +{count(brings)}</span></button>
    </div>
  </>;
}

function InCountry({ world, country, when, write, busy }) {
  const { date } = when, votes = openVotes(world, when).filter((vote) => vote.country === country && !yearsOff(vote, date) && (!vote.known || compareGameDates(vote.known, date) <= 0)), wars = liveWars(world).filter((war) => sideIn(war, country) >= 0);
  return religionsOf(world).founded.map(({ id: key }) => ({ ...religionBy(world, key), n: followersOf(world, key, { country }) })).filter(({ n }) => n > 0).map((one) => {
    const fighters = fightersIn(world, one.key, country);
    return <div key={one.key} className="oh-flat-faith">
      <p><b data-no-translate>{one.name}</b>: <span data-no-translate>{count(one.n)}</span> <span>followers here</span></p>
      {one.own.cult && (recognised(world, one.own, country) ? <p>Recognised as a religion here: its followers give more.</p> : <div role="group" aria-label="Recognition">
        <small><span>Still a cult to this country. It recognises it by itself at</span> <span data-no-translate>{recognisesAt(world, one.own, country)}%</span> <span>of its people. Now:</span> <span data-no-translate>{shareIn(world, one.key, country, date).toLocaleString("en-GB", { maximumFractionDigits: 2 })}%</span></small>
        <button type="button" disabled={busy} onClick={() => write((now, player) => withRecognition(now, { key: one.key, country }, { ...when, player }))}>Ask it to recognise it</button>
      </div>)}
      {channelsFor(world, { religion: one.key }, country, date).map((each) => <div role="group" key={each.id} aria-label="Your channels">
        <button type="button" disabled={busy || Boolean(each.off)} onClick={() => write((now) => withChannel(now, { religion: one.key, channel: each.id, country }, { date }))}><span>Let your channel speak for it</span>: <span data-no-translate>{each.name}, +{count(each.brings)}</span></button>{each.off && <small>{each.off}</small>}
      </div>)}
      {votes.map((vote) => <div role="group" key={vote.id} aria-label="Whom it comes out for"><small><span data-no-translate>{vote.name}</span>: <span>who does it come out for?</span></small>{vote.sides.filter((side) => !side.rest).map((side) => <button type="button" key={side.name} disabled={busy} data-no-translate onClick={() => write((now) => withReligionSide(now, { key: one.key, vote: vote.id, side: side.name }, { date, open: openVotes(now, when) }))}>{side.short || side.name}</button>)}</div>)}
      {wars.map((war) => { const send = fighters > 0, calm = canCalm(world, one.key, war, date); return (send || calm) && <div role="group" key={war.id} aria-label="In a war">
        <small data-no-translate>{war.title}</small>
        {send && leadsOf(war).map((beside) => <button type="button" key={beside} disabled={busy} onClick={() => write((now, player) => withFollowersSent(now, { key: one.key, war: war.id, country, beside }, { date, player }))}><span>Call</span> <span data-no-translate>{count(fighters)}</span> <span>to fight beside</span> <span data-no-translate>{beside}</span></button>)}
        {calm && <button type="button" disabled={busy} onClick={() => write((now) => withCallForPeace(now, { key: one.key, war: war.id }, { date }))}>Call for peace</button>}
      </div>; })}
    </div>;
  });
}

// `id`: a place; without it, all of `country`.
export function ReligionHere({ world, id = "", country, when, player, round }) {
  const { busy, error, write } = useSaid({ player, date: when.date, round, source: MAP }), [done, setDone] = useState("");
  const said = (change) => { setDone(""); let note = ""; void write((now) => { const next = change(now, player); note = next.note || ""; return next; }, () => setDone(note || "Done.")); };
  return <div className="oh-flat-spend">
    {id ? <InPlace {...{ world, id, date: when.date, busy }} write={said} /> : <><InCountry {...{ world, country, when, busy }} write={said} /><Elsewhere bare world={world} part="religions" country={country} date={when.date} player={player} /></>}
    {error ? <p role="alert">{error}</p> : done && <p role="status" data-no-translate>{done}</p>}
  </div>;
}
