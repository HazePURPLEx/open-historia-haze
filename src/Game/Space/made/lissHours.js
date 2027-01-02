/*! Open Historia — made worlds: evening and night out on the Liss' sea, the same for every island of theirs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { duskOf } from "./dusk.js";
import { MOON } from "./worlds/liss.js";

// (The other moon stands in the sky at every hour: over the hour's own sky, dimmer by night. So does the ring of docks, `sky.docks`: by night its suns are under the sea, so that the world's own shadow lies across it.)
const over = (hangs, much, tint) => `${hangs.replace("vec3 hangs(", "vec3 hourSky(")}\n${MOON.replace("vec3 hangs(", "vec3 moon_(")}\nvec3 hangs(vec3 c,vec3 w){c=hourSky(c,w);vec3 d=moon_(vec3(0.),w),o=moon_(vec3(1.),w);return c*clamp(o-d,0.,1.)+d*${tint}*${much};}`;
const STARS = `vec3 hangs(vec3 c,vec3 w){float y=max(w.y,0.);vec3 q=w*170.,k=floor(q),f=fract(q)-.5;float n=fract(sin(dot(k,vec3(12.9898,78.233,37.719)))*43758.5),far_=dot(w,normalize(vec3(.55,.42,.72))),band=exp(-far_*far_*22.);vec2 g=w.xz/(y+.6);vec4 a=texture2D(grain,g*.21),b=texture2D(grain,g*.63+.2);
c+=(vec3(.10,.16,.24)*(.30+1.1*a.r*b.g)+vec3(.10,.07,.05)*smoothstep(.40,.85,b.r))*band*.75*smoothstep(.0,.35,y);float rare=mix(.9972,.9915,band);c+=mix(vec3(.75,.86,1.),vec3(1.,.86,.66),fract(n*919.))*step(rare,n)*smoothstep(.40,.04,length(f))*(.35+1.5*pow(fract(n*7919.),4.))*smoothstep(.01,.22,y);return c;}`;

/** `way`: where the sun went down, `moon`: from where the night is lit, [height, way], both in degrees. Goes into a description as `...hoursOf({ … })`. */
export const hoursOf = ({ way = 285, moon = [34, 214] } = {}) => {
  const evening = duskOf({ way, sea: { colour: "#176f7e" } }), hangs = over(evening.hangs, "1.", "vec3(1.,.80,.70)");
  return {
    dusk: { ...evening, hangs },
    night: { lamps: 1, docksFrom: [-24, way], top: "#040a18", rim: "#12304a", warm: "#1a3a52", far: 4200, deep: 520, light: { colour: "#a9cdf2", strong: 3.4, dim: 0.14, from: moon }, suns: [{ from: moon, colour: "#000000", wide: 0.0001 }], shade: ["#3d5f8c", "#1d2f3c", 0.95], clouds: null, hangs: over(STARS, ".85", "vec3(.80,.90,1.)"), film: { bright: 1.05, shine: 0.20 }, sea: { colour: "#07313c", foam: "#41687a" } },
  };
};
