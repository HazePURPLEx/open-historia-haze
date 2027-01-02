/*! Open Historia — made worlds in the game: where he comes down to a planet nobody lives on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A planet is at its best by a low sun: long shadows, layers of haze, all the colours of its air. The sun stands where the clock has it, and it stands low somewhere at every hour. So where nothing of his is on
// the ground, the open ground he is led to, and begins over, is the nearest dry and even place that has its morning or its evening just then. Pure.
import { groundName } from "../../../../runtime/space/places.js";

const RAD = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const onGlobe = ({ lng, lat }) => [Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)];
// (Places looked at round the ring on which the sun stands so high, no nearer to the poles than so many degrees; what lies this far round a place, in metres, is asked for its slope; and how much higher or lower the sun may stand where nothing is found, in degrees. He looks a little past the sun.)
const MANY = 180, NORTH = 58, ROUND = 90, STEEP = 0.16, OTHERS = [0, 3, -3, 7], PAST = 30;
/**
 * `mark`: the open ground as the map has it, { lng, lat }; `sun`: the way to the sun from the globe's middle, one long; `high`: how high it is to stand, in degrees; `heights`: open/real.js groundOfWorld's.
 * Gives { lng, lat, ahead: which way he looks as he comes, along the ground }, or null where no place is good enough.
 */
export const lowSunNear = ({ mark, sun, high, heights }) => {
  const from = onGlobe(mark), side = unit(cross(sun, Math.abs(sun[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), other = cross(sun, side), step = ROUND / heights.radius;
  const good = (at) => {
    const east = unit([at[2], 0, -at[0]]), north = cross(at, east), h = (a, b) => heights.at(...unit(at.map((v, n) => v + east[n] * a * step + north[n] * b * step)), 20, false, false), { high: here, water } = h(0, 0); if (here < water + 2 || here < heights.sea + 2) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => Math.abs(h(a, b).high - here) < STEEP * ROUND);
  };
  for (const more of OTHERS) {
    const s = Math.sin((high + more) * RAD), c = Math.cos((high + more) * RAD), ring = Array.from({ length: MANY }, (_, k) => { const a = (k / MANY) * 2 * Math.PI; return sun.map((v, n) => v * s + (side[n] * Math.cos(a) + other[n] * Math.sin(a)) * c); }).filter((at) => Math.abs(at[1]) < Math.sin(NORTH * RAD)).sort((a, b) => dot(b, from) - dot(a, from));
    const at = ring.find(good); if (!at) continue;
    const to = unit(sun.map((v, n) => v - at[n] * dot(sun, at))), right = cross(to, at), k = PAST * RAD; return { lng: Math.atan2(at[0], at[2]) / RAD, lat: Math.asin(at[1]) / RAD, ahead: to.map((v, n) => v * Math.cos(k) + right[n] * Math.sin(k)) };
  }
  return null;
};
/** `place`: fly/places.js placeToFly's, its sun where the clock has it; `heights()`: gives its ground. The same place, with its open ground where the sun stands low, or as it is where it isn't one of these planets, or something of his is there. (Where a giant or a second world stands in the sky, that is what he comes to see: there it stays.) */
export const byLowSun = (place, heights) => {
  const { made } = place.world || {}, own = place.marks.filter((one) => !one.dock), mark = own[0]; if (!made?.whole || !made.sky?.light || place.giant || place.twin || place.from || place.stands || own.length !== 1 || mark.key !== place.place) return place;
  const found = lowSunNear({ mark, sun: unit(place.sun), high: made.sky.light.from[0], heights: heights() }); if (!found) return place; const { lng, lat, ahead } = found, up = onGlobe(found), moved = { ...mark, lng, lat, name: groundName(place.place) };
  // (Where he was over that ground, he is over this one. Comes he from somewhere else, he begins where he is.)
  const out = Math.hypot(...place.begin.at), over = dot(unit(place.begin.at), onGlobe({ lng: mark.lng, lat: Math.max(-62, Math.min(62, mark.lat)) })) > 0.9999; return { ...place, marks: place.marks.map((one) => (one === mark ? moved : one)), begin: over ? { ...place.begin, at: up.map((v) => v * out), ahead: ahead.map((v, n) => v - up[n] * 0.3) } : place.begin };
};
