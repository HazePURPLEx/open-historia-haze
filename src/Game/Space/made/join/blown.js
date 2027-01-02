/*! Open Historia — made worlds in the game: what is in the air of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Dust, snow, ash or sparks round whoever is there, and tall whirls of dust that wander over the plain: made/weather.js draws them, in the light and the haze of the game's own air. Two calls to the graphics card.
// It takes the place of walk/mist.js and walk/dust.js on a world that is made from a description: the same `group`, `from`, `near` and `dispose`.
import { Group } from "three";
import { FAR, SKY } from "../../walk/air.js";
import { createField } from "../../walk/strewn.js";
import { hash, rgb } from "../noise.js";
import { createWeather } from "../weather.js";

// (What made/look.js AIR says there, said with the game's own sky. `lamps`: how much of the night there is.)
const AIR = `uniform vec3 eye;uniform sampler2D grain;uniform float lamps;${SKY}${FAR}vec3 hazed(vec3 c,vec3 at){return seenFar(c,at,eye);}vec3 shown(vec3 c){return c;}\n#define sunlit sunTint\n#define rim (dustLow*airy.y)\n`;
// (On a special world smoke or steam may stand still over its mouths, as its description has it: `still`.)
// (One of these squares in so many has a whirl in it, and as far off as this one still sees it, in metres.)
const CELL = 900, SOME = 0.34, REACH = 4200, MOST = 12;
/** `all`: walk/scene.js; `say`: which.js; `calm`: he wants less that moves. Null where nothing is in the air. */
export const createBlown = (all, say, { calm = false } = {}) => {
  const whirl = say.plumes?.find((one) => one.spin) || (say.special && say.plumes?.[0]) || null, still = Boolean(whirl && !whirl.spin), [cell, reach] = !still ? [CELL, REACH] : whirl.high > 400 ? [6000, 15000] : [230, 1900]; if (!say.weather && !whirl) return null;
  const empty = { ...whirl, at: [0, 0], y: 0, high: 0, wide: 0 }, eye = { value: null }, own = createWeather({ seed: say.seed, weather: say.weather, plumes: whirl ? Array.from({ length: MOST }, () => empty) : null }, { ...all, eye }, AIR), group = new Group(), tall = whirl && own.meshes.at(-1).geometry; let field = null, last = null, busy = true; group.add(...own.meshes);
  // (Both follow his eyes: where these are is known when they are drawn.)
  for (const mesh of own.meshes) { mesh.onBeforeRender = (_, __, camera) => { eye.value = camera.position; mesh.material.uniformsNeedUpdate = true; }; } eye.value = group.position;
  const stand = (x, z) => {
    const rows = field.round(x, z).slice(0, MOST), { from, how, hue, spins } = tall.attributes, puffs = tall.instanceCount0 / MOST, [red, green, blue] = rgb(whirl.colour); tall.instanceCount = rows.length * puffs;
    rows.forEach((one, r) => { for (let k = 0; k < puffs; k += 1) { const n = r * puffs + k; from.setXYZW(n, one.x, one.y, one.z, (k + 0.5 * hash(k, r, 3)) / puffs); how.setXYZW(n, one.high, one.wide, whirl.lean ?? 0.4, one.up); hue.setXYZW(n, red, green, blue, 0); spins.setX(n, calm ? one.spin * 0.4 : one.spin); } }); for (const one of [from, how, hue, spins]) one.needsUpdate = true;
  };
  if (tall) tall.instanceCount0 = tall.instanceCount;
  return {
    group,
    /** Whose ground it is now. */
    from({ height, seed = 0 }) { last = null; busy = true; if (tall) field = createField({ cell, reach, seed: 740 + (seed % 97), make: (x, z, i, j) => (hash(i, j, 741 + (seed % 97)) > SOME ? null : { x, z, y: height(x, z) - 4, high: still ? whirl.high * (0.7 + 0.5 * hash(i, j, 742)) : 150 + 230 * hash(i, j, 742), wide: still ? whirl.wide * (0.7 + 0.5 * hash(i, j, 743)) : 18 + 16 * hash(i, j, 743), up: (whirl.up ?? 0.05) * (0.9 + 0.5 * hash(i, j, 744)), spin: (whirl.spin || 0) * (0.8 + 0.4 * hash(i, j, 745)) }) }); },
    /** He is at x, z. `now`: everything at once. (By night they are not seen.) */
    near(x, z, now = false) { if (!field) return; own.meshes.at(-1).visible = all.toSun.value.y > -0.09; const was = busy, until = now ? Infinity : performance.now() + 1; busy = !field.work(x, z, until, () => performance.now()); if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 200) { last = { x, z }; stand(x, z); } },
    dispose() { own.dispose(); },
  };
};
