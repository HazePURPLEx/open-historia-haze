/*! Open Historia — the Earth, the Sun and the stars, as seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own maps of the Earth (public/earth), seen from anywhere over it: globeGl.js draws it from one side only and flat, this follows the eye down to
// the top of its air. The ground is met by a sum for every point of the screen, so its edge is round at any height; the air is added up along the line of sight.
// Everything here is measured in the Earth's own size (1 is from its middle to its ground).
import { createStar } from "./star.js";
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { ADDED, NOISE } from "../works/real/kit.js";
import { heightAt } from "../world/worldMaps.js";

const AIR = 1.04;
// (On the Earth's map the sea stands at -1,900: scripts/space-age/earth-maps.py.)
const SEA = 1900;
// The maps in one picture: its colours, and in the fourth its height, where a half is the sea's edge and what lies near that has the most steps.
const groundOf = ({ heights, base }) => {
  const { w, h } = heights, out = new Uint8Array(w * h * 4);
  for (let n = 0; n < w * h; n += 1) { const at = n * 4, lake = heights.data[at + 2] * 10 > 430, high = lake ? -60 : heightAt(heights.data[at], heights.data[at + 1]) + SEA; out[at] = base.data[at]; out[at + 1] = base.data[at + 1]; out[at + 2] = base.data[at + 2]; out[at + 3] = Math.max(0, Math.min(255, Math.round(128 + 127 * Math.sign(high) * Math.sqrt(Math.min(1, Math.abs(high) / 8000))))); }
  // (Its heights go softly from square to square, so that a coast is a line and not a row of steps.)
  for (let turn = 0; turn < 2; turn += 1) { const was = Uint8Array.from({ length: w * h }, (_, n) => out[n * 4 + 3]); for (let y = 1; y < h - 1; y += 1) for (let x = 0; x < w; x += 1) { const l = (x + w - 1) % w, e = (x + 1) % w, a = (y - 1) * w, b = y * w, c = (y + 1) * w; out[(b + x) * 4 + 3] = (was[a + l] + was[a + e] + was[c + l] + was[c + e] + 2 * (was[a + x] + was[c + x] + was[b + l] + was[b + e]) + 4 * was[b + x]) / 16; } }
  return textureOf(out, w, h, THREE.RGBAFormat);
};
const textureOf = (data, w, h, format) => { const one = new THREE.DataTexture(data, w, h, format); one.wrapS = THREE.RepeatWrapping; one.magFilter = THREE.LinearFilter; one.minFilter = THREE.LinearMipmapLinearFilter; one.generateMipmaps = true; one.anisotropy = 4; one.needsUpdate = true; return one; };
// Clouds in the first, and in the second the lights of the towns ([[lng, lat, people]]): each a spill of small dots, wider for more people.
const overOf = (clouds, towns) => {
  const w = 2048, h = 1024, light = new Float32Array(w * h), dice = sameDice(12), bell = () => (dice() + dice() + dice() - 1.5) / 1.5, out = new Uint8Array(w * h * 4);
  for (const [lng, lat, people] of towns) { const many = 6 + 60 * Math.min(1, people / 1.2e7) ** 0.7, wide = 1 + 7 * Math.min(1, people / 1.5e7) ** 0.5, x0 = ((lng + 180) / 360) * w, y0 = ((90 - lat) / 180) * h, round = Math.max(0.2, Math.cos((lat * Math.PI) / 180)); for (let n = 0; n < many; n += 1) { const x = (Math.round(x0 + (bell() * wide) / round) + w) % w, y = Math.max(0, Math.min(h - 1, Math.round(y0 + bell() * wide))); light[y * w + x] += 0.35 + 0.5 * dice(); } }
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const n = y * w + x, u = (x / w) * clouds.w, v = (y / h) * clouds.h, a = Math.floor(u), b = Math.min(clouds.h - 1, Math.floor(v)), fu = u - a, fv = v - b, down = Math.min(clouds.h - 1, b + 1), at = (i, j, c) => clouds.data[(j * clouds.w + (i % clouds.w)) * 4 + c], soft = (c) => (at(a, b, c) * (1 - fu) + at(a + 1, b, c) * fu) * (1 - fv) + (at(a, down, c) * (1 - fu) + at(a + 1, down, c) * fu) * fv; out[n * 4] = soft(0); out[n * 4 + 1] = Math.min(255, 200 * (0.3 * light[n] + 0.1 * (light[n - 1] + light[n + 1] + light[Math.max(0, n - w)] + light[Math.min(w * h - 1, n + w)]) + 0.06 * (light[Math.max(0, n - w - 1)] + light[Math.max(0, n - w + 1)] + light[Math.min(w * h - 1, n + w - 1)] + light[Math.min(w * h - 1, n + w + 1)])) || 0); out[n * 4 + 2] = soft(1); out[n * 4 + 3] = 255; }
  return textureOf(out, w, h, THREE.RGBAFormat);
};

export const createEarth = (maps, towns, size) => {
  const ground = groundOf(maps), over = overOf(maps.clouds, towns), uniforms = { ground: { value: ground }, over: { value: over }, eye: { value: new THREE.Vector3() }, sun: { value: new THREE.Vector3(1, 0, 0) }, point: { value: 0.001 }, drift: { value: 0 } };
  const material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true, uniforms,
    vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `precision highp float; varying vec3 to; uniform sampler2D ground, over; uniform vec3 eye, sun; uniform float point, drift; const float PI = 3.14159265, H = .0048; ${NOISE}
      const vec3 AIR = vec3(.17, .40, 1.);
      vec2 where(vec3 n) { return vec2(atan(n.x, n.z) / (2. * PI) + .5, .5 - asin(clamp(n.y, -1., 1.)) / PI); }
      // (Between four points of a map it goes softly, so that close by the map's squares don't show.)
      vec4 soft(sampler2D map, vec2 uv, float level) { vec2 size = vec2(textureSize(map, 0)), p = uv * size + .5, i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return textureLod(map, (i + mix(f, fract(p), .35) - .5) / size, level); }
      vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
      // How much of the Sun gets through the air to a point: less, and redder, the lower it stands there.
      vec3 through(float mu, float deep) { return exp(-AIR * vec3(1.35, 1.05, 1.) * deep * .16 / (max(mu, 0.) + .06)) * smoothstep(-.09, .06, mu); }
      // Towns by night: single lamps, more of them where more people live. k: how many to the size of the Earth, foot: how much of it a point of the picture covers.
      float lamps(vec3 n, float k, float foot, float town) { float la = asin(clamp(n.y, -1., 1.)); vec2 p = vec2(atan(n.x, n.z) * cos(la), la) * k, i = floor(p); float sum = 0., wide = max(.10, foot * k * .75); for (int m = 0; m < 9; m++) { vec2 g = i + vec2(float(m % 3), float(m / 3)) - 1.; float a = dice(vec3(g, k)), e = dice(vec3(g, k + 3.)); if (a > town * 1.15) continue; vec2 off = p - g - .15 - .7 * vec2(dice(vec3(g, k + 5.)), dice(vec3(g, k + 9.))); sum += exp(-dot(off, off) / (wide * wide)) * (.25 + 1.6 * e * e * e) * (.0145 / (wide * wide)); } return sum; }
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
          float night = smoothstep(.06, -.12, mu), town = night > 0. ? textureLod(over, uv + (vec2(cloudy(n * 240., 4), cloudy(n * 240. + 7., 4)) - .5) * vec2(.006, .009) * fine, max(level, 1.)).g : 0.; if (town > .004) { float broad = pow(town, 1.35) * .75, single = 0.; if (fine > 0.) single = lamps(n, 330., foot, min(.85, town * 1.3)) * .9 + (finer > 0. ? lamps(n, 1300., foot, min(.9, town * town * 1.7 + town * .2)) * finer * .8 : 0.) + broad * .10; o += mix(vec3(1., .56, .22), vec3(1., .72, .42), fine * .6) * mix(broad, single, fine) * night * (1. - k * .85); }
          whole = 1.; }
        // The air between, and what of the Sun it sends this way.
        float deep = 0., many = 14., path = far - near; vec3 sent = vec3(0.); for (float n = 0.; n < many; n += 1.) { float a = (n + .5) / many; if (meets) a = 1. - pow(1. - a, 2.2); float da = meets ? 2.2 * pow(1. - (n + .5) / many, 1.2) / many : 1. / many; vec3 p = eye + d * (near + path * a); float r = length(p), thick = exp(-(r - 1.) / H) * path * da / H; vec3 lit = through(dot(p, sun) / r, exp(-(r - 1.) / H)); deep += thick; sent += lit * thick * exp(-AIR * deep * .05); }
        // (Looking along the edge the line goes in and out again: the steps are bunched where the air is thickest.)
        float mu_ = dot(d, sun); vec3 veil = exp(-AIR * deep * .042); o = o * veil + sent * AIR * .025 * (.75 + .75 * mu_ * mu_) + sent * vec3(1., .85, .7) * .012 * pow(max(0., mu_), 24.) * 3.;
        float hold = max(whole, 1. - exp(-deep * .12)); vec3 seen = 1. - exp(-o * 1.75); seen = pow(seen, vec3(1. / 1.9)); seen += (dice(vec3(gl_FragCoord.xy, 3.)) - .5) / 255.; gl_FragColor = vec4(max(seen, 0.), hold);
      }` });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(AIR * 1.02, 64, 40), material); shell.frustumCulled = false; shell.scale.setScalar(size); shell.renderOrder = -5; // (after the stars)
  // What lies behind it is hidden by a plain ball, a little smaller, so that nothing on its edge is cut.
  const solid = new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 128, 80), new THREE.MeshBasicMaterial({ colorWrite: false })); 
  return {
    shell, solid,
    // `tall`: how many points the picture is high; `lens`: how wide it sees, top to bottom, in radians.
    set: ({ eye, sun, tall, lens, seconds }) => { uniforms.eye.value.copy(eye).divideScalar(size); uniforms.sun.value.copy(sun); uniforms.point.value = lens / tall; uniforms.drift.value = seconds * 0.000012; },
    dispose: () => { shell.geometry.dispose(); solid.geometry.dispose(); solid.material.dispose(); material.dispose(); ground.dispose(); over.dispose(); },
  };
};

// What is too far off to come nearer: stars, thin gas in the brown and red of the game's own space, the Sun and the Moon. It goes along with the eye.
// `size`: how large the Sun looks beside how it does from the Earth; `ours`: whether the Moon is there; `balls`: the worlds whose edge hides the Sun (flight.js).
// `bare`: nothing but the stars, for a sky in which he can fly to the Sun himself (system/picture.js).
// `star`: what hangs there in place of the Sun: { look, tint, wide } (walk/heavens.js).
export const createSky = (renderer, sun, { size: large = 1, ours = true, star = null, bare = false, balls }) => {
  const odd = createStar(star, sun), light = `vec3(${(star?.tint || [1, 1, 1]).map((n) => n.toFixed(3)).join(", ")})`;
  const group = new THREE.Group(), own = [], keep = (one) => { own.push(one); return one; }, dice = sameDice(77), FAR = 9000, many = 5200;
  // (The gas is worked out once, on the six sides of a box.)
  const box = keep(new THREE.BoxGeometry(1, 1, 1)), gas = keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; varying vec3 d; ${NOISE} void main() { vec3 n = normalize(d); float bend = cloudy(n * 2.1 + 4., 4), a = cloudy(n * 2.6 + bend * 1.7, 7), band = exp(-pow(dot(n, normalize(vec3(.35, .8, -.3))) * 2.1 + (bend - .5) * 1.1, 2.)), dark = smoothstep(.42, .62, cloudy(n * 3.7 + 11. + bend, 6)); vec3 c = mix(vec3(.30, .15, .075), vec3(.20, .045, .05), smoothstep(.35, .65, cloudy(n * 1.4 + 20., 3))) * smoothstep(.34, .8, a) * band * (1. - .72 * dark); gl_FragColor = vec4(c * .62, 1.); }` }));
  const target = new THREE.WebGLCubeRenderTarget(768, { type: THREE.HalfFloatType, generateMipmaps: false }), camera = new THREE.CubeCamera(0.1, 10, target), room = new THREE.Scene(); room.add(new THREE.Mesh(box, gas)); camera.update(renderer, room);
  const back = new THREE.Mesh(box, keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { all: { value: target.texture } }, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 d; uniform samplerCube all; ${NOISE} void main() { vec3 c = textureCube(all, vec3(-d.x, d.yz)).rgb; gl_FragColor = vec4(c + (dice(vec3(gl_FragCoord.xy, 1.)) - .5) / 255., 1.); }` }))); back.scale.setScalar(FAR); back.renderOrder = -10; group.add(back);
  const at = new Float32Array(many * 3), tint = new Float32Array(many * 3), size = new Float32Array(many); for (let n = 0; n < many; n += 1) { const z = dice() * 2 - 1, a = dice() * Math.PI * 2, r = Math.sqrt(1 - z * z), warm = dice(), big = dice() ** 9; at.set([r * Math.cos(a) * FAR * 0.5, z * FAR * 0.5, r * Math.sin(a) * FAR * 0.5], n * 3); tint.set(warm < 0.5 ? [0.78, 0.86, 1] : warm < 0.85 ? [1, 0.96, 0.88] : [1, 0.76, 0.52], n * 3); size[n] = 0.16 + 0.35 * dice() ** 2 + 2 * big; }
  const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tint", new THREE.BufferAttribute(tint, 3)); g.setAttribute("size", new THREE.BufferAttribute(size, 1));
  const m = keep(new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: { ratio: { value: 1 }, much: { value: 1 } }, vertexShader: "attribute vec3 tint; attribute float size; uniform float ratio, much; varying vec3 c; void main() { c = tint * min(1.2, size) * much; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = (1.7 + min(2.4, size * 1.3)) * ratio; }", fragmentShader: "varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * smoothstep(1., .1, d), 0.); }" })); const stars = new THREE.Points(g, m); stars.renderOrder = -9; group.add(stars);
  // The Sun as large as it looks from here, with the shine it leaves in a lens; the Moon likewise.
  const flat = keep(new THREE.PlaneGeometry(2, 2)), glow = (reach, code, depth) => { const one = new THREE.Mesh(flat, keep(new THREE.ShaderMaterial({ ...ADDED, depthTest: depth, uniforms: { much: { value: 1 } }, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 q; uniform float much; void main() { float d = length(q); if (d > 1.) discard; ${code} }` }))); one.position.copy(sun).multiplyScalar(FAR * 0.45); one.lookAt(0, 0, 0); one.scale.setScalar(FAR * 0.45 * reach * (0.35 + 0.65 * large)); return one; };
  const disc = glow(0.03, `gl_FragColor = vec4(${light} * vec3(1., .97, .9) * (smoothstep(.2, .16, d) * 1.4 + exp(-d * 6.) * 1.1) * smoothstep(1., .5, d), 0.);`, false); disc.renderOrder = -8; group.add(odd ? odd.group : disc);
  const shine = glow(0.5, `gl_FragColor = vec4(${light} * vec3(1., .88, .7) * (.012 / (.02 + d * d * 3.) * .33 + exp(-d * 5.) * .2) * smoothstep(1., .2, d) * much, 0.);`, false); shine.renderOrder = 40; group.add(shine);
  const moon = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 32, 20)), keep(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { sun: { value: sun } }, vertexShader: "varying vec3 n; void main() { n = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 n; uniform vec3 sun; ${NOISE} void main() { float a = cloudy(n * 2.2 + 3., 5); gl_FragColor = vec4(vec3(.8, .78, .74) * mix(.45, 1., smoothstep(.4, .6, a)) * (max(0., dot(n, sun)) * 1.1 + .01), 1.); }` }))); moon.position.set(-0.55, 0.28, -0.78).normalize().multiplyScalar(FAR * 0.45); moon.scale.setScalar(FAR * 0.45 * 0.0046); moon.renderOrder = -7; if (ours) group.add(moon); if (bare) group.remove(disc, shine);
  const to = new THREE.Vector3(), HERE = new THREE.Vector3();
  return {
    group,
    // `drawn`: how much of the stars is drawn out into lines, and so no longer a point (system/stream.js).
    set: ({ eye, ratio, drawn = 0, ...seen }) => { m.uniforms.much.value = 1 - 0.85 * drawn; group.position.copy(eye); odd?.set({ ...seen, eye: HERE }); m.uniforms.ratio.value = ratio; let off = 9; for (const one of balls) { to.copy(one.at).sub(eye); off = Math.min(off, to.angleTo(sun) - Math.asin(Math.min(1, one.r / to.length()))); } shine.material.uniforms.much.value = Math.max(0, Math.min(1, (off + 0.004) / 0.02)); },
    dispose: () => { for (const one of own) one.dispose(); odd?.dispose(); target.dispose(); },
  };
};
