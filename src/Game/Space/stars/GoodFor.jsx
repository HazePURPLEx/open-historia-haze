/*! Open Historia — what a world round another star is good for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each line there is (runtime/space/age/lines.js), and how good the place is for it. Known from the Star Map, or once a ship of his has been to its star.
import React from "react";
import { exoticCard } from "../../../runtime/space/age/exoticGifts.js";
import { LINES, richOf, richSaid } from "../../../runtime/space/age/lines.js";
import { KINDS } from "../../../runtime/space/age/stars.js";

export function GoodFor({ place }) {
  const rich = richOf(place); if (!rich) return null;
  return <span className="oh-stars-good">{LINES.map(({ key, name }) => { const said = richSaid(rich[key]); return <span key={key} data-is={said}><i>{name}</i> <b>{said}</b></span>; })}</span>;
}
// What sort of exotic world it is, in place of its plain kind; and what that gives him, which is known when the rest of what it is good for is.
export const kindSaid = (it) => exoticCard(null, it.key)?.name || KINDS[it.kind].name;
export const Gives = ({ world, place }) => (exoticCard(world, place)?.says || []).map((said) => <p key={said}>{said}</p>);
// In place of it, while it isn't known.
export const NotKnown = ({ one, onTree }) => <><p className="oh-space-under">{one ? "What it is good for is known once a ship of yours has been here, or once you have the Star Map." : "What they are good for is known once a ship of yours has been here, or once you have the Star Map."}</p><button type="button" className="oh-win-quiet" onClick={() => onTree("Star Map")}>Find the Star Map</button></>;
