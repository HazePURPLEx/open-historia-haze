/*! Open Historia — what he knows about a country's people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The secrets its cameras and phones have brought him (runtime/net/secrets.js): each is used on somebody in power there, who owes him from then on, or sold.
import React, { useMemo, useState } from "react";
import { getActiveWorldDirection } from "../../runtime/gameFeatures.js";
import { daySaid } from "../../runtime/net/kept.js";
import { SECRETS } from "../../runtime/net/numbers.js";
import { priceSaid } from "../../runtime/net/network.js";
import { canOwe, secretsHere, withSecretSold, withSecretUsed } from "../../runtime/net/secrets.js";

const FIRST = 6, beatsNow = () => getActiveWorldDirection()?.scriptedEvents || [];
// Under the button of a siphon that brings them: when the next one comes.
export function NextSecret({ net: { world, date }, country }) {
  const { next } = useMemo(() => secretsHere(world, country, date), [world, country, date]);
  return next ? <p className="oh-net-told">The next one comes on {daySaid(next, date)}.</p> : null;
}
export function Secrets({ net, country, names }) {
  const { world, date, player, busy, write } = net, [all, setAll] = useState(false), price = priceSaid(world, SECRETS.price);
  const { count, over, people } = useMemo(() => { const here = secretsHere(world, country, date); return { ...here, people: here.count ? canOwe(world, country, { date, player, beats: beatsNow() }) : [] }; }, [world, country, date, player]);
  if (!count && !over.length) return null;
  const shown = all ? people : people.slice(0, FIRST);
  return <section className="oh-net-secrets">
    <h3>Secrets <em>{count}</em></h3>
    {count > 0 && <>
      <p>Use one on somebody in power, and they owe you a favour.</p>
      <div>{shown.map((one) => <button type="button" key={one.id} disabled={busy} onClick={() => void write((was, when) => withSecretUsed(was, { country, person: one.id }, { ...when, beats: beatsNow() }))}><b data-no-translate>{one.name}</b><small>{one.role}</small></button>)}</div>
      <footer>
        {people.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${people.length}`}</button>}
        <button type="button" disabled={busy} onClick={() => void write((was, when) => withSecretSold(was, { country, names }, when))}>Sell one for {price}</button>
      </footer>
    </>}
    {over.map((one) => <p key={one.name} className="oh-net-over"><b data-no-translate>{one.name}</b> <span>{one.secret || "You have something on them."}</span></p>)}
  </section>;
}
