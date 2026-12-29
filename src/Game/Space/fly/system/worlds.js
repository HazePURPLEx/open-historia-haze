/*! Open Historia — the whole solar system in one space, as large as it is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the Sun, the planets and the moons he can land on stand at a moment of the game, how each is turned, and how large it is. Everything is in the lengths of flight.js as they
// are over the Earth (KM kilometres each) and nothing is brought nearer or made larger. The planets and the Moon stand where they really do that day (runtime/space/orbits.js), and the
// Earth has day where it is day. The four far moons are as far out and as quick as they are; where on their way round they stand is not worked out from a real day. No picture, for the tests.
// From above the Sun's north (y), the angle of orbits.js goes round from x to -z.
import * as THREE from "three";
import { AU_KM, moonAngle, planetAt } from "../../../../runtime/space/orbits.js";
import { cometOn, cometsOf } from "../../zoom/comets.js";
import { KM } from "../flight.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), RAD = Math.PI / 180, TURN = Math.PI * 2;
export const AU = AU_KM / KM;
// `km`: half across; `pole`: where its north looks among the stars (longitude and latitude along the Earth's path); `day`: how many days it takes to turn round once;
// `of`, `off`, `round`: the planet a moon goes round, how far from it in kilometres, and in how many days; `place`: the place of the game whose ground or cloud it is; `dot`: its colour from far off.
export const BODIES = Object.freeze([
  { key: "sun", name: "the Sun", km: 695700, pole: [0, 90], day: 25.4, dot: [1, 0.95, 0.85] },
  { key: "mercury", name: "Mercury", place: "mercury", km: 2440, pole: [318, 83], day: 58.65, dot: [0.8, 0.76, 0.7] },
  { key: "venus", name: "Venus", place: "venus", km: 6052, pole: [30, 89], day: -243, dot: [1, 0.94, 0.78] },
  { key: "earth", name: "the Earth", place: "earth", km: 6371, pole: [90, 66.56], dot: [0.55, 0.75, 1] },
  { key: "moon", name: "the Moon", place: "moon", km: 1737, pole: [0, 90], of: "earth", off: 384400, dot: [0.85, 0.84, 0.8] },
  { key: "mars", name: "Mars", place: "mars", km: 3390, pole: [352.9, 63.3], day: 1.026, dot: [1, 0.6, 0.38] },
  { key: "ceres", name: "Ceres", place: "ceres", km: 470, pole: [11, 82], day: 0.378, dot: [0.7, 0.68, 0.64] },
  { key: "jupiter", name: "Jupiter", place: "jupiter", giant: true, km: 69911, pole: [247.8, 87.8], day: 0.4135, dot: [1, 0.88, 0.7] },
  { key: "io", name: "Io", km: 1822, of: "jupiter", off: 421700, round: 1.769, dot: [1, 0.86, 0.5] },
  { key: "callisto", name: "Callisto", place: "jupiter", km: 2410, of: "jupiter", off: 1882700, round: 16.689, dot: [0.66, 0.6, 0.52] },
  { key: "saturn", name: "Saturn", place: "saturn", giant: true, km: 58232, pole: [79.5, 61.95], day: 0.444, dot: [1, 0.9, 0.66] },
  { key: "enceladus", name: "Enceladus", km: 252, of: "saturn", off: 238000, round: 1.37, dot: [0.95, 0.97, 1] },
  { key: "titan", name: "Titan", place: "saturn", km: 2575, of: "saturn", off: 1221870, round: 15.945, dot: [1, 0.74, 0.4] },
  { key: "uranus", name: "Uranus", place: "uranus", giant: true, km: 25362, pole: [257.4, 7.7], day: -0.718, dot: [0.66, 0.92, 0.95] },
  { key: "titania", name: "Titania", place: "uranus", km: 789, of: "uranus", off: 436300, round: 8.706, dot: [0.74, 0.72, 0.7] },
  { key: "neptune", name: "Neptune", place: "neptune", giant: true, km: 24622, pole: [319, 62], day: 0.671, dot: [0.45, 0.62, 1] },
  { key: "triton", name: "Triton", place: "neptune", km: 1353, of: "neptune", off: 354759, round: -5.877, dot: [0.9, 0.82, 0.78] },
  { key: "pluto", name: "Pluto", place: "pluto", km: 1188, pole: [313, 23], day: -6.387, dot: [0.9, 0.78, 0.66] },
  // The comets of the map of space (zoom/comets.js), each where its path has it that day. (They are a few kilometres across, and so drawn far larger than they are.)
  ...cometsOf({ sun: true }).map((comet) => ({ key: comet.key, name: comet.name, km: 120, pole: [0, 90], day: 1e9, dot: [0.7, 0.9, 0.86], comet })),
]);

const round = (angle, off) => V(Math.cos(angle) * off, 0, -Math.sin(angle) * off);
const leant = ([lng, lat]) => new THREE.Quaternion().setFromUnitVectors(UP, V(Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.sin(lat * RAD), -Math.cos(lat * RAD) * Math.sin(lng * RAD)));
const spun = new THREE.Quaternion(), to = V(), way = V();
// Turned till the Sun stands where it does by the clock of whoever lives there (`sunOn`, on its own maps), with its north as near to its own as that lets it.
const from = new THREE.Matrix4(), onto = new THREE.Matrix4(), x = V(), y = V(), z = V(), basis = (out, way, north) => { z.copy(way).normalize(); x.crossVectors(north, z).normalize(); y.crossVectors(z, x); return out.makeBasis(x, y, z); };
const lit = (one, way, sun) => { basis(from, sun, UP); one.turn.setFromRotationMatrix(basis(onto, way, to.copy(UP).applyQuaternion(one.lean)).multiply(from.invert())); };
// Turned about its own north till the place at `lng` on it looks along `way`.
const facing = (one, way, lng) => { to.copy(way).applyQuaternion(spun.copy(one.lean).invert()); one.turn.copy(one.lean).multiply(spun.setFromAxisAngle(UP, Math.atan2(to.x, to.z) - lng)); };

/** Where the Sun stands over the Earth on its own maps, `part` of the way through that day (0.5 is noon in London): the same as createWorlds turns it to. */
export const sunOverEarth = (date, part) => {
  const { x, y } = planetAt("earth", date, part), up = V(-x, 0, y).normalize().applyQuaternion(leant(BODIES.find(({ key }) => key === "earth").pole).invert()).y, lng = (0.5 - part) * TURN, flat = Math.sqrt(1 - up * up);
  return V(Math.sin(lng) * flat, up, Math.cos(lng) * flat);
};
// `date`: the day of the game it begins with; `without`: places that are not there any more, and "moons:<planet>" where the moons nobody lands on are gone. Each: { ...of BODIES, sunOn: (part of the day) → where the Sun stands on its maps, or null, r, at: its middle from the Sun's, lean, turn: from its own maps to space }.
// (`bodies`: those round another star, farWorlds.js. Each of them goes round it evenly, by its `path`: { off: in kilometres, year: in days, turn: where it was on the first day of 1970, 0 to 1 }.)
export const createWorlds = (date, without = [], bodies = BODIES) => {
  const all = bodies.filter(({ place, of }) => (place ? place === "earth" || !without.includes(place) : !of || !without.includes(`moons:${of}`))).filter((one, n, left) => !one.of || left.some(({ key }) => key === one.of)).map((one) => ({ ...one, sunOn: null, r: one.km / KM, at: V(), was: V(), lean: one.of ? null : leant(one.pole), turn: new THREE.Quaternion() })), by = Object.fromEntries(all.map((one) => [one.key, one]));
  for (const one of all) if (one.of) one.lean = one.pole ? leant(one.pole) : by[one.of].lean;
  const began = Date.parse(`${date}T00:00:00Z`) / 864e5;
  // `days`: since that day began, with the part of one it is by now.
  const at = (days) => {
    for (const one of all) {
      one.was.copy(one.at); if (one === all[0]) { one.turn.setFromAxisAngle(UP, (days / one.day) * TURN); continue; }
      if (one.comet) { const { x, y, r, tail } = cometOn(one.comet, began + days), out = (r * AU) / (Math.hypot(x, y) || 1); one.tail = tail; one.at.set(x * out, 0, -y * out); one.turn.copy(one.lean); continue; }
      if (!one.of) { if (one.path) one.at.copy(round((((began + days) / one.path.year + one.path.turn) % 1) * TURN, one.path.off / KM)); else { const { x, y } = planetAt(one.key, date, days); one.at.set(x * AU, 0, -y * AU); } if (one.sunOn) lit(one, way.copy(one.at).negate(), one.sunOn(days - Math.floor(days))); else if (one.key === "earth") facing(one, to.copy(one.at).negate(), (0.5 - (days - Math.floor(days))) * TURN); else one.turn.copy(one.lean).multiply(spun.setFromAxisAngle(UP, ((days / one.day) % 1) * TURN)); continue; }
      const far = one.key === "moon" ? round(moonAngle(date, days), one.off / KM) : round(((days / one.round) % 1) * TURN + one.off, one.off / KM).applyQuaternion(one.lean); one.at.copy(by[one.of].at).add(far); if (one.sunOn) lit(one, way.copy(one.at).negate(), one.sunOn(days - Math.floor(days))); else facing(one, far.negate(), 0);
    }
  };
  at(0); at(0); return { all, by, at };
};
