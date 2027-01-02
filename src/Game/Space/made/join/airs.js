/*! Open Historia — made worlds in the game: the air of a world of another star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game has its own sum for the sky (walk/air.js): how much air there is, where the sun stands, how late it is. A planet that is made from a description has that one's air in it: its two colours, low
// over the land and high up, a glow that goes far round its sun, haze that lies low and so in layers, stars where the air is thin, and its light, which is stronger where the sun stands low, so that a low sun is
// no dim one. Where the sun stands, and when it is night, stays the clock's.
import { Color } from "three";
import { throughOf } from "../../walk/heavensOn.js";
import { step } from "../noise.js";

// (What the last step of a picture makes of light: made/film.js against walk/finish.js.)
const BLACK = 0.015, FILM = 0.6, SEEN = 0.74, DIM = 0.8, RICH = 1.24, CLEARER = 0.4, DEG = 180 / Math.PI, open = (high) => 1 + 0.75 * Math.max(0, Math.min(1, (20 - high) / 12));
// A sun that stands large is seen as a glowing disc of its own colour, not as a white hole: made/heavens.js has the same.
const SUN = "c+=ball*(face*disc+own*glow*(1.-disc)*(1.-lies));", SOFT = `float big_=smoothstep(.03,.07,r);vec3 warm_=mix(own,vec3(1.),.2);c*=1.-.88*disc*big_;c+=ball*mix(face*disc+own*glow*(1.-disc)*(1.-lies),warm_*warm_*vec3(1.,.88,.66)*disc*2.1+warm_*glow*(1.-disc)*(1.-lies)*.62,big_);`;
// (A special world whose description knows no air has a black sky, however little of it there is there.)
const noneOf = ({ light }) => { const tint = new Color(light.colour), strong = (light.strong / open(light.from[0])) * (SEEN / FILM) * DIM; return { on(all) { const { airy } = all; Object.assign(airy.value, { x: 0, y: BLACK, z: 0, w: 0 }); all.hung.value = 0; all.sunTint.value.copy(tint); if (all.skSpace) { all.skSpace.value = all.skShows.value = all.skThrough.value = all.skVeil.value = 1; } }, haze: 0, code: (beyond) => beyond, dusk: tint, strong: (up) => strong * open(up * DEG) * step(-1, 4, up * DEG) }; };
/** `say`: which.js. What walk/scene.js makeWalk takes for `airs`, or null where the world keeps the game's air and light. */
export const airsOf = (say) => {
  const { sky } = say || {}; if (say?.special && sky.airless) return noneOf(sky); if (!say?.whole || !sky?.rim || sky.airless) return null; const bright = (((sky.film?.bright ?? SEEN) + SEEN) / 2 / FILM) * DIM, tint = new Color(sky.light.colour), strong = (sky.light.strong / open(sky.light.from[0])) * bright;
  // (That film keeps colours fuller than this one does.)
  const shown = (hex) => { const c = new Color(hex), grey = c.r * 0.3 + c.g * 0.5 + c.b * 0.2; c.r = Math.max(0, grey + (c.r - grey) * RICH); c.g = Math.max(0, grey + (c.g - grey) * RICH); c.b = Math.max(0, grey + (c.b - grey) * RICH); return c.multiplyScalar(bright); };
  return {
    /** `all`: airOf()'s, as the heavens over it have left them. */
    on(all) {
      const { airy } = all, much = 1 - airy.value.x; all.hung.value = much; all.sunTint.value.copy(tint);
      all.dustLow.value.lerp(shown(sky.rim), much); all.dustHigh.value.lerp(shown(sky.top), much); all.halo.value.lerp(shown(sky.warm), much);
      airy.value.z = 1 / (sky.far * CLEARER * (1 + 0.6 * much)); if (all.skSpace) { all.skSpace.value = Math.max(all.skSpace.value, (sky.space ?? 0) * 1.5 * much); all.skShows.value = sky.through ?? all.skShows.value; all.skThrough.value = throughOf(all); }
    },
    /** How high its haze goes, in metres: land/scene.js HAZE. */ haze: sky.deep / 0.6,
    code: (beyond) => { if (!beyond.includes(SUN)) throw new Error("The suns in the sky have changed: walk/heavensOn.js"); return beyond.replace(SUN, SOFT); },
    /** Its sunlight as the sun goes down, and how strong it is where that stands `high` radians up. */ dusk: tint.clone().multiply(new Color(1, 0.72, 0.5)), strong: (up) => { const high = up * DEG; return strong * open(high) * step(-1, 4, high); },
  };
};
