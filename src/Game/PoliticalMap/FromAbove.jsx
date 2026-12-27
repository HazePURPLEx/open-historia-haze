/*! Open Historia — a country's army as his satellites see it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a country's card, once he has one watching (runtime/space/seen.js).
import React from "react";
import { Folded } from "./Folded.jsx";
import { seenFromAbove } from "../../runtime/space/seen.js";

export function FromAbove({ world, country, date }) {
  const seen = seenFromAbove(world, country, date);
  if (!seen) return null;
  return <Folded name="From your satellites" says={<><span data-no-translate="">{seen.soldiers}</span> soldiers</>}><dl>
    {seen.more && <div><dt>Called up</dt><dd data-no-translate="">{seen.more}</dd></div>}
    <div><dt>Skill and weapons</dt><dd><span data-no-translate="">{seen.good}</span> out of 100</dd></div>
    <div><dt>Fresh</dt><dd data-no-translate="">{seen.fresh}%</dd></div>
  </dl></Folded>;
}
