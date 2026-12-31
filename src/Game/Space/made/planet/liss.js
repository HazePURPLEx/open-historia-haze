/*! Open Historia — where the towns and wild places of the Liss' home world lie © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one list of them, spread over the whole planet. Pure. The ball from space (world/homesGl.js, by way of space.js here) and the list of where one can go (list.js) both read it, so a place is seen
// from up there exactly where one comes down.
//
// A row: `at`: [degrees east, degrees north]. `wide`: how far its own waters reach round it, in parts of the planet's half width (so from space one knows it by its surroundings: a volcano by its black shoals).
// `drawn`: how those are drawn from space (space.js). `kind`: a town or a wild place. `says`: one line for the list. `load`: what one walks on, fetched only as he goes there; a place without it isn't built
// yet, and nobody can choose it. `world`: its description under made/worlds/. See docs/integration/worlds/liss-planet.md.
const place = (key, name, kind, at, wide, says, more = {}) => Object.freeze({ key, name, kind, at: Object.freeze(at), wide, drawn: key, says, ...more });

export const PLANET = "p:r165-3:3";
export const PLACES = Object.freeze([
  // (Under their station, the ring of docks: fly/marks.js hangs it at 111 west, 38 north. The one city: made/doings/liss/city.js.)
  place("capital", "The city of the Liss", "city", [-111, 36], 0.075, "Their capital, white and gold, under the upright ring."),
  place("seyara", "Seyara", "town", [-88, 19], 0.040, "A fishing harbour in the arm of a crescent island."),
  place("velisse", "Velisse", "town", [38, 46], 0.060, "White houses on green terraces above the sea."),
  place("oravel", "Oravel", "town", [165, 19], 0.050, "Cranes and warehouses, straight under the ring of docks."),
  place("neritha", "Neritha", "town", [112, 30], 0.048, "White salt pools with palms between them."),
  place("auralis", "Auralis", "town", [2, 15], 0.052, "A great lighthouse alone in deep water."),
  place("ivory-teeth", "The Ivory Teeth", "wild", [122, -20], 0.062, "Needles of pale stone standing in shallow water."),
  place("vaelors-heart", "Vaelor's Heart", "wild", [-52, -37], 0.055, "A black volcano, alone, with fire running down it."),
  place("singing-hollow", "The Singing Hollow", "wild", [44, -12], 0.045, "A sea cave full of corals that shine."),
  place("rose-spiral", "The Rose Spiral", "wild", [172, -33], 0.135, "A spiral of pink coral so large that one sees it from space."),
  place("drowned-council", "The Drowned Council", "wild", [72, -40], 0.058, "Rings of old walls, broken, standing in the sea."),
  place("twin-veils", "The Twin Veils", "wild", [-52, -3], 0.046, "A jungle island with two waterfalls and a hidden lagoon."),
]);
export const placeOf = (key) => PLACES.find((one) => one.key === key) || null;

const RAD = Math.PI / 180;
/** A place as a point of a ball of size 1, as the shaders have it. */
export const pointOf = ({ at: [lng, lat] }) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD)];
/** How far it is from one place to another over the ball, in degrees (180: the other side of the world). */
export const apart = (one, other) => { const a = pointOf(one), b = pointOf(other); return Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / RAD; };
