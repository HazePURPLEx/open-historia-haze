/*! Open Historia — a cult of his that becomes a religion, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a cult can evolve to a relgion" (HazePURPLEx, 2026-12-28). Only ever by his press here (runtime/religions/religions.js withCultGrown).
import React, { useState } from "react";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { mapKnown, provincesOf } from "../../../runtime/regions/provinces.js";
import { NAME_MOST, TEACHES_MOST, religionsOf } from "../../../runtime/religions/kept.js";
import { COLOURS } from "../../../runtime/religions/names.js";
import { comesAtFirst, cultFollowed, followersOf, givesAMonth, ranksIn, recognised, religionNamed, withCultGrown } from "../../../runtime/religions/religions.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useSaid } from "../power/useSaid.js";
import { action, card, field, pill, soft } from "../window/kit.js";

const whole = (value) => value, dateOf = (game) => String(game?.gameDate ?? ""), roundOf = (game) => Number(game?.round) || 0, count = (n) => Math.round(n).toLocaleString("en-GB");
const number = { fontWeight: 400, textAlign: "right" };
const label = { ...soft, display: "grid", gap: "0.15rem" };
// The religion a cult of his became: how many of those who follow it are in each rank, what they give, and who recognises it.
function Grown({ world, one, date }) {
  const all = followersOf(world, one.id), ranks = ranksIn(world, one), lands = Object.keys(one.known).filter((country) => recognised(world, one, country)).sort();
  return <div style={{ ...card, display: "grid", flexBasis: "100%", gap: "0.35rem" }}>
    <div><b data-no-translate>{one.name}</b>: <span data-no-translate>{count(all)}</span> <span>followers</span></div>
    {ranks.length > 0 && <table aria-label="What each rank gives" style={{ borderCollapse: "collapse", fontVariantNumeric: "tabular-nums", width: "100%" }}>
      <thead><tr style={soft}><th scope="col" style={{ fontWeight: 400, textAlign: "left" }}>Rank</th><th scope="col" style={number}>Followers</th><th scope="col" style={number}>Each gives a month</th></tr></thead>
      <tbody>{[...ranks].reverse().map(({ rank, part, gives }) => <tr key={rank} data-no-translate><td>{rank}</td><td style={number}>{count(all * part)}</td><td style={number}>£{gives.toLocaleString("en-GB", { maximumFractionDigits: 2 })}</td></tr>)}</tbody>
    </table>}
    <div style={soft}><span>They give you</span> <span data-no-translate>£{count(givesAMonth(world, one.id, date))}</span> <span>a month. Where people earn less, each gives less.</span></div>
    <div style={soft}>{lands.length ? <><span>Recognised as a religion in:</span> <span data-no-translate>{lands.join(", ")}</span></> : <span>No country recognises it as a religion yet.</span>}</div>
  </div>;
}

export function CultGrows({ cult, player }) {
  const world = useRuntimeState("world", whole), date = useRuntimeState("game", dateOf) || "", round = useRuntimeState("game", roundOf) || 0;
  const { busy, error, setError, write } = useSaid({ player, date, round, source: "You (People)" }), [form, setForm] = useState(null);
  if (inSharedGame() || !mapKnown(world)) return null;
  const grown = religionsOf(world).founded.filter((one) => one.cult === cult.id);
  if (grown.length) return grown.map((one) => <Grown key={one.id} {...{ world, one, date }} />);
  const by = cultFollowed(cult), set = (change) => setForm({ ...form, ...change });
  if (!form) return religionNamed(world, cult.name) ? null : <button type="button" style={action()} onClick={() => setForm({ name: cult.name.slice(0, NAME_MOST), colour: COLOURS[religionsOf(world).founded.length % COLOURS.length], teaches: "", place: cult.followers?.starts?.[0]?.place || "" })}>Make it a religion</button>;
  const save = (event) => { event.preventDefault(); void write((now) => withCultGrown(now, { ...form, cult: cult.id }, { date }), () => setForm(null)); };
  return <form onSubmit={save} aria-label="Make it a religion" style={{ ...card, display: "grid", flexBasis: "100%", gap: "0.45rem" }}>
    <label style={label}><span>What it&apos;s called</span><input value={form.name} maxLength={NAME_MOST} onChange={(event) => set({ name: event.target.value })} style={field} data-no-translate /></label>
    <div role="group" aria-label="Its colour" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>{COLOURS.map((colour, index) => <button type="button" key={colour} aria-label={`Colour ${index + 1}`} aria-pressed={form.colour === colour} style={{ background: colour, border: `2px solid ${form.colour === colour ? "#f4f1ea" : "transparent"}`, borderRadius: "50%", cursor: "pointer", height: "30px", width: "30px" }} onClick={() => set({ colour })} />)}</div>
    <label style={label}><span>What it teaches</span><textarea rows={3} value={form.teaches} maxLength={TEACHES_MOST} onChange={(event) => set({ teaches: event.target.value })} style={{ ...field, resize: "vertical" }} data-no-translate /></label>
    {!by.length && <label style={label}><span>Where it begins</span><input list="oh-cult-places" value={form.place} onChange={(event) => set({ place: event.target.value })} style={field} /></label>}
    {!by.length && <datalist id="oh-cult-places">{[...new Set(provincesOf(world).map((one) => one.name))].map((name) => <option key={name} value={name} />)}</datalist>}
    <div style={soft}><span data-no-translate>{count(by.length ? by.reduce((sum, [, n]) => sum + n, 0) : comesAtFirst(world))}</span> <span>people follow it from the first day.</span> <span>The cult stays, with its members and ranks.</span> <span>A religion is on the map for all to see, and the AI is told of it.</span></div>
    {error && <p role="alert">{error}</p>}
    <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}><button type="button" style={pill(false)} onClick={() => { setError(""); setForm(null); }}>Cancel</button><button type="submit" style={pill(true)} disabled={busy || !form.name.trim() || (!by.length && !form.place.trim())}>Make it a religion</button></div>
  </form>;
}
