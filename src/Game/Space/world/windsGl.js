/*! Open Historia — how the clouds of a giant with a picture of its own move © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its bands go round at paces of their own, some one way and some the other, its eyes turn, and all of it stirs a little. For the map (zoom/sky.js) and for his ship (fly/planet.js), so that both
// show the same storms. Where two bands meet, one is laid over the other along a torn edge: so nothing is ever pulled out of shape, however long he looks. Two kinds of giant have it:
//   the violet one (worldTypes.js VIOLET), whose picture has all its colours (public/space/giants/violet.webp);
//   the giants of other stars, who all wear one set of whirls (whirls.webp, threads.webp: how far from the north or south each bit of cloud has come, and its fine threads; giants/bake.py),
//   each in the colours of its own bands (globes.js beltsOf), some of them upside down, and every band begun somewhere else, so that no two are alike.
// Where each band ends and each eye stands is where that picture has it: degrees of latitude and longitude there. Paces and turns are radians a second.
// (The whirls have come at most half of these degrees north or south: bake.py.)
export const COMES = 40;
const row = (all) => Object.freeze(all);
const PICTURED = Object.freeze({ edges: row([-54, -40, -25, -7, 17, 36, 45, 56]), paces: row([0.0024, -0.007, 0.009, -0.0104, 0.017, -0.009, 0.0104, -0.0052, 0.0028]), starts: row(Array(9).fill(0)),
  // Each eye: where it is, how wide and how tall; and how fast it turns, the way storms do on that side of its middle line.
  eyes: row([[-95.6, -32.6, 9.2, 6.2], [-11.2, -30.4, 8, 5], [34.9, -33, 10, 6.2], [102.4, -34.4, 9, 5.5], [177.7, -33.3, 8.4, 6], [-33.7, -29.3, 3.4, 2.8], [166.5, -2.9, 4.8, 2.5], [159.8, -18.5, 5.4, 2.4]]), turns: row([0.07, 0.085, 0.06, 0.075, 0.07, 0.12, 0.11, 0.1]) });
const BAKED = Object.freeze({ edges: row([-58, -44, -27, -9, 8, 24, 41, 57]), eyes: row([[-110, -35, 9.5, 6], [10, -35.5, 7.5, 5], [120, -34.5, 5.5, 4], [-40, -18, 7, 4.5], [80, 16, 5, 3.4], [-150, 16.5, 4, 2.8], [-70, 33, 4.6, 3.2], [150, 49, 6.5, 4.2]]), turns: row([0.06, 0.07, 0.09, 0.075, -0.09, -0.1, -0.09, -0.065]) });
/** How the clouds of a giant move: `dice`: its own throws (0 to 1), or null for the violet one. { edges, paces, starts, eyes, turns, mirror } */
export const windsOf = (dice) => {
  if (!dice) return { ...PICTURED, mirror: 1 };
  const mirror = dice() < 0.5 ? -1 : 1, first = dice() < 0.5 ? -1 : 1, turned = (all) => (mirror < 0 ? [...all].reverse() : all);
  return { edges: turned(BAKED.edges.map((at) => at * mirror)), paces: Array.from({ length: 9 }, (_, n) => first * (n % 2 ? -1 : 1) * [0.3, 0.6, 0.8, 0.9, 1.4, 0.9, 0.8, 0.6, 0.3][n] * (0.007 + 0.005 * dice())), starts: Array.from({ length: 9 }, () => dice() * Math.PI * 2), eyes: BAKED.eyes.map(([lng, lat, wide, tall]) => [lng, lat * mirror, wide, tall]), turns: BAKED.turns.map((one) => one * mirror), mirror };
};

// `winds(skin, la, lo, dx, dy, q, t)`: the colour of its clouds there. `q`: the place on the ball, for what is torn; `dx`, `dy`: how far the next dot is on the picture. Needs `cloudy(vec3, int)`.
// `sparks` is there only where LIGHTNING is defined, for the few giants that have it: Windows takes some thirty seconds to make it ready for the graphics card, and one second for all the rest (lightning.js).
// `dyed`: 0 where the picture has the colours; else how strong the whirls are that `belts` colours, the bands from the south pole to the north. The numbers: cloudSkin.js.
export const WINDS = `
  uniform float edges[8], paces[9], starts[9], turns[8], dyed, mirror; uniform vec4 eyes[8]; uniform sampler2D belts; uniform highp int stays;
  vec3 cloudAt(sampler2D skin, vec2 at, vec2 dx, vec2 dy) {
    vec4 c = textureGrad(skin, vec2(at.x / 360. + .5, .5 - at.y * mirror / 180.), dx, dy); if (dyed <= 0.) return c.rgb;
    // (How far it has come is softened, so that it goes over from one belt to the next like cloud; its threads stay fine.)
    c.r = mix(c.r, textureGrad(skin, vec2(at.x / 360. + .5, .5 - at.y * mirror / 180.), max(abs(dx), vec2(.0045, 0.)), max(abs(dy), vec2(0., .0045))).r, .7);
    float thread = (c.g - .5) * 1.6, from = at.y + ((c.r - .5) * ${COMES}. * mirror + thread * 1.6) * dyed;
    return textureLod(belts, vec2(.5, from / 180. + .5), max(0., log2(max(abs(dx.y), abs(dy.y)) * 1024.))).rgb * (1. + thread * .5 * min(1., dyed));
  }
  vec3 bandAt(sampler2D skin, float lng, float lat, int band, vec2 stir, vec2 dx, vec2 dy, float t) {
    vec2 at = vec2(lng - degrees(paces[band] * t + starts[band]), lat); vec3 c = cloudAt(skin, at + stir, dx, dy); at.x = mod(at.x + 180., 360.) - 180.;
    for (int n = 0; n < 8 + stays; n++) { vec4 eye = eyes[n]; vec2 d = vec2((mod(at.x - eye.x + 180., 360.) - 180.) * cos(radians(eye.y)), at.y - eye.y) / eye.zw; float r = length(d); if (r > 1.) continue;
      float a = -turns[n] * t, co = cos(a), si = sin(a); vec2 e = vec2(d.x * co - d.y * si, d.x * si + d.y * co) * eye.zw; c = mix(c, cloudAt(skin, eye.xy + vec2(e.x / cos(radians(eye.y)), e.y) + stir * r, dx, dy), smoothstep(1., .62, r)); }
    return c;
  }
  vec3 winds(sampler2D skin, float la, float lo, vec2 dx, vec2 dy, vec3 q, float t) {
    float lat = degrees(la), lng = degrees(lo), is[3]; for (int k = 0; k < 3 + stays; k++) is[k] = cloudy(k == 0 ? q * vec3(7.) + vec3(0., 0., t * .006) : k == 1 ? q * 9. + vec3(t * .021, 4., 0.) : q * 9. + vec3(9., t * .021, 2.), k == 0 ? 4 : 3) - .5;
    float torn = is[0] * 7.; vec2 stir = vec2(is[1], is[2]) * vec2(1.5 / max(.2, cos(la)), .8);
    int n = 0; float to = 1e3, side = 0.; for (int k = 0; k < 8 + stays; k++) { float d = lat + torn - edges[k]; if (d > 0.) n = k + 1; if (abs(d) < abs(to)) { to = d; side = float(k); } }
    vec3 c = vec3(0.); float much = .5 * smoothstep(1.5, 0., abs(to));
    for (int k = 0; k < 2 + stays; k++) { if (k > 0 && much <= .002) break; vec3 one = bandAt(skin, lng, lat, k == 0 ? n : int(side) + (to > 0. ? 0 : 1), stir, dx, dy, t); c = k == 0 ? one : mix(c, one, much); }
    return c;
  }
  #ifdef LIGHTNING
  // The lightning in the clouds of some giants (globes.js sparksOf), by day and by night: a net of thin bolts with their own light round them, which wanders slowly. Whole parts of it brighten and fade over some seconds, so that nothing flashes.
  // bolt: its colour, black for a giant without any; fine: how fine the net is; heart: where all of it comes from, and w is 1 where there is such a place; veils: how much of its light is slow glowing cloud and not bolts. foot: how much of the ball a dot of the picture covers.
  uniform vec3 bolt; uniform float fine, veils; uniform vec4 heart;
  // (A bolt runs where two noises are alike. How steeply they part there says how far off it is, so that it is as thin everywhere; and it is there only for a part of its way, so that it forks and ends and doesn't close into a ring.)
  const float BENT[6] = float[6](4., 11., 19., 23., 37., 41.);
  vec3 bends(vec3 p) { float by[6]; for (int k = 0; k < 6 + stays; k++) by[k] = cloudy(p * (k < 3 ? 1.7 : 9.) + BENT[k], k < 3 ? 2 : 3) - .5; return p + vec3(by[0], by[1], by[2]) * .7 + vec3(by[3], by[4], by[5]) * .16; }
  float bolts(vec3 p, float t, float thin, float foot, float scale) {
    float there = smoothstep(.40, .60, cloudy(p * 1.25 + vec3(51., t * .02, 0.), 3)); if (there <= 0.) return 0.;
    // (First where he looks and three steps beside it. What is bent is drawn out wide in some places, and a bolt there would be a white blot. So near one, how steeply they part is felt out once more along the ball itself, bending and all. Only for the bolt: its glow goes by the first, or it would go out in dots beside it.)
    vec3 up = normalize(p), a = normalize(cross(up, vec3(.31, .2, .93))) * .05, b = cross(up, a); float is[4], beside[3], way = 0., steep = 0., off = 0., glow = 0., w = 0., much = 0.; bool near = false;
    for (int m = 0; m < 3 + stays; m++) {
      vec3 at = bends(m == 0 ? p : m == 1 ? p + a : p + b) + vec3(0., 0., t * .010); for (int k = 0; k < 4 + stays; k++) { if (m > 0 && k > 0) break; is[k] = cloudy(at + (k == 0 ? vec3(0.) : k == 1 ? vec3(.04, 0., 0.) : k == 2 ? vec3(0., .04, 0.) : vec3(0., 0., .04)), 2) - .5; }
      if (m > 0) { beside[m] = is[0]; continue; }
      way = is[0]; steep = length(vec3(is[1], is[2], is[3]) - way) / .04; off = abs(way) / max(steep, .25); glow = .15 * exp(-off / (thin * 6.)); w = max(thin * (.25 + .75 * there), foot * scale * .9); much = thin / w; near = off < w * 2.5; if (!near) break;
    }
    if (near) { float own = length(vec2(beside[1], beside[2]) - way) / .05; w = max(w * clamp(own / .9, .22, 1.), foot * scale * .9); much *= smoothstep(.08, .65, own); off = abs(way) / max(min(steep, own), .10); }
    return smoothstep(.22, .70, steep) * there * (much * exp(-off * off / (w * w)) + glow);
  }
  vec3 sparks(vec3 q, float t, float foot) {
    if (bolt.b <= 0.) return vec3(0.); vec3 p = q * 2.9 * fine; float near = 0., rays = 0., by = 2.9 * fine;
    if (heart.w > .5) { float d = distance(q, heart.xyz); near = exp(-d * d / .16); vec3 way = normalize(q - heart.xyz + 1e-5) * 3.4; float two[2]; for (int k = 0; k < 2 + stays; k++) two[k] = cloudy(q * 13. + float(k) * 7., 3); float ray = pow(1. - abs(2. * cloudy(way + (vec3(two[0], two[1], 0.) - .5) * 1.6 + vec3(0., 0., t * .03), 2) - 1.), 10.); rays = exp(-d * d / .00025) * 1.8 + exp(-d / .035) * .7 + ray * exp(-d / .19) * 1.4; }
    float up[3]; for (int k = 0; k < 3 + stays; k++) up[k] = cloudy(k == 0 ? q * 2.1 * fine + vec3(t * .05, 3., -t * .035) : k == 1 ? q * 3.3 * fine + vec3(9., t * .06, t * .03) : q * 2.6 * fine + vec3(t * .04, 27., t * .05), 3); float awake = smoothstep(.36, .64, up[0]), some = smoothstep(.40, .64, up[1]), other = smoothstep(.40, .64, up[2]);
    float net_[3]; for (int k = 0; k < 3 + stays; k++) { net_[k] = 0.; if (k == 2 && foot * fine > .006) break; net_[k] = bolts(k == 0 ? p : k == 1 ? p * 1.6 + 31. : p * 3.4 + 57., t * (k == 0 ? 1. : k == 1 ? 1.4 : 2.), k == 0 ? .030 : k == 1 ? .026 : .034, foot, by * (k == 0 ? 1. : k == 1 ? 1.6 : 3.4)); }
    float a = net_[0] * (.25 + 1.1 * awake + .9 * near), b = net_[1] * (.18 + .9 * other + .7 * near), c = .6 * net_[2] * (.12 + .8 * some + near), net = (a + b + c) * (1. - .45 * veils);
    vec3 seen = bolt * bolt * net + (bolt * .5 + .5) * (min(net * net, 1.5) * .6 + rays);
    if (veils > 0.) { vec3 r = q * vec3(1.7, 1.7, 2.6), bend = vec3(0.); float is[5]; for (int k = 0; k < 5 + stays; k++) { if (k == 3) bend = vec3(is[0], is[1], is[2]) - .5; is[k] = cloudy(k == 0 ? r + vec3(t * .012, 0., 5.) : k == 1 ? r + vec3(7., t * .010, 0.) : k == 2 ? r + vec3(0., 13., -t * .011) : k == 3 ? r * 1.3 + bend * 3.2 : r * 2.4 + bend * 4.6 + 21., k < 3 ? 4 : 5); }
      float e = 1. - abs(2. * is[3] - 1.), f = 1. - abs(2. * is[4] - 1.), glow = (.25 + .75 * awake) * (pow(e, 9.) * .75 + pow(f, 14.) * .5 + pow(e, 3.) * .10);
      seen += veils * (mix(bolt * bolt, vec3(.52, .62, 1.), some) * glow + vec3(.95, .9, 1.) * min(a * b * 3., 1.5)); }
    return seen;
  }
  #endif`;
