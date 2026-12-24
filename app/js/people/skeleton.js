// Bones for our people. Bends are part straight blend, part dual quaternion, so elbows, wrists and shoulders keep their thickness.
import { Skeleton, Matrix4 } from "three";

const m = new Matrix4();
export class PeopleSkeleton extends Skeleton {
  /** As three's own, with each bone's turn (a quaternion) tucked into the bottom row, which is always 0 0 0 1 and so is free. */
  update() {
    this.before?.();
    const { bones, boneInverses, boneMatrices: a } = this;
    for (let i = 0; i < bones.length; i++) {
      const e = m.multiplyMatrices(bones[i].matrixWorld, boneInverses[i]).elements, o = i * 16;
      for (let k = 0; k < 16; k++) a[o + k] = e[k];
      const m11 = e[0], m12 = e[4], m13 = e[8], m21 = e[1], m22 = e[5], m23 = e[9], m31 = e[2], m32 = e[6], m33 = e[10], t = m11 + m22 + m33;
      let x, y, z, w, s;
      if (t > 0) { s = .5 / Math.sqrt(t + 1); w = .25 / s; x = (m32 - m23) * s; y = (m13 - m31) * s; z = (m21 - m12) * s; }
      else if (m11 > m22 && m11 > m33) { s = 2 * Math.sqrt(1 + m11 - m22 - m33); w = (m32 - m23) / s; x = .25 * s; y = (m12 + m21) / s; z = (m13 + m31) / s; }
      else if (m22 > m33) { s = 2 * Math.sqrt(1 + m22 - m11 - m33); w = (m13 - m31) / s; x = (m12 + m21) / s; y = .25 * s; z = (m23 + m32) / s; }
      else { s = 2 * Math.sqrt(1 + m33 - m11 - m22); w = (m21 - m12) / s; x = (m13 + m31) / s; y = (m23 + m32) / s; z = .25 * s; }
      a[o + 3] = x; a[o + 7] = y; a[o + 11] = z; a[o + 15] = w;
    }
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
}

const PARS = /* glsl */`
#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
void boneOf(const in float i, out mat4 m, out vec4 q) {
  int size = textureSize(boneTexture, 0).x, j = int(i) * 4, x = j % size, y = j / size;
  m = mat4(texelFetch(boneTexture, ivec2(x, y), 0), texelFetch(boneTexture, ivec2(x + 1, y), 0), texelFetch(boneTexture, ivec2(x + 2, y), 0), texelFetch(boneTexture, ivec2(x + 3, y), 0));
  q = vec4(m[0].w, m[1].w, m[2].w, m[3].w);
  m[0].w = m[1].w = m[2].w = 0.; m[3].w = 1.;
}
vec4 qdual(vec4 q, vec3 t) { return .5 * vec4(q.w * t + cross(t, q.xyz), -dot(t, q.xyz)); }
vec3 qturn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
#endif
`;
const BASE = /* glsl */`
#ifdef USE_SKINNING
  mat4 bA, bB, bC, bD; vec4 qA, qB, qC, qD;
  boneOf(skinIndex.x, bA, qA); boneOf(skinIndex.y, bB, qB); boneOf(skinIndex.z, bC, qC); boneOf(skinIndex.w, bD, qD);
  qB *= dot(qA, qB) < 0. ? -1. : 1.; qC *= dot(qA, qC) < 0. ? -1. : 1.; qD *= dot(qA, qD) < 0. ? -1. : 1.;
  vec4 dqR = qA * skinWeight.x + qB * skinWeight.y + qC * skinWeight.z + qD * skinWeight.w;
  vec4 dqD = qdual(qA, bA[3].xyz) * skinWeight.x + qdual(qB, bB[3].xyz) * skinWeight.y + qdual(qC, bC[3].xyz) * skinWeight.z + qdual(qD, bD[3].xyz) * skinWeight.w;
  float dqL = 1. / length(dqR); dqR *= dqL; dqD *= dqL;
  mat4 skinM = bA * skinWeight.x + bB * skinWeight.y + bC * skinWeight.z + bD * skinWeight.w;
#endif
`;
const NORMAL = /* glsl */`
#ifdef USE_SKINNING
  objectNormal = (bindMatrixInverse * vec4(qturn(dqR, (bindMatrix * vec4(objectNormal, 0.)).xyz), 0.)).xyz;
#endif
`;
const POINT = /* glsl */`
#ifdef USE_SKINNING
  vec4 skinVertex = bindMatrix * vec4(transformed, 1.);
  vec3 dqP = qturn(dqR, skinVertex.xyz) + 2. * (dqR.w * dqD.xyz - dqD.w * dqR.xyz + cross(dqR.xyz, dqD.xyz));
  transformed = (bindMatrixInverse * vec4(mix((skinM * skinVertex).xyz, dqP, .72), 1.)).xyz;
#endif
`;
export const skinned = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace("#include <skinning_pars_vertex>", PARS).replace("#include <skinbase_vertex>", BASE)
    .replace("#include <skinnormal_vertex>", NORMAL).replace("#include <skinning_vertex>", POINT);
};
