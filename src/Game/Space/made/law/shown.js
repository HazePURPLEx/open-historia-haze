/*! Open Historia — made worlds: the weapons' own fire and smoke, as a screen can show them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game draws its weapons, sparks and bursts as light and turns the whole picture into colours at the end (walk/finish.js). A made world turns each thing into colours by itself, so these are given
// that last step here: those that are laid over the picture by how much they cover, those that only add light as they are.
import { AdditiveBlending, CustomBlending } from "three";

const END = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
/** Goes through what hangs under `root` once; what has its last step already is left alone. */
export const lit = (root) => root.traverse(({ material: m }) => {
  if (!m?.isShaderMaterial || m.fragmentShader.includes("colorspace_fragment") || !m.transparent || !(m.blending === AdditiveBlending || m.blending === CustomBlending || m.premultipliedAlpha)) return; const at = m.fragmentShader.lastIndexOf("}");
  const last = m.blending === AdditiveBlending ? END : `\n{float w_=clamp(max(gl_FragColor.a,min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)))),1e-4,1.),a_=gl_FragColor.a;gl_FragColor.rgb/=w_;${END}gl_FragColor=vec4(gl_FragColor.rgb*w_,a_);}`;
  m.fragmentShader = `${m.fragmentShader.slice(0, at)}${last}}`; m.toneMapped = true; m.needsUpdate = true;
});
