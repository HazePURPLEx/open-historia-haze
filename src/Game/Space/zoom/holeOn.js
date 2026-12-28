/*! Open Historia — how a black hole looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The gas that falls into one glows in a flat disc, and light bends so strongly round it that the far side of the disc is seen over the top and under the
// bottom. It is a thing in space that he can go all the way round, like a world: which way its disc lies is a sum of where he looks from (bend.js), and every
// point of the picture follows its own light back to that. Round it, far wider than its disc, the sky itself is bent: what is really drawn there behind it (stars,
// gas), and no picture of its own, so that it streams round the hole as he goes round it. It is the same drawing from far and near, on every computer.
// Lengths here are the hole's own: 1 is the edge nothing comes back from. Its dark is seen 2.6 wide, half across.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";
import { ACROSS, bendTable, DARK, discSeen, FAR_ROUND, HALF, ROUND, turnedBy } from "./bend.js";

const IN = 2.7, OUT = 10.5, f = (n) => n.toFixed(6);
const LOOK = `precision highp float; varying vec2 at; uniform sampler2D near; uniform vec3 along, across, up; uniform float much, seconds, warm, seed; ${NOISE}
  float dice2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // The disc at a point of it (p_: from the hole, as he sees it): how bright, and how much of what is behind it that hides. It goes round faster the nearer it is, in two turns of the same that take over from each other, or it would wind itself up. Close to the edge it is once round in eight seconds.
  vec4 disc(vec3 p_, float side) { vec2 q = vec2(dot(p_, along), dot(p_, across));
    float r = length(q); if (r < ${IN.toFixed(1)} || r > ${OUT.toFixed(1)}) return vec4(0.); float a = atan(q.y, q.x), quick = 1.5 / pow(r, 1.5) * 2.4, n = 0.;
    for (int k = 0; k < 2; k++) { float t = fract(seconds / 6.5 + float(k) * .5), b = a - quick * t * 40. * .16; vec3 p = vec3(cos(b) * 1.5, sin(b) * 1.5, r * 2.3 + seed + float(k) * 7.); float streak = cloudy(p, 5) * .62 + cloudy(vec3(p.xy * 2.6, r * 8. + seed), 4) * .38; n += streak * (1. - abs(t * 2. - 1.)); }
    float rim = smoothstep(${IN.toFixed(1)}, ${(IN + 0.5).toFixed(1)}, r) * smoothstep(${OUT.toFixed(1)}, 5.2, r), thick = rim * smoothstep(.24, .66, n + .16 * rim);
    // (What comes toward him is brighter, and bluer; what goes from him dimmer.)
    float v = .62 / sqrt(r - 1.) , toward = cross(up, p_ / r).z * v, shift = sqrt(1. - v * v) / (1. - toward) * sqrt(1. - 1.2 / r), heat = clamp((2.05 + warm * .5) * pow(${IN.toFixed(1)} / r, .72) * mix(1., shift, .8), 0., 2.6);
    vec3 c = mix(vec3(.42, .075, .015), vec3(1., .36, .09), smoothstep(.35, .95, heat)); c = mix(c, vec3(1., .74, .42), smoothstep(.85, 1.45, heat)); c = mix(c, vec3(1., .95, .88), smoothstep(1.3, 2.2, heat));
    return vec4(1. - exp(-c * pow(heat, 2.1) * thick * (.35 + 1.25 * n * n * 2.) * side * 1.25), clamp(thick * 1.15, 0., .96));
  }
  // How near its light was, so far round the hole: 1 / distance.
  float nearAt(float row, float angle) { return texture2D(near, vec2(angle / ${f(FAR_ROUND)} * ${f((ROUND - 1) / ROUND)} + ${f(0.5 / ROUND)}, row)).r; }
  void main() {
    vec2 q = at * ${f(HALF)}; float b = length(q); if (b > ${f(HALF - 0.02)}) discard; vec2 s = q / max(b, .0001); float t = b < ${f(DARK)} ? -sqrt(1. - b / ${f(DARK)}) : sqrt((b - ${f(DARK)}) / ${f(HALF - DARK)}), row = (t * .5 + .5) * ${f((ACROSS - 1) / ACROSS)} + ${f(0.5 / ACROSS)};
    float edge = fwidth(b), dark = 1. - smoothstep(${f(DARK)} - edge, ${f(DARK)} + edge, b), a = dark; vec3 c = vec3(0.);
    // The disc, wherever the flat plane this light stays in crosses it: once on the way in, and again behind the hole. The farthest first.
    float first = atan(-up.z, dot(up.xy, s)); if (first < 0.) first += 3.14159265; for (int k = 2; k >= 0; k--) { float angle = first + float(k) * 3.14159265, u = nearAt(row, angle); if (u < .09 || u > .4) continue; vec4 one = disc(vec3(s * sin(angle), cos(angle)) / u, k == 0 ? 1. : .8); c = c * (1. - one.a) + one.rgb; a = a + (1. - a) * one.a; }
    // The thin bright line right round the dark: light that went round it more than once.
    float line = max(.035, 1.3 * edge), over = clamp(c.r, 0., 1.); vec3 light = vec3(1., .82, .6) * exp(-pow((b - ${f(DARK + 0.03)}) / line, 2.)) * .75 * min(1., .06 / line + .35) * (1. - over * .8);
    // And its own shine round it all.
    float glow = exp(-max(0., b - 2.4) * .42) * .1 * smoothstep(${f(HALF)}, 7., b); light += vec3(1., .55, .25) * glow * (1. - dark); c = c + light; c += (dice2(gl_FragCoord.xy * .013) - .5) / 255. * step(.004, c.r);
    gl_FragColor = vec4(max(c, 0.) * much, a * much);
  }`;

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
  const flat = new THREE.PlaneGeometry(2, 2), table = bendTable(), kept = (data, w, h) => { const it = new THREE.DataTexture(Uint16Array.from(data, (n) => THREE.DataUtils.toHalfFloat(n)), w, h, THREE.RedFormat, THREE.HalfFloatType); it.minFilter = it.magFilter = THREE.LinearFilter; it.needsUpdate = true; return it; };
  const near = kept(table.near, ROUND, ACROSS), whole = kept(Array.from({ length: ACROSS }, (_, row) => Math.min(4, turnedBy(table, row))), ACROSS, 1), size = new THREE.Vector2(); let behind = null, looked = false;
  // (The picture as it is just before the first hole is drawn: all that lies behind them. Once for every picture.)
  const look = () => { if (looked) return behind; looked = true; renderer.getDrawingBufferSize(size); if (!behind || behind.image.width !== size.x || behind.image.height !== size.y) { behind?.dispose(); behind = new THREE.FramebufferTexture(size.x, size.y); behind.minFilter = behind.magFilter = THREE.LinearFilter; behind.wrapS = behind.wrapT = THREE.MirroredRepeatWrapping; } renderer.copyFramebufferToTexture(behind); return behind; };
  const v = () => ({ value: new THREE.Vector3() }), over = { transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: "uniform vec2 wide; varying vec2 at; void main() { at = position.xy; vec4 p = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = p + vec4(position.xy * wide * p.w, 0., 0.); }" };
  const group = new THREE.Group(), add = (m) => { const mesh = new THREE.Mesh(flat, m); mesh.frustumCulled = false; mesh.visible = false; group.add(mesh); return mesh; }, all = Array.from({ length: most }, () => {
    // (The sky's part changes only colours: how much of the galaxy's own picture, under this one, is seen through it stays as it was.)
    const lens = new THREE.ShaderMaterial({ ...over, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { whole: { value: whole }, behind: { value: null }, mid: { value: new THREE.Vector2() }, unit: { value: 1 }, bent: { value: 0 }, wide: { value: new THREE.Vector2() } }, fragmentShader: LENS }), bends = add(lens); bends.onBeforeRender = () => { lens.uniforms.behind.value = look(); };
    const m = new THREE.ShaderMaterial({ ...over, uniforms: { near: { value: near }, along: v(), across: v(), up: v(), much: { value: 1 }, seconds: { value: 0 }, warm: { value: 0.5 }, seed: { value: 0 }, wide: { value: new THREE.Vector2() } }, fragmentShader: LOOK }); return { m, mesh: add(m), lens, bends };
  });
  return {
    group, order: (n) => { for (const { mesh, bends } of all) { bends.renderOrder = n; mesh.renderOrder = n + 0.01; } },
    // `rows`: [{ one (holes.js), x, y (as everything on the map is placed), at (where that is in the picture), size: its dark in points of a picture of w by h, much, turn, tilt (how far he has gone round it) }].
    draw: (rows, w, h, seconds, ratio) => {
      looked = false;
      all.forEach(({ m, mesh, lens, bends }, n) => {
        const row = rows[n]; mesh.visible = bends.visible = Boolean(row); if (!row) return; const { uniforms: u } = m, one = row.size / DARK, seen = discSeen(row.one, row.turn, row.tilt), wide = (it, by) => it.value.set((one * by * 2) / w, (one * by * 2) / h); mesh.position.set(row.x, row.y, 0); bends.position.copy(mesh.position); wide(u.wide, HALF); wide(lens.uniforms.wide, WIDE);
        u.along.value.fromArray(seen.along); u.across.value.fromArray(seen.across); u.up.value.fromArray(seen.up); u.much.value = row.much; u.seconds.value = seconds; u.warm.value = row.one.warm; u.seed.value = (row.one.mass * 7.3) % 40;
        lens.uniforms.mid.value.set(row.at.x * ratio, (h - row.at.y) * ratio); lens.uniforms.unit.value = one * ratio; lens.uniforms.bent.value = row.much * Math.min(1, Math.max(0, (row.size - BENDS[0]) / (BENDS[1] - BENDS[0]))); bends.visible = lens.uniforms.bent.value > 0;
      });
    },
    dispose: () => { flat.dispose(); near.dispose(); whole.dispose(); behind?.dispose(); for (const { m, lens } of all) { m.dispose(); lens.dispose(); } },
  };
};
