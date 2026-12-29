/*! Open Historia — people in dark places © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A soft light from whoever looks: the darker what it falls on, the more of it is taken, so that black cloth shows its folds and a pale face doesn't glow.
const SOFT = 0.11, filled = (m) => {
  if (m.userData.filled || !m.isMeshStandardMaterial) return; m.userData.filled = true; const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n{ vec3 its = diffuseColor.rgb; float most = max(its.r, max(its.g, its.b)), to = max(0., dot(normal, normalize(vViewPosition))); totalEmissiveRadiance += ${SOFT} * (its / (most + .05)) * to * to; }`); };
  m.customProgramCacheKey = () => `${key}|soft`; m.needsUpdate = true;
};
/** Somebody who takes `much` times the light round them, and a little of their own from whoever looks: for places so dark that one would see only their outline. */
export const lightUp = (group, much) => { if (much) group.traverse((mesh) => { for (const m of [mesh.material].flat()) if (m && "envMapIntensity" in m) { m.userData.shone ??= m.envMapIntensity; m.envMapIntensity = m.userData.shone * much; filled(m); } }); };
