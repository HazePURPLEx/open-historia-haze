/*! Open Historia — how a black hole looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The gas that falls into one glows in a flat disc, and light bends so strongly round it that the far side of the disc is seen over the top and under the
// bottom. It is a thing in space that he can go all the way round, like a world: which way its disc lies is a sum of where he looks from (bend.js), and every
// point of the picture follows its own light back to that. Round it, far wider than its disc, the sky itself is bent: what is really drawn there behind it (stars,
// gas), and no picture of its own, so that it streams round the hole as he goes round it. It is the same drawing from far and near, on every computer.
// Lengths here are the hole's own: 1 is the edge nothing comes back from. Its dark is seen 2.6 wide, half across.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";
import { ACROSS, bendTable, DARK, discSeen, FAR_ROUND, HALF, ROUND, turnedBy } from "./bend.js";

// Its colours: of the gas far out, on its way in, hot, and hottest. Each hole has two of these sets, its own always, and goes from the one to the other and
// back in about a minute and a half: the change comes in with the gas, so that both are seen in its disc at once. (Blue gas is hotter than red, as in the sky.)
const HUES = {
  ember: [[0.42, 0.06, 0.012], [1, 0.33, 0.07], [1, 0.72, 0.38], [1, 0.95, 0.86]],
  blue: [[0.015, 0.07, 0.36], [0.07, 0.36, 1], [0.42, 0.78, 1], [0.92, 0.97, 1]],
  gold: [[0.34, 0.12, 0.01], [1, 0.56, 0.08], [1, 0.84, 0.42], [1, 0.98, 0.88]],
  sea: [[0.005, 0.15, 0.17], [0.03, 0.72, 0.62], [0.48, 1, 0.84], [0.93, 1, 0.98]],
  crimson: [[0.32, 0.008, 0.03], [0.95, 0.07, 0.11], [1, 0.46, 0.36], [1, 0.9, 0.84]],
};
const PAIRS = [["ember", "blue"], ["sea", "gold"], ["crimson", "gold"], ["blue", "sea"], ["ember", "sea"], ["crimson", "blue"]];
// (A number of its own from 0 to 1, always the same for the same hole.)
const own = (key) => { let n = 7; for (const c of String(key)) n = Math.imul(n ^ c.charCodeAt(0), 0x5bd1e995) ^ (n >>> 13); return (Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) >>> 8) / 16777216; };
export const huesOf = (one) => (one.great ? ["ember", "blue"] : PAIRS[Math.floor(own(one.key) * PAIRS.length)]).map((name) => HUES[name]);

const IN = 2.7, OUT = 10.5, f = (n) => n.toFixed(6);
const LOOK = `precision highp float; varying vec2 at; uniform sampler2D near; uniform vec3 along, across, up; uniform float much, seconds, warm, seed; uniform vec3 one_[4], two_[4]; ${NOISE}
  float dice2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // Which of its two sets of colours the gas is in, so far from the hole: the change travels inward in a long curl that goes round with the gas, ragged at its edge.
  float turned(float r, float a, float n) { return smoothstep(-.5, .5, sin(seconds * .07 + r * .42 + seed) + .85 * sin(a + 3.4 * log(r) - seconds * .3 + seed) + (n - .5) * 1.8); }
  // A flare: a knot of gas grows far hotter than the rest, goes round with it, is drawn out into a long curl (what is nearer in goes round faster) and cools. Two at a time, each somewhere else.
  float flares(float r, float a, float quick) { float all = 0.; for (int k = 0; k < 2; k++) { float life = seconds / 13. + float(k) * .5 + seed, t = fract(life), n = floor(life) + float(k) * 31.; float at_ = 3.4 + 3.2 * dice2(vec2(n, 3.7)), d = mod(a - dice2(vec2(n, 9.1)) * 6.2832 - quick * t * 13. + 3.14159, 6.2832) - 3.14159, wide = .16 + .5 * t; all += exp(-d * d / (wide * wide)) * exp(-pow((r - at_) / (.32 + .5 * t), 2.)) * smoothstep(0., .1, t) * pow(1. - t, 1.4); } return all; }
  // The disc at a point of it (p_: from the hole, as he sees it): how bright, and how much of what is behind it that hides. It goes round faster the nearer it is, in two turns of the same that take over from each other, or it would wind itself up. Close to the edge it is once round in eight seconds.
  vec4 disc(vec3 p_, float side) { vec2 q = vec2(dot(p_, along), dot(p_, across));
    float r = length(q); if (r < ${IN.toFixed(1)} || r > ${OUT.toFixed(1)}) return vec4(0.); float a = atan(q.y, q.x), quick = 1.5 / pow(r, 1.5) * 2.4, n = 0.;
    for (int k = 0; k < 2; k++) { float t = fract(seconds / 6.5 + float(k) * .5), b = a - quick * t * 40. * .16; vec3 p = vec3(cos(b) * 1.5, sin(b) * 1.5, r * 2.3 + seed + float(k) * 7.); float streak = cloudy(p, 5) * .62 + cloudy(vec3(p.xy * 2.6, r * 8. + seed), 4) * .38; n += streak * (1. - abs(t * 2. - 1.)); }
    float rim = smoothstep(${IN.toFixed(1)}, ${(IN + 0.5).toFixed(1)}, r) * smoothstep(${OUT.toFixed(1)}, 5.2, r), flare = flares(r, a, quick * .985) * rim, thick = rim * smoothstep(.24, .66, n + .16 * rim + .3 * flare);
    // (What comes toward him is brighter, and bluer; what goes from him dimmer.)
    float v = .62 / sqrt(r - 1.) , toward = cross(up, p_ / r).z * v, shift = sqrt(1. - v * v) / (1. - toward) * sqrt(1. - 1.2 / r), heat = clamp((2.05 + warm * .5 + 1.5 * flare) * pow(${IN.toFixed(1)} / r, .72) * mix(1., shift, .8), 0., 3.2), hue = turned(r, a, n);
    vec3 c = mix(mix(one_[0], two_[0], hue), mix(one_[1], two_[1], hue), smoothstep(.35, .95, heat)); c = mix(c, mix(one_[2], two_[2], hue), smoothstep(.95, 1.75, heat)); c = mix(c, mix(one_[3], two_[3], hue), smoothstep(1.7, 2.7, heat));
    return vec4(1. - exp(-c * pow(heat, 2.1) * thick * (.35 + 1.25 * n * n * 2.) * side * 1.25), clamp(thick * 1.15, 0., .96));
  }
  // How near its light was, so far round the hole: 1 / distance.
  float nearAt(float row, float angle) { return texture2D(near, vec2(angle / ${f(FAR_ROUND)} * ${f((ROUND - 1) / ROUND)} + ${f(0.5 / ROUND)}, row)).r; }
  float rowOf(float b) { float t = b < ${f(DARK)} ? -sqrt(1. - b / ${f(DARK)}) : sqrt((b - ${f(DARK)}) / ${f(HALF - DARK)}); return (t * .5 + .5) * ${f((ACROSS - 1) / ACROSS)} + ${f(0.5 / ACROSS)}; }
  void main() {
    vec2 q = at * ${f(HALF)}; float b = length(q); if (b > ${f(HALF - 0.02)}) discard; vec2 s = q / max(b, .0001);
    float edge = fwidth(b), dark = 1. - smoothstep(${f(DARK)} - edge, ${f(DARK)} + edge, b), a = dark; vec3 c = vec3(0.);
    // The disc, wherever the flat plane this light stays in crosses it: once on the way in, and again behind the hole. The farthest first. (Behind the hole the whole disc is pressed into a few points of the picture: there it is looked up four times across each, or it falls into dots.)
    float first = atan(-up.z, dot(up.xy, s)); if (first < 0.) first += 3.14159265; for (int k = 2; k >= 0; k--) { float angle = first + float(k) * 3.14159265; vec4 one = vec4(0.); int parts = k == 0 ? 1 : 4; for (int n = 0; n < parts; n++) { float u = nearAt(rowOf(b + edge * ((float(n) + .5) / float(parts) - .5)), angle); if (u < .09 || u > .4) continue; one += disc(vec3(s * sin(angle), cos(angle)) / u, k == 0 ? 1. : .8) / float(parts); } c = c * (1. - one.a) + one.rgb; a = a + (1. - a) * one.a; }
    // The thin bright line right round the dark: light that went round it more than once.
    float line = max(.035, 1.3 * edge), over = clamp(c.r, 0., 1.); vec3 light = mix(one_[2], two_[2], turned(3., atan(s.y, s.x), .5)) * exp(-pow((b - ${f(DARK + 0.03)}) / line, 2.)) * .75 * min(1., .06 / line + .35) * (1. - over * .8);
    // And its own shine round it all.
    float glow = exp(-max(0., b - 2.4) * .42) * .1 * smoothstep(${f(HALF)}, 7., b); light += mix(one_[1], two_[1], .5 + .5 * sin(seconds * .07 + 2.94 + seed)) * glow * (1. - dark); c = c + light; c += (dice2(gl_FragCoord.xy * .013) - .5) / 255. * step(.004, c.r);
    gl_FragColor = vec4(max(c, 0.) * much, a * much);
  }`;

// The same hole for a picture of its own that has things before and behind it (made/strikes/heldHole.js): what it is drawn with, but not where.
const kept = (data, w, h) => { const it = new THREE.DataTexture(Uint16Array.from(data, (n) => THREE.DataUtils.toHalfFloat(n)), w, h, THREE.RedFormat, THREE.HalfFloatType); it.minFilter = it.magFilter = THREE.LinearFilter; it.needsUpdate = true; return it; };
const LOOKS = (near) => ({ near: { value: near }, along: { value: new THREE.Vector3() }, across: { value: new THREE.Vector3() }, up: { value: new THREE.Vector3() }, much: { value: 1 }, seconds: { value: 0 }, warm: { value: 0.5 }, seed: { value: 0 }, one_: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, two_: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) } });
let table_ = null;
export const holeLook = (hues) => { const uniforms = LOOKS((table_ ||= kept(bendTable().near, ROUND, ACROSS))); hues.forEach((name, k) => HUES[name].forEach((c, n) => (k ? uniforms.two_ : uniforms.one_).value[n].fromArray(c))); return { uniforms, fragmentShader: LOOK, hues: hues.map((name) => HUES[name][1]) }; };

// The sky behind it. Light that passes so far beside the hole set out from farther in, or, nearer than SKY, from the other side of it: whatever stands right
// behind is drawn out into a ring there. WIDE is as far as that goes, and it fades out before it. (Beyond the table: 2 / b and the next part of the same sum.)
const SKY = 12.5, WIDE = 42;
const LENS = `precision highp float; varying vec2 at; uniform sampler2D whole, behind; uniform vec2 mid; uniform float unit, bent;
  void main() {
    vec2 q = at * ${f(WIDE)}; float b = length(q); if (b > ${f(WIDE)} || b < 2.) discard; vec2 s = q / b; float t = sqrt(max(0., b - ${f(DARK)}) / ${f(HALF - DARK)}), row = (min(1., t) * .5 + .5) * ${f((ACROSS - 1) / ACROSS)} + ${f(0.5 / ACROSS)};
    float turned = b < ${f(HALF - 0.5)} ? texture2D(whole, vec2(row, .5)).r : 2. / b + 2.945 / (b * b), part = 1. - smoothstep(${f(WIDE * 0.42)}, ${f(WIDE)}, b); vec2 from = q - s * turned * ${f((SKY * SKY) / (2 + 2.945 / SKY))} * part;
    vec3 c = texture2D(behind, (mid + from * unit) / vec2(textureSize(behind, 0))).rgb * smoothstep(${f(DARK)}, 5., b); float here = bent * (1. - smoothstep(${f(WIDE * 0.94)}, ${f(WIDE)}, b)); gl_FragColor = vec4(c * here, here);
  }`;

// How large the dark of one is in the picture when the sky behind it begins to bend, and when all of it does: from the first point of it that is seen.
const BENDS = [0.3, 1];
export const createHoles = (renderer, most = 24) => {
  const flat = new THREE.PlaneGeometry(2, 2), table = bendTable();
  const near = kept(table.near, ROUND, ACROSS), whole = kept(Array.from({ length: ACROSS }, (_, row) => Math.min(4, turnedBy(table, row))), ACROSS, 1), size = new THREE.Vector2(); let behind = null, looked = false;
  // (The picture as it is just before the first hole is drawn: all that lies behind them. Once for every picture.)
  const look = () => { if (looked) return behind; looked = true; renderer.getDrawingBufferSize(size); if (!behind || behind.image.width !== size.x || behind.image.height !== size.y) { behind?.dispose(); behind = new THREE.FramebufferTexture(size.x, size.y); behind.minFilter = behind.magFilter = THREE.LinearFilter; behind.wrapS = behind.wrapT = THREE.MirroredRepeatWrapping; } renderer.copyFramebufferToTexture(behind); return behind; };
  const over = { transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: "uniform vec2 wide; varying vec2 at; void main() { at = position.xy; vec4 p = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = p + vec4(position.xy * wide * p.w, 0., 0.); }" };
  const group = new THREE.Group(), add = (m) => { const mesh = new THREE.Mesh(flat, m); mesh.frustumCulled = false; mesh.visible = false; group.add(mesh); return mesh; }, all = Array.from({ length: most }, () => {
    // (The sky's part changes only colours: how much of the galaxy's own picture, under this one, is seen through it stays as it was.)
    const lens = new THREE.ShaderMaterial({ ...over, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { whole: { value: whole }, behind: { value: null }, mid: { value: new THREE.Vector2() }, unit: { value: 1 }, bent: { value: 0 }, wide: { value: new THREE.Vector2() } }, fragmentShader: LENS }), bends = add(lens); bends.onBeforeRender = () => { lens.uniforms.behind.value = look(); };
    const m = new THREE.ShaderMaterial({ ...over, uniforms: { ...LOOKS(near), wide: { value: new THREE.Vector2() } }, fragmentShader: LOOK }); return { m, mesh: add(m), lens, bends };
  });
  return {
    group, order: (n) => { for (const { mesh, bends } of all) { bends.renderOrder = n; mesh.renderOrder = n + 0.01; } },
    // `rows`: [{ one (holes.js), x, y (as everything on the map is placed), at (where that is in the picture), size: its dark in points of a picture of w by h, much, turn, tilt (how far he has gone round it) }].
    draw: (rows, w, h, seconds, ratio) => {
      looked = false;
      all.forEach(({ m, mesh, lens, bends }, n) => {
        const row = rows[n]; mesh.visible = bends.visible = Boolean(row); if (!row) return; const { uniforms: u } = m, one = row.size / DARK, seen = discSeen(row.one, row.turn, row.tilt), wide = (it, by) => it.value.set((one * by * 2) / w, (one * by * 2) / h); mesh.position.set(row.x, row.y, 0); bends.position.copy(mesh.position); wide(u.wide, HALF); wide(lens.uniforms.wide, WIDE);
        u.along.value.fromArray(seen.along); u.across.value.fromArray(seen.across); u.up.value.fromArray(seen.up); u.much.value = row.much; u.seconds.value = seconds; u.warm.value = row.one.warm; u.seed.value = own(row.one.key) * 40; huesOf(row.one).forEach((hues, k) => hues.forEach((c, n) => (k ? u.two_ : u.one_).value[n].fromArray(c)));
        lens.uniforms.mid.value.set(row.at.x * ratio, (h - row.at.y) * ratio); lens.uniforms.unit.value = one * ratio; lens.uniforms.bent.value = row.much * Math.min(1, Math.max(0, (row.size - BENDS[0]) / (BENDS[1] - BENDS[0]))); bends.visible = lens.uniforms.bent.value > 0;
      });
    },
    dispose: () => { flat.dispose(); near.dispose(); whole.dispose(); behind?.dispose(); for (const { m, lens } of all) { m.dispose(); lens.dispose(); } },
  };
};
