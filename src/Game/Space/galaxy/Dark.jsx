/*! Open Historia — what a card says of stars nobody of his has seen, and of the lanes from star to star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he knows of is runtime/space/map/sight.js's to say: what is dark has no name here, only how much of it there is.
import React from "react";
import { starNamed } from "../../../runtime/space/age/stars.js";
import { FIRST_MAP, lanesFrom } from "../../../runtime/space/map/lanes.js";
import { sightOf } from "../../../runtime/space/map/sight.js";
import { lightYears } from "./galaxySaid.js";

const longSaid = (ly) => (ly < 100 ? `${ly.toFixed(1)} light years` : lightYears(ly));

const FIRST = new Set(FIRST_MAP), COMES = "When a ship of yours gets to a star, the next stars along its lanes come to light.";
/** The card of a part of the galaxy he knows nothing of. */
export const DarkCard = () => <article><p>Nobody of yours has seen what is here.</p><p className="oh-space-under">{COMES}</p></article>;
/** On the card of the whole galaxy. */
export const DarkRest = () => <p className="oh-space-under"><span>The rest of the galaxy is dark.</span> <span>{COMES}</span></p>;

/** The lanes from a star: where each goes, as far as he knows. */
export function LanesHere({ star, world, date, go }) {
  const all = lanesFrom(star); if (!all.length) return null;
  const known = all.filter(({ to }) => sightOf(world, to, date) !== "dark"), dark = all.length - known.length, old = !FIRST.has(star);
  return <article>
    <small>{old ? "Old roads from here" : "Lanes from here"}</small>
    {old && <p className="oh-space-under">They were here before anybody from the Earth was. Nobody knows who built them.</p>}
    {known.map(({ to, ly }) => <button type="button" className="oh-win-row" key={to} onClick={() => go({ star: to, level: 2 })}><span>{to === "sun" ? "The Sun" : starNamed(to)?.name}</span><em>{longSaid(ly)}</em></button>)}
    {dark > 0 && <p className="oh-space-under">{dark === 1 ? "One leads to a star nobody of yours has seen." : `${dark} lead to stars nobody of yours has seen.`}</p>}
  </article>;
}
