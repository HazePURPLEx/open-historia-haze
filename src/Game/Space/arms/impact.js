/*! Open Historia — what a shot does where it lands, wherever that is: on a wall, in glass, in a lamp, in somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two places a weapon is fired in (fight.js where he walks, made/law/gun.js in the streets of a made city) both ask here, so that a shot looks and sounds the same everywhere. Which weapons
// know this is feel.js; everything here has a fixed most (marks.js, debris.js, sparks.js), whatever goes on.
import { createCleaves } from "./cleave.js";
import { createDebris } from "./debris.js";
import { createGore, goreNow } from "./gore.js";
import { createMarks, MARK } from "./marks.js";
import { createSurface } from "./surface.js";

// A pane goes once so many shots have gone into it within so many metres and seconds.
const PANE = Object.freeze({ shots: 2, near: 1.1, within: 25 }), WORN = Object.freeze({ near: 0.5, within: 12 });
// What lightning does to each: how far its forks are burnt (metres), soot, what melts, a hole, how many pieces fly how fast, and how many times it runs on.
const BOLT = Object.freeze({ sand: { forks: 1.7, soot: 0.9, melt: 0.17, crater: 0.36, chips: 26, size: 0.05, speed: 4.2, runs: 6 }, stone: { forks: 1.3, soot: 0.8, melt: 0.15, crater: 0.5, chips: 24, size: 0.11, speed: 4.2, runs: 5 }, bone: { forks: 0.8, soot: 0.6, melt: 0.12, crater: 0.3, chips: 16, size: 0.07, speed: 3.6, runs: 4 }, metal: { forks: 0.7, soot: 0.5, melt: 0.15, crater: 0, chips: 0, size: 0, speed: 0, runs: 6 }, leaf: { forks: 0.5, soot: 0.5, melt: 0.1, crater: 0, chips: 0, size: 0, speed: 0, runs: 3 } });
/** `scene`: where its marks and chips hang; `world`: what can be hit; `ground(x, z)`; `sun`: { value } the light there; `film`: made/look.js's, or null; `dress(material)`: what the place does to a material so that it is lit as all there is; `level()`: how much blood. */
export const createImpact = ({ scene, world = scene, camera, ground, sparks, sounds, sun, film = null, dress, skips, free, level = goreNow, dice = Math.random }) => {
  const surface = createSurface({ scene: world, skips }), marks = createMarks({ scene, surface, camera, sun, film, dice }), debris = createDebris({ scene, ground, dress, dice }), gore = createGore({ sparks, marks, surface, ground, level, dice }), cleaves = createCleaves({ scene, ground, free, sun, sounds, raw: () => level() === "full", dice }); let panes = [], worn = [], gaps = [], now = 0, chimes = 0, line = null, hot = null, asked = 9, seen = null, probes = [];
  const inGap = (at) => gaps.some((one) => Math.hypot(...one.at.map((v, k) => v - at[k])) < one.wide);
  return {
    surface, marks, debris, gore, cleaves,
    /** What a shot meets (surface.js `ray`), and it flies on through a pane that is broken there. */
    ray(from, way, far, past = 0) { let from_ = past; for (let n = 0; n < 5; n += 1) { const hit = surface.ray(from, way, far, from_); if (!hit || hit.of !== "glass" || !gaps.length || !inGap(hit.at)) return hit; if (!hit.clear) return { ...hit, gone: true }; from_ = hit.far + 0.02; } return null; },
    /** Something went into what is drawn there: `hit` is surface.js's; `way`: where it flew; `feel`: the weapon's (feel.js). */
    lands(hit, way, feel) {
      // (What gives way is heard for what it is: not everything that isn't metal is a wall of stone.)
      const heard = (big) => { if (hit.of === "sand") sounds.ground(hit.far, big ? 1.3 : 1); else if (hit.of === "bone") sounds.bone(hit.far, big ? 1.2 : 1); else if (big) sounds.crumbles(hit.far); else sounds.stone(hit.far); };
      const { at, n, of, tint, stays, far, clear } = hit; if (hit.gone) return; const { hole, chips, big: size, dust, breaks, crater, pane } = feel.wall, back = n.map((v, k) => v * 0.8 - way[k] * 0.35), wide = hole * (0.8 + dice() * 0.5);
      if (of === "glass") {
        panes = panes.filter((one) => now - one.when < PANE.within); const here = panes.filter((one) => Math.hypot(...one.at.map((v, k) => v - at[k])) < PANE.near); panes.push({ at, when: now }); if (panes.length > 40) panes.shift();
        if (here.length + 1 >= PANE.shots) { panes = panes.filter((one) => !here.includes(one) && one.at !== at); const big = pane * (0.85 + dice() * 0.35); marks.lifts(at, big * 0.7, [MARK.star, MARK.pane]); gaps.push({ at, wide: big * 0.46 }); if (gaps.length > 40) gaps.shift(); marks.put(MARK.pane, at, n, big, { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0] }); debris.throws(at, n, 46, { size: 0.13, speed: 1.9, tint: [0.62, 0.78, 0.80], flat: true, spread: big * 0.55 }); sparks.burst("glass", at, back, 3); sounds.glass(far, true); return; }
        marks.put(MARK.star, at, n, hole * (2.6 + dice() * 1.6), { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0] }); debris.throws(at, n, 4, { size: 0.02, speed: 1.8, tint: [0.62, 0.78, 0.80], flat: true }); sparks.burst("glass", at, back, 0.6); sounds.glass(far, false); return;
      }
      if (of === "light") { marks.put(MARK.dead, at, n, 0.55, { only: "light", stays }); marks.put(MARK.dent, at, n, wide * 0.6, { stays }); debris.throws(at, n, 5, { size: 0.025, speed: 2, tint: [0.7, 0.8, 0.8], flat: true }); sparks.burst("steel", at, back, 2.6); sounds.lamp(far); return; }
      if (of === "metal") { if (feel.wall.melts) { marks.put(MARK.melt, at, n, feel.wall.melts * 0.85, { stays }); sounds.sears(far, 0.6, 0.3); } else marks.put(MARK.dent, at, n, wide * 0.62, { stays }); sparks.burst("steel", at, back, 1.9); if (now - chimes > 0.09) { chimes = now; sounds.steel(far, 0.55); if (dice() < 0.3) sounds.glances(far); } return; }
      const paint = tint.map((v) => Math.max(0.05, v)); if (feel.wall.melts) { marks.put(MARK.melt, at, n, feel.wall.melts * (0.85 + dice() * 0.3), { stays }); sparks.burst("steel", at, back, 2.4); sounds.sears(far, 0.8, 0.4); } worn = worn.filter((one) => now - one.when < WORN.within); const here = worn.filter((one) => Math.hypot(...one.at.map((v, k) => v - at[k])) < WORN.near); worn.push({ at, when: now }); if (worn.length > 60) worn.shift();
      // (Enough of them close together, and a piece of the wall comes off: only its face; what holds the house up stays.)
      if (here.length + 1 >= breaks) { worn = worn.filter((one) => !here.includes(one) && one.at !== at); const mid = here.reduce((sum, one) => sum.map((v, k) => v + one.at[k]), at).map((v) => v / (here.length + 1)); /* (Where the wall is open already only more of it crumbles.) */ if (!marks.near(mid, crater * 1.05, MARK.crater)) { marks.lifts(mid, crater * 0.55, [MARK.hole]); marks.put(MARK.crater, mid, n, crater * (0.85 + dice() * 0.35), { stays }); } debris.throws(mid, n, 22, { size: 0.105, speed: 2.6, tint: paint, spread: crater * 0.6 }); sparks.burst("wall", at, back, dust * 2.4); heard(true); return; }
      if (!feel.wall.melts) marks.put(MARK.hole, at, n, wide, { stays }); debris.throws(at, n, chips, { size, speed: 3.2, tint: paint }); sparks.burst("wall", at, back, dust); heard(false);
    },
    /** (`open`: the ground really opens there, made/breaks/dents.js, and needs no picture of a hole.) Something bursts at `at`, that faces `n`, and hits `wide` metres round (feel.js `blast`): a crater and soot there, and all round, as its blow gets there, panes break, lamps go out and walls are scorched. A few places are looked at in each picture. */
    blows({ at, n, wide, feel, stays = null, open = false }) {
      const { rays, reach, crater, soot, chips, atom } = feel.blast, out = at.map((v, k) => v + n[k] * 0.45), floor = [at[0] + n[0] * 0.6, ground(at[0] + n[0] * 0.6, at[2] + n[2] * 0.6), at[2] + n[2] * 0.6];
      if (!open) { marks.put(MARK.soot, at, n, soot, { stays }); marks.put(MARK.crater, at, n, crater, { stays }); } if (atom) marks.put(MARK.melt, at, n, crater * 0.9, { stays }); if (n[1] < 0.6 && at[1] - floor[1] < 3) marks.put(MARK.soot, floor, [0, 1, 0], soot);
      if (atom) for (let ring = 0; ring < 14; ring += 1) { const a = (ring * 2.39996) % 6.2832, r = ring < 5 ? 2.6 : 5.6, x = at[0] + Math.cos(a) * r, z = at[2] + Math.sin(a) * r; marks.put(MARK.soot, [x, ground(x, z), z], [0, 1, 0], soot * (ring < 5 ? 1 : 0.8), { after: 0.05 + ring * 0.02, much: ring < 5 ? 1 : 0.75 }); }
      if (!open) for (const [size, share] of [[0.24, 0.3], [0.10, 0.7]]) debris.throws(at, n, Math.round(chips * share), { size, speed: atom ? 13 : 8, tint: [0.34, 0.32, 0.30], spread: crater * 0.8 }); sounds.crumbles(2);
      for (let k = 0; k < rays; k += 1) { const y = 1 - (2 * (k + 0.5)) / rays, r = Math.sqrt(1 - y * y), a = k * 2.39996 + dice() * 0.3; if (y < -0.35) continue; probes.push({ out, way: [Math.cos(a) * r, y * 0.75, Math.sin(a) * r], far: wide * reach, wide, atom, pane: feel.wall.pane }); } if (probes.length > 400) probes.splice(0, probes.length - 400);
    },
    /** All that is left of somebody. */
    ashes([x, , z]) { const y = ground(x, z); marks.put(MARK.soot, [x, y, z], [0, 1, 0], 0.55 + dice() * 0.2); debris.throws([x, y + 0.5, z], [0, 1, 0], 9, { size: 0.05, speed: 1.2, tint: [0.10, 0.095, 0.09], spread: 0.25 }); sparks.smoke([x, y + 0.9, z], [0, 1, 0], 2); },
    /** One way its blow goes. */
    probes_(one) {
      const l = Math.hypot(...one.way), way = one.way.map((v) => v / l), hit = surface.ray(one.out, way, one.far); if (!hit || hit.gone) return; const { at, n, of, stays, far, clear } = hit, late = far / (one.atom ? 90 : 160), near = 1 - far / one.far;
      if (of === "glass") { const big = one.pane * (0.8 + dice() * 0.5); if (inGap(at)) return; gaps.push({ at, wide: big * 0.46 }); if (gaps.length > 40) gaps.shift(); marks.put(MARK.pane, at, n, big, { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0], after: late }); debris.throws(at, way, 9, { size: 0.13, speed: 5 * near + 1.5, tint: [0.62, 0.78, 0.80], flat: true, spread: big * 0.5 }); sounds.glass(far, true); return; }
      if (of === "light") { marks.put(MARK.dead, at, n, 0.6, { only: "light", stays, after: late }); sounds.lamp(far); return; }
      if (far < one.wide * 0.55 && dice() < (one.atom ? 0.5 : 0.35)) { marks.put(MARK.soot, at, n, (0.6 + 1.1 * near) * (one.atom ? 1.5 : 1), { stays, after: late, much: 0.4 + 0.6 * near }); if (of === "stone" && near > 0.55 && dice() < 0.5) { marks.put(MARK.crater, at, n, 0.3 + 0.5 * dice(), { stays, after: late }); debris.throws(at, n, 8, { size: 0.09, speed: 3, tint: hit.tint.map((v) => Math.max(0.05, v)), spread: 0.3 }); } }
    },
    /** What a beam meets just now, `ray`'s; looked for thirty times a second, however fast the pictures come. */
    held(from, way, far, dt) { asked += dt; if (asked > 0.032) { asked = 0; seen = this.ray(from, way, far, 0.4); } return seen; },
    /** A beam rests on what is drawn there, or is drawn along it: it melts a line into it, and a hole where it stays. */
    burns(hit, way, feel, dt) {
      const { at, n, of, stays, far, clear } = hit; if (hit.gone) { line = hot = null; return; } const { melts, seam, pane } = feel.wall, back = n.map((v, k) => v * 0.8 - way[k] * 0.35), apart = (a) => Math.hypot(...a.map((v, k) => v - at[k])); sounds.sears(far, 0.55, 0.22); if (dice() < dt * 26) sparks.burst("steel", at, back, 0.5);
      if (!hot || apart(hot.at) > 0.12 || hot.of !== of) hot = { at, of, since: now, laid: false }; const rests = now - hot.since;
      if (of === "glass") { line = null; if (rests > 0.16) { hot = null; const big = pane * (0.85 + dice() * 0.3); marks.lifts(at, big * 0.7, [MARK.star, MARK.pane]); gaps.push({ at, wide: big * 0.46 }); if (gaps.length > 40) gaps.shift(); marks.put(MARK.pane, at, n, big, { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0] }); debris.throws(at, n, 34, { size: 0.12, speed: 1.3, tint: [0.62, 0.78, 0.80], flat: true, spread: big * 0.55 }); sounds.glass(far, true); asked = 9; } return; }
      if (of === "light" && !marks.near(at, 0.4, MARK.dead)) { marks.put(MARK.dead, at, n, 0.55, { only: "light", stays }); sounds.lamp(far); }
      if (rests > 0.22 && !hot.laid) { hot.laid = true; if (!marks.near(at, 0.10, MARK.melt)) marks.put(MARK.melt, at, n, melts, { stays }); }
      // (A piece of the line for every so many centimetres; round a corner a new one begins.)
      if (!line || line.of !== of || line.n.reduce((sum, v, k) => sum + v * n[k], 0) < 0.92 || apart(line.at) > 1.6) { line = { at, n, of }; return; } const long = apart(line.at); if (long < 0.16) return; const up = at.map((v, k) => (v - line.at[k]) / long); marks.put(MARK.seam, at.map((v, k) => (v + line.at[k]) / 2), n, seam, { long: long / 2 + 0.004, up, stays }); line = { at, n, of };
    },
    /** The beam is off, or on nothing. */ cools() { line = hot = seen = null; asked = 9; },
    /** A blade (feel.js EDGE) runs into what is drawn there: a long cut, one that glows until it is cold if the blade burns. `along`: the way the blade lies. */
    slices(hit, way, along, edge) {
      const { at, n, of, tint, stays, far, clear } = hit; if (hit.gone) return; const [long, wide] = edge.slash, back = n.map((v, k) => v * 0.8 - way[k] * 0.35), on = (k) => at.map((v, c) => v + along[c] * k * long + n[c] * 0.02), { burns } = edge; if (burns) sounds.sears(far); else if (of !== "glass") sounds.clangs(far, of);
      if (of === "glass") { const big = 0.95 + dice() * 0.3; marks.lifts(at, big * 0.7, [MARK.star, MARK.pane]); gaps.push({ at, wide: big * 0.46 }); if (gaps.length > 40) gaps.shift(); marks.put(MARK.pane, at, n, big, { only: "glass", stays, tint: [clear ? 1 : 0, 0, 0] }); debris.throws(at, n, 40, { size: 0.12, speed: 1.6, tint: [0.62, 0.78, 0.80], flat: true, spread: big * 0.55 }); if (burns) sparks.burst("steel", at, back, 1.5); sounds.glass(far, true); return; }
      const put = { long: long * (0.85 + dice() * 0.3), up: along, stays, tint: burns ? [0, 0, 0] : [1, 0, 0] }; if (of === "light") { marks.put(MARK.dead, at, n, 0.55, { only: "light", stays }); sounds.lamp(far); } marks.put(MARK.slash, at, n, wide * (of === "metal" ? 0.8 : 1), put);
      if (of === "metal" && burns) sounds.steel(far, 0.5); for (const k of [-0.6, 0, 0.6]) sparks.burst("steel", on(k), back, (of === "metal" ? 2.2 : 1.1) * (burns ? 1 : 0.7)); if (of !== "metal" && of !== "light") { debris.throws(at, n, 7, { size: 0.03, speed: 2, tint: tint.map((v) => Math.max(0.05, v)), spread: long * 0.6 }); sparks.burst("wall", at, back, 0.6); }
    },
    /** Lightning goes into what is drawn there: forks are burnt into it that glow until they are cold, its middle melts, stone bursts open, and for a moment it runs on along it. `leaps(from, to, late)`: whoever calls draws the lightning that runs on. */
    strikes(hit, way, leaps) {
      const { at, n, of, tint, stays, far } = hit; if (hit.gone) return; if (of === "glass" || of === "light") { this.slices(hit, way, [0, 1, 0], { slash: [0.4, 0.05], burns: true }); return; }
      const { forks, soot, melt, crater, chips, size, speed, runs } = BOLT[of] || BOLT.stone, back = n.map((v, k) => v * 0.9 - way[k] * 0.25), paint = tint.map((v) => Math.max(0.05, v)), level = n[1] > 0.6;
      marks.put(MARK.soot, at, n, soot, { stays, much: 0.75 }); if (crater) marks.put(MARK.crater, at, n, crater * (0.85 + dice() * 0.3), { stays }); marks.put(MARK.forks, at, n, forks * (0.85 + dice() * 0.3), { stays }); marks.put(MARK.melt, at, n, melt, { stays });
      if (chips) debris.throws(at, n, chips, { size, speed, tint: paint, spread: soot * 0.35 }); sparks.burst("steel", at, back, of === "metal" ? 3 : 1.4); if (of !== "metal") { sparks.burst(of === "sand" ? "ground" : "wall", at, back, 2); sparks.smoke(at, [0, 0.7, 0], 3); }
      if (of === "metal") sounds.steel(far, 0.6); else if (of === "sand") sounds.ground(far, 1.5); else sounds.crumbles(far); sounds.sears(far, 1);
      const side = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [1, 0, 0], l = Math.hypot(...side), u = side.map((v) => v / l), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], first = dice() * 6.283, off = (p) => p.map((w, k) => w + n[k] * 0.05);
      for (let k = 0; k < runs; k += 1) { const a = first + (k * 6.283) / runs + dice() * 0.6, r = forks * (0.7 + 0.8 * dice()), to = at.map((w, c) => w + (u[c] * Math.cos(a) + v[c] * Math.sin(a)) * r); if (level) to[1] = ground(to[0], to[2]); leaps(off(at), off(to), 0.06 + 0.07 * k); }
    },
    step(dt) { now += dt; surface.warms(); /* (As many as fit into a thousandth of a second, and one at least.) */ if (probes.length) { const until = performance.now() + 1; do this.probes_(probes.shift()); while (probes.length && performance.now() < until); } gore.step(dt); cleaves.step(dt); marks.step(dt); debris.step(dt); }, clear() { probes = []; panes = []; worn = []; gaps = []; marks.clear(); debris.clear(); gore.clear(); cleaves.clear(); }, dispose() { marks.dispose(); debris.dispose(); cleaves.dispose(); },
  };
};
