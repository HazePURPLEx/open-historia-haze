/*! Open Historia — made worlds: stars, planets and rings in a sky, drawn as the rest of the game draws them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A description says what hangs there (`sky.heavens`); walk/heavensOn.js draws it, as over every other world and from a ship: stars of many brightnesses, the band of the galaxy, clouds of gas,
// worlds in the skins of the map with day and night on them, and rings one sees through, with the world's shadow across them.
//   heavens: { bodies: [{ skin, from: [high, way] in degrees, wide: half its width in degrees, lean, way, spin, tint, rings: [colour, from, to in its own widths, how thick] }],
//              sun: [high, way], where the star stands for what hangs there, if that isn't where the ground has its light from (by night),
//              band: { lean, way, middle, much, heart }, gas: { from, wide, much, colours: two } }
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix3, RepeatWrapping, RGBAFormat, SRGBColorSpace, Vector4 } from "three";
import { skinOf } from "../globes.js";
import { paintHeavens } from "../walk/heavensOn.js";
import { createGrain } from "../walk/stuff.js";
import { rgb } from "./noise.js";

const DEG = Math.PI / 180, dir = ([high, way]) => [Math.cos(high * DEG) * Math.sin(way * DEG), Math.sin(high * DEG), -Math.cos(high * DEG) * Math.cos(way * DEG)], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
/** What walk/heavensOn.js wants to know, from a description's sky. */
export const heavensFrom = ({ suns, heavens: { bodies = [], band = {}, gas = {} } }) => {
  const pole = dir([90 - (band.lean ?? 55), band.way ?? 40]), m = dir([band.middle ?? 25, (band.way ?? 40) + 100]), k = m.reduce((sum, v, n) => sum + v * pole[n], 0), [a, b] = (gas.colours || ["#ff8a66", "#5a9ec4"]).map((hex) => [...rgb(hex)]);
  return {
    suns: suns.map((one, n) => ({ look: "yellow", tint: [...rgb(one.colour)], wide: one.wide, off: n ? [(one.from[1] - suns[0].from[1]) * -DEG, (one.from[0] - suns[0].from[0]) * DEG] : [0, 0], power: 1 })),
    bodies: bodies.map((one, n) => ({ skin: one.skin, wide: one.wide * DEG, dir: dir(one.from), pole: unit([Math.sin((one.way ?? 60) * DEG) * Math.sin((one.lean ?? 20) * DEG), Math.cos((one.lean ?? 20) * DEG), -Math.cos((one.way ?? 60) * DEG) * Math.sin((one.lean ?? 20) * DEG)]), spin: one.spin ?? 0.2, tint: one.tint, rings: one.rings ? [[...rgb(one.rings[0])], ...one.rings.slice(1)] : null, seed: n + 3 })),
    band: { pole, middle: unit(m.map((v, n) => v - pole[n] * k)), much: band.much ?? 1.5, heart: band.heart ?? 1 }, gas: { dir: dir(gas.from || [40, 300]), wide: gas.wide ?? 0.5, much: gas.much ?? 0.5, a, b }, air: null, bare: true,
  };
};
const PIECES = 8;
/** One picture of a world, worked out in pieces beside the page. `ask`: asked.js's. */
const skinned = async (ask, { skin, wide, tint = [1, 1, 1] }) => {
  const w = wide > 5 ? 2048 : 256, h = w / 2, all = new Uint8Array(w * h * 4), got = await Promise.all(Array.from({ length: PIECES }, (_, n) => ask(["skin", skin, w, h, (n * h) / PIECES, h / PIECES], 40))); if (got.some((one) => !one)) return null;
  for (const [n, { rows: { data } }] of got.entries()) for (let k = 0, o = ((n * h) / PIECES) * w * 4; k < data.length; k += 3, o += 4) { for (let c = 0; c < 3; c += 1) all[o + c] = Math.min(255, data[k + c] * tint[c]); all[o + 3] = 255; }
  const t = new DataTexture(all, w, h, RGBAFormat); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
// (A sun that stands large is seen as a glowing disc, darker to its rim, not as a white hole. Softer than over the other worlds: where day turns to night on them, and the edge of their shadow on the rings.)
const softer = (code) => code.replace("c+=ball*skSunC[n]*(disc*mix(30.,9.,smoothstep(.008,.05,r))+glow*(1.-disc));", "float big_=smoothstep(.03,.07,r);c*=1.-.88*disc*big_;c+=ball*skSunC[n]*(1.-big_*disc*(1.-skSunC[n]*vec3(1.,.86,.66)))*(disc*mix(mix(30.,9.,smoothstep(.008,.05,r)),2.6,big_)+glow*(1.-disc)*mix(1.,.62,big_));").replaceAll("day=smoothstep(-.06,.22,up)*(.22+.78*max(up,0.))", "day=smoothstep(-.10,.42,up)*(.05+.95*max(up,0.))").replaceAll("shade=s<0.&&length(q-toSun*s)<1.?.04:1.", "shade=s<0.?mix(.05,1.,smoothstep(.95,1.05,length(q-toSun*s))):1.");
/** The sky's own numbers and its piece of shader. `space`: how dark it is behind them, 0 to 1; `through`: how plainly worlds are seen through air by day. */
export const heavensOn = (sky, ask) => {
  const rows = sky.heavens.bodies || [], pictures = Object.fromEntries(rows.map(({ skin }) => [skin, skinOf(skin, { w: 32, h: 16 })])), painted = paintHeavens(heavensFrom(sky), { pictures }), held = [];
  let gone = false; const ready = Promise.all(rows.slice(0, 3).map(async (one, n) => { const t = await skinned(ask, one); if (!t) return; if (gone) { t.dispose(); return; } held.push(t); painted.own[`skSkin${n}`].value = t; }));
  const grain = createGrain(), space = sky.airless ? 1 : sky.space ?? 0;
  return {
    ready, uniforms: { ...painted.own, grain: { value: grain }, ball: { value: 1 }, skSpace: { value: space }, skThrough: { value: space || sky.through || 0.35 }, skVeil: { value: 0.22 + 0.78 * space }, skTurn: { value: new Matrix3() }, skLit: { value: new Vector4(sky.heavens.bright ?? 1, 0, 0, 0) } },
    code: `uniform float ball;uniform vec4 skLit;${softer(painted.code(0, false)).replace("vec3 toSun=skTurn*toSun;", "vec3 toSun=skTurn*skSuns[0].xyz;")}\nvec3 hangs(vec3 c,vec3 w){return beyond(c,w)*skLit.x;}`, place: (sun) => painted.place(sun), dispose() { gone = true; for (const t of held) t.dispose(); grain.dispose(); painted.dispose(); },
  };
};
