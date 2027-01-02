/*! Open Historia — made worlds: a piece of the Hurn's main street, with its light worked out beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial (docs/integration/worlds/hurn-street.md): seventy metres of the street in the red canyon that leads to the Great Hold. Its shapes and its light come from scripts/space-age/made-worlds/hurn/. The light is worked out for one hour
// at a time, so each hour has a file of its own: here the night, in hurn-street-dusk.js and hurn-street-day.js the others. What glows in the channel is the engine's own lava, which stands where a world has its sea.

/** The canyon's sky: one colour above, one low down, one where the sun is; stars by night. The same colours stand in bake.py. */
const skyOver = ({ top, rim, warm, stars }) => { const v = (c) => `vec3(${c.map((n) => n.toFixed(3)).join(",")})`; return `vec3 hangs(vec3 c,vec3 w){float y=max(w.y,0.);vec2 s=normalize(toSun.xz),d=normalize(w.xz+1e-5);float near=pow(dot(s,d)*.5+.5,3.);c=mix(${v(top)},${v(rim)},exp(-y*4.5));c=mix(c,${v(warm)},exp(-y*9.)*near*.8);
{vec3 q=floor(w*190.);float n=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5);vec3 f=fract(w*190.)-.5;c+=vec3(.80,.86,1.)*step(.9962,n)*(.35+.65*fract(n*977.))*smoothstep(.34,.05,length(f))*smoothstep(.04,.30,y)*${stars.toFixed(2)};}return c;}`; };

export const HOURS = {
  night: { sky: { top: [0.022, 0.045, 0.125], rim: [0.050, 0.090, 0.210], warm: [0.08, 0.09, 0.16], stars: 1.6 }, light: { colour: "#8fb0ff", strong: 0.5, dim: 0.2, from: [48, 205] }, lamps: 1, far: 2600, film: { bright: 0.95, shine: 0.17 }, rim: "#22345c", shade: ["#5a6c94", "#4a3226", 0.35] },
  dusk: { sky: { top: [0.03, 0.06, 0.165], rim: [0.3, 0.17, 0.16], warm: [1.15, 0.48, 0.18], stars: 0.35 }, light: { colour: "#ff9a5c", strong: 1.1, dim: 0.35, from: [16, 20] }, lamps: 1, far: 2400, film: { bright: 0.95, shine: 0.15 }, rim: "#8a5548", shade: ["#8a7488", "#5a3a2c", 0.45] },
  day: { sky: { top: [0.13, 0.27, 0.6], rim: [0.62, 0.56, 0.48], warm: [1.2, 1, 0.75], stars: 0 }, light: { colour: "#ffe8c8", strong: 3, dim: 0.9, from: [52, 150] }, lamps: 0, far: 2600, film: { bright: 0.95, shine: 0.1 }, rim: "#c2b09a", shade: ["#a8b4cc", "#7a5644", 0.6] },
};
/** The street at one of its hours. */
export const streetAt = (hour) => {
  const { sky, light, lamps, far, film, rim, shade } = HOURS[hour];
  return {
    name: `The Hurn's main street, ${hour}`, seed: 83, base: -14, street: `space-age/made/street/hurn/${hour}/`, kit: "street",
    sea: { at: -0.3, look: "lava", colour: "#ff6a1f", drink: [0.5, 0.05, 0.04], foam: "#ff6a1f" }, sheets: [],
    sky: { top: rim, rim, warm: rim, fall: 3.4, far, deep: 260, light, suns: [{ from: [light.from[0], light.from[1]], colour: "#000000", wide: 0.0001 }], shade, clouds: null, hangs: skyOver(sky), lamps, film, glow: [1.5, 0.9, 0.4], teal: [0.02, 0.01, 0.005] },
    weather: { kind: "embers", many: 260, colour: "#ff7a2a", wind: [20, 0.8] },
    land: [{ shape: "rolling", high: 1.2, wide: 190 }], ground: [{ colours: ["#3a2a24", "#2a1e1a"], wide: 40 }], grows: [], dyes: {},
  };
};
export default streetAt("night");
