/*! Open Historia — a country's army as his satellites see it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a country's card, once he has one watching (runtime/space/seen.js).
import React from "react";
import { seenFromAbove } from "../../runtime/space/seen.js";

export function FromAbove({ world, country, date }) {
  const seen = seenFromAbove(world, country, date);
  if (!seen) return null;
  return <section className="oh-flat-above" aria-label="From your satellites"><h3>From your satellites</h3><dl>
    <div><dt>Soldiers</dt><dd data-no-translate="">{seen.soldiers}</dd></div>
    {seen.more && <div><dt>Called up</dt><dd data-no-translate="">{seen.more}</dd></div>}
    <div><dt>Skill and weapons</dt><dd><span data-no-translate="">{seen.good}</span> out of 100</dd></div>
    <div><dt>Fresh</dt><dd data-no-translate="">{seen.fresh}%</dd></div>
  </dl></section>;
}
