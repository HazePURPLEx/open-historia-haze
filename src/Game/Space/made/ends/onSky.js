/*! Open Historia — made worlds: something far off in the sky that is drawn by itself, seen through this world's air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is shared with the view from a ship (fly/blast.js, weapons/look) ends in colours for a screen. Here the sky lies before it, as before every moon by day: its dark side is the sky's own colour, and the film is what turns light into colours (look.js `shown`).
import { AdditiveBlending, Matrix4 } from "three";
import { OUR, OURS } from "../look.js";

// (What has no depth of its own, glow and fire, is put before all that hangs there and behind the land: as if it were so many metres off.)
const FRONT = 7600;
/** What all of it shares: `through`, how plainly one sees it through the air, 0 to 1; `back()` ahead of each picture. */
export const createSky = (all, camera, through) => {
  const own = { hg_back: { value: new Matrix4() }, hg_through: { value: through }, hg_point: all.mfPoint };
  return { uniforms: own, back() { own.hg_back.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); } };
};
const HEAD = `${OURS}\nuniform mat4 hg_back;uniform float hg_through,hg_gain;uniform vec2 hg_point;vec3 hg_sky(){vec4 p=hg_back*vec4(gl_FragCoord.xy/hg_point-1.,.5,1.);vec3 w=normalize(p.xyz/p.w-mw_eye);return mw_skyAt(vec3(w.x,w.y<0.?-w.y*.35:w.y,w.z));}\n`, COLOURS = "\n#include <colorspace_fragment>\n";
/** Goes once through what hangs under `root`. `gain`: how bright its light is among this world's. */
export const hung = (root, all, sky, { gain = 1 } = {}) => root.traverse(({ material: m }) => {
  if (!m?.isShaderMaterial || m.userData.hung) return; m.userData.hung = true; const covers = m.premultipliedAlpha, code = m.fragmentShader.replace(/vec3 seenAs\(vec3 c\)\s*\{[^}]*\}/, "vec3 seenAs(vec3 c) { return max(c, 0.); }"), end = code.lastIndexOf("}");
  m.uniforms = { ...m.uniforms, ...sky.uniforms, hg_gain: { value: gain } }; for (const name of OUR) if (all[name.slice(3)]) m.uniforms[name] = all[name.slice(3)];
  m.fragmentShader = `precision highp float;precision highp sampler2DArray;\n${HEAD}${code.slice(0, end)}\n${covers ? `float a_=clamp(gl_FragColor.a,0.,1.);if(a_<.002)discard;gl_FragColor=vec4(mw_shown(gl_FragColor.rgb/a_*hg_gain*hg_through+hg_sky()),1.);${COLOURS}gl_FragColor=vec4(gl_FragColor.rgb*a_,a_);` : `gl_FragColor=vec4(mw_shown(max(gl_FragColor.rgb,0.)*hg_gain*hg_through),1.);${COLOURS}gl_FragColor.a=${m.blending === AdditiveBlending ? "1." : "0."};`}\n}`;
  if (!m.depthTest && m.vertexShader.includes("projectionMatrix")) { const v = m.vertexShader, at = v.lastIndexOf("}"); m.vertexShader = `${v.slice(0, at)} gl_Position.z = (projectionMatrix[2][2] * -${FRONT}. + projectionMatrix[3][2]) / ${FRONT}. * gl_Position.w; }`; m.depthTest = true; }
  m.toneMapped = false; m.needsUpdate = true;
});
