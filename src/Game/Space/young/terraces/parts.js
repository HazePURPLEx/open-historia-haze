/*! Open Historia — the ten places of a Berrotur house and the common record © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { builder, circle, rounded } from "../../walk/shapes.js";
import { createSolid } from "../../walk/solid.js";
import { surface, grey, slate, gold, teal, lamp } from "./look.js";
import { TURN, BAY, RIM, polar, belts, ground, homes } from "./plan.js";

const { sin, cos, PI } = Math;
const { stone, polish, water, leaf, light, paving, screen, record } = surface;
const metal = surface.gold;
const point = (r, a, y) => [r * sin(a), y, r * cos(a)];
const times = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };

// A solid curved strip. Angles increase from south towards east, so the lower
// edge followed by the upper edge faces outwards.
function course(b, at, start, end, bottom, top, kind, colour, steps, depth) {
  b.sheet((u, v) => {
    const a = start + u * (end - start);
    return at(a, bottom(a) * (1 - v) + top(a) * v);
  }, steps, 1, kind, colour, { thick: depth, skin: (u, v) => [u * steps, v] });
}

function house(b, { x, z, angle, high, hand }, lamps) {
  const at = (a, y, r = 5.9) => [x + r * sin(angle + a), y, z + r * cos(angle + a)];
  const side = (a) => 0.5 - 0.35 * cos(a) + 0.33 * hand * sin(a);
  const sill = (a) => 2.85 + 0.9 * side(a);
  const crown = (a) => 4.25 + high * side(a);
  const band = (r, low, up, kind, colour, width, gap = 0, count = 40) =>
    course(b, (a, y) => at(a, y, r), gap, TURN - gap, low, up, kind, colour, count, width);

  // The opening is 3.6 m across for a swaying gait, with 2.85 m clear at its lowest.
  const door = 0.32;
  band(5.9, () => 0, sill, stone, grey, 0.54, door);
  band(5.97, () => 0, () => 0.42, polish, slate, 0.14, door);
  band(5.99, () => 0.42, () => 0.46, metal, gold, 0, door);
  band(5.73, sill, crown, screen, teal, 0.12);
  band(6.04, (a) => sill(a) - 0.08, (a) => sill(a) + 0.13, metal, gold, 0.72);
  band(5.78, (a) => sill(a) + 0.14, (a) => sill(a) + 0.21, light, lamp, 0);

  // The bearing ribs climb sideways like the gold at their temples. Each spans
  // the whole window, bending out to hold the lip of the roof.
  times(10, (i) => {
    const root = door + (i + 0.5) * (TURN - 2 * door) / 10;
    const rib = (u, t) => {
      const k = root + hand * 0.22 * t * t + (u - 0.5) * (0.16 - 0.085 * sin(PI * t));
      return at(k, t * (crown(k) - 0.16), 5.68 + 0.15 * t ** 3 + (0.54 + 0.21 * t ** 3) * sin(PI * u) ** 0.45);
    };
    b.sheet(rib, 4, 6, stone, grey);
    b.sheet((u, t) => {
      const [px, y, pz] = rib(0.43 + 0.14 * u, t);
      return [px + (px - x) * 0.002, y, pz + (pz - z) * 0.002];
    }, 1, 6, metal, gold);
  });
  times(40, (i) => {
    const a = i * TURN / 40;
    b.bar(at(a, sill(a), 5.77), at(a, crown(a), 5.77), i % 4 ? 0.052 : 0.13, metal, gold);
  });

  // A single folded rim rises above the clerestory and returns to the sky hole.
  // The opening is offset towards the lower shoulder, so light reaches the ten rests.
  const roof = (a, t) => {
    const r = 6.52 - t * 5.05;
    const [px, y, pz] = at(a, crown(a) + sin(t * PI) * 0.78 + t * (0.6 - high * side(a) * 0.45), r);
    return [px - hand * t * cos(angle), y, pz + hand * t * sin(angle)];
  };
  b.sheet((u, t) => roof(TURN * u, t), 50, 6, stone, grey, { thick: 0.32, inner: [polish, slate] });
  band(6.53, (a) => crown(a) - 0.27, (a) => crown(a) - 0.18, metal, gold, 0, 0, 50);
  times(10, (i) => {
    const a = i * BAY;
    b.sheet((u, t) => {
      const [px, y, pz] = roof(a + (u - 0.5) * 0.035, t);
      return [px, y + 0.035, pz];
    }, 1, 6, metal, gold);
    const [px, y, pz] = roof(a, 1);
    b.bar([px, y - 0.44, pz], [px, y + 0.13, pz], 0.12, light, lamp, { sides: 10 });

    // Ten stone rests, close enough to see one another across the floor.
    const turn = door + (i + 0.5) * (TURN - 2 * door) / 10;
    const [rx, , rz] = at(turn, 0, 4.42);
    b.block(rounded(rx, rz, 0.86, 0.63, 0.48, -turn - angle, 2), 0, 0.5, polish, slate);
    b.block(rounded(rx, rz, 0.82, 0.59, 0.46, -turn - angle, 2), 0.5, 0.57, stone, grey);
    b.bar(at(turn, 0.55, 5), at(turn, 1.58, 5.25), 0.26, polish, slate, { r2: 0.18 });
    b.bar(at(turn, 1.57, 5.25), at(turn, 1.64, 5.26), 0.185, light, lamp);
  });
  // One swept stone lintel projects out over the two rows of household stones.
  b.sheet((u, v) => {
    const a = (u - 0.5) * 1.64, reach = 1.58 * sin(PI * u) ** 2;
    return at(a, 3.12 + 0.34 * sin(PI * u) + 0.22 * v, 5.68 + (0.4 + reach) * (1 - v));
  }, 24, 2, polish, slate, { thick: 0.16 });
  for (const s of [-1, 1]) {
    const a = s * door;
    b.bar(at(a, 0, 5.7), at(a, sill(a), 5.7), 0.29, polish, slate, { sides: 14 });
    b.bar(at(a, 0.24, 5.97), at(a, 2.69, 5.97), 0.046, light, lamp);
    b.sheet((u, v) => {
      const q = (s > 0 ? u : 1 - u) * 11 - 1;
      return at(a + s * (0.09 + q * 0.056), 1.28 + 0.32 * sin(q * 0.48) + (v - 0.5) * 0.29, 6.14);
    }, 12, 1, polish, slate, { thick: 0.28 });
    times(10, (i) => {
      const k = a + s * (0.09 + i * 0.056), y = 1.28 + 0.32 * sin(i * 0.48);
      b.bar(at(k, y, 5.88), at(k, y, 6.21), 0.07, metal, gold);
      b.bar(at(k, y, 6.21), at(k, y + 0.035, 6.22), 0.049, light, lamp);
    });
  }
  // The ten resting places share the light at the centre of the room.
  for (const r of [1.05, 1.32]) b.band(circle(x, z, r, 40), circle(x, z, r - 0.055, 40), 0.014, light, lamp);
  b.band(circle(x, z, 3.2, 50), circle(x, z, 3.12, 50), 0.012, metal, gold);
  lamps.push(at(0, 2.35, 6.15), [x, 2.8, z]);
}

// Ten broad vaults, each sprung from a pair of feet, hold one open eye over the records.
function court(b, lamps) {
  times(10, (i) => {
    const a = (i + 0.5) * BAY;
    const arch = (u, t) => {
      const lift = sin(PI * t), r = 12.4 - 8.25 * lift * lift + u * (1.1 + 1.3 * lift);
      return point(r, a + 0.155 * cos(PI * t), 19 * lift + u * lift * 0.8);
    };
    b.sheet(arch, 2, 36, stone, grey, { thick: 0.58 });
    for (const u of [0.12, 0.87]) {
      b.sheet((s, t) => {
        const [x, y, z] = arch(u + 0.045 * s, t);
        return [x - 0.04 * cos(a) * cos(PI * t), y + 0.04 * sin(PI * t), z + 0.04 * sin(a) * cos(PI * t)];
      }, 1, 36, light, lamp);
    }
    // One unbroken thread of light down the outward edge of each vault.
    b.sheet((s, t) => {
      const [x, y, z] = arch(1.015, t);
      const shift = (0.18 + s * 0.22) * cos(PI * t);
      return [x + shift * cos(a), y - 0.2 * sin(PI * t), z - shift * sin(a)];
    }, 1, 36, light, lamp, { both: true });
    // Waist-high reading surfaces and ten recessed tally bands per bay.
    const span = (r, lo, hi, kind, colour, depth) =>
      course(b, (k, y) => point(r, k, y), a - 0.19, a + 0.19, () => lo, () => hi, kind, colour, 12, depth);
    span(7.9, 0, 1.16, record, slate, 0.8);
    span(7.95, 1.16, 1.22, metal, gold, 0.9);
    span(7.93, 0.28, 0.33, light, lamp, 0);
    times(10, (j) => {
      const k = a + (j - 4.5) * 0.035;
      b.bar(point(7.12, k, 1.24), point(7.83, k, 1.24), 0.032, polish, slate);
      const r = 7.22 + 0.11 * ((i * 3 + j * 2) % 5);
      b.bar(point(r, k, 1.24), point(r + 0.11, k, 1.24), 0.06, light, lamp);
    });
    lamps.push(point(6.6, a, 1.75));
  });
  // The loops carry a continuous high register of paired tallies. The alternating
  // pitches let light in between the two ribbons.
  for (const s of [-1, 1]) {
    const line = (a) => 11.7 + s * 1.52 * sin(5 * a);
    const wrap = (a, y) => point(13.6 - 7.9 * (y / 19) ** 2, a, y);
    course(b, wrap, 0, TURN, line, (a) => line(a) + 0.72, record, slate, 180, 0.49);
    course(b, wrap, 0, TURN, (a) => line(a) + 0.72, (a) => line(a) + 0.83, light, lamp, 180, 0.51);
  }
  b.lathe(0, 0, [[18.5, 4.45], [19.2, 4.45], [19.2, 3.85], [18.5, 3.85], [18.5, 4.45]], metal, gold, { sides: 80 });
  b.lathe(0, 0, [[18.48, 4.33], [18.48, 3.95]], light, lamp, { sides: 80 });
  for (const r of [2, 4.4, 6.8, 8.2, 11.3, 15.8]) b.band(circle(0, 0, r, 120), circle(0, 0, r - 0.085, 120), 0.014, metal, gold);
}

// Shelves along the pools. A frond is made of individual folded leaflets, 9–18 cm long.
function garden(b, x, z, phase) {
  times(6, (j) => {
    const a = j * 2.4 + phase;
    const stem = (t) => [x + 0.74 * t * t * sin(a), 0.23 + (1.4 + 0.34 * cos(j * 5)) * t - 0.66 * t ** 3, z + 0.74 * t * t * cos(a)];
    times(4, (k) => b.bar(stem(k / 4), stem((k + 1) / 4), 0.012, leaf, teal, { sides: 3 }));
    times(16, (k) => {
      const t = 0.23 + k / 22, [px, y, pz] = stem(t), s = k % 2 ? 1 : -1;
      const w = (0.09 + 0.07 * sin(PI * t)) * s, dx = w * cos(a), dz = -w * sin(a);
      b.quad([[px, y, pz], [px + dx * 0.45, y + 0.072, pz + dz * 0.45],
        [px + dx, y + 0.064, pz + dz], [px + dx * 0.6, y + 0.015, pz + dz * 0.6]], leaf, teal, { both: true });
    });
  });
}

function streets(b, lamps) {
  for (const [r0, r1] of [[0, belts[0].inner], [belts[0].outer, belts[1].inner], [belts[1].outer, RIM]]) {
    const h = ground(0, r1);
    b.band(circle(0, 0, r1, 320), circle(0, 0, r0, 320), h, paving, grey);
    for (const r of [r1 - 0.8, r0 + 0.8]) {
      b.band(circle(0, 0, r, 320), circle(0, 0, r - 0.25, 320), h + 0.005, polish, slate);
      b.band(circle(0, 0, r - 0.06, 320), circle(0, 0, r - 0.1, 320), h + 0.01, metal, gold);
    }
  }
  // Two thin inlays unite all ten crossings with the court. The straight runs
  // are split at each change of slope so they stay flush with the paving.
  times(10, (i) => {
    const a = i * BAY;
    for (const s of [-1, 1]) {
      const cuts = [14, 17, 30, 50, 63, 85];
      for (let j = 1; j < cuts.length; j++) {
        const ribbon = (offset, width, y, kind, colour) => b.sheet((u, v) => {
          const r = cuts[j] * (1 - v) + cuts[j - 1] * v, d = s * offset + width * (u - 0.5);
          return [r * sin(a) + d * cos(a), ground(0, r) + y, r * cos(a) - d * sin(a)];
        }, 1, 1, kind, colour);
        ribbon(1.51, 0.31, 0.018, polish, slate);
        ribbon(1.51, 0.07, 0.025, metal, gold);
      }
    }
  });
  for (const { inner, outer, level, gap } of belts) {
    times(10, (i) => {
      const a = i * BAY, begin = a + gap, end = a + BAY - gap;
      const strip = (lo, hi, from, to, y, kind, colour, n) => {
        b.sheet((u, v) => {
          const r = hi - (hi - lo) * v;
          return point(r, from + u * (to - from), y(r));
        }, n, 1, kind, colour);
      };
      const rise = (r) => ground(0, r);
      strip(inner, outer, a - gap, a + gap, rise, paving, grey, 16);
      strip(inner, outer, begin, end, () => level - 0.17, water, teal, 32);
      for (const [r, top] of [[inner, level + 1.6], [outer, level]]) {
        course(b, (k, y) => point(r, k, y), begin, end, () => level - 0.5, () => top + 0.38, polish, slate, 24, 0.32);
        course(b, (k, y) => point(r + 0.01, k, y), begin, end, () => top + 0.34, () => top + 0.39, light, lamp, 24, 0.35);
      }
      for (const s of [-1, 1]) {
        const edge = a + gap * s;
        const ramp = (r, y) => point(r, edge, rise(r) + y);
        b.quad([point(inner, edge, level - 0.5), point(outer, edge, level - 0.5), ramp(outer, 0.44), ramp(inner, 0.44)], polish, slate, { both: true });
        b.bar(ramp(inner, 0.43), ramp(outer, 0.43), 0.15, metal, gold, { sides: 8 });
        b.bar(ramp(inner, 0.57), ramp(outer, 0.57), 0.042, light, lamp);
        for (const r of [inner, outer]) {
          const [x, y, z] = ramp(r, 0);
          b.lathe(x, z, [[y - 0.2, 0.27], [y + 1, 0.27], [y + 1, 0]], polish, slate, { sides: 10 });
          b.lathe(x, z, [[y + 1, 0.23], [y + 1.23, 0.23], [y + 1.28, 0.17], [y + 1.28, 0]], light, lamp, { sides: 10 });
          lamps.push([x, y + 1.35, z]);
        }
      }
    });
  }
  b.lathe(0, 0, [[-6, RIM], [0.55, RIM], [0.55, RIM - 0.38], [0, RIM - 0.38]], polish, slate, { sides: 320 });
  b.lathe(0, 0, [[0.56, RIM - 0.12], [0.56, RIM - 0.19]], light, lamp, { sides: 320 });
}

// Walking collision is sampled relative to the local floor. Each home and the court
// stand on a level shelf. On ramps subtract the ramp height at each mesh vertex.
export function town() {
  const shapes = [], lamps = [], solid = createSolid();
  function build(draw, base = 0, slope = false) {
    const b = builder(), local = [];
    draw(b, local);
    const shape = b.done(), position = shape.attributes.position.array.slice();
    if (slope) {
      for (let i = 0; i < position.length; i += 3) position[i + 1] -= ground(position[i], position[i + 2]);
    }
    solid.add({ position, stuff: shape.attributes.stuff.array, index: shape.index.array });
    shape.translate(0, base, 0);
    shapes.push(shape);
    for (const [x, y, z] of local) lamps.push([x, y + base, z]);
  }
  build(streets, 0, true);
  build(court, ground(0, 0));
  for (const home of homes) build((b, lights) => house(b, home, lights), ground(home.x, home.z));
  for (const { outer, level } of belts) {
    build((b) => times(10, (i) => {
      for (const f of [0.33, 0.67]) {
        const a = (i + f) * BAY, [x, z] = polar(outer + 1.45, a);
        b.lathe(x, z, [[0, 0.77], [0.32, 0.89], [0.36, 0.84], [0.36, 0]], polish, slate, { sides: 14 });
        garden(b, x, z, i + f);
      }
    }), level);
  }
  // Paired crown ferns grow on the outer street at the heads of the ramps.
  build((b) => times(10, (i) => {
    for (const s of [-1, 1]) {
      const [x, z] = polar(71, BAY * i + s * 0.053);
      b.lathe(x, z, [[0, 1], [0.37, 1.05], [0.41, 0.95], [0.41, 0]], polish, slate);
      b.lathe(x, z, [[0.31, 1.06], [0.36, 1.06]], metal, gold);
      garden(b, x, z, i + s);
      const trunk = (t) => [x + s * 0.32 * sin(t * PI), 0.38 + 3.15 * t, z + 0.28 * t];
      times(6, (j) => b.bar(trunk(j / 6), trunk((j + 1) / 6), 0.21 - j * 0.02, polish, slate, { r2: 0.19 - j * 0.02, sides: 8 }));
      times(13, (j) => {
        const a = 2.4 * j + i, wide = 1.55 + 0.4 * cos(5 * j);
        const stem = (t) => [x + wide * t * sin(a), 3.49 + (2.6 + 0.89 * sin(j * 6.9)) * t - 3.1 * t * t, z + 0.28 + wide * t * cos(a)];
        times(5, (k) => b.bar(stem(k / 5), stem((k + 1) / 5), 0.024, leaf, teal, { sides: 3 }));
        times(26, (k) => {
          const t = 0.04 + k / 28, [px, y, pz] = stem(t), side = k % 2 ? 1 : -1;
          const w = (0.11 + 0.16 * sin(PI * t)) * side, dx = w * cos(a), dz = -w * sin(a);
          const tip = (f, d) => [px + dx * f + d * sin(a), y + 0.26 * f - 0.38 * f * f + d * (1 - t), pz + dz * f + d * cos(a)];
          b.quad([tip(0, 0), tip(0.45, 0.13), tip(1, 0.11), tip(0.58, -0.04)], leaf, teal, { both: true });
        });
      });
    }
  }));
  return { shapes, lamps, solid };
}

// Flooded steps beyond the last parapet, with higher ridges behind them.
// The same contour is used for each bank and the water at its foot.
export function valley() {
  const b = builder();
  const contour = (a, n) => 88 + n * (17 + 4 * sin(5 * a) + 3 * cos(3 * a + n * 0.31) + 1.1 * sin(11 * a));
  for (let n = 0; n < 10; n++) {
    const y = n * 2.9 - 4;
    const bank = (a) => contour(a, n + 1);
    b.sheet((u, v) => {
      const a = TURN * u, r = n ? contour(a, n) : 84;
      return point(r * v + bank(a) * (1 - v), a, y);
    }, 240, 1, water, teal);
    course(b, (a, h) => point(bank(a), a, h), TURN, 0, () => y - 0.2, () => y + 3.1, polish, slate, 240, 0);
  }
  b.sheet((u, v) => {
    const a = u * TURN, t = 1 - v, r = contour(a, 10) - 3 + t * 920;
    const ridge = 0.38 + 0.22 * sin(6 * a + 8 * t) + 0.13 * cos(13 * a - 18 * t)
      + 0.085 * sin(31 * a + 25 * t) + 0.05 * cos(77 * a + 21 * t) + 0.04 * sin(117 * a + 46 * t);
    return point(r, a, 22 + 3 * Math.floor((t ** 0.8) * (27 + 97 * ridge)));
  }, 320, 60, polish, slate);
  return b.done();
}
