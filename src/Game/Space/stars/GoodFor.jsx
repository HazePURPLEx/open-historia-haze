/*! Open Historia — what a world round another star is good for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each line there is (runtime/space/age/lines.js), and how good the place is for it. Known from the Star Map, or once a ship of his has been to its star.
import React from "react";
import { LINES, richOf, richSaid } from "../../../runtime/space/age/lines.js";

export function GoodFor({ place }) {
  const rich = richOf(place); if (!rich) return null;
  return <span className="oh-stars-good">{LINES.map(({ key, name }) => { const said = richSaid(rich[key]); return <span key={key} data-is={said}><i>{name}</i> <b>{said}</b></span>; })}</span>;
}
// In place of it, while it isn't known.
export const NotKnown = ({ one, onTree }) => <><p className="oh-space-under">{one ? "What it is good for is known once a ship of yours has been here, or once you have the Star Map." : "What they are good for is known once a ship of yours has been here, or once you have the Star Map."}</p><button type="button" className="oh-win-quiet" onClick={() => onTree("Star Map")}>Find the Star Map</button></>;
