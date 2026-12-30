/*! Open Historia — the cards of what is only to be seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map, on a black hole (`at.star`, zoom/holes.js) or in an asteroid field (`at.place`, runtime/space/age/fields.js). In a field
// only the Maw has something to do (weapons/AtWork.jsx); at a black hole crystals can be grown (Wares.jsx).
import React from "react";
import { fieldNamed } from "../../runtime/space/age/fields.js";
import { isEaten } from "../../runtime/space/age/gone.js";
import { lightYears } from "./galaxy/galaxySaid.js";
import { holeNamed } from "./zoom/holes.js";

const Line = ({ says, children }) => <div className="oh-space-line"><span>{says}</span><b>{children}</b></div>;
/** What is only to be seen where he is, or null: { name, star }. */
export const sightAt = ({ star, place }) => (place ? fieldNamed(place) : holeNamed(star));

export function SightCard({ at, world = null, children = null }) {
  const field = at.place && fieldNamed(at.place), hole = !field && holeNamed(at.star);
  if (field) return world && isEaten(world, at.place) ? <article><p className="oh-space-says">Nothing is left of it. The Maw ate it.</p></article> : <><article><p className="oh-space-says">{field.says}</p></article>{children}</>;
  if (!hole) return null;
  return <><article>
    <p className="oh-space-says">{hole.great ? "The black hole in the middle of the galaxy. Everything else goes round it." : "A black hole: what is left of a great star that fell in on itself."}</p>
    <p>Nothing that goes in comes out again, light included. The ring is what is falling in, so hot that it shines.</p>
    <Line says="From the Sun">{lightYears(hole.ly)}</Line>
    <Line says="As heavy as">{hole.great ? "4.3 million Suns" : `${Math.round(hole.mass)} Suns`}</Line>
  </article>{children}</>;
}
