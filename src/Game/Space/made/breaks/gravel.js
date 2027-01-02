/*! Open Historia — the Fate Engine: the small stones a break throws about, and that stay lying © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The smallest pieces of a broken rock are too many to be worked out as bodies. They are the same small blocks that lie about on the land (kitStone.js), drawn by the world with all the rest, and only fly, bounce and lie. Of more than MOST the oldest go.
import { ROW } from "../spread.js";

const MOST = 1500, NAMES = ["block0", "block1", "block2"], DRAG = 0.25;
export const createGravel = ({ made, ground, pull, dice = Math.random }) => {
  const draws = NAMES.map((name) => (made.rows[name] ? made.moving(name) : null)), each = MOST / NAMES.length, lists = NAMES.map(() => new Float32Array(each * ROW)), flies = NAMES.map(() => []), many = NAMES.map(() => 0), next = NAMES.map(() => 0); let eye = null;
  const wild = (k) => (dice() - 0.5) * 2 * k, sized = () => 0.3 + 0.7 * dice() ** 3;
  return {
    /** `count` stones fly off from `at`. `size`: the largest of them, in metres; `tint`: what colour they are where they broke. */
    throws(at, count, { size = 0.1, speed = 5, spread = 0.4, tint = [0.5, 0.4, 0.3], up = 0.7 } = {}) { for (let k = 0; k < count; k += 1) { const n = Math.floor(dice() * 2.999), list = lists[n], i = next[n], o = i * ROW, a = dice() * 6.2832, v = speed * (0.15 + dice() ** 1.4), big = size * sized(), pale = 0.6 + dice() * 0.6, h = wild(1); next[n] = (i + 1) % each; many[n] = Math.min(each, Math.max(many[n], i + 1)); flies[n] = flies[n].filter((one) => one.i !== i); list.set([at[0] + Math.cos(a) * spread * dice(), at[1] + h * spread, at[2] + Math.sin(a) * spread * dice(), a, big, big * (0.6 + dice() * 0.6), ...tint.map((c) => Math.min(1, c * pale)), dice()], o); flies[n].push({ i, vx: Math.cos(a) * v, vy: v * up * (0.2 + dice()), vz: Math.sin(a) * v, spin: wild(14) }); } eye = null; },
    step(dt) {
      const c = made.camera.position, turned = !eye || Math.hypot(c.x - eye[0], c.y - eye[1], c.z - eye[2]) > 1; for (let n = 0; n < NAMES.length; n += 1) {
        const list = lists[n]; if (flies[n].length) flies[n] = flies[n].filter((one) => { const o = one.i * ROW, k = Math.exp(-DRAG * dt); one.vy -= pull * dt; one.vx *= k; one.vz *= k; list[o] += one.vx * dt; list[o + 1] += one.vy * dt; list[o + 2] += one.vz * dt; list[o + 3] += one.spin * dt; const floor = ground(list[o], list[o + 2]) - list[o + 5] * 0.12; if (list[o + 1] > floor) return true; list[o + 1] = floor; if (one.vy > -1 && Math.hypot(one.vx, one.vz) < 0.5) return false; one.vy = Math.abs(one.vy) * 0.28; one.vx *= 0.6; one.vz *= 0.6; one.spin *= 0.5; return true; });
        if (flies[n].length || turned) draws[n]?.(list, many[n]);
      } if (turned) eye = [c.x, c.y, c.z];
    },
  };
};
