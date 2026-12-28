/*! Open Historia — any world but the Earth, and a giant beside it, as seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same maps and the same four numbers that draw a world on the map of space (world/globeGl.js), but from anywhere over it, down to a few hundred kilometres:
// as he turns it green it is as green from his ship. Close by, its ground has craters, hills and stones of its own that no map holds. The Earth has its own picture (earth.js).
// Everything here is measured in the world's own size (1 is from its middle to its ground), as it is there.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";
import { heightAt } from "../world/worldMaps.js";
import { oddFragment } from "./oddWorld.js";

const AIR = 1.05, OVER = { side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true };
const VERTEX = "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const dressed = (one) => { one.wrapS = THREE.RepeatWrapping; one.magFilter = THREE.LinearFilter; one.minFilter = THREE.LinearMipmapLinearFilter; one.generateMipmaps = true; one.anisotropy = 4; one.needsUpdate = true; return one; };
const pictureOf = ({ w, h, data }) => dressed(new THREE.DataTexture(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), w, h, THREE.RGBAFormat));
// Its heights in kilometres, and how deep a lake would stand there.
const heightsOf = ({ w, h, data }) => { const out = new Uint16Array(w * h * 2); for (let n = 0; n < w * h; n += 1) { out[n * 2] = THREE.DataUtils.toHalfFloat(heightAt(data[n * 4], data[n * 4 + 1]) / 1000); out[n * 2 + 1] = THREE.DataUtils.toHalfFloat(data[n * 4 + 2] / 100); } return dressed(new THREE.DataTexture(out, w, h, THREE.RGFormat, THREE.HalfFloatType)); };
// A ball in space no nearer thing is seen through; a little smaller than it looks, so that nothing on its edge is cut.
const solidOf = (size) => new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 128, 80), new THREE.MeshBasicMaterial({ colorWrite: false }));
const COMMON = `const float PI = 3.14159265; ${NOISE}
  #define st(a, b, v) smoothstep(a, b, v)
  float down(float a, float b, float v) { return 1. - smoothstep(b, a, v); }
  vec3 lin(vec3 c) { return pow(max(c, 0.), vec3(2.2)); }
  vec3 hex(int h) { return lin(vec3(float((h >> 16) & 255), float((h >> 8) & 255), float(h & 255)) / 255.); }
  vec4 finish(vec3 o, float hold) { vec3 seen = pow(1. - exp(-max(o, 0.) * 1.75), vec3(1. / 1.9)); return vec4(max(seen + (dice(vec3(gl_FragCoord.xy, 3.)) - .5) / 255., 0.), hold); }`;

const GROUND = `precision highp float; precision highp int; varying vec3 to; uniform sampler2D heights, rivers, clouds, base; uniform vec3 eye, sun, veilColour, seaTint, thin; uniform vec4 bars; uniform float point, drift, sea, merc, veil, roof, pits, slope, sunny; uniform vec3 hue; uniform vec4 struck; ${COMMON}
  // The cracks of a world that is about to burst (blast.js): how far the nearest one is, in the size of the net.
  float rift(vec3 p) { vec3 i = floor(p), f = p - i, best = vec3(0.); float one = 9.; for (int n = 0; n < 27; n++) { vec3 g = vec3(float(n % 3), float((n / 3) % 3), float(n / 9)) - 1., c = i + g, o = g + .15 + .7 * vec3(dice(c), dice(c + 1.3), dice(c + 2.9)) - f; float d = dot(o, o); if (d < one) { one = d; best = o; } } float edge = 9.; for (int n = 0; n < 27; n++) { vec3 g = vec3(float(n % 3), float((n / 3) % 3), float(n / 9)) - 1., c = i + g, o = g + .15 + .7 * vec3(dice(c), dice(c + 1.3), dice(c + 2.9)) - f, to = o - best; if (dot(to, to) > .0001) edge = min(edge, dot(.5 * (o + best), normalize(to))); } return edge; }
  // (Between four points of a map it goes softly, so that close by the map's squares don't show.)
  vec4 soft(sampler2D map, vec2 uv, float level) { vec2 size = vec2(textureSize(map, 0)), p = uv * size + .5, i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return textureLod(map, (i + mix(f, fract(p), .35) - .5) / size, level); }
  // Craters of about one size: how high the ground is by them, and which way it leans (xyz). (Only those whose middle is close to the ground, as open/height.js has them.)
  vec4 dents(vec3 p) { vec3 i = floor(p), f = p - i; vec4 all = vec4(0.); float wide = 2. * length(p); for (int n = 0; n < 27; n++) { vec3 g = vec3(float(n % 3), float((n / 3) % 3), float(n / 9)) - 1., c = i + g; float a = dice(c + 7.7), r = .12 + .46 * a * a * a; vec3 off = f - g - (.08 + .84 * vec3(dice(c), dice(c + 1.3), dice(c + 2.9))); float up = (dot(off, off) - 2. * dot(p, off)) / wide; if (abs(up) > .5 * r) continue; off += p * (2. * up / wide); float d = length(off) / r; if (d >= 1.6) continue;
      float age = .35 + .65 * dice(c + 5.), t = max(0., (d - .35) / .57); vec2 it = d < .92 ? vec2((t * t * (2. - t) - .72) * .62, 2.6 * t * (2. - 1.1 * t)) : vec2(.02 + .15 * (1. - (d - .92) / .68), -.22); if (d > .92) it.x *= 1. - st(1.1, 1.6, d); all += vec4(off / max(1e-4, length(off)) * it.y * age, it.x * age * r); } return all; }
  void main() {
    vec3 d = normalize(to), o = vec3(0.); float air = bars.x, warm = bars.y, wat = bars.z, life = bars.w, b = dot(eye, d), c = dot(eye, eye), in_ = b * b - (c - ${(AIR * AIR).toFixed(6)}); if (in_ < 0.) discard;
    float hit = b * b - (c - 1.), far = -b + sqrt(in_), near = max(0., -b - sqrt(in_)); if (far < 0.) discard; bool meets = hit > 0. && -b - sqrt(hit) > 0.; float whole = 0., bl = st(.12, .62, air);
    vec3 tau = mix(thin * .1, vec3(.0272, .0612, .1564), bl) * pow(air, .45) * 1.05, sky = mix(thin, vec3(.30, .52, 1.), bl); if (air < .004) tau = vec3(0.); tau = mix(tau, veilColour * .12, veil); sky = mix(sky, veilColour, veil);
    if (meets) {
      far = -b - sqrt(hit); vec3 n = normalize(eye + d * far); float la = asin(clamp(n.y, -1., 1.)), lo = atan(n.x, n.z), cla = max(.08, cos(la)), lad = degrees(la), slant = max(.04, dot(n, -d)), foot = point * far / sqrt(slant), mu = dot(n, sun); vec2 uv = vec2(lo / (2. * PI) + .5, .5 - la / PI), size = vec2(textureSize(heights, 0)); float level = max(0., log2(foot * size.x / (2. * PI)));
      vec3 east = normalize(vec3(n.z, 0., -n.x) + vec3(1e-5, 0., 0.)), north = cross(n, east);
      float fine = down(.05, .008, foot), finer = down(.007, .0012, foot), finest = down(.0012, .0002, foot), n1 = fine > 0. ? mix(.5, cloudy(n * 60., 5), fine) : .5, n2 = cloudy(n * 14. + vec3(9., 0., 2.), 4), n3 = finer > 0. ? mix(.5, cloudy(n * 420., 5), finer) : .5, n4 = finest > 0. ? mix(.5, cloudy(n * 3100., 4), finest) : .5;
      vec2 bent = uv + (vec2(n1, cloudy(n * 60. + 9., 3)) - .5) * fine * vec2(3., 2.) / size, e = exp2(level) / size; vec2 its = soft(heights, bent, level).rg; float hh = its.r * 1000., lk = its.g * 1000.;
      float dx = soft(heights, uv + vec2(e.x / cla, 0.), level).r - soft(heights, uv - vec2(e.x / cla, 0.), level).r, dy = soft(heights, uv - vec2(0., e.y), level).r - soft(heights, uv + vec2(0., e.y), level).r; dx /= 2048. * e.x; dy /= 2048. * e.x;
      // What no map holds: hills everywhere, and craters where there is no weather to wear them away.
      // (Without air it is dust of one grey nearly everywhere: its shapes show by their shadows, not by spots.)
      float even = pits > .01 && air < .004 ? .4 : 1.; vec3 lean = (vec3(n1, cloudy(n * 60. + 31., 4), cloudy(n * 60. + 57., 4)) - .5) * fine * .5 * even + (vec3(n3, cloudy(n * 420. + 31., 4), cloudy(n * 420. + 57., 4)) - .5) * finer * .62 * even + (vec3(n4, cloudy(n * 3100. + 5., 3), cloudy(n * 3100. + 9., 3)) - .5) * finest * .6 * even; float dented = 0.;
      if (pits > .01) { if (fine > 0.) { vec4 one = dents(n * 26.); lean += one.xyz * .12 * fine * pits; dented += one.w * fine; } if (finer > 0.) { vec4 one = dents(n * 118.); lean += one.xyz * .17 * finer * pits; dented += one.w * finer; } if (finest > 0.) { vec4 one = dents(n * 640.); lean += one.xyz * .2 * finest * pits; dented += one.w * finest * .7; } }
      // (Lower than a ship in space ever comes, on the way down to the ground: finer still.)
      float n5 = .5, n6 = .5, near5 = down(1.3e-5, 3e-6, foot), near6 = down(2.4e-6, 5e-7, foot); if (near5 > 0.) { n5 = mix(.5, cloudy(n * 21000., 4), near5); lean += (vec3(n5, cloudy(n * 21000. + 31., 3), cloudy(n * 21000. + 57., 3)) - .5) * near5 * .6 * even; if (pits > .01) { vec4 one = dents(n * 4100.); lean += one.xyz * .2 * near5 * pits; dented += one.w * near5 * .6; } } if (near6 > 0.) { n6 = mix(.5, cloudy(n * 118000., 3), near6); if (pits > .01) { vec4 one = dents(n * 26000.); lean += one.xyz * .18 * near6 * pits; } }
      vec2 rw = soft(rivers, bent, level).rg; float rv = rw.x, ws = rw.y, lkOn = st(.30, .65, wat); bool isSea = hh < sea, isLake = !isSea && lkOn > .02 && lk > mix(1700., 430., lkOn);
      float temp = mix(-52., 15., warm) + 30. * (cla * cla - .45) - (isSea ? 0. : max(0., (hh + 2000.) / 1000.) * 3.4 * st(.1, .8, air)) + (n2 - .5) * 9.;
      float v = merc > .5 ? clamp(.5 - log(tan(PI / 4. + clamp(la, -1.4748, 1.4748) / 2.)) / (2. * PI), .0003, .9997) : bent.y; vec4 own = soft(base, vec2(bent.x, v), max(0., log2(foot * float(textureSize(base, 0).x) / (2. * PI)))); vec3 col = lin(own.rgb); col = mix(vec3(dot(col, vec3(.35, .5, .15))), col, .84) * mix(1.01, .62 + .5 * n1 + .28 * n3, even) * (even < 1. ? clamp(1. + dented * pits * 4., .6, 1.4) : 1. + dented * pits * 1.1) * mix(1., (.88 + .24 * n4) * (.76 + .48 * n5) * (.84 + .32 * n6), even) * mix(1.08, .5, pits * step(air, .004)); float glow = (1. - own.a) * 1.275;
      float moist = clamp(ws * 1.5 + .44 * (n2 - .5) + .10 * wat, 0., 1.); col *= mix(1., .66, st(.25, .8, moist) * st(.2, .6, wat));
      float ok = st(-7., 6., temp) * st(.05, .42, moist + life * .33 + (n1 - .5) * .35) * down(9000., 3500., hh), grow = st(0., 1., life * 1.45 + (n2 - .5) * .55 - (1. - moist) * .95) * ok; vec3 grass = mix(hex(0x8c8a4c), hex(0x6f8443), n2), g = mix(hex(0x85703f), grass, st(.12, .45, grow + (n1 - .5) * .3)); g = mix(g, mix(hex(0x37562f), hex(0x28482a), st(14., 26., temp)), st(.42, .80, grow * mix(.7, 1.15, moist) + (n1 - .5) * .55)); col = mix(col, g * (.6 + .5 * n1 + .3 * n3), st(0., .42, grow));
      if (rv > 0. && lkOn > 0.) col = mix(col, vec3(.03, .11, .15), st(.10, .6, rv) * lkOn * .85 * st(-10., -2., temp));
      float snow = down(-9., -20., temp + (n1 - .5) * 14. + (n2 - .5) * 10.) * st(.10, .32, air) * st(.08, .30, wat) * mix(.65, 1., down(-14., -26., temp)); col = mix(col, vec3(.84, .89, .94), snow * .94);
      float edge = 84. - 44. * pow(clamp((air - .01) / .15, 0., 1.), .6); col = mix(col, vec3(.80, .85, .90), st(edge, edge + 11., abs(lad) + (n2 - .5) * 16. + (n1 - .5) * 9.) * .78 * down(2., -14., temp) * st(.008, .02, air));
      float steep = 1., shine = 0.; if (isSea || isLake) { float deep = isSea ? sea - hh : lk; vec3 wc = mix(mix(hex(0x3c9a9e), hex(0x0f5478), st(20., 520., deep)), hex(0x062a4e), st(420., 2600., deep)) * seaTint * (.42 + .16 * n2); float ice = down(-5., -13., temp + (n1 - .5) * 13.); col = mix(wc, mix(vec3(.62, .76, .84), vec3(.88, .92, .95), n1), ice); shine = 1. - ice; steep = .03 + ice * .5; dx *= steep; dy *= steep; } else if (hh < sea + 110. && wat > .15) col = mix(col, hex(0xc9b083), .55 * (1. - (hh - sea) / 110.));
      float cap = mix(80.5, 84.5, warm) + (n2 - .5) * 7., k = st(cap, cap + 1.6, abs(lad)) * st(.004, .012, air); col = mix(col, vec3(.88, .91, .94), k * (1. - .9 * st(.55, .95, warm)));
      vec3 f = normalize(n - (east * dx + north * dy) * slope - lean * steep); float ml = dot(f, sun);
      float cover = st(.10, .85, air) * st(.05, .55, wat), th = mix(.80, .535, cover), clv = max(0., log2(foot * float(textureSize(clouds, 0).x) / (2. * PI))); vec2 cu = uv + vec2(drift, 0.); float cd = soft(clouds, cu, clv).r + (n1 - .5) * .16 + (n3 - .5) * .1, k1 = st(th, th + .13, cd) * mix(.55, .97, cover), k2 = st(.60, .80, soft(clouds, uv + vec2(drift * 1.6 + .3, 0.), clv).g) * .40 * st(.01, .42, air), shd = st(th, th + .13, soft(clouds, cu - vec2(.0035 / cla, .0025), clv).r) * .55 * cover;
      float dl = st(-.06, .28, mu); vec3 li = exp(-tau / (max(mu, 0.) + .10)) * 1.9 * sunny * hue; o = col * (li * max(0., ml) * st(-.03, .06, mu) * (1. - shd) + sky * (.004 + .06 * air) * dl);
      if (shine > 0.) { vec3 hv = normalize(sun - d), wn = normalize(n + (vec3(n3, n1, cloudy(n * 900. + 3., 2)) - .5) * .05); float q = max(0., dot(wn, hv)), s = pow(q, 260.) * .85 + pow(q, 26.) * .05; o += li * s * shine * (1. - shd) * (1. - k1) * st(0., .15, mu) + sky * pow(1. - slant, 4.) * .12 * dl * shine * air; }
      vec3 cw = li * .62 * st(-.10, .75, mu + (cd - .62) * .8) * mix(.72, 1., st(th, th + .3, cd)) * (.75 + .5 * n1) + sky * .06 * dl; o = mix(o, cw, k1); o = mix(o, cw, k2 * (1. - k1)); if (glow > .004) o += mix(vec3(1., .12, .01), vec3(1., .62, .2), glow * (.55 + .9 * n1)) * pow(glow, 1.4) * (.35 + 1.3 * n3) * 2.4 * (1. - k1 * .7);
      if (veil > 0.) { float a = cloudy(vec3(n.x, n.y * 2.6, n.z) * 3. + vec3(drift * 40., 0., 0.), 6), w = cloudy(vec3(n.x, n.y * 4.5, n.z) * 9. + a * 3., 5); o = mix(o, veilColour * (.62 + .5 * w + .3 * (a - .5)) * li * max(0., mu + (w - .5) * .12) * .8, veil); }
      if (roof > 0.) { vec2 q = vec2(lad / 7.5, degrees(lo) * cla / 7.5); float line = 1. - min(st(0., .05, abs(fract(q.x) - .5) * 2.), st(0., .05, abs(fract(q.y + floor(q.x) * .5) - .5) * 2.)); o += vec3(.55, .68, .8) * line * roof * .10 * max(0., mu); }
      if (struck.w > 0.) { float run = acos(clamp(dot(n, struck.xyz), -1., 1.)) / PI, w1 = cloudy(n * 5., 5), w2 = cloudy(n * 5. + 11., 5), w3 = cloudy(n * 5. + 23., 5), rough = cloudy(n * 90., 5), front = struck.w * 1.42 - run - .3 * (w1 - .35), open = st(0., .55, front); vec3 bend = (vec3(w1, w2, w3) - .5) * 1.7 + (vec3(rough, n1, n2) - .5) * .13;
        if (front > 0.) { float great = rift(n * 2.3 + bend), small = rift(n * 6.1 + bend * 1.7), a = (.006 + .042 * open * open) * (.35 + 1.3 * w2), b = (.004 + .026 * open) * st(.42, .7, w3 + open * .16), hot = max(down(a, a * .25, great), .8 * down(b, b * .2, small)), near = max(exp(-great / (.05 + .10 * open)), .5 * exp(-small / .07) * st(.4, .7, w3));
          o *= mix(1., .16 + .35 * rough, near * st(0., .25, front)); float pulse = .85 + .15 * sin(drift * 3e5 - run * 30.); vec3 glow = vec3(1.5, .27, .03) * near * near * (.08 + .5 * open) + mix(vec3(1.7, .42, .05), vec3(2.3, 1.4, .55), st(.25, .95, open * (.5 + w1))) * hot * (.5 + 1.3 * open) * (.6 + .8 * rough); o += st(.06, .36, abs(dot(n, d))) * (glow * pulse + vec3(1.2, .16, .015) * pow(rough, 2.) * st(.72, 1., struck.w) * open) * mix(1., 1.35, st(.8, 1., struck.w)); }
        o += vec3(1.8, .8, .3) * exp(-run * run * 900.) * st(0., .06, struck.w); }
      whole = 1.;
    }
    // The air over it: thin and full of dust, or thick and blue, by how much there is.
    float much = max(tau.x, max(tau.y, tau.z)); if (much > .0005) { float H = .006, deep = 0., path = far - near; vec3 sent = vec3(0.); for (float n = 0.; n < 12.; n += 1.) { float a = (n + .5) / 12., da = 1. / 12.; if (meets) { da = 2.2 * pow(1. - a, 1.2) / 12.; a = 1. - pow(1. - a, 2.2); } vec3 p = eye + d * (near + path * a); float r = length(p), thick = exp(-(r - 1.) / H) * path * da / H, up = dot(p, sun) / r; deep += thick; sent += mix(vec3(1.25, .7, .42), vec3(1.), st(-.04, .3, up)) * st(-.14, .22, up) * thick * exp(-tau * deep * .7); }
      vec3 hide = exp(-tau * deep * mix(.75, .3, bl)); o = o * hide + sent * mix(sky, vec3(.55, .74, 1.) * .8, .6 * bl) * tau * mix(1.5, .32, bl) * sunny; whole = max(whole, 1. - exp(-deep * much * mix(1.4, .8, bl))); }
    gl_FragColor = finish(o, whole);
  }`;

// A world with ground. `maps`: worldMaps.js; `look`: worldLook.js, with `seaTint`; `airless`: craters all over it; `thin`: the colour of its air while there is little of it; `sunny`: how bright the Sun is there; `at`: its middle; `odd`: which of the worlds with a drawing of their own (oddWorld.js), 0 for any other.
export const createWorld = ({ maps, odd = 0, look, airless = false, thin = [0.8, 0.46, 0.27], seaTint = [1, 1, 1], sunny = 1 }, size, at = new THREE.Vector3()) => {
  const own = [heightsOf(maps.heights), pictureOf(maps.rivers), pictureOf(maps.clouds), pictureOf(maps.base)], { bars, sea, veil, veilColour, roof } = look;
  const uniforms = { hue: { value: new THREE.Vector3(1, 1, 1) }, struck: { value: new THREE.Vector4(0, 1, 0, 0) }, heights: { value: own[0] }, rivers: { value: own[1] }, clouds: { value: own[2] }, base: { value: own[3] }, eye: { value: new THREE.Vector3() }, sun: { value: new THREE.Vector3(1, 0, 0) }, veilColour: { value: new THREE.Vector3(...veilColour) }, seaTint: { value: new THREE.Vector3(...seaTint) }, thin: { value: new THREE.Vector3(...thin) }, bars: { value: new THREE.Vector4(bars.air, bars.warmth, bars.water, bars.life) }, point: { value: 0.001 }, drift: { value: 0 }, sea: { value: sea }, merc: { value: maps.base.merc ? 1 : 0 }, veil: { value: veil }, roof: { value: roof }, pits: { value: airless ? 1 : 0.55 * (1 - Math.min(1, bars.water * bars.air * 6)) }, slope: { value: airless ? 0.2 : 0.3 }, sunny: { value: sunny } };
  const its = odd ? oddFragment(odd) : { text: GROUND, reach: AIR }, material = new THREE.ShaderMaterial({ ...OVER, uniforms, vertexShader: VERTEX, fragmentShader: its.text }), shell = new THREE.Mesh(new THREE.SphereGeometry(its.reach * 1.02, 64, 40), material), solid = solidOf(size); shell.frustumCulled = false; shell.scale.setScalar(size); shell.position.copy(at); solid.position.copy(at); shell.renderOrder = -5;
  return {
    shell, solid,
    // About to burst: cracks run from `at` (a way from its middle) round it, `much` 0 to 1.
    cracked: (at, much) => { uniforms.struck.value.set(at.x, at.y, at.z, much); },
    // `open`: how much brighter than from space, for eyes that have got used to it, and `cast` the colour of a low Sun (land/scene.js).
    set: ({ eye, sun, tall, lens, seconds, open = 1, cast = null }) => { if (cast) uniforms.hue.value.copy(cast); else uniforms.hue.value.setScalar(1); uniforms.eye.value.copy(eye).sub(at).divideScalar(size); uniforms.sun.value.copy(sun); uniforms.point.value = lens / tall; uniforms.drift.value = seconds * 0.000012; uniforms.sunny.value = sunny * open; },
    dispose: () => { shell.geometry.dispose(); solid.geometry.dispose(); solid.material.dispose(); material.dispose(); for (const one of own) one.dispose(); },
  };
};

const GIANT = `precision highp float; varying vec3 to; uniform sampler2D skin; uniform vec3 eye, sun, rim, hoop, pole; uniform vec4 rings; uniform float point, drift, seed, sunny; ${COMMON}
  // How much of the light is stopped by its rings, so far from its middle: many thin ones with gaps between.
  // (Rings as wide as the giant is many times over: whole roads of dust, with the dark between them that its moons have swept: as zoom/sky.js draws them.)
  float lane(float r) { return cloudy(vec3(r, seed * 1.7, 4.), 2); }
  float vast(float r, float t) { float a = (.25 + 1.1 * smoothstep(.3, .7, lane(r * 22.)) * lane(r * 7. + 3.)) * (.3 + 1.15 * smoothstep(.32, .62, lane(r * 3.1 + 5.))); for (int n = 0; n < 6; n++) { float k = float(n), at = 1.95 + k * .68 + .3 * dice(vec3(k, seed, 2.)), half_ = .035 + .10 * dice(vec3(k, seed, 5.)); a *= 1. - .97 * smoothstep(half_ + .02, half_, abs(r - at)); } return clamp(a * (.55 + .8 * lane(r * 61.)) * rings.z, 0., .95) * st(0., .04, t) * down(1., .97, t); }
  float band(float r) { float t = (r - rings.x) / (rings.y - rings.x); if (t <= 0. || t >= 1.) return 0.; if (rings.y > 3.) return vast(r, t); float a = cloudy(vec3(r * 9. + seed, 2.5, seed), 3), b = cloudy(vec3(r * 60. + seed, 7.5, seed), 4); float gap = st(.0, .012, abs(t - .68) - .018) * st(.0, .004, abs(t - .9) - .003); return clamp((st(.0, .2, t) * .35 + st(.24, .3, t) * .55) * (.55 + .7 * a) * (.6 + .75 * b), 0., .97) * gap * down(1., .985, t) * rings.z; }
  void main() {
    vec3 d = normalize(to), o = vec3(0.); float b = dot(eye, d), hit = b * b - (dot(eye, eye) - 1.), far = 1e9, hold = 0.; bool meets = hit > 0. && -b - sqrt(max(0., hit)) > 0.;
    if (meets) { far = -b - sqrt(hit); vec3 n = normalize(eye + d * far), side = normalize(cross(vec3(0., 0., 1.), pole)), fore = cross(pole, side); vec3 m = vec3(dot(n, side), dot(n, pole), -dot(n, fore)); float la = asin(clamp(m.y, -1., 1.)), lo = atan(m.x, m.z) + drift, slant = max(.03, dot(n, -d)), foot = point * far / sqrt(slant), fine = down(.03, .004, foot), finer = down(.005, .0008, foot);
      vec3 q = vec3(cos(la) * sin(lo), sin(la), cos(la) * cos(lo)), w = vec3(cloudy(vec3(q.x, q.y * 3.2, q.z) * 5., 5), cloudy(vec3(q.x, q.y * 4., q.z) * 16. + 7., 5), cloudy(vec3(q.x, q.y * 3., q.z) * 60. + 3., 5)) - .5; w.z *= fine;
      vec2 uv = vec2(lo / (2. * PI) + .5 + w.y * .012 + w.z * .004, .5 - la / PI + (w.x * .012 + w.y * .009 + w.z * .003) * cos(la)); vec3 col = lin(textureLod(skin, uv, max(0., log2(foot * 640. / (2. * PI)))).rgb); float curl = finer > 0. ? (cloudy(q * vec3(220., 700., 220.) + w * 26., 5) - .5) * finer : 0.; col *= 1. + w.y * .35 + w.z * .55 + curl * .6;
      float mu = dot(n, sun), day = st(-.05, .3, mu) * max(0., mu + .06); if (rings.z > 0.) { float t = -dot(n, pole) / (dot(sun, pole) + 1e-5); if (t > 0.) day *= 1. - .85 * band(length(n + sun * t)); }
      o = col * day * 1.55 * sunny * (.55 + .45 * pow(slant, .5)); o = mix(o, rim * day * .8 * sunny, pow(1. - slant, 3.5) * .6); hold = 1.; }
    // Its thin edge of haze, and its rings before and behind it.
    else { float off = sqrt(max(0., 1. - hit)) - 1.; if (b < 0. && off < .03) { vec3 p = normalize(eye - d * b); float e = exp(-off / .0045) * .75; o = rim * e * st(-.2, .4, dot(p, sun)) * sunny; hold = e; } }
    if (rings.z > 0.) { float t = -dot(eye, pole) / dot(d, pole); if (t > 0. && t < far) { vec3 p = eye + d * t; float r = length(p), k = band(r); if (k > 0.) { float into = dot(p, sun), shade = into < 0. ? st(.985, 1.02, length(p - sun * into)) : 1., same = dot(eye, pole) * dot(sun, pole) > 0. ? 1. : .45; vec3 own = rings.y > 3. ? mix(hoop * (.72 + .5 * lane(r * 7.)), mix(vec3(.66, .70, .72), vec3(.66, .42, .28), smoothstep(.5, .7, lane(r * 2.3 + 11.))), smoothstep(2.2, 4.6, r)) : hoop, c = own * (.65 + .5 * cloudy(vec3(r * 22., seed, 1.), 3)) * (.03 + shade * 1.05 * same) * sunny; o = o * (1. - k) + c * k; hold = hold * (1. - k) + k; } } }
    if (hold < .002) discard; gl_FragColor = finish(o, hold);
  }`;
// A giant: cloud all the way down. `skin`: { w, h, data (rgb) }; `rings`: { colour, from, to, much } in its own size, or null; `pole`: which way its north looks.
export const createGiant = ({ skin, rim, rings, pole, seed = 0, sunny = 1 }, size, at) => {
  const { w, h, data } = skin, rgba = new Uint8Array(w * h * 4); for (let n = 0; n < w * h; n += 1) { rgba[n * 4] = data[n * 3]; rgba[n * 4 + 1] = data[n * 3 + 1]; rgba[n * 4 + 2] = data[n * 3 + 2]; rgba[n * 4 + 3] = 255; }
  const map = dressed(new THREE.DataTexture(rgba, w, h, THREE.RGBAFormat)), reach = (rings ? rings.to : 1.04) * 1.03;
  const uniforms = { skin: { value: map }, eye: { value: new THREE.Vector3() }, sun: { value: new THREE.Vector3(1, 0, 0) }, rim: { value: new THREE.Vector3(...rim) }, hoop: { value: new THREE.Vector3(...(rings?.colour || [0, 0, 0])) }, pole: { value: new THREE.Vector3(...pole).normalize() }, rings: { value: new THREE.Vector4(rings?.from || 0, rings?.to || 0, rings?.much || 0, 0) }, point: { value: 0.001 }, drift: { value: 0 }, seed: { value: seed }, sunny: { value: sunny } };
  const material = new THREE.ShaderMaterial({ ...OVER, uniforms, vertexShader: VERTEX, fragmentShader: GIANT }), shell = new THREE.Mesh(new THREE.SphereGeometry(reach, 64, 40), material), solid = solidOf(size); shell.frustumCulled = false; shell.scale.setScalar(size); shell.position.copy(at); solid.position.copy(at); shell.renderOrder = -6;
  return {
    shell, solid,
    set: ({ eye, sun, tall, lens, seconds }) => { uniforms.eye.value.copy(eye).sub(at).divideScalar(size); uniforms.sun.value.copy(sun); uniforms.point.value = lens / tall; uniforms.drift.value = seconds * 0.0004; },
    dispose: () => { shell.geometry.dispose(); solid.geometry.dispose(); solid.material.dispose(); material.dispose(); map.dispose(); },
  };
};
