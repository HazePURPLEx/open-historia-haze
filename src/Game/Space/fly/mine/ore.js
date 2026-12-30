/*! Open Historia — what ore looks like in the rock: one drawing for asteroids, outcrops and broken pieces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each as it is found: rusty bands of iron ore with a dull shine, copper gone green at its edges, black ilmenite, brown bastnäsite, clear quartz in white, pale platinum in dark rock, and dirty
// blue ice. `core`, `rim`: its colour in the middle of a vein and where it meets the rock; `metal`: how much it shines as metal does; `glints`: how many small faces of it catch the light;
// `clear`: how far light goes into it; `rock`: what the rock round it is like, in place of its own colour, and how much of that.
const ore = (core, rim, metal, glints, clear = 0, rock = [0.3, 0.27, 0.24, 0]) => Object.freeze({ core, rim, metal, glints, clear, rock });
export const LOOK = Object.freeze({
  ice: ore([0.62, 0.76, 0.84], [0.34, 0.42, 0.47], 0, 0.5, 0.8, [0.2, 0.2, 0.2, 0.6]), "ore-iron": ore([0.30, 0.24, 0.22], [0.36, 0.13, 0.055], 0.75, 0.45), "ore-copper": ore([0.62, 0.27, 0.13], [0.10, 0.30, 0.22], 0.9, 0.5), "ore-titanium": ore([0.10, 0.105, 0.125], [0.05, 0.05, 0.055], 0.85, 1, 0, [0.33, 0.32, 0.31, 0.6]),
  "ore-rare": ore([0.46, 0.22, 0.09], [0.55, 0.42, 0.27], 0.1, 0.65, 0.25), crystal: ore([0.80, 0.83, 0.86], [0.62, 0.60, 0.57], 0, 1, 1, [0.2, 0.19, 0.19, 0.55]), "ore-platinum": ore([0.72, 0.71, 0.67], [0.22, 0.21, 0.19], 1, 0.8, 0, [0.13, 0.125, 0.12, 0.75]),
});
/** Needs `cloudy` and `dice` (works/real/kit.js NOISE). `veinAt`: how far a spot of the rock is vein (x), how deep in it (y) and how near one it lies (z); `rich`: 0 as in rock, 1 for a piece that is mostly ore. `faceAt`: which way the small face looks that lies there, -1 to 1 each. */
export const VEINS = `
  vec3 veinAt(vec3 p, float seed, float rich) {
    vec3 s = vec3(seed * 37., seed * 91., seed * 53.), a = normalize(vec3(sin(seed * 41.), .6 + cos(seed * 17.), sin(seed * 29. + 1.))), b = normalize(cross(a, vec3(.31, .2, .9)) + a * .35);
    vec3 w = vec3(cloudy(p * 1.6 + s, 4), cloudy(p * 1.6 + s.yzx + 7., 4), 0.) - .5; float wide = cloudy(p * 2.3 + s.zxy, 3), fine = cloudy(p * 7. + s, 4) - .5;
    float one = abs(dot(p, a) + w.x * 1.25 - .12 + fine * .10), two = abs(dot(p, b) + w.y * 1.35 + .30 + fine * .12), web = abs(w.x - w.y * .8 + fine * .25);
    float t1 = .015 + .13 * smoothstep(.36, .68, wide), t2 = .008 + .085 * smoothstep(.42, .70, wide), t3 = .022 * smoothstep(.40, .15, min(one, two));
    float d = min(min(one - t1, two - t2), web - t3) - rich * (.10 + .34 * wide); return vec3(smoothstep(.012, -.012, d), clamp(-d * 9., 0., 1.), smoothstep(.16, 0., d)); }
  vec3 faceAt(vec3 p) { vec3 i = floor(p + .35 * (cloudy(p * .7, 2) - .5)); return vec3(dice(i), dice(i + 17.3), dice(i + 41.9)) * 2. - 1.; }`;
