/*! Open Historia — silver grass and flowers in uneven patches © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `meadow` (runtime/space/age/worldThemes.js), in place of the ordinary grass. Where it is damp near the water it stands high and thick; further out it goes over into patches with moss between them, and flowers stand in drifts along their edges. Drawn round him only, and lower
// towards the end of what is drawn, so that nobody sees where it stops. (The flowers' picture: scripts/space-age/velune/wisteria.py.)
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, SRGBColorSpace, TextureLoader } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { leafStuff, many } from "./green.js";
import { createField } from "./strewn.js";

export const REACH = Object.freeze({ grass: 92, flowers: 84 });
// (Room for the thickest place there is: where there was too little, the squares he had walked to last stayed bare.)
const ROOM = { grass: 36000, flowers: 11000 };
// Thin blades, dark at the ground and silver at the tip, some with an ear of seeds.
const blades = (tones, root) => {
  const W = 512, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), from = new Color(root), at = new Color();
  for (let n = 0; n < 74; n += 1) {
    const x = 26 + hash(n, 1, 12) * (W - 52), h = 70 + 176 * hash(n, 2, 12) ** 0.8, lean = (hash(n, 3, 12) - 0.5) * 90, tone = new Color(tones[n % (tones.length - 1)]).multiplyScalar(0.72 + 0.5 * hash(n, 4, 12)), wide = 1.5 + 1.5 * hash(n, 5, 12), STEPS = 14;
    for (let k = 0; k < STEPS; k += 1) { const a = k / STEPS, b = (k + 1.15) / STEPS, X = (t) => x + lean * t ** 2.1, Y = (t) => H - h * (t - 0.12 * Math.abs(lean / 90) * t * t); g.strokeStyle = at.copy(from).lerp(tone, Math.min(1, 0.12 + a * 1.25)).getStyle(); g.lineWidth = wide * 2 * (1 - 0.75 * a); g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); }
    if (n % 4 === 0) { g.fillStyle = tones.at(-1); for (let k = 0; k < 9; k += 1) { const t = 0.8 + 0.2 * (k / 8), px = x + lean * t ** 2.1, py = H - h * (t - 0.12 * Math.abs(lean / 90) * t * t); g.beginPath(); g.ellipse(px + (k % 2 ? 2.2 : -2.2), py, 1.7, 3.6, (k % 2 ? 0.5 : -0.5), 0, 6.3); g.fill(); } }
  }
  const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace; map.anisotropy = 4; return map;
};
// Three pictures of one tuft that cross, each `wide` by `high`.
const tuft = (wide, high) => { const at = [], normal = [], uv = [], index = []; for (let n = 0; n < 3; n += 1) { const a = (n / 3) * Math.PI, c = (Math.cos(a) * wide) / 2, s = (Math.sin(a) * wide) / 2, o = n * 4; at.push(-c, 0, -s, c, 0, s, c, high, s, -c, high, -s); for (let k = 0; k < 4; k += 1) normal.push(0, 1, 0); uv.push(0, 0, 1, 0, 1, 1, 0, 1); index.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new BufferGeometry(); for (const [name, rows, size] of [["position", at, 3], ["normal", normal, 3], ["uv", uv, 2]]) g.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); g.setIndex(index); return g; };
// (Between two patches it stands as well, lower and thinner, so that he never walks over bare ground there; further off than SHORT the moss is enough.)
const BETWEEN = 0.88, LOWER = 0.62, SHORT = 52;
/** How thick the grass stands at x, z, and how thick the flowers, 0 to 1 each, by how far the pattern is moved. */
export const patchAt = (x, z, s) => Math.max(step(0.50, 0.59, cloudy(x / 23 + s, z / 23, 95, 3)), 0.9 * step(0.62, 0.70, cloudy(x / 6.5 + s, z / 6.5, 97, 2))), driftAt = (x, z, s) => step(0.50, 0.60, cloudy(x / 15 + s + 9, z / 15, 98, 3));
const mean = (of, far, apart, s) => { let sum = 0, many = 0; for (let x = -far; x <= far; x += apart) for (let z = -far; z <= far; z += apart) if (x * x + z * z <= far * far) { sum += of(x, z, s); many += 1; } return sum / many; };
/** How far the pattern is moved at a place with such a number of its own: each has another, but he always comes down where the meadow is thick round him, not on the moss between two patches. */
const THICK = [[patchAt, 20, 4, 0.66], [patchAt, 90, 11, 0.46], [driftAt, 20, 4, 0.36], [driftAt, 90, 11, 0.38]];
export const movedBy = (seed) => { if (!seed) return 0; let best = 0, most = -1; for (let n = 0; n < 80; n += 1) { const s = (seed % 977) * 0.61 + n * 37.7; let least = 1; for (const [of, far, apart, wants] of THICK) { least = Math.min(least, mean(of, far, apart, s) / wants); if (least <= most) break; } if (least > most) { most = least; best = s; } if (most >= 1) break; } return best; };
/** `all`: what the rest of the picture is drawn with (scene.js); `theme`. Used as scrub.js is. */
export const createMeadow = (all, theme) => {
  const group = new Group(), map = blades([...theme.blades, theme.tips], theme.roots), petals = new TextureLoader().load(`${import.meta.env?.BASE_URL || "/"}space-age/wild/meadow-flower.webp`); petals.colorSpace = SRGBColorSpace; petals.anisotropy = 4;
  const stuffs = { grass: leafStuff(all, map, { test: 0.32, key: "meadow" }), flowers: leafStuff(all, petals, { test: 0.36, key: "meadow-flower" }) }, shapes = { grass: tuft(0.95, 0.5), flowers: tuft(0.9, 0.9) }, drawn = {}; for (const name of ["grass", "flowers"]) { drawn[name] = many(shapes[name], stuffs[name], ROOM[name], { shade: false, tone: name === "grass" ? 1.45 : 2.3 }); group.add(drawn[name].mesh); }
  let fields = null, last = null, busy = true, hole = null; const id = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & 0x7ffffff;
  const draw = (x, z) => { for (const name of ["grass", "flowers"]) { const far = REACH[name], rows = []; for (const one of fields[name].round(x, z, far)) { if (rows.length >= ROOM[name] || (hole && Math.hypot(one.x - hole.x, one.z - hole.z) < hole.r - 2)) continue; const off = Math.hypot(one.x - x, one.z - z), low = one.low ? 1 - step(SHORT * 0.6, SHORT, off) : 1 - step(far * 0.6, far, off); if (low > 0.12) rows.push({ ...one, tall: one.tall * (0.25 + 0.75 * low) }); } drawn[name].fill(rows); } };
  return {
    group,
    from({ height, sea, keepOff, seed = 0 }) {
      last = null; busy = true; const s = movedBy(seed), wet = (x, z, y) => 1 - step(1.1, 2.4, y - sea(x, z)), thick = (x, z, damp) => Math.max(patchAt(x, z, s), damp * step(0.30, 0.44, cloudy(x / 13, z / 13 + s, 96, 2)));
      const land = (x, z, over) => { const y = height(x, z); return y - sea(x, z) < over || Math.max(Math.abs(height(x + 1.5, z) - y), Math.abs(height(x, z + 1.5) - y)) > 0.9 || keepOff(x, z) < 0.7 ? null : y; };
      fields = {
        grass: createField({ cell: 0.74, reach: REACH.grass, seed: 900 + (seed % 97), make(x, z, i, j) { const luck = hash(i, j, 902), y = land(x, z, 0.62 + 0.25 * hash(i, j, 903)); if (y === null) return null; const damp = wet(x, z, y), much = thick(x, z, damp); if (luck > 0.95 * Math.max(much, BETWEEN)) return null; return { x, z, y: y - 0.03, id: id(i, j), low: luck > 0.95 * much, r: 0.8 + 0.6 * hash(i, j, 904), tall: (0.42 + 0.55 * Math.max(much, LOWER)) * (0.7 + 0.6 * hash(i, j, 905)) * (0.75 + 0.5 * damp) }; } }),
        flowers: createField({ cell: 0.92, reach: REACH.flowers, seed: 910 + (seed % 97), make(x, z, i, j) { const drift = driftAt(x, z, s); if (hash(i, j, 912) > 0.6 * drift + 0.09) return null; const y = land(x, z, 0.8); if (y === null) return null; return { x, z, y: y - 0.05, id: id(i, j) + 7, r: 0.62 + 0.5 * hash(i, j, 914), tall: 0.75 + 0.5 * hash(i, j, 915) }; } }),
      };
    },
    /** Nothing stands under his ship: { x, z, r }, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { if (!fields) return false; const was = busy, until = now ? Infinity : performance.now() + 1.5; busy = false; for (const one of Object.values(fields)) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 4)) return false; last = { x, z }; draw(x, z); return true; },
    dispose() { for (const one of [map, petals, ...Object.values(stuffs), ...Object.values(shapes), drawn.grass.mesh, drawn.flowers.mesh]) one.dispose(); },
  };
};
