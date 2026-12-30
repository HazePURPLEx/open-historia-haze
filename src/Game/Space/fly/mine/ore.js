/*! Open Historia — what ore looks like in the rock: one drawing for asteroids, outcrops and broken pieces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each as it lies in the pictures of the goods (public/space-age/goods): bright metal in rusty stone for iron, copper gone green at its edges, silver-blue and near-white specks in dark stone
// for titanium and platinum, yellow-green in brown for rare earth, pale green crystal and blue ice. `core`, `rim`: its colour in the middle of a vein and where it meets the rock; `metal`: how much it shines as metal does; `glints`: how many small faces of it catch the light;
// `clear`: how far light goes into it; `rock`: what the rock round it is like, in place of its own colour, and how much of that.
const ore = (core, rim, metal, glints, clear = 0, rock = [0.3, 0.27, 0.24, 0]) => Object.freeze({ core, rim, metal, glints, clear, rock });
export const LOOK = Object.freeze({
  ice: ore([0.62, 0.76, 0.84], [0.34, 0.42, 0.47], 0, 0.5, 0.8, [0.2, 0.2, 0.2, 0.6]), "ore-iron": ore([0.40, 0.37, 0.37], [0.30, 0.09, 0.045], 0.9, 0.6, 0, [0.27, 0.115, 0.075, 0.5]), "ore-copper": ore([0.62, 0.27, 0.13], [0.06, 0.27, 0.21], 0.9, 0.5), "ore-titanium": ore([0.50, 0.54, 0.62], [0.10, 0.11, 0.13], 0.9, 0.9, 0, [0.16, 0.17, 0.19, 0.75]),
  "ore-rare": ore([0.31, 0.34, 0.13], [0.33, 0.27, 0.13], 0.1, 0.4, 0.1, [0.40, 0.28, 0.18, 0.6]), crystal: ore([0.42, 0.62, 0.57], [0.36, 0.46, 0.43], 0, 1, 1, [0.2, 0.19, 0.18, 0.6]), "ore-platinum": ore([0.86, 0.85, 0.82], [0.17, 0.165, 0.16], 1, 0.9, 0, [0.095, 0.093, 0.092, 0.8]),
});
/** Needs `cloudy` and `dice` (works/real/kit.js NOISE). `veinAt`: how far a spot of the rock is vein (x), how deep in it (y) and how near one it lies (z); `rich`: 0 as in rock, 1 for a piece that is mostly ore. `faceAt`: which way the small face looks that lies there, -1 to 1 each. */
export const VEINS = `
  vec3 veinAt(vec3 p, float seed, float rich) {
    vec3 s = vec3(seed * 37., seed * 91., seed * 53.), a = normalize(vec3(sin(seed * 41.), .6 + cos(seed * 17.), sin(seed * 29. + 1.))), b = normalize(cross(a, vec3(.31, .2, .9)) + a * .35);
    vec3 w = vec3(cloudy(p * 1.6 + s, 4), cloudy(p * 1.6 + s.yzx + 7., 4), 0.) - .5; float wide = cloudy(p * 2.3 + s.zxy, 3), fine = cloudy(p * 7. + s, 4) - .5;
    float one = abs(dot(p, a) + w.x * 1.25 - .12 + fine * .10), two = abs(dot(p, b) + w.y * 1.35 + .30 + fine * .12), web = abs(w.x - w.y * .8 + fine * .25);
    float t1 = .015 + .13 * smoothstep(.36, .68, wide), t2 = .008 + .085 * smoothstep(.42, .70, wide), t3 = .022 * smoothstep(.40, .15, min(one, two));
    float d = min(min(one - t1, two - t2), web - t3) - rich * (.10 + .34 * wide); return vec3(smoothstep(.012, -.012, d), clamp(-d * 9., 0., 1.), smoothstep(.16, 0., d)); }
  vec3 shard(vec3 p) { vec3 i = floor(p); return vec3(dice(i), dice(i + 17.3), dice(i + 41.9)) * 2. - 1.; }
  vec3 faceAt(vec3 p) { p += 1.5 * (vec3(cloudy(p * .8, 2), cloudy(p.yzx * .8 + 5., 2), cloudy(p.zxy * .8 + 9., 2)) - .5); return shard(vec3(p.x + .62 * p.y - .31 * p.z, .84 * p.y + .47 * p.z - .28 * p.x, 1.1 * p.z - .39 * p.y)) * .62 + shard(vec3(.7 * p.z - .8 * p.x, .9 * p.y + .6 * p.x + .3 * p.z, .8 * p.x + .7 * p.z - .5 * p.y) * 1.4 + 3.) * .55; }`;
