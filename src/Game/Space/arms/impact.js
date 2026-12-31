/*! Open Historia — what a shot does where it lands, wherever that is: on a wall, in glass, in a lamp, in somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two places a weapon is fired in (fight.js where he walks, made/law/gun.js in the streets of a made city) both ask here, so that a shot looks and sounds the same everywhere. Which weapons
// know this is feel.js; everything here has a fixed most (marks.js, debris.js, sparks.js), whatever goes on.
import { createDebris } from "./debris.js";
import { createGore, goreNow } from "./gore.js";
import { createMarks, MARK } from "./marks.js";
import { createSurface } from "./surface.js";

// A pane goes once so many shots have gone into it within so many metres and seconds.
const PANE = Object.freeze({ shots: 3, near: 0.75, within: 25 });
/** `scene`: where its marks and chips hang; `world`: what can be hit; `ground(x, z)`; `sun`: { value } the light there; `film`: made/look.js's, or null; `dress(material)`: what the place does to a material so that it is lit as all there is; `level()`: how much blood. */
export const createImpact = ({ scene, world = scene, camera, ground, sparks, sounds, sun, film = null, dress, skips, level = goreNow, dice = Math.random }) => {
  const surface = createSurface({ scene: world, skips }), marks = createMarks({ scene, surface, camera, sun, film, dice }), debris = createDebris({ scene, ground, dress, dice }), gore = createGore({ sparks, marks, surface, ground, level, dice }); let panes = [], gaps = [], now = 0, chimes = 0;
  const inGap = (at) => gaps.some((one) => Math.hypot(...one.at.map((v, k) => v - at[k])) < one.wide);
  return {
    surface, marks, debris, gore,
    /** What a shot meets (surface.js `ray`), and it flies on through a pane that is broken there. */
    ray(from, way, far, past = 0) { let from_ = past; for (let n = 0; n < 5; n += 1) { const hit = surface.ray(from, way, far, from_); if (!hit || hit.of !== "glass" || !gaps.length || !inGap(hit.at)) return hit; if (!hit.clear) return { ...hit, gone: true }; from_ = hit.far + 0.02; } return null; },
    /** Something went into what is drawn there: `hit` is surface.js's; `way`: where it flew; `feel`: the weapon's (feel.js). */
    lands(hit, way, feel) {
      const { at, n, of, tint, stays, far, clear } = hit; if (hit.gone) return; const { hole, chips, dust } = feel.wall, back = n.map((v, k) => v * 0.8 - way[k] * 0.35), wide = hole * (0.8 + dice() * 0.5);
      if (of === "glass") {
        panes = panes.filter((one) => now - one.when < PANE.within); const here = panes.filter((one) => Math.hypot(...one.at.map((v, k) => v - at[k])) < PANE.near); panes.push({ at, when: now }); if (panes.length > 40) panes.shift();
        if (here.length + 1 >= PANE.shots) { panes = panes.filter((one) => !here.includes(one) && one.at !== at); const big = 0.62 + dice() * 0.3; marks.lifts(at, big * 0.7, [MARK.star, MARK.pane]); gaps.push({ at, wide: big * 0.42 }); if (gaps.length > 40) gaps.shift(); marks.put(MARK.pane, at, n, big, { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0] }); debris.throws(at, n, 22, { size: 0.085, speed: 2.2, tint: [0.62, 0.78, 0.80], flat: true }); sparks.burst("glass", at, back, 2); sounds.glass(far, true); return; }
        marks.put(MARK.star, at, n, hole * (2.6 + dice() * 1.6), { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0] }); debris.throws(at, n, 4, { size: 0.02, speed: 1.8, tint: [0.62, 0.78, 0.80], flat: true }); sparks.burst("glass", at, back, 0.6); sounds.glass(far, false); return;
      }
      if (of === "light") { marks.put(MARK.dead, at, n, 0.55, { only: "light", stays }); marks.put(MARK.dent, at, n, wide * 0.6, { stays }); debris.throws(at, n, 5, { size: 0.025, speed: 2, tint: [0.7, 0.8, 0.8], flat: true }); sparks.burst("steel", at, back, 1.3); sounds.lamp(far); return; }
      if (of === "metal") { marks.put(MARK.dent, at, n, wide * 0.62, { stays }); sparks.burst("steel", at, back, 1.1); if (now - chimes > 0.09) { chimes = now; sounds.steel(far, 0.55); if (dice() < 0.3) sounds.glances(far); } return; }
      marks.put(MARK.hole, at, n, wide, { stays }); debris.throws(at, n, chips, { size: 0.028, speed: 2.8, tint: tint.map((v) => Math.max(0.05, v)) }); sparks.burst("wall", at, back, dust); sounds.stone(far);
    },
    step(dt) { now += dt; surface.warms(); gore.step(dt); marks.step(dt); debris.step(dt); }, clear() { panes = []; gaps = []; marks.clear(); debris.clear(); gore.clear(); }, dispose() { marks.dispose(); debris.dispose(); },
  };
};
