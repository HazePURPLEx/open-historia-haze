/*! Open Historia — where the woods stand, for the ground as it is seen from high up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Trees are only set down within a kilometre of him (outdoors.js). Further off, and from high above, the ground itself shows the crowns, in the same places: a small map says how thickly they stand, and groundLook.js draws them from it.
import { DataTexture, LinearFilter, RedFormat, Vector4 } from "three";

/** How far the map reaches, from one side to the other, in metres; how many points it has each way. */
export const ACROSS = 16000, POINTS = 256;
/** Belongs to a ground's look (groundLook.js lookOf): the map, and { x, z: its middle, z: 1 over how wide, w: how much of it shows }. */
export const noWoods = () => ({ woods: { value: Object.assign(new DataTexture(new Uint8Array(4), 1, 1, RedFormat), { needsUpdate: true }) }, woodsAt: { value: new Vector4(0, 0, 1 / ACROSS, 0) } });
/** `look`: the ground's. `begin(thick)`: a new map, `thick(x, z)` 0 to 1 how thickly trees stand there, or null for none; `work(until, clock)`: goes on with it, and says whether it is done; `show(dt)`: lets it come little by little. */
export const createWoods = (look) => {
  const data = new Uint8Array(POINTS * POINTS), map = new DataTexture(data, POINTS, POINTS, RedFormat); map.magFilter = map.minFilter = LinearFilter; let ask = null, at = POINTS * POINTS;
  return {
    begin(thick) { ask = thick; at = thick ? 0 : POINTS * POINTS; look.woodsAt.value.w = 0; },
    work(until = Infinity, clock = () => 0) {
      if (at >= data.length) return true; const step = ACROSS / POINTS;
      for (; at < data.length; at += 1) { if (at % 8 === 0 && clock() >= until) return false; data[at] = 255 * ask(((at % POINTS) + 0.5) * step - ACROSS / 2, (Math.floor(at / POINTS) + 0.5) * step - ACROSS / 2); }
      map.needsUpdate = true; look.woods.value = map; return true;
    },
    show(dt) { if (ask && at >= data.length) look.woodsAt.value.w = Math.min(1, look.woodsAt.value.w + dt); },
    dispose() { map.dispose(); },
  };
};
