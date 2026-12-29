/*! Open Historia — the grass and bushes round somebody who walks out of a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same grass as where a ship lands (outdoors.js), on the land walk/scene.js draws round a city, whose trees and stones are its own.
import { createGrassShape, createTreeShapes, many } from "./green.js";
import { MOST_GRASS, themed, thinned } from "./outdoors.js";
import { createStrewn } from "./strewn.js";

/** `walk`: scene.js createWalk()'s; `bars`: how alive it is there. Call `near(x, z)` before each picture; `now`: everything at once. On a world where nothing grows it does nothing. */
export const createTurf = (walk, { bars, seed = 0, ms = 1.5 }) => {
  const edge = walk.edge - 20, { fields } = createStrewn({ height: (x, z) => walk.ground(x, z), sea: walk.sea, bars, seed, keepOff: (x, z) => (Math.max(Math.abs(x), Math.abs(z)) > edge ? 0 : walk.land.beside(x, z)), ...themed(walk.theme) });
  if (!fields.grass) return { near() {}, dispose() {} };
  const blades = createGrassShape(walk.all, walk.theme), shapes = createTreeShapes(walk.all), grass = many(blades.shape, blades.material, MOST_GRASS, { shade: false, tone: 0.8 }), low = many(shapes.bush, shapes.leafy, 1500, { shade: false }); grass.fill([]); low.fill([]); walk.scene.add(grass.mesh, low.mesh);
  let last = null, busy = true;
  return {
    near(x, z, now = false) {
      const was = busy, until = now ? Infinity : performance.now() + ms; busy = false; for (const one of [fields.grass, fields.bushes]) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; }
      if (!now && last && !(was && !busy) && Math.hypot(x - last.x, z - last.z) < 2.5) return; last = { x, z };
      grass.fill(fields.grass.round(x, z).slice(0, MOST_GRASS).map(thinned(x, z)).filter(Boolean)); low.fill(fields.bushes.round(x, z).slice(0, 1500).map((one) => ({ ...one, y: one.y + one.r * 0.5 })));
    },
    dispose() { for (const one of [blades, shapes, grass.mesh, low.mesh]) one.dispose(); },
  };
};
