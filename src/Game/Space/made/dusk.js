/*! Open Historia — made worlds: the hour when lamps burn and the sky still glows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// createMade({ hour: "dusk" }) for a world whose description has `dusk: duskOf(...)`: a blue and violet sky that turns to rose and gold low down where the sun went, thin lit clouds, soft light without hard shade, and all lamps burning warm.
// It is what the owner's concept pictures of the Liss are lit by: warm gold inside, violet outside, turquoise only as thin lines and in the water.

/** `way`: the compass direction the sun went down in, degrees (0 looks to -z), `stars` 0 to 1. A piece of shader for `sky.hangs`. */
export const duskSky = ({ stars = 0.35 } = {}) => `float dkHeap(vec2 p){vec4 a=texture2D(grain,p),b=texture2D(grain,p*3.1+.37);return a.r*.62+b.r*.28+texture2D(grain,p*vec2(7.3,9.1)+.11).g*.16;}
vec3 hangs(vec3 c,vec3 w){float y=max(w.y,0.);vec2 s=normalize(toSun.xz),d=normalize(w.xz+1e-5);float to=dot(s,d)*.5+.5,near=pow(to,2.4);
// (Four bands: gold on the sea, rose, violet, blue; the first two mostly where the sun is.)
vec3 gold=vec3(1.15,.52,.24),rose=vec3(.72,.30,.36),lilac=vec3(.14,.17,.47);c=mix(top,lilac,exp(-y*5.)*(.40+.35*near));c=mix(c,rose,exp(-y*14.)*(.12+.70*near));c=mix(c,gold,exp(-y*24.)*(.06+.86*near));
{vec3 q=vec3(floor(w*150.));float n=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5);vec3 f=fract(w*150.)-.5;c+=vec3(.75,.82,1.)*step(.9975,n)*smoothstep(.32,.05,length(f))*smoothstep(.22,.7,y)*${stars.toFixed(2)};}
// (Clouds in two heights, long and thin; those low down are lit from below, rose and gold, the high ones only at their edge.)
vec2 g=w.xz/(y+.13);float a=dkHeap(g*vec2(.021,.034)+seconds*.00022),b=dkHeap(g.yx*vec2(.052,.026)+.41-seconds*.00031),k=smoothstep(.57,.80,a)*smoothstep(.015,.10,y)*smoothstep(.95,.35,y),e=smoothstep(.57,.74,b)*smoothstep(.01,.05,y)*smoothstep(.42,.10,y);
vec3 lit=mix(vec3(.30,.22,.46),mix(vec3(1.10,.42,.36),vec3(1.35,.66,.32),exp(-y*9.)),near*exp(-y*1.6));c=mix(c,lit*(.62+.65*smoothstep(.80,.58,a)),k*.24);c=mix(c,mix(vec3(.26,.22,.44),vec3(1.25,.55,.36),near),e*.36);return c;}`;

/** What a world is otherwise at dusk (`sky` rows as in every description, `sea`, `film`). `way`: where the sun went down. */
export const duskOf = ({ way = 10, far = 5200, deep = 520, sea = {}, film = {}, stars, disc = true } = {}) => ({
  lamps: 0.85, glow: [2.1, 1.35, 0.72], teal: [0.004, 0.085, 0.105], top: "#17388f", rim: "#7580ae", warm: "#7a4630", fall: 3.4, far, deep, light: { colour: "#ffb58c", strong: 3.6, dim: 0.16, from: [13, way] },
  suns: [{ from: [3.2, way], colour: disc ? "#ff9a4c" : "#000000", wide: disc ? 0.030 : 0.0001 }], shade: ["#8794b4", "#6a5648", 0.55], clouds: null, hangs: duskSky({ stars }), film: { bright: 0.95, shine: 0.17, ...film }, sea: { colour: "#0b6f7c", foam: "#c8b4c8", ...sea },
});
