/*! Open Historia — where a rocket goes up from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "space launch is erratic" (HazePURPLEx, 2026-12-24). A skip that opened his launch site and put three satellites up from it kept the site and
// lost all three: the map did not know the site yet, a thing that can't be placed is left off, and one man has no country of his own to put it
// in. And a rocket "to orbit" went up from London, where the event was told to happen, and not from the pad it named. So:
//
//   - what an event builds in space is never left off for want of a place on the ground: it went up from the pad it names, whether that
//     stood already or is built in the same answer, else its owner's own launch site, else where its event happened;
//   - a rocket launch leaves from the pad it says it leaves from. Where it is going is not a place on the ground.
//
// By exact names and kinds alone. Pure.
import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { parsePlace } from "../../runtime/strikes.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const placed = (one) => Boolean(one) && one.lng !== null && one.lat !== null && one.lng !== undefined && one.lat !== undefined && Number.isFinite(Number(one.lng)) && Number.isFinite(Number(one.lat)) && !(Number(one.lng) === 0 && Number(one.lat) === 0);
const at = (one) => (placed(one) ? { lng: Number(one.lng), lat: Number(one.lat) } : null);
const standing = (one) => !["destroyed", "abandoned", "planned"].includes(fold(one?.status));
const isPad = (one) => fold(one?.kind).replace(/[_-]+/g, " ") === "launch site";

// A structure by the name a phrase gives it ("structure: Hackney Pad", "Hackney Pad"): one built earlier in this same answer, else one that stands.
export const structureSpot = (phrase, { built = [], markers = [] } = {}) => {
  const { kind, name } = parsePlace(phrase), wanted = fold(name);
  if (!wanted || !["", "structure"].includes(kind)) return null;
  return at([...list(built)].reverse().find((one) => fold(one?.name) === wanted && placed(one))) || at(list(markers).find((one) => fold(one?.name) === wanted && placed(one) && standing(one)));
};
// Its owner's own launch site: the newest.
export const ownPadSpot = (owner, { built = [], markers = [] } = {}) => at([...list(markers), ...list(built)].reverse().find((one) => fold(one?.ownerCode) === fold(owner) && isPad(one) && placed(one) && standing(one)));
// Where what an event builds in space went up from: { lng, lat }, or null for the map to find it as it finds anything.
export const wentUpFrom = (target, phrase, known) => (spaceBodyOf(target) ? structureSpot(phrase, known) : null);
export const wentUpFromElse = (target, known, happened = []) => (spaceBodyOf(target) ? ownPadSpot(target?.ownerCode, known) || at(list(happened).map((place) => (Array.isArray(place?.point) ? { lng: place.point[0], lat: place.point[1] } : place)).find(placed)) : null);
// The pad of a rocket launch an event tells of, where it is not the place it names: what it carried says where that went up from.
export const padOfEvent = (event, owner, known) => {
  const carried = list(event?.impacts?.markerOps).map((op) => op?.marker).find((marker) => spaceBodyOf(marker) && placed(marker));
  return at(carried) || ownPadSpot(owner, known);
};
