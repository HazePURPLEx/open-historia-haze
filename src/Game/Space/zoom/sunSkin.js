/*! Open Historia — the skin of a star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What every star is covered with, on the map (sky.js, oddSuns.js) and close by (fly/system/sun.js): the cells its gas boils in, dark where they meet, broad brighter and duller parts, spots, and
// arches of fire at the edge. The pattern is one small picture, worked out once and laid over the ball from three sides: far quicker for the graphics card than working noise out for every dot, no
// work for Windows' shader compiler, and it stays sharp near and quiet far off, as the card picks the right size of it. `r`: small cells; `g`: soft cloud; `b`: a net of threads; `a`: the great soft
// cells of a giant.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, Vector3 } from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";

const SIDE = 512, SMALL = 13, GREAT = 5, ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Soft cloud that goes on at the other side of the picture: slopes that lean every way, so that no rows show in it. (`many`: how many humps across.)
function* cloudOf(seed) {
  const out = new Float32Array(SIDE * SIDE).fill(0.5);
  for (const [n, many] of [4, 8, 16, 32, 64, 128].entries()) {
    const dice = sameDice(seed + n), by = 0.62 * 0.54 ** n, cx = new Float32Array(many * many), cy = new Float32Array(many * many), on = Array.from({ length: SIDE }, (_, k) => { const v = (k * many) / SIDE, i = Math.floor(v), f = v - i; return [i, (i + 1) % many, f, f * f * f * (f * (f * 6 - 15) + 10)]; });
    for (let k = 0; k < many * many; k += 1) { const a = dice() * Math.PI * 2; cx[k] = Math.cos(a); cy[k] = Math.sin(a); }
    for (let y = 0; y < SIDE; y += 1) { const [j, l, v, sv] = on[y]; if (y % 32 === 31) yield; for (let x = 0; x < SIDE; x += 1) { const [i, k, u, su] = on[x], a = j * many + i, b = j * many + k, c = l * many + i, d = l * many + k, low = cx[a] * u + cy[a] * v, low2 = cx[b] * (u - 1) + cy[b] * v, high = cx[c] * u + cy[c] * (v - 1), high2 = cx[d] * (u - 1) + cy[d] * (v - 1), p = low + (low2 - low) * su, q = high + (high2 - high) * su; out[y * SIDE + x] += (p + (q - p) * sv) * by; } }
  }
  return out;
}
// Cells: how far each dot is from the nearest edge between two, and how bright its own cell is. (`bend`: how crooked their edges are.)
function* cellsOf(many, seed, bend, ways, each) {
  const dice = sameDice(seed), n2 = many * many, xs = Float32Array.from({ length: n2 }, () => dice()), ys = Float32Array.from({ length: n2 }, () => dice()), tone = Float32Array.from({ length: n2 }, () => dice()), [bx, by] = ways;
  for (let y = 0; y < SIDE; y += 1) { if (y % 16 === 15) yield; for (let x = 0; x < SIDE; x += 1) {
    const n = y * SIDE + x, u = (x * many) / SIDE + (bx[n] - 0.5) * bend, v = (y * many) / SIDE + (by[n] - 0.5) * bend, i = Math.floor(u), j = Math.floor(v); let one = 9, two = 9, its = 0;
    for (let b = j - 1; b <= j + 1; b += 1) for (let a = i - 1; a <= i + 1; a += 1) { const k = ((b + many * 4) % many) * many + ((a + many * 4) % many), dx = a + xs[k] - u, dy = b + ys[k] - v, d = dx * dx + dy * dy; if (d < one) { two = one; one = d; its = k; } else if (d < two) two = d; }
    each(n, Math.sqrt(two) - Math.sqrt(one), Math.sqrt(one), tone[its]);
  } }
}
function* drawn(data) {
  const one = yield* cloudOf(11), two = yield* cloudOf(37), put = (n, k, v) => { data[n * 4 + k] = Math.max(0, Math.min(255, v * 255)); };
  yield* cellsOf(SMALL, 5, 0.9, [one, two], (n, edge, mid, tone) => put(n, 0, ease(-0.12, 0.52, edge) * (0.55 + 0.45 * tone) * (1 - 0.3 * mid) + 0.7 * (two[n] - 0.5) + 0.12));
  yield* cellsOf(GREAT, 8, 1.5, [two, one], (n, edge, mid, tone) => put(n, 3, ease(-0.28, 0.78, edge) * (0.62 + 0.38 * tone) * (1 - 0.4 * mid) + 0.8 * (one[n] - 0.5) + 0.04));
  for (let n = 0; n < SIDE * SIDE; n += 1) { put(n, 1, one[n]); put(n, 2, (1 - Math.min(1, Math.abs(two[n] - 0.57) * 9)) ** 2 * 0.7 + (1 - Math.min(1, Math.abs(one[n] - 0.42) * 14)) ** 2 * 0.5); }
}
const pictureOf = (data, side) => { const t = new DataTexture(data, side, side, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
/** All of it at once: a quarter of a second of work, so not while he plays. */
export const wholeTile = () => { const data = new Uint8Array(SIDE * SIDE * 4); for (const _ of drawn(data)); return data; };
// (Worked out a few thousandths of a second at a time, so that nothing stands still for it. Till it is there a star is smooth.)
const MOST = 5, SMOOTH = [137, 127, 46, 104]; let made = null, there = null;
/** The one picture, begun the first time it is asked for: { value: a texture }, one for all. */
export const sunTile = () => {
  if (made) return made; made = { value: pictureOf(new Uint8Array(SMOOTH), 1) }; const data = new Uint8Array(SIDE * SIDE * 4), work = drawn(data); let done = null; there = new Promise((so) => { done = so; });
  const on = () => { const till = performance.now() + MOST; do { if (work.next().done) { made.value.dispose(); made.value = pictureOf(data, SIDE); done(); return; } } while (performance.now() < till); wait(); }, wait = () => { setTimeout(on, 0)?.unref?.(); }; wait(); return made;
};

/** For a picture that is drawn only once: done when it is there. */
export const tileThere = () => { sunTile(); return there; };

/** What each kind is like. `cells`: how often the picture goes over half the ball's width; `deep`: how much darker it is where cells meet; `great`: 1 for the great soft cells of a giant; `spots`: how many of its dark spots there are; `fire`: how much stands at its edge; `low`, `mid`, `high`: its colour in the dark places and at the rim, over most of it, and where it is hottest. */
export const SUN_KINDS = Object.freeze({
  red: { cells: 2.6, deep: 1.05, great: 0, spots: 0.9, fire: 1, low: [0.42, 0.035, 0.008], mid: [1, 0.33, 0.12], high: [1, 0.74, 0.46] }, orange: { cells: 2.4, deep: 1, great: 0, spots: 0.8, fire: 0.85, low: [0.52, 0.12, 0.012], mid: [1, 0.52, 0.17], high: [1, 0.87, 0.6] },
  yellow: { cells: 2.2, deep: 0.95, great: 0, spots: 0.7, fire: 0.75, low: [0.72, 0.3, 0.05], mid: [1, 0.78, 0.42], high: [1, 0.98, 0.9] }, white: { cells: 2.6, deep: 0.62, great: 0, spots: 0, fire: 0, low: [0.46, 0.65, 0.98], mid: [0.7, 0.85, 1], high: [1, 1, 1] },
  dead: { cells: 1.1, deep: 0.2, great: 0, spots: 0, fire: 0, low: [0.44, 0.66, 0.98], mid: [0.68, 0.85, 1], high: [1, 1, 1] }, giant: { cells: 0.62, deep: 0.95, great: 1, spots: 0, fire: 0, low: [0.34, 0.03, 0.005], mid: [0.96, 0.29, 0.07], high: [1, 0.74, 0.36] },
  ember: { cells: 1.2, deep: 0.3, great: 1, spots: 0, fire: 0, low: [0.1, 0.014, 0.006], mid: [0.72, 0.15, 0.04], high: [1, 0.56, 0.22] }, hyper: { cells: 0.44, deep: 0.8, great: 1, spots: 0, fire: 0, low: [0.27, 0.016, 0.003], mid: [0.9, 0.2, 0.035], high: [1, 0.63, 0.25] },
  blue: { cells: 1.7, deep: 0.3, great: 0, spots: 0, fire: 0, low: [0.2, 0.46, 0.96], mid: [0.38, 0.67, 1], high: [0.95, 0.985, 1] }, touching: { cells: 1.05, deep: 0.42, great: 0, spots: 0, fire: 0, low: [0.6, 0.2, 0.025], mid: [1, 0.66, 0.28], high: [1, 0.95, 0.79] },
  jewel: { cells: 1.05, deep: 0.6, great: 0, spots: 0, fire: 0, low: [0, 0.16, 0.3], mid: [0.05, 0.58, 0.72], high: [0.68, 0.96, 0.9] }, jewel2: { cells: 1.05, deep: 0.6, great: 0, spots: 0, fire: 0, low: [0, 0.14, 0.2], mid: [0.03, 0.66, 0.7], high: [0.68, 1, 0.9] },
  flat_: { cells: 1.7, deep: 0.28, great: 0, spots: 0, fire: 0, low: [0.26, 0.5, 0.96], mid: [0.5, 0.74, 1], high: [0.96, 0.985, 1] }, spiral: { cells: 1.4, deep: 0.24, great: 0, spots: 0, fire: 0, low: [0.42, 0.7, 0.98], mid: [0.6, 0.86, 1], high: [1, 1, 1] },
  pulsar: { cells: 0.9, deep: 0.2, great: 0, spots: 0, fire: 0, low: [0.5, 0.74, 1], mid: [0.7, 0.88, 1], high: [1, 1, 1] }, magnet: { cells: 0.8, deep: 0.5, great: 1, spots: 0, fire: 0, low: [0.1, 0.5, 0.52], mid: [0.26, 0.84, 0.8], high: [0.86, 1, 0.98] },
});
export const kindOf = (look) => SUN_KINDS[look] || SUN_KINDS.yellow;
/** The numbers SKIN asks for, for one star. `wear(look, own)`: what kind it is, and a number of its own, so that no two are alike. */
export const skinNumbers = () => {
  const uniforms = { tile: sunTile(), still: { value: 0 }, own: { value: 0 }, low: { value: new Vector3() }, mid: { value: new Vector3() }, high: { value: new Vector3() }, ...Object.fromEntries(["cells", "deep", "great", "spots", "fire"].map((name) => [name, { value: 0 }])) };
  let key = ""; return { uniforms, /** Which star it is. */ key: () => key, wear: (look, own = 0) => { key = `${look} ${own}`; const it = kindOf(look); for (const name of ["cells", "deep", "great", "spots", "fire"]) uniforms[name].value = it[name]; for (const name of ["low", "mid", "high"]) uniforms[name].value.set(...it[name]); uniforms.own.value = own; } };
};

// `boils(p, n, foot, t)`: what a spot of the ball is like, with `p` where it is in halves of the ball's width, `n` the way it faces, and `foot` how far apart two dots of the screen are there. x: its light, about 0 to 1, y: the broad cloud over it, z: a net of fine bright threads.
// `glows(hot)`: the colour of so much heat. (The size of the picture is always asked for by name: that is quicker, and may stand inside an `if` on Windows.)
const GLOWS = `vec3 glows(float hot) { return mix(mix(low * smoothstep(-.3, .1, hot), mid, smoothstep(.0, .62, hot)), high, smoothstep(.50, 1.34, hot)); }`;
export const BOILS = `uniform sampler2D tile; uniform float cells, deep, great, own; uniform vec3 low, mid, high;
  // (Each size of it lies turned another way, so that no rows come together.)
  vec4 laid(vec3 p, vec3 w, float lod, float by, vec3 off) { mat2 aslant = mat2(cos(by * 2.3), sin(by * 2.3), -sin(by * 2.3), cos(by * 2.3)); p = p * by; lod += log2(by); vec4 c = vec4(0.); if (w.x > 0.) c += textureLod(tile, aslant * p.yz + off.yz, lod) * w.x; if (w.y > 0.) c += textureLod(tile, aslant * p.zx + off.zx + .37, lod) * w.y; if (w.z > 0.) c += textureLod(tile, aslant * p.xy + off.xy + .71, lod) * w.z; return c; }
  vec3 sides(vec3 n) { vec3 w = n * n; w = max(w * w - .06, 0.); return w / (w.x + w.y + w.z); }
  // Two lots of cells that lie in the same places, x and y, and in broad the broad cloud over them (y) and the fine threads (z).
  vec2 nets(vec3 p, vec3 n, float foot, float t, out vec4 broad) { vec3 w = sides(n), o = vec3(own * .37, own * .61, own * .83); float lod = log2(foot * ${SIDE}.); vec4 wide = laid(p, w, lod, .43, o); vec3 q = p + (wide.gab - .5) * mix(.05, .16, great); vec4 a = laid(q, w, lod, cells, o + t * .0011), b = laid(q, w, lod, cells, o.zxy + .5 - t * .0009), some = laid(q, w, lod, 1.27, o.zyx), fine = laid(q, w, lod, cells * mix(2.7, 4.6, great), o.yzx);
    broad = vec4(0., wide.g, fine.b, 0.); return mix(vec2(a.r, b.r) * .42 + fine.r * .22 + some.g * .36, vec2(a.a, b.a) * .52 + fine.r * .16 + fine.g * .14 + some.g * .18 + .02, great); }
  // (Each place dies down and comes up again in its own time, as another lot of cells.)
  vec4 boils(vec3 p, vec3 n, float foot, float t) { vec4 broad; vec2 net = nets(p, n, foot, t, broad); return vec4(mix(net.x, net.y, smoothstep(.2, .8, .5 + .5 * sin(t * .16 + broad.g * 16.))), broad.g, broad.b, 0.); }
  ${GLOWS}`;
/** Only its colours and what is like it, for a star whose skin is drawn already (sunCoat.js). */
export const COLOURS = `uniform sampler2D tile; uniform float deep, great, own; uniform vec3 low, mid, high;
  ${GLOWS}`;
