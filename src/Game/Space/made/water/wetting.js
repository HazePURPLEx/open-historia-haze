/*! Open Historia — made worlds: things that have a material of their own, seen through water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ground and what grows on it are darkened by the water over them as they are (look.js `wetted`). Hands, suits and animals go through `fitted`, which knows only the air; this gives them the water as well,
// and takes what is under the water out of its mirror.
import { fitted } from "../look.js";

const LAST = "mw_shown(mw_hazed(outgoingLight*.88,mw_at))", WET = "mw_shown(mw_hazed(mw_wetted(outgoingLight*.88,mw_at),mw_at))";
/** To call before it is first drawn, or any time: it is made anew then. */
export const wetting = (material, all) => {
  if (!material || material.userData.wets) return material; fitted(material, all); if (!material.userData.fitted) return material; material.userData.wets = true; const was = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (s, r) => { was.call(material, s, r); s.fragmentShader = s.fragmentShader.replace(LAST, WET).replace("void main() {", "void main() {\nif(cameraPosition.y<mw_waterAt&&mw_at.y<mw_waterAt)discard;"); }; material.customProgramCacheKey = () => `${key}-wets`; material.needsUpdate = true; return material;
};
