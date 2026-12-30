/*! Open Historia — the Earth, the Sun and the stars, as seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own maps of the Earth (public/earth), seen from anywhere over it: globeGl.js draws it from one side only and flat, this follows the eye down to
// the top of its air. The ground is met by a sum for every point of the screen, so its edge is round at any height; the air is added up along the line of sight.
// Everything here is measured in the Earth's own size (1 is from its middle to its ground).
import { createRound, createStar } from "./star.js";
import * as THREE from "three";
import { nextTask } from "../../../runtime/nextTask.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { ADDED, LOOPED } from "../works/real/kit.js";
import { heightAt } from "../world/worldMaps.js";

const AIR = 1.04;
// (On the Earth's map the sea stands at -1,900: scripts/space-age/earth-maps.py.)
const SEA = 1900;
// The maps in one picture: its colours, and in the fourth its height, where a half is the sea's edge and what lies near that has the most steps.
const groundOf = ({ heights, base }) => {
  // (Each height it can have is worked out once: there are two million points.)
  const { w, h } = heights, out = new Uint8Array(w * h * 4), from = heights.data, paint = base.data, step = (high) => Math.max(0, Math.min(255, Math.round(128 + 127 * Math.sign(high) * Math.sqrt(Math.min(1, Math.abs(high) / 8000))))), steps = Uint8Array.from({ length: 65536 }, (_, n) => step(heightAt(n >> 8, n & 255) + SEA)), lake = step(-60);
  for (let at = 0; at < w * h * 4; at += 4) { out[at] = paint[at]; out[at + 1] = paint[at + 1]; out[at + 2] = paint[at + 2]; out[at + 3] = from[at + 2] > 43 ? lake : steps[(from[at] << 8) | from[at + 1]]; }
  // (Its heights go softly from square to square, so that a coast is a line and not a row of steps.)
  for (let turn = 0; turn < 2; turn += 1) { const was = new Uint8Array(w * h); for (let n = 0; n < w * h; n += 1) was[n] = out[n * 4 + 3]; for (let y = 1; y < h - 1; y += 1) for (let x = 0; x < w; x += 1) { const l = x ? x - 1 : w - 1, e = x + 1 < w ? x + 1 : 0, a = (y - 1) * w, b = y * w, c = (y + 1) * w; out[(b + x) * 4 + 3] = (was[a + l] + was[a + e] + was[c + l] + was[c + e] + 2 * (was[a + x] + was[c + x] + was[b + l] + was[b + e]) + 4 * was[b + x]) / 16; } }
  return textureOf(out, w, h, THREE.RGBAFormat);
};
// How brightly each part is lit at night: as from the air (public/earth/lights.webp), and by a small light where a town of his game lies in the dark there ([[lng, lat, people]]).
const lampsOf = (lights, towns) => {
  const { w, h, data } = lights, out = Uint8Array.from(data), at = (x, y) => y * w + ((x + w) % w);
  for (const [lng, lat, people] of towns) { const x = Math.floor(((lng + 180) / 360) * w), y = Math.max(1, Math.min(h - 2, Math.floor(((90 - lat) / 180) * h))), much = 60 + 150 * Math.min(1, people / 4e6) ** 0.5; for (let i = -1; i < 2; i += 1) for (let j = -1; j < 2; j += 1) { const n = at(x + i, y + j); out[n] = Math.max(out[n], much / (1 + 2.2 * (i * i + j * j))); } }
  return textureOf(out, w, h, THREE.RedFormat);
};
const textureOf = (data, w, h, format) => { const one = new THREE.DataTexture(data, w, h, format); one.wrapS = THREE.RepeatWrapping; one.magFilter = THREE.LinearFilter; one.minFilter = THREE.LinearMipmapLinearFilter; one.generateMipmaps = true; one.anisotropy = 4; one.needsUpdate = true; return one; };
// Clouds in the first, and high thin ones in the third.
const overOf = (clouds) => {
  const w = 2048, h = 1024, out = new Uint8Array(w * h * 4), { data } = clouds, wide = clouds.w;
  for (let y = 0; y < h; y += 1) {
    const v = (y / h) * clouds.h, b = Math.min(clouds.h - 1, Math.floor(v)), fv = v - b, here = b * wide, down = Math.min(clouds.h - 1, b + 1) * wide;
    for (let x = 0; x < w; x += 1) {
      const n = (y * w + x) * 4, u = (x / w) * wide, a = Math.floor(u), fu = u - a, one = a % wide, next = (a + 1) % wide, p = (here + one) * 4, q = (here + next) * 4, r = (down + one) * 4, s = (down + next) * 4;
      out[n] = (data[p] * (1 - fu) + data[q] * fu) * (1 - fv) + (data[r] * (1 - fu) + data[s] * fu) * fv; out[n + 2] = (data[p + 1] * (1 - fu) + data[q + 1] * fu) * (1 - fv) + (data[r + 1] * (1 - fu) + data[s + 1] * fu) * fv; out[n + 3] = 255;
    }
  }
  return textureOf(out, w, h, THREE.RGBAFormat);
};

/** Its pictures, worked out one after the other with a breath between: for createEarth's `its`. */
export const earthAhead = async (maps) => { await nextTask(); const ground = groundOf(maps); await nextTask(); const over = overOf(maps.clouds); await nextTask(); return { ground, over }; };
export const createEarth = (maps, towns, size, its = { ground: groundOf(maps), over: overOf(maps.clouds) }) => {
  const { ground, over } = its, lamps = lampsOf(maps.lights, towns), uniforms = { ground: { value: ground }, over: { value: over }, lamps: { value: lamps }, eye: { value: new THREE.Vector3() }, sun: { value: new THREE.Vector3(1, 0, 0) }, point: { value: 0.001 }, drift: { value: 0 } };
  const material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true, uniforms,
    vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `precision highp float; varying vec3 to; uniform sampler2D ground, over, lamps; uniform vec3 eye, sun; uniform float point, drift; const float PI = 3.14159265, H = .0048; ${LOOPED}
      const vec3 AIR = vec3(.17, .40, 1.);
      vec2 where(vec3 n) { return vec2(atan(n.x, n.z) / (2. * PI) + .5, .5 - asin(clamp(n.y, -1., 1.)) / PI); }
      // (Between four points of a map it goes softly, so that close by the map's squares don't show.)
      vec4 soft(sampler2D map, vec2 uv, float level) { vec2 size = vec2(textureSize(map, 0)), p = uv * size + .5, i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return textureLod(map, (i + mix(f, fract(p), .35) - .5) / size, level); }
      vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
      // How much of the Sun gets through the air to a point: less, and redder, the lower it stands there.
      vec3 through(float mu, float deep) { return exp(-AIR * vec3(1.35, 1.05, 1.) * deep * .16 / (max(mu, 0.) + .06)) * smoothstep(-.09, .06, mu); }
      // The lights of the towns as single lamps, in rows from pole to pole: the brighter a place is, the more of its lamps are lit. Where they are too small to be told apart there are none, and the map's own light is seen.
      float lampsIn(vec2 uv, float rows, float foot, float much) {
        float cell = PI / rows, row = floor(uv.y * rows), cols = floor(2. * rows * cos((row + .5) * cell - PI / 2.)) + 1.; vec2 q = vec2(uv.x * cols + dice(vec3(row, 1., 5.)), uv.y * rows), f = fract(q); vec3 id = vec3(floor(q.x), row, rows * .01);
        float r = max(.09, foot / cell * .75), on = step(dice(id + 7.), much); vec2 off = f - .5 - (.72 - min(.6, r * 1.6)) * (vec2(dice(id), dice(id + 3.)) - .5); return on * (.2 + 1.5 * pow(dice(id + 11.), 3.)) * exp(-dot(off, off) / (r * r)) * min(1., .035 / (r * r)) * smoothstep(.62, .3, r);
      }
      void main() {
        vec3 d = normalize(to), o = vec3(0.); float b = dot(eye, d), c = dot(eye, eye), in_ = b * b - (c - ${(AIR * AIR).toFixed(6)}); if (in_ < 0.) discard;
        float near = max(0., -b - sqrt(in_)), far = -b + sqrt(in_), hit = b * b - (c - 1.), whole = 0.; if (far < 0.) discard; bool meets = hit > 0. && -b - sqrt(hit) > 0.;
        if (meets) { far = -b - sqrt(hit); vec3 n = normalize(eye + d * far); vec2 uv = where(n); float slant = max(.04, dot(n, -d)), foot = point * far / sqrt(slant), level = max(0., log2(foot * 2048. / (2. * PI)));
          float fine = 1. - smoothstep(.004, .03, foot), finer = 1. - smoothstep(.0008, .005, foot), n1 = fine > 0. ? mix(.5, cloudy(n * 70., 4), fine) : .5, n2 = finer > 0. ? mix(.5, cloudy(n * 420., 4), finer) : .5, wide = cloudy(n * 9., 3);
          vec2 bent = uv + (vec2(n1, cloudy(n * 70. + 9., 3)) - .5) * fine * vec2(.0016, .0024); vec4 g = soft(ground, bent, level); float high = (g.a - .5) * 2. + (n1 - .5) * .13 * fine + (n2 - .5) * .09, land = smoothstep(-.012, .012, high), mu = dot(n, sun), lat = abs(n.y);
          vec2 e = vec2(1. / 2048., 1. / 1024.) * exp2(level); float round_ = max(.08, sqrt(1. - n.y * n.y)); float dx = soft(ground, uv + vec2(e.x / round_, 0.), level).a - soft(ground, uv - vec2(e.x / round_, 0.), level).a, dy = soft(ground, uv - vec2(0., e.y), level).a - soft(ground, uv + vec2(0., e.y), level).a;
          vec3 east = normalize(vec3(n.z, 0., -n.x) + vec3(1e-5, 0., 0.)), north = cross(n, east), f = normalize(n - (east * dx + north * dy) * land * 1.7 - (vec3(n1, n2, wide) - .5) * land * .25);
          vec3 own = lin(g.rgb); own = mix(vec3(dot(own, vec3(.3, .5, .2))), own, .8) * .78; own = mix(own, own * vec3(.5, .8, .5), smoothstep(.02, .2, own.g - own.r)) * (.72 + .56 * n1) * (.8 + .4 * n2); float deep = clamp(-high * 1.7, 0., 1.);
          float ice = smoothstep(.955, .985, lat + (wide - .5) * .05 + (n1 - .5) * .02); vec3 water = mix(vec3(.014, .085, .135), vec3(.0045, .021, .062), smoothstep(.02, .45, deep)); vec3 colour = mix(water, own, land); colour = mix(colour, vec3(.72, .79, .85), ice);
          vec2 cu = uv + vec2(drift, 0.); vec4 w = soft(over, cu, level); float cd = w.r + (n1 - .5) * .13 + (n2 - .5) * .1, k = smoothstep(.55, .78, cd) * .96, thin = smoothstep(.5, .85, soft(over, uv + vec2(.31 + drift * 1.4, 0.), level).b + (n1 - .5) * .1) * .3;
          vec3 up_ = vec3(dot(sun, east), dot(sun, north), max(.12, mu)); float shadow = smoothstep(.55, .8, soft(over, cu + vec2(up_.x / round_, -2. * up_.y) / up_.z * .0011, level).r + (n1 - .5) * .13) * .62;
          vec3 light = through(mu, 1.) * 1.55, sky = vec3(.05, .1, .2) * smoothstep(-.1, .5, mu); o = colour * (light * max(0., mix(mu, dot(f, sun), land)) * (1. - shadow) + sky);
          vec3 half_ = normalize(sun - d); float rough = mix(700., 120., smoothstep(.0, .02, foot)), wet = (1. - land) * (1. - ice); vec3 wave_ = normalize(n + (vec3(n2, n1, cloudy(n * 900. + 3., 2)) - .5) * .035); float shine = pow(max(0., dot(wave_, half_)), rough) * rough * .0042 + pow(max(0., dot(n, half_)), 34.) * .05; o += light * shine * wet * (1. - shadow) * smoothstep(0., .1, mu) * (.35 + 2. * pow(1. - slant, 4.)); o += vec3(.03, .07, .15) * pow(1. - slant, 4.) * wet * smoothstep(-.05, .3, mu);
          float lumps = soft(over, cu - vec2(up_.x / round_, -2. * up_.y) * .0016, level).r; vec3 white = (light * (.3 + .7 * smoothstep(-.1, .7, mu)) * clamp(.62 + (w.r - lumps) * 5. + (n1 - .5) * .7 + (n2 - .5) * .4, .22, 1.15) * smoothstep(-.06, .18, mu) + sky * .8) * .78; o = mix(o, white, k); o = mix(o, white, thin * (1. - k));
          // By night: the ground and the clouds by the light of the stars, and the towns.
          float night = smoothstep(.06, -.12, mu); if (night > 0.) {
            vec3 dim = mix(vec3(.0016, .0034, .0075), vec3(dot(own, vec3(.3, .5, .2))) * vec3(.034, .044, .062) + vec3(.0012, .0017, .0028), land); dim = mix(dim, vec3(.011, .014, .02), ice); dim = mix(dim, vec3(.0085, .0105, .0145) * (.6 + .8 * w.r), k * .8);
            float lit = soft(lamps, uv, max(0., log2(foot * 4096. / (2. * PI)))).r, near_ = 1. - smoothstep(.0006, .0022, foot), close_ = 1. - smoothstep(.00012, .0004, foot), much = clamp(lit * mix(1., .35 + 1.3 * cloudy(n * 330., 3), near_), 0., 1.), whole_ = much * much * (.35 + .65 * much);
            // (From close by a town is its streets: the lamps stand along lines that part and meet, thickest in its middle.)
            if (close_ > 0.) { float a = cloudy(n * 620. + 5., 3), c_ = cloudy(n * 1500. + 40., 3), street = max(smoothstep(.055, .012, abs(a - .5)), .75 * smoothstep(.06, .012, abs(c_ - .5))); much *= mix(1., .3 + 1. * street + .25 * lit, close_); much = min(much, 1.); }
            float single = lampsIn(uv, 1500., foot, much * .8) * 1.6 * (1. - .7 * close_) + lampsIn(uv, 4600., foot, much * (.25 + .7 * much)) * 1.7 + lampsIn(uv, 14000., foot, much * (.1 + .8 * much)) * 1.6;
            o += (dim + (mix(vec3(1., .47, .14), vec3(1., .66, .33), much) * whole_ * mix(1.3, mix(.34, .16, close_), near_) + mix(vec3(1., .6, .24), vec3(1., .82, .56), much) * single * near_) * (1. - k * .75)) * night; }
          whole = 1.; }
        // The air between, and what of the Sun it sends this way.
        float deep = 0., many = 14., path = far - near; vec3 sent = vec3(0.); for (float n = 0.; n < many; n += 1.) { float a = (n + .5) / many; if (meets) a = 1. - pow(1. - a, 2.2); float da = meets ? 2.2 * pow(1. - (n + .5) / many, 1.2) / many : 1. / many; vec3 p = eye + d * (near + path * a); float r = length(p), thick = exp(-(r - 1.) / H) * path * da / H; vec3 lit = through(dot(p, sun) / r, exp(-(r - 1.) / H)); deep += thick; sent += lit * thick * exp(-AIR * deep * .05); }
        // (Looking along the edge the line goes in and out again: the steps are bunched where the air is thickest.)
        float mu_ = dot(d, sun); vec3 veil = exp(-AIR * deep * .042); o = o * veil + sent * AIR * .025 * (.75 + .75 * mu_ * mu_) + sent * vec3(1., .85, .7) * .012 * pow(max(0., mu_), 24.) * 3.;
        // (Its air glows a little by itself all night: a thin line round the dark side, which is how one sees from space where the Earth ends.)
        vec3 closest = eye + d * max(0., -b); float past = length(closest), dark = smoothstep(.12, -.25, dot(closest, sun) / past); if (dark > 0.) { float line = (exp(-pow((past - 1.0052) / .0017, 2.)) * .55 + .45 * exp(-max(0., past - 1.) / .004)) * (1. - whole) + (whole > 0. ? .35 * pow(max(0., 1. - (1. - past) / .035), 3.) : 0.); o += vec3(.017, .036, .062) * line * dark; }
        float hold = max(whole, 1. - exp(-deep * .12)); vec3 seen = 1. - exp(-o * 1.75); seen = pow(seen, vec3(1. / 1.9)); seen += (dice(vec3(gl_FragCoord.xy, 3.)) - .5) / 255.; gl_FragColor = vec4(max(seen, 0.), hold);
      }` });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(AIR * 1.02, 64, 40), material); shell.frustumCulled = false; shell.scale.setScalar(size); shell.renderOrder = -5; // (after the stars)
  // What lies behind it is hidden by a plain ball, a little smaller, so that nothing on its edge is cut.
  const solid = new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 128, 80), new THREE.MeshBasicMaterial({ colorWrite: false })); 
  return {
    shell, solid,
    // `tall`: how many points the picture is high; `lens`: how wide it sees, top to bottom, in radians.
    set: ({ eye, sun, tall, lens, seconds }) => { uniforms.eye.value.copy(eye).divideScalar(size); uniforms.sun.value.copy(sun); uniforms.point.value = lens / tall; uniforms.drift.value = seconds * 0.000012; },
    dispose: () => { shell.geometry.dispose(); solid.geometry.dispose(); solid.material.dispose(); material.dispose(); ground.dispose(); over.dispose(); lamps.dispose(); },
  };
};

// What is too far off to come nearer: stars, thin gas in the brown and red of the game's own space, the Sun and the Moon. It goes along with the eye.
// `size`: how large the Sun looks beside how it does from the Earth; `ours`: whether the Moon is there; `balls`: the worlds whose edge hides the Sun (flight.js).
// `bare`: nothing but the stars, for a sky in which he can fly to the Sun himself (system/picture.js).
// `star`: what hangs there in place of the Sun: { look, tint, wide } (walk/heavens.js).
export const createSky = (renderer, sun, { size: large = 1, ours = true, star = null, bare = false, balls }) => {
  const odd = createStar(star, sun) || (star ? createRound(star, sun, 0.0054 * (0.35 + 0.65 * large)) : null), light = `vec3(${(star?.tint || [1, 1, 1]).map((n) => n.toFixed(3)).join(", ")})`;
  const group = new THREE.Group(), own = [], keep = (one) => { own.push(one); return one; }, dice = sameDice(77), FAR = 9000, many = 5200;
  // (The gas is worked out once, on the six sides of a box.)
  const box = keep(new THREE.BoxGeometry(1, 1, 1)), gas = keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; varying vec3 d; ${LOOPED} void main() { vec3 n = normalize(d); float bend = cloudy(n * 2.1 + 4., 4), a = cloudy(n * 2.6 + bend * 1.7, 7), band = exp(-pow(dot(n, normalize(vec3(.35, .8, -.3))) * 2.1 + (bend - .5) * 1.1, 2.)), dark = smoothstep(.42, .62, cloudy(n * 3.7 + 11. + bend, 6)); vec3 c = mix(vec3(.30, .15, .075), vec3(.20, .045, .05), smoothstep(.35, .65, cloudy(n * 1.4 + 20., 3))) * smoothstep(.34, .8, a) * band * (1. - .72 * dark); gl_FragColor = vec4(c * .62, 1.); }` }));
  const target = new THREE.WebGLCubeRenderTarget(768, { type: THREE.HalfFloatType, generateMipmaps: false }), camera = new THREE.CubeCamera(0.1, 10, target), room = new THREE.Scene(); room.add(new THREE.Mesh(box, gas)); camera.update(renderer, room);
  const back = new THREE.Mesh(box, keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { all: { value: target.texture } }, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 d; uniform samplerCube all; ${LOOPED} void main() { vec3 c = textureCube(all, vec3(-d.x, d.yz)).rgb; gl_FragColor = vec4(c + (dice(vec3(gl_FragCoord.xy, 1.)) - .5) / 255., 1.); }` }))); back.scale.setScalar(FAR); back.renderOrder = -10; group.add(back);
  const at = new Float32Array(many * 3), tint = new Float32Array(many * 3), size = new Float32Array(many); for (let n = 0; n < many; n += 1) { const z = dice() * 2 - 1, a = dice() * Math.PI * 2, r = Math.sqrt(1 - z * z), warm = dice(), big = dice() ** 9; at.set([r * Math.cos(a) * FAR * 0.5, z * FAR * 0.5, r * Math.sin(a) * FAR * 0.5], n * 3); tint.set(warm < 0.5 ? [0.78, 0.86, 1] : warm < 0.85 ? [1, 0.96, 0.88] : [1, 0.76, 0.52], n * 3); size[n] = 0.16 + 0.35 * dice() ** 2 + 2 * big; }
  const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tint", new THREE.BufferAttribute(tint, 3)); g.setAttribute("size", new THREE.BufferAttribute(size, 1));
  const m = keep(new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: { ratio: { value: 1 }, much: { value: 1 } }, vertexShader: "attribute vec3 tint; attribute float size; uniform float ratio, much; varying vec3 c; void main() { c = tint * min(1.2, size) * much; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = (1.7 + min(2.4, size * 1.3)) * ratio; }", fragmentShader: "varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * smoothstep(1., .1, d), 0.); }" })); const stars = new THREE.Points(g, m); stars.renderOrder = -9; group.add(stars);
  // The Sun as large as it looks from here, with the shine it leaves in a lens; the Moon likewise.
  const flat = keep(new THREE.PlaneGeometry(2, 2)), glow = (reach, code, depth) => { const one = new THREE.Mesh(flat, keep(new THREE.ShaderMaterial({ ...ADDED, depthTest: depth, uniforms: { much: { value: 1 } }, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 q; uniform float much; void main() { float d = length(q); if (d > 1.) discard; ${code} }` }))); one.position.copy(sun).multiplyScalar(FAR * 0.45); one.lookAt(0, 0, 0); one.scale.setScalar(FAR * 0.45 * reach * (0.35 + 0.65 * large)); return one; };
  const disc = glow(0.03, `gl_FragColor = vec4(${light} * vec3(1., .97, .9) * (smoothstep(.2, .16, d) * 1.4 + exp(-d * 6.) * 1.1) * smoothstep(1., .5, d), 0.);`, false); disc.renderOrder = -8; group.add(odd ? odd.group : disc);
  const shine = glow(0.5, `gl_FragColor = vec4(${light} * vec3(1., .88, .7) * (.012 / (.02 + d * d * 3.) * .33 + exp(-d * 5.) * .2) * smoothstep(1., .2, d) * much, 0.);`, false); shine.renderOrder = odd ? -8 : 40; /* (The light in a lens lies over the Sun. Over another star it would wash out its colours and all there is to see on it.) */ group.add(shine);
  const moon = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 32, 20)), keep(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { sun: { value: sun } }, vertexShader: "varying vec3 n; void main() { n = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 n; uniform vec3 sun; ${LOOPED} void main() { float a = cloudy(n * 2.2 + 3., 5); gl_FragColor = vec4(vec3(.8, .78, .74) * mix(.45, 1., smoothstep(.4, .6, a)) * (max(0., dot(n, sun)) * 1.1 + .01), 1.); }` }))); moon.position.set(-0.55, 0.28, -0.78).normalize().multiplyScalar(FAR * 0.45); moon.scale.setScalar(FAR * 0.45 * 0.0046); moon.renderOrder = -7; if (ours) group.add(moon); if (bare) group.remove(disc, shine);
  const to = new THREE.Vector3(), HERE = new THREE.Vector3();
  return {
    group,
    // `drawn`: how much of the stars is drawn out into lines, and so no longer a point (system/stream.js).
    set: ({ eye, ratio, drawn = 0, ...seen }) => { m.uniforms.much.value = 1 - 0.85 * drawn; group.position.copy(eye); odd?.set({ ...seen, eye: HERE }); m.uniforms.ratio.value = ratio; let off = 9; for (const one of balls) { to.copy(one.at).sub(eye); off = Math.min(off, to.angleTo(sun) - Math.asin(Math.min(1, one.r / to.length()))); } shine.material.uniforms.much.value = Math.max(0, Math.min(1, (off + 0.004) / 0.02)); },
    dispose: () => { for (const one of own) one.dispose(); odd?.dispose(); target.dispose(); },
  };
};
