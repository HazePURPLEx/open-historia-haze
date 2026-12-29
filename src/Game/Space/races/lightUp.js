/*! Open Historia — people in dark places © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/** Somebody who takes `much` times the light round them: for places so dark that one would see only their outline. */
export const lightUp = (group, much) => { if (much) group.traverse((mesh) => { for (const m of [mesh.material].flat()) if (m && "envMapIntensity" in m) { m.userData.shone ??= m.envMapIntensity; m.envMapIntensity = m.userData.shone * much; } }); };
