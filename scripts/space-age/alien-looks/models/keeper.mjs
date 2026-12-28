// An Ordin Keeper: two metres and a half of plates that hang to the floor, exactly as it was made. Nothing on it is mended, because nothing on it has ever been let break. Looks along +z.
import { abs, atan2, bake, ball, block, both, cut, egg, hypot, join, limb, max, min, mix, PI, sin, soft } from "../sculpt.mjs";
import { drum, hand, joint, now, paintOf, rod, sign, start, take } from "./machine.mjs";
const f = (sx, y, z) => {
  start(); const x = abs(sx);
  take(drum(sx, y, z, 0, 0.05, 0, 0.42, 0.05, 0.012), "dark"); take(drum(sx, y, z, 0, 0.115, 0, 0.4, 0.012, 0.004), "brass");
  // Sixteen long plates round a dark core, each lapping over the next, all of one length.
  const oval = 0.8, a = atan2(z / oval, sx), n = 16, t = ((a / (2 * PI)) * n + 40), k = t - Math.floor(t), up = soft(0.12, 1.5, y), wide = mix(0.375, 0.27, up) + 0.035 * soft(1.15, 1.55, y), r = hypot(sx, z / oval); take(max(r - wide + 0.035, abs(y - 0.8) - 0.72) * 0.8, "dark");
  take(max(abs(r - wide - 0.016 * (k - 0.5)) - 0.013, (0.02 - min(k, 1 - k)) * 0.14, abs(y - 0.79) - 0.65) * 0.72, "ivory"); for (const h of [0.2, 1.3]) take(max(abs(r - (mix(0.375, 0.27, soft(0.12, 1.5, h)) + 0.035 * soft(1.15, 1.55, h)) - 0.012) - 0.02, abs(y - h) - 0.014) * 0.75, "brass");
  // The yoke of its shoulders, as straight as a lintel, and the breast with the sign.
  take(block(sx, y, z, 0, 1.66, -0.01, 0.46, 0.105, 0.15, 0.025), "ivory"); take(max(abs(r - 0.29) - 0.03, abs(y - 1.44) - 0.045) * 0.8, "ivory"); take(max(r - 0.3, abs(y - 1.485) - 0.016) * 0.8, "brass"); take(block(sx, y, z, 0, 1.66, -0.01, 0.466, 0.014, 0.156, 0.008), "brass"); take(block(sx, y, z, 0, 1.6, 0.17, 0.13, 0.13, 0.045, 0.02), "ivory"); sign(sx, y, z, [0, 1.6, 0.217], 0.092, "brass");
  // Two long arms, folded before it, one hand laid over the other.
  const el = [0.5, 1.16, 0.06], wr = [0.13, 1.115, 0.4]; joint(x, y, z, [0.44, 1.62, -0.01], 0.09); { const u = limb(x, y, z, [0.48, 1.6, 0], el, 0.075, 0.062); take(u, "ivory"); take(both(u - 0.006, abs(y - 1.4) - 0.012, 0.004), "brass"); } joint(x, y, z, el, 0.07); { const u = limb(x, y, z, el, wr, 0.06, 0.044); take(u, "ivory"); take(both(u - 0.006, abs(x - 0.2) - 0.01, 0.004), "brass"); }
  if (sx > 0) hand(sx, y, z, [0.13, 1.125, 0.405], [-1, 0.0, 0.12], [0, 0.25, 1], 1.25, "steel"); else hand(sx, y, z, [-0.13, 1.105, 0.45], [1, -0.05, 0.02], [0, 0.2, -1], 1.25, "steel");
  // Its head: a deep lintel and two posts, like the doors it keeps, and behind shut slats a light that never wavers.
  take(drum(sx, y, z, 0, 1.8, -0.01, 0.075, 0.07), "dark"); for (const h of [1.79, 1.825]) take(drum(sx, y, z, 0, h, -0.01, 0.083, 0.008, 0.003), "brass"); { const h = cut(block(sx, y, z, 0, 2.07, 0, 0.125, 0.21, 0.13, 0.022), block(sx, y, z, 0, 2.05, 0.15, 0.078, 0.145, 0.1, 0.008), 0.008); take(h, "ivory"); take(block(sx, y, z, 0, 2.285, 0, 0.15, 0.028, 0.155, 0.01), "ivory"); take(block(sx, y, z, 0, 2.247, 0, 0.13, 0.008, 0.135, 0.004), "brass"); take(block(sx, y, z, 0, 2.05, 0.055, 0.076, 0.143, 0.012, 0.003), y > 2.085 && y < 2.125 ? "still" : "dark"); for (let i = 0; i < 9; i += 1) take(block(sx, y - 0.35 * (z - 0.09), z, 0, 1.925 + i * 0.031, 0.09, 0.077, 0.004, 0.018, 0.002), "brass"); }
  return now.near;
};
bake("keeper", f, { from: [-0.68, -0.02, -0.5], to: [0.68, 2.34, 0.68], cell: Number(process.env.CELL || 0.0068), open: 0.14, paint: paintOf({ ivory: { c: [0.33, 0.315, 0.275], rough: 0.24, metal: 0, bump: 0.05 }, brass: { c: [0.5, 0.35, 0.16], rough: 0.2, metal: 1, bump: 0.05 }, steel: { c: [0.5, 0.49, 0.46], rough: 0.2, metal: 0.9, bump: 0.05 }, still: { c: [0.8, 0.7, 0.5], rough: 0.4, glow: 0.55 } }) });
