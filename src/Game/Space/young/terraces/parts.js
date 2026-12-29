/*! Open Historia — the ten places of a Berrotur house and the common record © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { builder, circle } from "../../walk/shapes.js";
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
  const band = (r, low, up, kind, colour, width, gap = 0, count = 50) =>
    course(b, (a, y) => at(a, y, r), gap, TURN - gap, low, up, kind, colour, count, width);

  // The opening is 3.6 m across for a swaying gait, with 2.85 m clear at its lowest.
  const door = 0.32;
  band(5.9, () => 0, sill, stone, grey, 0.54, door);
  band(5.97, () => 0, () => 0.42, polish, slate, 0.15, door);
  band(5.99, () => 0.42, () => 0.46, metal, gold, 0, door);
  band(5.73, sill, crown, screen, teal, 0.12);
  band(6.04, (a) => sill(a) - 0.08, (a) => sill(a) + 0.13, metal, gold, 0.72);
  band(5.78, (a) => sill(a) + 0.14, (a) => sill(a) + 0.21, light, lamp, 0);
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
  b.sheet((u, t) => roof(TURN * u, t), 60, 8, stone, grey, { thick: 0.32, inner: [polish, slate] });
  band(6.53, (a) => crown(a) - 0.27, (a) => crown(a) - 0.18, metal, gold, 0, 0, 60);
  times(10, (i) => {
    const a = i * BAY;
    b.sheet((u, t) => {
      const [px, y, pz] = roof(a + (u - 0.5) * 0.035, t);
      return [px, y + 0.035, pz];
    }, 1, 8, metal, gold);
    const [px, y, pz] = roof(a, 1);
    b.bar([px, y - 0.44, pz], [px, y + 0.13, pz], 0.12, light, lamp, { sides: 10 });

    // Ten stone rests, close enough to see one another across the floor.
    const turn = door + (i + 0.5) * (TURN - 2 * door) / 10;
    const [rx, , rz] = at(turn, 0, 4.42);
    b.box(rx, rz, 0.86, 0.63, 0, 0.5, polish, slate, { turn: -turn - angle, r: 0.48, steps: 2 });
    b.box(rx, rz, 0.82, 0.59, 0.5, 0.57, stone, grey, { turn: -turn - angle, r: 0.46, steps: 2 });
    b.bar(at(turn, 0.55, 5), at(turn, 1.58, 5.25), 0.26, polish, slate, { r2: 0.18 });
    b.bar(at(turn, 1.57, 5.25), at(turn, 1.64, 5.26), 0.185, light, lamp);
  });
  for (const s of [-1, 1]) {
    const a = s * door;
    b.bar(at(a, 0, 5.7), at(a, sill(a), 5.7), 0.29, polish, slate, { sides: 14 });
    b.bar(at(a, 0.24, 5.97), at(a, 2.69, 5.97), 0.046, light, lamp);
    times(10, (i) => {
      const k = a + s * (0.1 + i * 0.058), y = 1.28 + 0.32 * sin(i * 0.48);
      b.bar(at(k, y, 5.88), at(k, y, 5.98), 0.07, metal, gold);
      b.bar(at(k, y, 5.98), at(k, y + 0.035, 5.99), 0.049, light, lamp);
    });
  }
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
    b.sheet(arch, 3, 36, stone, grey, { thick: 0.58 });
    for (const u of [0.12, 0.87]) {
      b.sheet((s, t) => arch(u + 0.04 * s, t), 1, 36, metal, gold, { thick: 0.065 });
    }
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
  b.lathe(0, 0, [[18.5, 4.45], [19.2, 4.45], [19.2, 3.85], [18.5, 3.85], [18.5, 4.45]], metal, gold, { sides: 80 });
  b.lathe(0, 0, [[18.48, 4.33], [18.48, 3.95]], light, lamp, { sides: 80 });
  for (const r of [2, 4.4, 6.8, 8.2, 11.3, 15.8]) b.band(circle(0, 0, r, 120), circle(0, 0, r - 0.085, 120), 0.014, metal, gold);
}

// Shelves along the pools. A frond is made of individual folded leaflets, 8–17 cm long.
function garden(b, x, z, phase) {
  times(8, (j) => {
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
        course(b, (k, y) => point(r, k, y), begin, end, () => level - 0.5, () => top + 0.38, polish, slate, 32, 0.32);
        course(b, (k, y) => point(r + 0.01, k, y), begin, end, () => top + 0.34, () => top + 0.39, light, lamp, 32, 0.35);
      }
      for (const s of [-1, 1]) {
        const edge = a + gap * s;
        const ramp = (r, y) => point(r, edge, rise(r) + y);
        b.quad([point(inner, edge, level - 0.5), point(outer, edge, level - 0.5), ramp(outer, 0.44), ramp(inner, 0.44)], polish, slate, { both: true });
        b.bar(ramp(inner, 0.43), ramp(outer, 0.43), 0.15, metal, gold, { sides: 8 });
        b.bar(ramp(inner, 0.57), ramp(outer, 0.57), 0.042, light, lamp);
        for (const r of [inner, outer]) {
          const [x, y, z] = ramp(r, 0);
          b.lathe(x, z, [[y - 0.2, 0.27], [y + 1, 0.27], [y + 1, 0]], polish, slate);
          b.lathe(x, z, [[y + 1, 0.23], [y + 1.23, 0.23], [y + 1.28, 0.17], [y + 1.28, 0]], light, lamp);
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
        b.lathe(x, z, [[0, 0.77], [0.32, 0.89], [0.36, 0.84], [0.36, 0]], polish, slate);
        garden(b, x, z, i + f);
      }
    }), level);
  }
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
