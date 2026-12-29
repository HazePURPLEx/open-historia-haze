/*! Open Historia — the stars he flies among on his way from one to another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What worlds.js is for the planets: the Sun, the forty near stars and the two he flies between, each where it really stands, in the lengths of flight.js, for drive.js. A star he comes to stands for one world
// of it (`place`): the one his ship was sent to, or `meant(star)`. Nothing here moves: a star takes thousands of years for what he could see. No picture, for the tests.
import * as THREE from "three";
import { AU_KM, LIGHT_YEAR_KM } from "../../../../runtime/space/orbits.js";
import { isFar, spotAmong, starNamed, starOf, STARS } from "../../../../runtime/space/age/stars.js";
import { KM } from "../flight.js";

const SUN_KM = 695700, clamp = (v, low, high) => Math.max(low, Math.min(high, v));
export const LIGHT_YEAR = LIGHT_YEAR_KM / KM;
/** The star a place is at: its key, "sun" for one of ours. */
export const starAt = (place) => starOf(place) || "sun";
/** Whether a way goes from one star to another. */
export const amongStars = (road) => Boolean(road) && starAt(road.from) !== starAt(road.to);
// How wide it is in kilometres, by how heavy it is and what kind; and how near he comes to it: where it is about as bright as the Sun from a little nearer than Venus, whatever star it is.
export const starWide = ({ heavy = 1, look }) => SUN_KM * (look === "dead" ? 0.012 : look === "giant" ? 25 : clamp(heavy ** 0.8, 0.08, 30)), comes = ({ bright = 1 }, km) => Math.max(km * 12, clamp(0.6 * Math.sqrt(bright), 0.06, 12) * AU_KM);

/** `from`, `to`: the two places his way goes between; `meant(star)`: which world of a star he comes to. Gives what drive.js takes, with `apart`: how far the two stars are from each other, in lengths. */
export const createStars = ({ from, to, meant = () => "" }) => {
  const ends = [from, to].map(starAt), far = ends.some(isFar), keys = [...new Set(["sun", ...ends, ...STARS.map(({ key }) => key)])], all = keys.map((key) => {
    const its = starNamed(key) || { name: "the Sun", look: "yellow", bright: 1, heavy: 1 }, km = starWide(its), { x, y, z } = spotAmong(key, far), at = new THREE.Vector3(x, z, -y).multiplyScalar(LIGHT_YEAR);
    return { key, name: its.name, look: its.look, bright: its.bright ?? 1, place: key === ends[1] ? to : key === ends[0] ? from : meant(key), km, r: km / KM, out: comes(its, km) / KM, at, was: at.clone(), turn: new THREE.Quaternion() };
  }), by = Object.fromEntries(all.map((one) => [one.key, one]));
  return { all, by, at: () => {}, apart: by[ends[0]].at.distanceTo(by[ends[1]].at) };
};
