/*! Open Historia — wounds on somebody's body and clothes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a shot went in is kept as a place on the body as it was made, before any bone moves it. So a wound stays on skin and cloth however they move, and the blood round it spreads slowly.
import { Matrix4, Vector2, Vector3, Vector4 } from "three";
import { N } from "../../../SceneMaker/js/move/rig.js";

export const WOUNDS = 6; const RODS = [["head", "head"], ["neck02", "head"], ["spine02", "spine01"], ["spine04", "spine02"], ["root", "spine04"], ...["L", "R"].flatMap((s) => [["upperleg01", "lowerleg01"], ["lowerleg01", "foot"], ["upperarm01", "lowerarm01"], ["lowerarm01", "wrist"]].map((two) => two.map((one) => `${one}.${s}`)))].map((two) => two.map((one) => N[one]));
/** What a person's materials need to show them: the same for all of their materials. `axis`: where the middle of them is, for a body that wasn't made in the middle of its file ([x, z]). */
export const woundsOf = () => ({ bleeds: { value: 0 }, wounds: { value: Array.from({ length: WOUNDS }, () => new Vector4(0, -99, 0, 0)) }, bled: { value: new Vector3(0.3, 0.01, 0.01) }, axis: { value: new Vector2() }, wide: new Float32Array(WOUNDS), next: 0 });
/** Gives a material that place. To call before anything else changes how it is lit. */
export const wounded = (material, own) => {
  if (!(material?.isMeshStandardMaterial || material?.isMeshLambertMaterial) || material.userData.wounded) return; material.userData.wounded = true; const was = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (s, r) => {
    was.call(material, s, r); Object.assign(s.uniforms, { bleeds: own.bleeds, wounds: own.wounds, bled: own.bled, axis_: own.axis });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWhole;").replace("#include <skinning_vertex>", "vWhole=transformed;\n#include <skinning_vertex>"); if (!s.vertexShader.includes("vWhole=transformed")) s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvWhole=transformed;"); /* (The scene maker's own materials have put their bones there already.) */
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWhole;uniform float bleeds;uniform vec3 bled;uniform vec2 axis_;uniform vec4 wounds[${WOUNDS}];float wn_(vec3 p){return .5+.25*sin(p.x*61.+sin(p.y*47.)*1.7)+.25*sin(p.y*53.+p.z*71.+sin(p.x*39.)*2.1);}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\nif(bleeds>.5){float soaks_=0.,hole_=0.;for(int i=0;i<${WOUNDS};i++){vec4 w_=wounds[i];if(w_.w<=0.)continue;/* (It goes out through whatever is worn over it, and not through to their back.) */vec3 d_=vWhole-w_.xyz;vec2 m_=w_.xz-axis_;vec3 out_=normalize(vec3(abs(m_.x)<.2?m_.x*.6:0.,0.,m_.y<0.?m_.y-.03:m_.y+.03));float off_=dot(d_,out_);if(off_<-.07)continue;d_-=out_*off_*.88;vec3 near_=d_;float down_=max(0.,-d_.y);d_.y=d_.y<0.?d_.y*.55:d_.y*1.25;float l_=length(d_)*(1.+.5*(wn_(vWhole*1.7+w_.xyz)-.5));soaks_=max(soaks_,smoothstep(w_.w,w_.w*.45,l_));hole_=max(hole_,smoothstep(.0135,.008,length(near_)));}diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*bled*.7+bled*.16,soaks_*.93);diffuseColor.rgb=mix(diffuseColor.rgb,bled*.05,hole_);}`);
  };
  material.customProgramCacheKey = () => `${key}-wounded`; material.needsUpdate = true;
};
const one4 = new Matrix4(), v = new Vector3();
/** A shot went into them at `at`, [x, y, z] in the world. `wide`: how far the blood spreads, in metres. `person`: the scene maker's, `body`: its rig (its joints `P` stand from where the person does; `place(p)` puts them in the world). Gives whether there was a bone. */
export const wounds = (own, { person, body, place, at, wide, tint }) => {
  if (!body?.bones) return false; let best = Infinity, bone = -1; for (const [n, end] of RODS) { const a = place(body.P[n]), b = place(body.P[end]), u = b.map((q, k) => q - a[k]), l2 = u[0] ** 2 + u[1] ** 2 + u[2] ** 2, t = l2 ? Math.max(0, Math.min(1, u.reduce((sum, q, k) => sum + q * (at[k] - a[k]), 0) / l2)) : 0, d = Math.hypot(...a.map((q, k) => q + u[k] * t - at[k])); if (d < best) { best = d; bone = n; } }
  let skin = null; person.root.traverse((mesh) => { if (!skin && mesh.isSkinnedMesh && mesh.skeleton.bones.includes(body.bones[bone])) skin = mesh; }); if (!skin) return false; const { skeleton } = skin, nth = skeleton.bones.indexOf(body.bones[bone]);
  one4.multiplyMatrices(skeleton.bones[nth].matrixWorld, skeleton.boneInverses[nth]).multiply(skin.bindMatrix).invert(); v.set(...at).applyMatrix4(one4); own.wounds.value[own.next].set(v.x, v.y, v.z, 0.012); own.wide[own.next] = wide; own.next = (own.next + 1) % WOUNDS; own.bleeds.value = 1; own.bled.value.set(...tint); return true;
};
/** The same on a found body (races/found.js): `near(at)`: which of its bones is nearest, by name. It is put where their own surface is nearest to it, for they are as thick as they please. Both bodies of theirs, the fine one and the light one, show it: `all`, each with a place for wounds of its own. */
export const woundsFound = (all, { seen, bone, at, wide, tint }) => {
  const { skeleton, meshes } = seen, nth = skeleton.bones.findIndex(({ name }) => name === bone); if (nth < 0) return false; one4.multiplyMatrices(skeleton.bones[nth].matrixWorld, skeleton.boneInverses[nth]).invert(); v.set(...at).applyMatrix4(one4); let best = 0.09, [x, y, z] = v.toArray(); const [px, py, pz] = [x, y, z];
  for (const { geometry: { attributes: { position } }, visible } of meshes) if (visible) for (let n = 0; n < position.count; n += 1) { const a = position.getX(n) - px, b = position.getY(n) - py, c = position.getZ(n) - pz, d = a * a + b * b + c * c; if (d < best) { best = d; x = position.getX(n); y = position.getY(n); z = position.getZ(n); } }
  for (const own of all) { own.wounds.value[own.next].set(x, y, z, 0.012); own.wide[own.next] = wide; own.next = (own.next + 1) % WOUNDS; own.bleeds.value = 1; own.bled.value.set(...tint); } return true;
};
/** The blood spreads. */
export const soaks = (own, dt) => { if (!own.bleeds.value) return; const list = own.wounds.value; for (let n = 0; n < WOUNDS; n += 1) if (list[n].w > 0) list[n].w += (own.wide[n] - list[n].w) * (1 - Math.exp(-dt * 0.55)); };
export const heals = (own) => { own.bleeds.value = 0; own.next = 0; for (const one of own.wounds.value) one.set(0, -99, 0, 0); };
