/*! Open Historia — the Ring round a star, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "very cartooney" (HazePURPLEx, 2026-12-27, of the first drawings). So this one is made as the planets are: a real shape, lit by the star in the middle of
// it. On its inside lie land, seas and cloud, with the star always overhead; plates that go round between the two make the nights, and in them there are the
// lights of towns. Its outside is bare hull, in the dark. The same for the map (zoom/sky.js) and for a card (workGl.js).
//
// Its size is in sizes of its star, its star is in its middle, and its axis is z. All in one drawing would have to know what is in front of what: it comes in
// two halves, `back` to be drawn before the star and `front` after it.
import * as THREE from "three";

// (`round`: on the map, where the first of the worlds is not far out. A card has room for more.)
export const RING = Object.freeze({ round: 2.9, wide: 0.2, wall: 0.016 });
// How many seconds it takes to go round once.
export const ROUND_IN = 300;
const ROUND = 720, NIGHTS = 5;

// --- Its ground, worked out once on the graphics card: colour, and how high it is (the sea lies at SEA) --------------------------------------------------------
const NOISE = `
  float dice(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float wave(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(mix(dice(i), dice(i + vec3(1, 0, 0)), f.x), mix(dice(i + vec3(0, 1, 0)), dice(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dice(i + vec3(0, 0, 1)), dice(i + vec3(1, 0, 1)), f.x), mix(dice(i + vec3(0, 1, 1)), dice(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float cloudy(vec3 p, int turns) { float sum = 0., by = .5, all = 0.; for (int n = 0; n < 9; n++) { if (n >= turns) break; sum += wave(p) * by; all += by; by *= .5; p = p * 2.03 + 17.3; } return sum / all; }
  float ridges(vec3 p, int turns) { float sum = 0., by = .5, all = 0.; for (int n = 0; n < 9; n++) { if (n >= turns) break; float r = 1. - abs(wave(p) * 2. - 1.); sum += r * r * by; all += by; by *= .5; p = p * 2.07 + 11.1; } return sum / all; }`;
const FLAT = "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const SPOT = (tall) => `varying vec2 at; const float TURN = 6.28318530718; vec3 spot() { float a = at.x * TURN; return vec3(cos(a) * ${tall.toFixed(3)}, sin(a) * ${tall.toFixed(3)}, at.y * 2. - 1.); }`;
const LAND = (tall) => `precision highp float; ${SPOT(tall)} ${NOISE}
  float high(vec3 p) { vec3 bend = vec3(cloudy(p * .8 + 3., 4), cloudy(p * .8 + 41., 4), cloudy(p * .8 + 77., 4)) - .5; float up = cloudy(p * .52 + bend * 1.5, 9), hills = ridges(p * 1.5 + bend * 1.2, 7);
    up += (hills - .42) * .34 * smoothstep(.44, .62, up); float side = smoothstep(.8, 1., abs(p.z) + (cloudy(p * 5., 4) - .5) * .16); return up + side * (.14 + .34 * hills); }
  void main() { vec3 p = spot(); float up = high(p), e = .012, a = at.x * TURN; vec3 along = vec3(-sin(a), cos(a), 0.);
    float slope = (high(p + along * e) - up) / e * .55 + (high(p + vec3(0., 0., e)) - up) / e * .4;
    const float sea = .5; float land = smoothstep(sea - .0015, sea + .0025, up), rise = up - sea, wet = cloudy(p * .9 + 60., 6), fine = cloudy(p * 21., 4);
    vec3 water = mix(vec3(.012, .045, .105), vec3(.03, .13, .2), smoothstep(-.09, -.012, rise)); water = mix(water, vec3(.09, .27, .29), smoothstep(-.016, 0., rise));
    vec3 green = mix(vec3(.075, .125, .045), vec3(.17, .2, .085), fine), dry = mix(vec3(.38, .29, .18), vec3(.5, .4, .26), fine), rock = mix(vec3(.2, .175, .15), vec3(.33, .3, .27), fine);
    vec3 c = mix(green, dry, smoothstep(.5, .6, wet + (fine - .5) * .16)); c = mix(vec3(.42, .37, .27), c, smoothstep(.001, .008, rise)); c = mix(c, rock, smoothstep(.09, .17, rise + (fine - .5) * .05)); c = mix(c, vec3(.86, .89, .93), smoothstep(.2, .26, rise + (fine - .5) * .06));
    c *= clamp(1. - slope * .55, .45, 1.6); gl_FragColor = vec4(mix(water, c, land), clamp(up, 0., 1.)); }`;
// Cloud, a cloud finer and more torn, the lights of towns, and grain for the hull.
const SKY = (tall) => `precision highp float; ${SPOT(tall)} ${NOISE}
  void main() { vec3 p = spot(); vec3 bend = vec3(cloudy(p * 1.1 + 9., 5), cloudy(p * 1.1 + 29., 5), cloudy(p * 1.1 + 57., 5)) - .5; vec3 q = p + bend * 2.1; float big = cloudy(q * .7 + 5., 4), torn = cloudy(q * 2.3 + bend * 2., 8);
    float cloud = smoothstep(.55, .78, big * .5 + torn * .56), high = smoothstep(.52, .8, cloudy(vec3(q.xy * 1.2, q.z * 5.) + bend * 3., 7)) * smoothstep(.4, .6, big);
    float town = pow(cloudy(p * 2.2 + 90., 5), 4.) * 8., lamps = pow(wave(p * 58.), 12.) * 2.6 + pow(wave(p * 110. + 7.), 14.) * 2.4; gl_FragColor = vec4(cloud, high, clamp(town * lamps, 0., 1.), cloudy(p * 7., 6)); }`;

const bake = (renderer, fragmentShader, w, h) => {
  const target = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  const scene = new THREE.Scene(), plane = new THREE.PlaneGeometry(2, 2), m = new THREE.ShaderMaterial({ vertexShader: FLAT, fragmentShader, depthTest: false, depthWrite: false }), mesh = new THREE.Mesh(plane, m); mesh.frustumCulled = false; scene.add(mesh);
  const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.render(scene, new THREE.Camera()); renderer.setRenderTarget(was); plane.dispose(); m.dispose(); return target;
};

// --- Its shape: bands of `across` steps all the way round, each point { round (0 to 1), side (-1 to 1) } ----------------------------------------------------------
const band = (across, place) => {
  const spots = [], where = [], faces = [], corners = [];
  for (let n = 0; n <= ROUND; n += 1) for (let k = 0; k <= across; k += 1) { const a = (n / ROUND) * Math.PI * 2, side = (k / across) * 2 - 1, { r, z, out, up } = place(side); spots.push(r * Math.cos(a), r * Math.sin(a), z); faces.push(out * Math.cos(a), out * Math.sin(a), up); where.push(n / ROUND, side); if (n < ROUND && k < across) { const i = n * (across + 1) + k, j = i + across + 1; corners.push(i, j, i + 1, i + 1, j, j + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute("face", new THREE.Float32BufferAttribute(faces, 3)); g.setAttribute("where", new THREE.Float32BufferAttribute(where, 2)); g.setIndex(corners); return g;
};
const VERTEX = "attribute vec3 face; attribute vec2 where; varying vec2 w; varying vec3 n, p; void main() { w = where; vec4 at = modelMatrix * vec4(position, 1.); p = at.xyz - modelMatrix[3].xyz; n = normalize(mat3(modelMatrix) * face); gl_Position = projectionMatrix * viewMatrix * at; }";
// (`eye` from the middle of the star. What of it isn't built yet is only its frame.)
const START = `precision highp float; varying vec2 w; varying vec3 n, p; uniform sampler2D land, sky; uniform vec3 eye, tint; uniform float half_, much, built, drift, night; const float TURN = 6.28318530718;
  float line(float v, float wide) { float f = abs(fract(v) - .5) * 2., d = fwidth(v) * 2.; return smoothstep(1. - wide - d, 1. - wide + d * .5, f) * min(1., wide * 1.6 / max(d, .0001)); }
  float day() { return smoothstep(.12, .46, .5 + .5 * cos((w.x * ${NIGHTS}. + night) * TURN)); }
  float frame() { if (w.x <= built) return 1.; return max(max(line(w.x * 96., .1), smoothstep(.94, .97, abs(w.y))), line(w.x * 48. + w.y * .5, .05)); }
  vec3 seen(vec3 c) { return 1. - exp(-c * 1.6); }
  void begin() { if (dot(p, eye) * half_ < 0.) discard; }`;
const INSIDE = `${START}
  void main() { begin(); vec3 v = normalize(eye - p); float face = dot(n, v); if (face <= 0.) discard; float whole = frame(); if (whole < .02) discard; vec2 at = vec2(w.x, w.y * .5 + .5);
    if (w.x > built) { gl_FragColor = vec4(vec3(.32, .3, .27) * tint * whole * much, whole * much); return; }
    vec4 g = texture2D(land, at); vec3 along = normalize(cross(vec3(0., 0., 1.), n)); float d = day(), sea = 1. - smoothstep(.499, .503, g.a), low = d * (1. - d) * 4.;
    vec2 off = vec2(0., -.012) * (1. - face); vec4 k = texture2D(sky, at + vec2(drift, 0.) + off), under = texture2D(sky, at + vec2(drift + .0006, 0.)); float cloud = clamp(k.r * .92 + k.g * .4, 0., 1.);
    vec3 sun = tint * mix(vec3(1.), vec3(1.25, .7, .42), low * .75); vec3 c = g.rgb * 1.75 * d * sun * (1. - .5 * under.r);
    float shine = pow(max(dot(n, normalize(n + v)), 0.), 420.); c += sun * d * sea * (shine * 1.3 + .06 * pow(1. - face, 4.)) * (1. - cloud);
    c = mix(c, vec3(.93, .95, .98) * 1.15 * d * sun * (.7 + .3 * k.a), cloud * .92); c += vec3(1., .72, .38) * k.b * (1. - sea) * (1. - d) * (1. - .8 * cloud) * 1.3;
    float air = 1. - exp(-.085 / max(face, .05)); c = mix(c, vec3(.3, .52, .86) * tint * d * .95, air); c += vec3(.012, .017, .028) * (1. - d);
    gl_FragColor = vec4(seen(c) * much, much); }`;
// The hull: plates and ribs, the beds of the seas hanging out of it, a few lamps; and the light of the sky within, over its edge.
const OUTSIDE = `${START}
  void main() { begin(); vec3 v = normalize(eye - p); float face = dot(n, v); if (face <= 0.) discard; float whole = frame(); if (whole < .02) discard; vec2 at = vec2(w.x, w.y * .5 + .5);
    if (w.x > built) { gl_FragColor = vec4(vec3(.05) * whole * much, whole * much); return; }
    vec4 k = texture2D(sky, at * vec2(3., 1.)); float e = .0007, up = texture2D(land, at, 2.).a, side = texture2D(land, at + vec2(e, 0.), 2.).a, over = texture2D(land, at + vec2(0., e * 40.), 2.).a;
    float ribs = line(w.x * 180., .06), seams = max(line(w.x * 720., .05), line(at.y * 14., .05)), bump = clamp((side - up) * 6. + (over - up) * 5., -.6, .6);
    vec3 c = mix(vec3(.05, .052, .056), vec3(.085, .08, .074), k.a) * (.8 + bump + .35 * k.a) * (1. - .45 * seams) * (1. + .9 * ribs) * (.35 + .65 * pow(face, .7));
    float edge = 1. - abs(w.y); c += vec3(.42, .62, .95) * tint * (.5 * exp(-edge * 26.) + .05 * exp(-edge * 5.)) * (.25 + .75 * day());
    float lamp = step(.985, fract(sin(dot(floor(vec2(w.x * 1440., at.y * 28.)), vec2(12.9898, 78.233))) * 43758.5453)); vec2 cell = fract(vec2(w.x * 1440., at.y * 28.)) - .5; c += vec3(1., .78, .5) * lamp * smoothstep(.3, .05, length(cell)) * .55 * min(1., .35 / max(fwidth(w.x * 1440.), .0001));
    gl_FragColor = vec4(seen(c) * much, much); }`;
// The walls that hold the air in: mountains, and all that is seen of them is their tops in the light.
const WALL = `${START}
  void main() { begin(); vec3 v = normalize(eye - p); if (dot(n, v) <= 0.) discard; if (w.x > built) { gl_FragColor = vec4(vec3(.3, .28, .25) * much, much); return; }
    vec4 k = texture2D(sky, vec2(w.x * 5., w.y * .5 + .5)); vec3 c = mix(vec3(.34, .31, .28), vec3(.95, .97, 1.), smoothstep(.4, .62, k.a)) * tint * (.05 + .95 * day()) * mix(.95, .3, w.y * .5 + .5); gl_FragColor = vec4(seen(c) * much, much); }`;

// `fine`: the best of its ground, for a graphics card that has the room. `set({ eye, tint, built, seconds, much })`: `eye` from the star, in the world of the scene.
export const createRing = (renderer, { fine = true, round: r = RING.round } = {}) => {
  const half = (r * RING.wide) / RING.round, wall = (r * RING.wall) / RING.round, tall = r / half, wide = Math.min(fine ? 8192 : 2048, renderer.capabilities.maxTextureSize), land = bake(renderer, LAND(tall), wide, wide / 32), sky = bake(renderer, SKY(tall), wide / 2, wide / 64), own = [land, sky];
  const shapes = [[INSIDE, band(4, (side) => ({ r, z: side * half, out: -1, up: 0 }))], [OUTSIDE, band(4, (side) => ({ r: r * 1.003, z: side * half, out: 1, up: 0 }))], ...[1, -1].map((up) => [WALL, band(1, (side) => ({ r: side < 0 ? r - wall : r * 1.003, z: up * half, out: 0, up }))])];
  const shared = { land: { value: land.texture }, sky: { value: sky.texture }, eye: { value: new THREE.Vector3(0, 0, 9) }, tint: { value: new THREE.Color(1, 1, 1) }, much: { value: 1 }, built: { value: 1 }, drift: { value: 0 }, night: { value: 0 } };
  for (const [, g] of shapes) own.push(g);
  const half_ = (which) => { const group = new THREE.Group(); for (const [fragmentShader, g] of shapes) { const m = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...shared, half_: { value: which } } }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; group.add(mesh); own.push(m); } return group; };
  const back = half_(-1), front = half_(1), turning = new THREE.Quaternion(), axis = new THREE.Vector3(0, 0, 1), at = new THREE.Quaternion();
  return {
    back, front,
    // In which order they are drawn: `behind` the star, and `before` it.
    order: (behind, before) => { for (const one of back.children) one.renderOrder = behind; for (const one of front.children) one.renderOrder = before; },
    // Where it is, how large its star is, how its axis lies (`lean`, a THREE.Euler), and the moment: its clouds go a little slower than it does.
    set: ({ x = 0, y = 0, z = 0, size = 1, lean, eye, tint = [1, 1, 1], built = 1, seconds = 0, much = 1 }) => {
      at.setFromEuler(lean).multiply(turning.setFromAxisAngle(axis, (seconds / ROUND_IN) * Math.PI * 2)); for (const one of [back, front]) { one.position.set(x, y, z); one.scale.setScalar(size); one.quaternion.copy(at); one.visible = much > 0.003; }
      shared.eye.value.set(eye.x - x, eye.y - y, eye.z - z); shared.tint.value.setRGB(...tint.map((v) => 0.45 + 0.55 * v)); shared.built.value = built; shared.much.value = much; shared.drift.value = (seconds / 2400) % 1; shared.night.value = (seconds / 90) % 1;
    },
    dispose: () => { for (const one of own) one.dispose(); },
  };
};
