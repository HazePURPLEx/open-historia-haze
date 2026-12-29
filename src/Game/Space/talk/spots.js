/*! Open Historia — where in a city there is room for a bar and a back alley, and where people stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city is the map's, house for house (walk/plan.js), so nothing is moved for them: a bar goes where a square of ground is free among the homes, an alley
// between two houses that stand near each other. The same city has them in the same place every time. Pure, metres, x east and z south.
import { linesOn } from "../ground/greenTown.js";
import { officeLights } from "../walk/glassTower.js";
import { pathLamps } from "../walk/greenTown.js";
import { plantLights } from "../walk/plant.js";
import { DOME, hexagon, plotMiddle } from "../walk/plan.js";
import { NEON, seatLights, yardLamps } from "../walk/towers.js";

// (walk/city.js: the houses nearer to the middle of their plot than this have a shop below.)
const SHOPS = 30;
/** Half the ground a bar takes: across, and from its back wall to the end of its terrace. */
export const BAR = Object.freeze({ wide: 4.5, deep: 3.5 }), ALLEY = Object.freeze({ long: 4.5, least: 3, most: 10 });
/** The lights round the glass towers by night. */
export const towerLights = (city) => (city.offices || []).flatMap(officeLights);
/** From a spot's own measure (x to its right, z ahead of it) to the city's. */
export const fromSpot = ({ x, z, turn }, px, pz) => { const c = Math.cos(turn), s = Math.sin(turn); return { x: x + px * c + pz * s, z: z - px * s + pz * c }; };
const roomy = (solid, spot, wide, deep, step = 0.24) => { for (let a = -wide; a <= wide; a += step) for (let b = -deep; b <= deep; b += step) { const at = fromSpot(spot, a, b); if (solid.taken(at.x, at.z)) return false; } return true; };
// (While there are domes it has to be under one, with a little to spare.)
const under = (city, x, z, r) => !city.domes.length || city.domes.some((one) => Math.hypot(one.x - x, one.z - z) + r < DOME - 1);
/** Whether a place lies under a dome. */
export const indoors = (city, x, z) => city.domes.some((one) => Math.hypot(one.x - x, one.z - z) < DOME + 1);
const homesFrom = (city, near) => city.plots.filter((one) => one.what === "homes").map((one) => ({ at: one.at, ...plotMiddle(one.at) })).sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z));

/** Room for a bar, in the night quarter if there is one, else as near to `near` as there is: { x, z, turn }, or null. */
export const barSpot = (city, solid, near = { x: 0, z: 0 }) => {
  for (const plot of homesFrom(city, near).sort((a, b) => (b.at === city.night) - (a.at === city.night))) {
    // (In a town among green a small square is kept for it, clear of the paths.)
    if (city.greens?.includes(plot.at)) { const [x, z] = linesOn(plot.at).square, spot = { x: plot.x + x, z: plot.z + z, turn: z > 0 ? Math.PI : 0 }; if (roomy(solid, spot, BAR.wide, BAR.deep)) return spot; }
    let best = null, least = Infinity;
    for (let x = plot.x - 48; x <= plot.x + 48; x += 1.5) for (let z = plot.z - 48; z <= plot.z + 48; z += 1.5) for (let k = 0; k < 4; k += 1) {
      const far = Math.hypot(x - plot.x, z - plot.z), spot = { x, z, turn: (k * Math.PI) / 2 }; if (far >= least || !under(city, x, z, Math.hypot(BAR.wide, BAR.deep)) || solid.taken(x, z) || !roomy(solid, spot, BAR.wide, BAR.deep)) continue; best = spot; least = far;
    }
    if (best) return best;
  }
  return null;
};
/** The narrowest lane between two houses that has nothing standing in it: { x, z, turn, gap }, `gap` from wall to wall. */
export const alleySpot = (city, solid, near = { x: 0, z: 0 }) => {
  // (Behind low houses with no shop in them, where there are any, rather than between towers.)
  const rows = homesFrom(city, near).map((plot) => ({ own: city.homes.filter((one) => { const far = Math.hypot(one.x - plot.x, one.z - plot.z); return far < 60 && (one.tower || far >= SHOPS); }) })).sort((a, b) => a.own.some((one) => one.tower) - b.own.some((one) => one.tower));
  for (const { own } of rows) {
    const found = [];
    for (const a of own) for (const b of own) {
      for (const [turn, along, across, w, d] of [[0, "z", "x", "w", "d"], [Math.PI / 2, "x", "z", "d", "w"]]) {
        const gap = b[across] - b[w] - a[across] - a[w], from = Math.max(a[along] - a[d], b[along] - b[d]), to = Math.min(a[along] + a[d], b[along] + b[d]); if (a === b || gap < ALLEY.least || gap > ALLEY.most || to - from < ALLEY.long * 2) continue;
        const spot = { [across]: a[across] + a[w] + gap / 2, [along]: (from + to) / 2, turn, gap }; if (under(city, spot.x, spot.z, ALLEY.long) && roomy(solid, spot, gap / 2 - 0.5, ALLEY.long)) found.push(spot);
      }
    }
    if (found.length) return found.sort((a, b) => a.gap - b.gap)[0];
  }
  return null;
};
/** In front of the door of one of the homes nearest to `near`, and not where one of `away` is; and somewhere free in a district: { x, z, turn }; whoever stands there looks along `turn`. */
export const doorSpot = (city, solid, near = { x: 0, z: 0 }, away = []) => {
  const free = (x, z) => under(city, x, z, 1) && away.every((one) => Math.hypot(one.x - x, one.z - z) > 9) && roomy(solid, { x, z, turn: 0 }, 0.7, 0.7);
  for (const h of [...city.homes].sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z))) for (const [x, z, turn] of [[0, 1, 0], [1, 0, Math.PI / 2], [0, -1, Math.PI], [-1, 0, -Math.PI / 2]]) { const spot = { x: h.x + x * (h.w + 1.3), z: h.z + z * (h.d + 1.3), turn }; if (free(spot.x, spot.z)) return spot; }
  return null;
};
/** `outside`: where there is no dome over it, for whoever has a suit on. */
export const plotSpot = (city, solid, what, near = { x: 0, z: 0 }, away = [], outside = false) => {
  const plots = city.plots.filter((one) => one.what === what).map((one) => plotMiddle(one.at)).sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z));
  for (const mid of plots) for (let r = 44; r > 4; r -= 2) for (let k = 0; k < 24; k += 1) { const a = (k / 24) * Math.PI * 2, x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r; if ((outside ? !indoors(city, x, z) : under(city, x, z, 1)) && away.every((one) => Math.hypot(one.x - x, one.z - z) > 6) && roomy(solid, { x, z, turn: 0 }, 1, 1)) return { x, z, turn: Math.atan2(Math.cos(a), Math.sin(a)) }; }
  return null;
};
/** Out in the streets round `near`: as many places as are asked for, some way from each other and from him. `meets`: where people stand of themselves (human/furnish.js), the nearest first; the rest stand anywhere. */
export const streetSpots = (city, solid, many, near = { x: 0, z: 0 }, meets = []) => {
  const out = [], far = (one) => Math.hypot(one.x - near.x, one.z - near.z); for (const group of [...meets].sort((a, b) => far(a[0]) - far(b[0]))) if (out.length + group.length <= many && far(group[0]) > 7 && far(group[0]) < 90 && group.every((one) => under(city, one.x, one.z, 1) && roomy(solid, { ...one, turn: 0 }, 0.24, 0.24) && out.every((other) => Math.hypot(one.x - other.x, one.z - other.z) > 10))) out.push(...group.map((one) => ({ ...one })));
  for (let r = 24; r < 90 && out.length < many; r += 6) for (let k = 0; k < 12 && out.length < many; k += 1) { const a = ((k * 5) % 12) * (Math.PI / 6) + r, x = near.x + Math.cos(a) * r, z = near.z + Math.sin(a) * r; if (city.plots.some((one) => { const m = plotMiddle(one.at); return Math.hypot(m.x - x, m.z - z) < DOME; }) && under(city, x, z, 1) && roomy(solid, { x, z, turn: 0 }, 1, 1) && out.every((one) => Math.hypot(one.x - x, one.z - z) > 18)) out.push({ x, z, turn: Math.atan2(near.x - x, near.z - z) }); }
  return out;
};
/** The light the shops throw on the paving before them, on every side. (It comes from just behind the glass, or it would shine back at him from there.) */
export const shopLights = (city) => {
  const mids = city.plots.filter((one) => one.what === "homes").map(({ at }) => plotMiddle(at)), here = { y: 2.4, tint: "#fff0d6", power: 34, reach: 20 };
  return city.homes.filter((one) => (one.tower && one.kind !== "seat") || (["low", "hall"].includes(one.kind) && mids.some((mid) => Math.hypot(one.x - mid.x, one.z - mid.z) < SHOPS)) || one.kind === "rings" || one.kind === "arch").flatMap((one) => { const back = one.tower ? 1.5 : 0.4, w = one.w - back, d = one.d - back, many = (far) => (far > 12 ? [-0.5, 0.5] : [0]), own = one.kind === "neon" ? { ...here, tint: NEON[one.look], power: 60 } : one.kind === "landmark" ? { ...here, tint: NEON[0], power: 80, reach: 26 } : here; return [-1, 1].flatMap((s) => [...many(w).map((t) => ({ ...own, x: one.x + t * w, z: one.z + s * d })), ...many(d).map((t) => ({ ...own, x: one.x + s * w, z: one.z + t * d }))]); });
};
/** The lamps along the streets and in the garden of an estate, where their light comes from: as walk/city.js puts them up. */
export const lampsOf = (city) => [...plantLights(city, plotMiddle), ...(city.greens || []).flatMap((at) => { const mid = plotMiddle(at); return pathLamps(at).map(([x, z]) => ({ x: mid.x + x, y: 1, z: mid.z + z, power: 16, reach: 13, pool: 5, bright: 0.3 })); }), ...city.homes.filter((one) => one.kind === "seat").flatMap(seatLights), ...(city.estates || []).flatMap((at) => yardLamps(plotMiddle(at)).map(([x, z]) => ({ x, y: 3.2, z, power: 60, reach: 24 }))), ...city.plots.flatMap(({ at }) => { const mid = plotMiddle(at), line = hexagon(at, 0.93); return line.flatMap(([kx, kz], n) => { const [lx, lz] = line[(n + 1) % 6], turn = Math.atan2(mid.z - (kz + lz) / 2, mid.x - (kx + lx) / 2) + Math.PI; return [0.2, 0.5, 0.8].map((t) => ({ x: kx + (lx - kx) * t + Math.cos(turn) * 1.25, y: 5.5, z: kz + (lz - kz) * t + Math.sin(turn) * 1.25 })); }); })];
