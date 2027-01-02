/*! Open Historia — made worlds: a piece of the Hurn's main street, with its light worked out beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial (docs/integration/worlds/hurn-street.md): seventy metres of the street in the red canyon that leads to the Great Hold. Its shapes and its light come from scripts/space-age/made-worlds/hurn/. The light is worked out for one hour
// at a time, so each hour has a file of its own: here the night, in hurn-street-dusk.js and hurn-street-day.js the others. What glows in the channel is the engine's own lava, which stands where a world has its sea.

import { HURN_SURFACES } from "../street/hurnSurfaces.js";

/** The canyon's sky: one colour above, one low down, one where the sun is; stars by night. The same colours stand in bake.py. */
const skyOver = ({ top, rim, warm, stars, haze }) => { const v = (c) => `vec3(${c.map((n) => n.toFixed(3)).join(",")})`; return `vec3 hangs(vec3 c,vec3 w){float y=max(w.y,0.);vec2 s=normalize(toSun.xz),d=normalize(w.xz+1e-5);float near=pow(dot(s,d)*.5+.5,3.);c=mix(${v(top)},${v(rim)},exp(-y*4.5));c=mix(c,${v(warm)},exp(-y*9.)*near*.8);
{vec2 q=w.xz/(y+.16);float k=sin(q.x*1.9+2.1*sin(q.y*.8))*sin(q.y*4.3+2.4*sin(q.x*1.1+.6))+.35*sin(q.x*7.+q.y*3.1);c=mix(c,${v(rim.map((n, i) => (n + warm[i]) / 2))},smoothstep(.15,1.3,k)*smoothstep(.02,.16,y)*${haze.toFixed(2)});}{vec3 q=floor(w*190.);float n=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5);vec3 f=fract(w*190.)-.5;c+=vec3(.80,.86,1.)*step(.9962,n)*(.35+.65*fract(n*977.))*smoothstep(.34,.05,length(f))*smoothstep(.04,.30,y)*${stars.toFixed(2)};}return c;}`; };

/** The chimneys that smoke: x, z, the height of their mouth (street.py lists them all). */
const CHIMNEYS = [[-17.1, -17, 24.1], [-19, -33.3, 23.8], [-22.8, -94.3, 19.1], [-25.9, -75.3, 34.4], [-35.4, -107.7, 34.9], [-54.5, -131.6, 51.6], [29.5, -103, 24.5], [28.1, -25.3, 35.9], [30.5, -82.5, 37], [51.2, -157.3, 23.7], [58, -133.9, 50.9]];

export const HOURS = {
  night: { sky: { top: [0.007, 0.014, 0.052], rim: [0.03, 0.05, 0.135], warm: [0.05, 0.055, 0.12], stars: 2.6, haze: 0 }, light: { colour: "#8fb0ff", strong: 0.35, dim: 0.14, from: [48, 205] }, far: 2600, film: { bright: 1.4, shine: 0.17 }, rim: "#101831", shade: ["#46557c", "#3a2720", 0.35] },
  dusk: { sky: { top: [0.1, 0.045, 0.11], rim: [0.95, 0.25, 0.1], warm: [2.4, 0.85, 0.22], stars: 0.25, haze: 0.5 }, light: { colour: "#ff7a3c", strong: 1.6, dim: 0.5, from: [17, 62] }, far: 2400, film: { bright: 1.35, shine: 0.13 }, rim: "#b8502e", shade: ["#8a5f78", "#6a3422", 0.5] },
  day: { sky: { top: [0.2, 0.38, 0.74], rim: [1.25, 0.98, 0.7], warm: [1.7, 1.4, 1], stars: 0, haze: 0.35 }, light: { colour: "#ffe6bd", strong: 4, dim: 1.3, from: [54, 160] }, far: 2600, film: { bright: 1.1, shine: 0.06 }, rim: "#e6c9a4", shade: ["#b4c0d6", "#8a6450", 0.7] },
};
/** The street at one of its hours. */
export const streetAt = (hour) => {
  const { sky, light, far, film, rim, shade } = HOURS[hour];
  return {
    name: `The Hurn's main street, ${hour}`, seed: 83, base: -14, street: `space-age/made/street/hurn/${hour}/`, kit: "street", surfaces: HURN_SURFACES,
    sea: { at: -0.3, look: "lava", colour: "#ff6a1f", drink: [0.5, 0.05, 0.04], foam: "#ff6a1f" }, sheets: [],
    sky: { top: rim, rim, warm: rim, fall: 3.4, far, deep: 260, light, suns: [{ from: [light.from[0], light.from[1]], colour: "#000000", wide: 0.0001 }], shade, clouds: null, hangs: skyOver(sky), lamps: 1, film, glow: [1.5, 0.9, 0.4], teal: [0.02, 0.01, 0.005] },
    weather: { kind: "embers", many: 260, colour: "#ff7a2a", wind: [20, 0.8] },
    plumes: CHIMNEYS.map(([x, z, y], n) => ({ at: [x, z], y, high: 17 + 5 * (n % 3), wide: 3 + (n % 2), lean: 0.45, up: 0.03 + 0.006 * (n % 3), colour: "#b5a89c", glow: 0.25 })),
    land: [{ shape: "rolling", high: 1.2, wide: 190 }], ground: [{ colours: ["#3a2a24", "#2a1e1a"], wide: 40 }], grows: [], dyes: {},
  };
};
export default streetAt("night");
