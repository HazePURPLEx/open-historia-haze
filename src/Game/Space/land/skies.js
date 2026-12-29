/*! Open Historia — the same sky from space and from the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What hangs over a world is worked out once (walk/heavens.js), for the place its city stands at. From space it is a ball round his eye, in place of the stars and the Sun fly/ has;
// on the ground walk/scene.js draws it, through as much air as there is.
import { Group, Vector3 } from "three";
import { createStar } from "../fly/star.js";
import { createShell, paintHeavens } from "../walk/heavensOn.js";
import { heavensOf } from "../walk/heavens.js";
import { createGrain } from "../walk/stuff.js";
import { smallGiant } from "../world/worldMaps.js";
import { siteOn } from "./way.js";

/** `made`: what fly/places.js placeToFly gave; `mark`: where his city is; `bars`: the four of the world. Gives { painted (for walk/scene.js), sky (for createFly's `heavens`), sunAt(way) (its sun has gone on, as fly/ has it), dispose }. */
export const createSkies = ({ made, mark, bars }) => {
  const [ball] = made.balls, site = siteOn({ lng: mark.lng, lat: mark.lat, ...ball }), here = (way) => way.applyQuaternion(site.turn.clone().invert()), toSun = here(new Vector3(...made.sun).normalize()); let over = null;
  // (The giant beside the moon he comes to is there already as a ball: here it hangs just where that one does.)
  if (made.giant) { const to = here(new Vector3(...made.giant.at).sub(site.up.clone().multiplyScalar(ball.r))), rings = made.giant.rings; over = { dir: to.clone().normalize().toArray(), wide: Math.asin(made.balls[1].r / to.length()), pole: here(new Vector3(...made.giant.pole)).toArray(), rings: rings ? [rings.colour, rings.from, rings.to, rings.much] : null }; }
  const sky = heavensOf(made.place, bars, { over }), painted = paintHeavens(sky, { pictures: made.giant?.skin.winds ? { [sky.bodies[0].skin]: smallGiant(made.giant.skin, 1024, 512) } : {} }), grain = { value: createGrain() }, shell = createShell(painted, { grain, without: over ? 1 : 0 }); shell.mesh.quaternion.copy(site.turn); shell.place(toSun); const star = createStar(painted.heavens.suns[0], new Vector3(...made.sun)), group = new Group(); group.add(shell.mesh, ...(star ? [star.group] : []));
  return { painted, sunAt(way) { shell.place(here(way.clone().normalize())); star?.place(way); }, sky: { group, set: (seen) => star?.set(seen), dispose() {} }, dispose() { star?.dispose(); shell.dispose(); painted.dispose(); grain.value.dispose(); } };
};
