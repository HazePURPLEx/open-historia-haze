/*! Open Historia — Cruisers of his own design, in a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every hull, gun and engine goes with every other (fly/design.js), so where a Cruiser's guns stand on one of them is found on the ship itself: each keeps its place along the ship and to its side, and stands
// on whatever plate is there. How strong a Cruiser is, how quick, and how many guns it has is the same as of any other (runtime/space/battleKinds.js).
import { designKey } from "../../../../runtime/space/age/design.js";
import { KINDS } from "../../../../runtime/space/battleKinds.js";
import { METRES, SHIP_METRES } from "../../../../runtime/space/shipSizes.js";
import { designMade } from "../design.js";
import { bake } from "./models.js";

// How high (or, looking up from below, how low) the ship is at a place, or null where there is nothing of it.
const heightAt = (points, x, z, face) => {
  let best = null;
  for (let n = 0; n < points.length; n += 9) {
    const ax = points[n] - x, az = points[n + 2] - z, bx = points[n + 3] - x, bz = points[n + 5] - z, cx = points[n + 6] - x, cz = points[n + 8] - z, a = bx * cz - cx * bz, b = cx * az - ax * cz, c = ax * bz - bx * az, all = a + b + c;
    if (Math.abs(all) < 1e-9 || a * all < 0 || b * all < 0 || c * all < 0) continue; const y = (points[n + 1] * a + points[n + 4] * b + points[n + 7] * c) / all; if (best === null || y * face > best * face) best = y;
  }
  return best;
};
// Where a gun stands that would be at `x`, `z`: further in, and then nearer the middle, until its whole foot is on the ship.
const standing = (points, x, z, face, foot) => {
  for (let along = 1; along > 0.05; along -= 0.12) for (let out = 1; out >= 0; out -= 0.2) {
    const spots = [[0, 0], [foot, 0], [-foot, 0], [0, foot], [0, -foot]].map(([dx, dz]) => heightAt(points, x * out + dx, z * along + dz, face)); if (spots.some((y) => y === null)) continue;
    return [x * out, face * Math.min(...spots.map((y) => y * face)), z * along, face];
  }
  return [0, heightAt(points, 0, 0, face) ?? 0, 0, face];
};

/** What battle/scene.js takes as the look of his Cruisers: { k: the kind as battleKinds.js kindOf gives one, how: what models.js bakes it from }. */
export const cruiserOf = (design) => {
  const k = KINDS.cruiser, look = `design-${designKey(design)}`, how = { ...designMade(design), long: SHIP_METRES.cruiser / METRES, plates: 0.16 }, { shape } = bake(look, { ...how, fine: false }), points = shape.attributes.position.array; shape.computeBoundingBox(); const { min, max } = shape.boundingBox, half = [Math.max(-min.x, max.x), Math.max(-min.y, max.y), Math.max(-min.z, max.z)]; shape.dispose();
  const guns = k.guns.map((g) => ({ ...g, at: g.at.map(([x, y, z, face]) => (face ? standing(points, (x / k.half[0]) * half[0], (z / k.half[2]) * half[2] * 0.9, face, g.kind === "slug" ? 0.5 : 0.2) : [x, y, z, face])) }));
  return { k: Object.freeze({ ...k, look, size: 1, half, guns }), how };
};
