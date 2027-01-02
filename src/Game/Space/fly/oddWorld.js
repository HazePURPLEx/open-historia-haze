/*! Open Historia — the exotic worlds and the homes of the other peoples, as seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the map each of them has a drawing of its own (world/exoticGl.js, homesGl.js, youngGl.js). Here it is that same drawing, from anywhere over it: every line of sight is turned until it
// looks straight at the ball, as the map does, so that not a word of any of them has to be written twice, and whatever is drawn new there is seen from a ship as well.
// `oddFragment(odd)` takes the same numbers planet.js gives its own ground (`uniforms` there). The light, the clouds and the air are the map's (world/globeGl.js).
import * as THREE from "three";
import { oddParts } from "../world/exoticGl.js";
import { NOISE } from "../world/globeGl.js";
import { heightTo } from "../world/worldMaps.js";
import { heightsOf, pictureOf } from "./mapsOn.js";

// (x across, y up, z towards him: the globe has its north up, and its middle line where x and z are the other way about.)
const TURNED = "vec3 across_, up_ward, to_him; vec3 own(vec3 v) { return (across_ * v.x + up_ward * v.y + to_him * v.z).zyx; } vec3 seen(vec3 w) { w = w.zyx; return vec3(dot(w, across_), dot(w, up_ward), dot(w, to_him)); }\n";
// What the drawing of any of them goes by at one place on it: its height, its sea, and the ground as it would be without anything of its own (as world/globeGl.js has it).
const LAND = `float n1 = fbm(wp * 60., 4), n2 = fbm(vec3(wp.x * 14. + 9., wp.y * 14., wp.z * 14. + 2.), 4), level = max(0., log2(float(textureSize(heights, 0).x) / (2. * PI * R))), hh = textureLod(heights, uv, level).r * 1000.; vec2 e = exp2(level) / vec2(textureSize(heights, 0)); float dx = (textureLod(heights, uv + vec2(e.x / cla, 0.), level).r - textureLod(heights, uv - vec2(e.x / cla, 0.), level).r) * 1000., dy = (textureLod(heights, uv - vec2(0., e.y), level).r - textureLod(heights, uv + vec2(0., e.y), level).r) * 1000., fine = 2048. * e.x; dx /= fine; dy /= fine;
      bool isSea = hh < sea, isLake = false; float temp = mix(-52., 15., warm) + 30. * (cos(la) * cos(la) - .45) - (isSea ? 0. : max(0., (hh + 2000.) / 1000.) * 3.4 * st(.1, .8, air)) + (n2 - .5) * 9.;
      float v = merc > .5 ? clamp(.5 - log(tan(PI / 4. + clamp(la, -1.4748, 1.4748) / 2.)) / (2. * PI), .0003, .9997) : uv.y; vec4 own = textureLod(base, vec2(uv.x, v), level); vec3 col = lin(own.rgb) * vec3(.92, .98, 1.06); float glow = (1. - own.a) * 1.275; col *= 1. + (fbm(wp * 140., 4) - .5) * 1.1 + (n1 - .5) * .7;
      // (Close by, what the map would only blur: grain, finer and finer.)
      float grain = 0.; { float s = 700., a = 1.; for (int i = 0; i < 4; i++) { float k = down(.7, .12, s / R); if (k <= 0.) break; grain += (fbm(wp * s + float(i) * 9., 4) - .5) * a * k; s *= 6.; a *= .8; } }
      float moist = clamp(.44 * (n2 - .5) + .10 * wat + .3, 0., 1.), ok = st(-7., 6., temp) * st(.05, .42, moist + life * .33 + (n1 - .5) * .35) * down(9000., 3500., hh), grow = st(0., 1., life * 1.45 + (n2 - .5) * .55 - (1. - moist) * .95) * ok; vec3 grass = mix(hex(0x8c8a4c), hex(0x6f8443), n2), g = mix(hex(0x85703f), grass, st(.12, .45, grow + (n1 - .5) * .3)); g = mix(g, mix(hex(0x37562f), hex(0x28482a), st(14., 26., temp)), st(.42, .80, grow * mix(.7, 1.15, moist) + (n1 - .5) * .55)); col = mix(col, g * (.75 + .5 * n1), st(0., .42, grow));
      float snow = down(-9., -20., temp + (n1 - .5) * 14. + (n2 - .5) * 10.) * st(.10, .32, air) * st(.08, .30, wat) * mix(.65, 1., down(-14., -26., temp)); col = mix(col, vec3(.84, .89, .94), snow * .94); float ex = 5.5, shine = 0.;
      if (isSea) { float deep = sea - hh; vec3 wc = mix(mix(hex(0x3c9a9e), hex(0x0f5478), st(20., 520., deep)), hex(0x062a4e), st(420., 2600., deep)) * seaTint * (.86 + .28 * n2); float ice = down(-5., -13., temp + (n1 - .5) * 13.); col = mix(wc, mix(vec3(.62, .76, .84), vec3(.88, .92, .95), n1), ice); shine = 1. - ice; ex = .12 + ice * .8; } else if (hh < sea + 110. && wat > .15) col = mix(col, hex(0xc9b083), .55 * (1. - (hh - sea) / 110.));`;
const COMMON = `
  #define st(a,b,v) smoothstep(a,b,v)
  const float PI = 3.14159265; float R, EYE; vec3 SUN;
  ${NOISE}
  float down(float a,float b,float v){return 1.-smoothstep(b,a,v);}
  vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
  vec3 hex(int h){return lin(vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.);}`;
const cache = new Map();
/** The drawing of one, and how far from its middle there is anything of it to see, in its own radii: { text, reach }. */
export const oddFragment = (odd) => {
  if (cache.has(odd)) return cache.get(odd);
  const { head, ground, light, end, reach } = oddParts(odd, TURNED), hit = (text) => text.replace(/\br\s*<\s*1\.(?!\d)/g, "meets").replace(/\br\s*>\s*1\.(?!\d)/g, "!meets");
  const text = `precision highp float; precision highp int; varying vec3 to; uniform sampler2D heights, clouds, base; uniform vec3 eye, sun, seaTint, hue; uniform vec4 bars; uniform float point, drift, sea, merc, sunny, bared;
  ${COMMON}
  vec3 tone(vec3 c){c=max(c,0.)*.8;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  ${head}
  void main() {
    // The line of sight, turned to look straight at the ball: \`r\` is how near to its middle it goes by, and \`EYE\` how far before the middle he is himself.
    vec3 d_ = normalize(to); float along = dot(eye, d_); EYE = -along; vec3 by_ = eye - d_ * along; float r = length(by_), r2 = r * r; to_him = -d_; across_ = r > 1e-5 ? by_ / r : normalize(cross(vec3(.3, .9, .1), to_him)); up_ward = cross(to_him, across_);
    if (EYE < 0. && dot(eye, eye) > ${(reach * reach).toFixed(4)}) discard; vec2 p = vec2(r, 0.); SUN = vec3(dot(sun, across_), dot(sun, up_ward), dot(sun, to_him)); bool meets = r < 1. && EYE > sqrt(max(0., 1. - r2)); float far_off = max(.0004, meets ? EYE - sqrt(1. - r2) : max(EYE, .05)); R = 1. / (point * far_off);
    float air = bars.x, warm = bars.y, wat = bars.z, life = bars.w, bl = st(.12, .62, air); vec3 tau = mix(vec3(.085,.05,.028), vec3(.0272,.0612,.1564), bl) * pow(air, .45) * 1.05 + .02, sky = mix(vec3(.80,.46,.27), vec3(.30,.52,1.), bl), o = vec3(0.); if (air < .004) tau = vec3(0.); tau *= 1. - bared; float whole = 0.;
    if (meets) {
      float z = sqrt(1. - r2); vec3 n = vec3(p, z), wp = own(n); float la = asin(clamp(wp.y, -1., 1.)), lo = atan(wp.z, wp.x), cla = max(.08, cos(la)), lad = degrees(la); vec2 uv = vec2(lo / (2. * PI) + .5, .5 - la / PI);
      ${LAND}
      ${ground}
      col *= clamp(1. + grain * (shine > .5 ? .18 : 1.1), .35, 1.7);
      vec3 e1_ = seen(normalize(vec3(-wp.z, 0., wp.x) + vec3(1e-5, 0., 0.))), n0_ = seen(normalize(vec3(-sin(la) * cos(lo), cos(la), -sin(la) * sin(lo)))), nn = normalize(n - e1_ * (dx * ex / 26800.) - n0_ * (dy * ex / 26800.)); float mu = dot(n, SUN), ml = dot(nn, SUN);
      float cover = st(.10, .85, air) * st(.05, .55, wat), th = mix(.80, .535, cover); vec2 cu = uv + vec2(drift, 0.); float cd = textureLod(clouds, cu, 0.).r + (n1 - .5) * .05, k1 = st(th, th + .13, cd) * mix(.55, .97, cover), k2 = st(.60, .80, textureLod(clouds, uv + vec2(drift * 1.6 + .3, 0.), 0.).g) * .40 * st(.01, .42, air), shd = st(th, th + .13, textureLod(clouds, cu - vec2(.0035 / cla, .0025), 0.).r) * .55 * cover;
      float dl = st(-.06, .28, mu); vec3 li = exp(-tau / (max(mu, 0.) + .10)) * 1.25; o = col * (li * max(0., ml) * st(-.05, .1, mu) * (1. - shd) + sky * (.012 + .055 * air) * dl);
      if (shine > 0.) { vec3 hv = normalize(SUN + vec3(0., 0., 1.)), wn = normalize(n + vec3((n1 - .5) * .05, (n2 - .5) * .05, 0.)); float q = max(0., dot(wn, hv)), s = pow(q, 260.) * .85 + pow(q, 26.) * .05; o += li * s * shine * (1. - shd) * (1. - k1) * st(0., .15, mu) + sky * pow(1. - z, 4.) * .12 * dl * shine * air; }
      vec3 cw = li * .80 * st(-.10, .75, mu + (cd - .62) * .8) * mix(.72, 1., st(th, th + .3, cd)) + sky * .06 * dl; o = mix(o, cw, k1); o = mix(o, cw, k2 * (1. - k1));
      ${light}
      if (glow > .004) o += mix(vec3(1., .12, .01), vec3(1., .62, .2), glow * (.55 + .9 * n1)) * pow(glow, 1.4) * (.55 + 1.1 * n1) * 2.4 * (1. - k1 * .7);
      // (There is less air between him and the ground the lower he is.)
      float near_by = 1. - exp(-far_off / .03), pv = (1. / (z + .11) - .55) * near_by; vec3 ti = mix(tau, vec3(tau.y * .9, tau.y, tau.z * .62), bl), ab = 1. - exp(-ti * max(0., pv) * .40), sl = mix(vec3(1.25, .42, .16), vec3(1.1), st(-.06, .34, mu)); o = o * (1. - ab) + ab * mix(sky, vec3(.62, .78, 1.), .55 * bl) * sl * st(-.18, .50, mu) * .85; whole = 1.;
    } else if (r >= 1. || EYE < 0.) { float hgt = EYE > 0. ? r - 1. : length(eye) - 1.; if (hgt < .13) { float mu = dot(normalize(EYE > 0. ? by_ : eye), sun), much_ = EYE > 0. ? 1. : exp(EYE * 9.), d = (exp(-hgt / .0085) * .9 + exp(-hgt / .022) * .10) * much_; vec3 ab = 1. - exp(-tau * 8. * d), sl = mix(vec3(1.25, .42, .16), vec3(1.1), st(-.30, .10, mu)); o = ab * sky * sl * st(-.45, .45, mu) * .95 * (1. - st(.08, .13, hgt)); } }
    ${hit(end)}
    /* (Low over a world whose ground and sky are drawn by themselves: planet.js, bared.) */ float here_ = 1. - smoothstep(.9, 1., bared); vec3 c = tone(o * hue * sunny) * here_; gl_FragColor = vec4(c, max(whole * here_, max(c.r, max(c.g, c.b))));
  }`;
  const made = { text, reach }; cache.set(odd, made); return made;
};

// --- The same worlds to walk on (land/scene.js)
// The ones whose land is their own as well. The others stand on the ground of their maps, which is what is drawn of them. [how high it is over its sea, in metres, and whether it is under water there, or how high it is where there is none]
const LANDS = { 1: ["hh - sea", "shine > .5"], 2: ["hh"], 11: ["60.", "shine > .5"], 13: ["hh"], 14: ["hh"], 15: ["(up_ - .572) * 16000.", "up_ < .572"], 16: ["hh"], 17: ["hh"] }, YOUNG_LAND = ["up_ * 12000.", "shiny_ > .5"], ITS_SEA = -1000;
// What grows on the land of one that is green from space, close by: how much of it is covered, 0 to 1, and in which two colours. (A point of these maps is 20 km wide, and where he lands it is mostly the sand of a shore.)
const GREEN = Object.freeze({ 15: Object.freeze([0.95, [0.05, 0.17, 0.045], [0.16, 0.27, 0.07]]) });
const WIDE = 2048, HIGH = 1024, walked = new WeakMap();
// (The towns of the Liss are as wide as a country from space, and a point of these maps is 20 km: as ground they would be a white sheet. The sea and the islands under them are what he comes to.)
/** What he lands on: { maps, look } of `world` (places.js), or, where it has a land of its own, that same land as maps: its colours, how high it is, and its seas. Worked out by the graphics card once, the first time it is asked for. */
export const groundOf = (world, renderer) => {
  const { odd = 0, maps, look } = world, [high_, wet_] = (odd > 100 ? YOUNG_LAND : LANDS[odd]) || []; if (!high_) return { maps, look }; if (walked.has(world)) return walked.get(world);
  const own = [heightsOf(maps.heights), pictureOf(maps.base)], sheet = new THREE.PlaneGeometry(2, 2), target = new THREE.WebGLRenderTarget(WIDE, HIGH, { depthBuffer: false }), { head, ground: all } = oddParts(odd, TURNED), ground = odd === 15 ? all.replace("pier*.92", "0.") : odd === 14 ? all.replace("i<12+still", "i<1+still") : all, /* (A map has no light and shade: of the Hurn's heights only the one of the place itself.) */ was = renderer.getRenderTarget();
  const material = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { heights: { value: own[0] }, base: { value: own[1] }, bars: { value: new THREE.Vector4(look.bars.air, look.bars.warmth, look.bars.water, look.bars.life) }, seaTint: { value: new THREE.Vector3(...world.seaTint) }, sea: { value: look.sea }, merc: { value: maps.base.merc ? 1 : 0 }, drift: { value: 0 }, asked: { value: 0 } },
    vertexShader: "varying vec2 uv_; void main() { uv_ = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `precision highp float; precision highp int; varying vec2 uv_; uniform sampler2D heights, base; uniform vec3 seaTint; uniform vec4 bars; uniform float drift, sea, merc, asked;${COMMON}
  ${head}
  void answer(vec3 col, float high) {
    if (asked < .5) { col = max(col, 0.); gl_FragColor = vec4(mix(col * 12.92, 1.055 * pow(col, vec3(1. / 2.4)) - .055, step(.0031308, col)), 1.); return; }
    float m = floor(clamp(high + 32768., 0., 65535.)); gl_FragColor = vec4(floor(m / 256.) / 255., mod(m, 256.) / 255., 0., 1.);
  }
  void main() {
    // (Each point of the map as if he were straight over it.)
    vec2 uv = uv_; float lo = (uv.x - .5) * 2. * PI, la = (.5 - uv.y) * PI; vec3 wp = vec3(cos(la) * cos(lo), sin(la), cos(la) * sin(lo)); to_him = wp.zyx; across_ = normalize(cross(vec3(0., 1., 0.), to_him)); up_ward = cross(to_him, across_);
    vec3 n = vec3(0., 0., 1.), o = vec3(0.); vec2 p = vec2(0.); float z = 1., r = 0., r2 = 0.; SUN = n; R = ${(WIDE / (2 * Math.PI)).toFixed(1)}; EYE = 1e9; float air = bars.x, warm = bars.y, wat = bars.z, life = bars.w, cla = max(.08, cos(la)), lad = degrees(la);
    ${LAND}
    ${ground}
    answer(col, ${wet_ ? `${wet_} ? min(${high_}, -40.) : max(${high_}, 25.)` : high_});
  }` });
  const room = new THREE.Scene(), mesh = new THREE.Mesh(sheet, material), camera = new THREE.Camera(), asked = (what) => { const out = new Uint8Array(WIDE * HIGH * 4); material.uniforms.asked.value = what; renderer.setRenderTarget(target); renderer.render(room, camera); renderer.readRenderTargetPixels(target, 0, 0, WIDE, HIGH, out); return out; }; mesh.frustumCulled = false; room.add(mesh);
  const data = asked(0), found = asked(1), high = new Uint8Array(found.length), dry = new Uint8Array(found.length); renderer.setRenderTarget(was);
  for (let at = 0; at < found.length; at += 4) { const [red, green] = heightTo(found[at] * 256 + found[at + 1] - 32768 + (wet_ ? ITS_SEA : 0)); high[at] = red; high[at + 1] = green; high[at + 3] = dry[at + 3] = 255; }
  for (const one of [...own, target, sheet, material]) one.dispose();
  // (All that grows and freezes there is in its colours already, so nothing is laid over them; but see GREEN.)
  const made = { maps: { heights: { w: WIDE, h: HIGH, data: high }, rivers: { w: WIDE, h: HIGH, data: dry }, base: { w: WIDE, h: HIGH, data, merc: false } }, look: { ...look, sea: wet_ ? ITS_SEA : look.sea, bars: { ...look.bars, warmth: 1, life: 0 }, green: GREEN[odd] || null } }; walked.set(world, made); return made;
};
