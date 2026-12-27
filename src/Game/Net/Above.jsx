/*! Open Historia — what his satellites do for a break-in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On both of the Net's cards, from the first day (runtime/net/program.js, FROM_ABOVE): that they halve it, or that one would, with the way to put it up.
import React from "react";
import { openSpace } from "../Space/openSpace.js";

const daysSaid = (days) => (days === 1 ? "1 day" : `${days} days`);
// `days`: what it takes now, and `would`: with a satellite up; null on a card that is about no one country.
export function Above({ above, days = null, would = null }) {
  if (above) return <p>Your satellites see in from above: every break-in takes half the days.</p>;
  return <div className="oh-net-above">
    <p>{would !== null && would < days ? `With a satellite up, breaking in here takes ${daysSaid(would)}, not ${days}.` : "With a satellite up, every break-in takes half the days."}</p>
    <button type="button" className="oh-flat-more" onClick={() => openSpace({ place: "orbit" })}>Put a satellite up</button>
  </div>;
}
