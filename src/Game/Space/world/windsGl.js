/*! Open Historia — how the clouds of a giant with a picture of its own move © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The violet giant (worldTypes.js VIOLET): its bands go round at paces of their own, some one way and some the other, its eyes turn, and all of it stirs a little. For the map (zoom/sky.js)
// and for his ship (fly/planet.js), so that both show the same storms. Where two bands meet, one is laid over the other along a torn edge: so nothing is ever pulled out of shape, however long he
// looks. The numbers are for its picture (public/space/giants/violet.webp): degrees of latitude and longitude there, and radians a second.
const EDGES = [-54, -40, -25, -7, 17, 36, 45, 56], PACES = [0.0012, -0.0035, 0.0045, -0.0052, 0.0085, -0.0045, 0.0052, -0.0026, 0.0014];
// Each eye: where it is, how wide and how tall; and how fast it turns, the way storms do on that side of its middle line.
const EYES = [[-95.6, -32.6, 9.2, 6.2], [-11.2, -30.4, 8, 5], [34.9, -33, 10, 6.2], [102.4, -34.4, 9, 5.5], [177.7, -33.3, 8.4, 6], [-33.7, -29.3, 3.4, 2.8], [166.5, -2.9, 4.8, 2.5], [159.8, -18.5, 5.4, 2.4]], TURNS = [0.07, 0.085, 0.06, 0.075, 0.07, 0.12, 0.11, 0.1];
const list = (kind, all, text) => `${kind}[${all.length}](${all.map(text).join(", ")})`, number = (v) => (Number.isInteger(v) ? `${v}.` : `${v}`);

// `winds(skin, la, lo, dx, dy, q, t)`: the colour of its clouds there. `q`: the place on the ball, for what is torn; `dx`, `dy`: how far the next dot is on the picture. Needs `cloudy(vec3, int)`.
export const WINDS = `
  const float EDGES[${EDGES.length}] = ${list("float", EDGES, number)}; const float PACES[${PACES.length}] = ${list("float", PACES, number)};
  const vec4 EYES[${EYES.length}] = ${list("vec4", EYES, (one) => `vec4(${one.map(number).join(", ")})`)}; const float TURNS[${TURNS.length}] = ${list("float", TURNS, number)};
  vec3 cloudAt(sampler2D skin, vec2 at, vec2 dx, vec2 dy) { return textureGrad(skin, vec2(at.x / 360. + .5, .5 - at.y / 180.), dx, dy).rgb; }
  vec3 bandAt(sampler2D skin, float lng, float lat, float pace, vec2 stir, vec2 dx, vec2 dy, float t) {
    vec2 at = vec2(lng - degrees(pace * t), lat); vec3 c = cloudAt(skin, at + stir, dx, dy); at.x = mod(at.x + 180., 360.) - 180.;
    for (int n = 0; n < ${EYES.length}; n++) { vec4 eye = EYES[n]; vec2 d = vec2((mod(at.x - eye.x + 180., 360.) - 180.) * cos(radians(eye.y)), at.y - eye.y) / eye.zw; float r = length(d); if (r > 1.) continue;
      float a = -TURNS[n] * t, co = cos(a), si = sin(a); vec2 e = vec2(d.x * co - d.y * si, d.x * si + d.y * co) * eye.zw; c = mix(c, cloudAt(skin, eye.xy + vec2(e.x / cos(radians(eye.y)), e.y) + stir * r, dx, dy), smoothstep(1., .62, r)); }
    return c;
  }
  vec3 winds(sampler2D skin, float la, float lo, vec2 dx, vec2 dy, vec3 q, float t) {
    float lat = degrees(la), lng = degrees(lo), torn = (cloudy(q * vec3(7.) + vec3(0., 0., t * .006), 4) - .5) * 7.; vec2 stir = (vec2(cloudy(q * 9. + vec3(t * .021, 4., 0.), 3), cloudy(q * 9. + vec3(9., t * .021, 2.), 3)) - .5) * vec2(1.5 / max(.2, cos(la)), .8);
    int n = 0; float to = 1e3, side = 0.; for (int k = 0; k < ${EDGES.length}; k++) { float d = lat + torn - EDGES[k]; if (d > 0.) n = k + 1; if (abs(d) < abs(to)) { to = d; side = float(k); } }
    vec3 c = bandAt(skin, lng, lat, PACES[n], stir, dx, dy, t); float much = .5 * smoothstep(1.5, 0., abs(to));
    if (much > .002) c = mix(c, bandAt(skin, lng, lat, PACES[int(side) + (to > 0. ? 0 : 1)], stir, dx, dy, t), much);
    return c;
  }`;
