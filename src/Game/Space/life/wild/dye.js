/*! Open Historia — one world, one set of colours: how its plants and animals are dyed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The files (bring.js) keep the colours they came with. What lives on one world is drawn in that world's few colours (lifeWild.js `dye`): each colour of a file turns into the one its
// world has for it, as light or dark as it was. What has hardly any colour, like teeth, tusks and stone, only takes a breath of it.
import { Color, DataTexture, FloatType, LinearFilter, RepeatWrapping, RGBAFormat } from "three";

const WIDE = 72, one = new Color(), other = new Color();
/** `turns`: [[a hue of the file, 0 to 360, what a half light point of it becomes], …], the hues between lie between; `pale`: the same for what has hardly any colour, or nothing to leave it; `light`: what shines there. A picture of it all for stuff.js. */
export const dyeOf = ({ turns, pale = null, light = "#ffffff" }) => {
  const rows = [...turns].sort((a, b) => a[0] - b[0]), first = rows[0], last = rows.at(-1), all = [[last[0] - 360, last[1]], ...rows, [first[0] + 360, first[1]]], data = new Float32Array(WIDE * 4); if (pale) other.set(pale);
  for (let n = 0, k = 0; n < WIDE; n += 1) { const hue = ((n + 0.5) * 360) / WIDE; while (all[k + 1][0] < hue) k += 1; const t = (hue - all[k][0]) / (all[k + 1][0] - all[k][0]); one.set(all[k][1]).lerp(new Color(all[k + 1][1]), t); data.set([one.r, one.g, one.b, 1], n * 4); }
  const map = new DataTexture(data, WIDE, 1, RGBAFormat, FloatType); map.wrapS = RepeatWrapping; map.magFilter = map.minFilter = LinearFilter; map.needsUpdate = true; one.set(light); return { map, light: { value: one.clone() }, pale: { value: pale ? [other.r, other.g, other.b, 1] : [0, 0, 0, 0] } };
};
/** For stuff.js: `dyed(colour)` in the shader. */
export const DYE = `uniform sampler2D dye;uniform vec4 pale;uniform vec3 light_;vec3 dyed(vec3 c){float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),d=hi-lo+1e-5;vec3 s=sqrt(c);float shi=max(s.r,max(s.g,s.b)),much=smoothstep(.24,.42,1.-min(s.r,min(s.g,s.b))/max(shi,1e-4));
  float h=hi==c.r?(c.g-c.b)/d:hi==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;vec3 to=texture2D(dye,vec2(h/6.,.5)).rgb*hi*4.6,plain=mix(c,pale.rgb*hi*4.6,pale.a*.22);return mix(plain,min(to,vec3(1.)),much);}`;
