/*! Open Historia — made worlds: London, from a flat down to the first stretch of Kingsland Road, in the rain © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One place without a cut: flat, stair, front door, street (scripts/space-age/london/stretch.py). Its light was worked out beforehand, how it is drawn is made/street/wet.js. The night before 2016 begins; rain, low cloud, the orange of the street lamps on everything.

// (The town's light on low cloud: brown over the roofs, almost black straight up.)
const CLOUDS = "vec3 hangs(vec3 c,vec3 w){float y=max(w.y,0.);vec2 g=w.xz/(y+.22);float a=texture2D(grain,g*.035+seconds*.0004).r*.65+texture2D(grain,g*.11-seconds*.0006).g*.35;return mix(vec3(.052,.032,.020),vec3(.0095,.0088,.0108),1.-exp(-y*4.2))*(.62+.80*a);}";

export default {
  name: "London, Kingsland Road", seed: 5, base: -40, street: "space-age/made/street/london/", people: "london",
  sky: { top: "#0b0a0b", rim: "#241a12", warm: "#000000", fall: 4.2, far: 620, deep: 160, light: { colour: "#ffb070", strong: 0.4, from: [70, 20] }, suns: [{ from: [3, 0], colour: "#000000", wide: 0.0001 }], shade: ["#1c1a1c", "#171310", 0.2], clouds: null, hangs: CLOUDS, film: { bright: 1.55, shine: 0.16 } },
  folk: { from: [[-0.35, 1, 0.3, "#ffbe8c", 1.9], [1, 0.35, 0.1, "#ffd6b0", 1.3], [-0.4, 0.5, -1, "#9fb0d0", 0.5]], round: ["#6a6058", "#6a5444", 1.1], soaked: 1, dims: [0.62, 0.60, 0.58] },
  land: [{ shape: "rolling", high: 0.5, wide: 190 }], ground: [{ colours: ["#141414", "#161616"], wide: 40 }], grows: [], dyes: {},
};
