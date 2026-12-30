/*! Open Historia — a swarm: the holes it comes out of, and the dust it raises © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Sphere, Vector3 } from "three";
import { landLook, skyLook } from "../made/look.js";

/** Heaps of thrown-up sand with a dark way down, in the ground's own colours. `holes`: [{ x, z, r }]. */
export const createHoles = ({ it, holes }) => {
  const stuff = landLook(it.all), held = [stuff], AROUND = 40, RINGS = [0, 0.16, 0.32, 0.46, 0.56, 0.64, 0.72, 0.82, 0.95, 1.12, 1.35, 1.6, 1.9], rgb = [0, 0, 0], laid = [0, 0, 0, 0];
  for (const { x, z, r } of holes) {
    const many = RINGS.length * (AROUND + 1), pos = new Float32Array(many * 3), low = new Float32Array(many), dye = new Uint8Array(many * 4), skin = new Uint8Array(many * 4), index = [];
    RINGS.forEach((ring, j) => { for (let i = 0; i <= AROUND; i += 1) {
      const a = (i / AROUND) * Math.PI * 2, wob = 1 + (ring > 0.4 ? 0.09 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 7 + z) : 0), d = ring * r * wob, px = Math.cos(a) * d, pz = Math.sin(a) * d, land = it.land.height(x + px, z + pz), up = ring > 0.62 ? 0.42 * (0.5 + 0.5 * Math.cos((Math.PI * (ring - 0.62)) / 1.28)) * (1 + 0.16 * Math.sin(a * 5 + z)) : Math.max(0.03, 0.42 - 1.7 * (0.62 - ring)), n = j * (AROUND + 1) + i, y = land + up * r + (ring > 1.85 ? -0.12 : 0.02);
      pos.set([px, y, pz], n * 3); low[n] = y; it.land.paint(x + px, z + pz, land, 1, rgb, 0, laid); const dark = ring < 0.66 ? Math.max(0, (ring - 0.36) / 0.3) ** 1.6 * 0.8 : Math.min(1, 0.8 + (ring - 0.66) * 0.5); for (let k = 0; k < 3; k += 1) dye[n * 4 + k] = Math.sqrt(rgb[k] * dark) * 255; dye[n * 4 + 3] = 255; for (let k = 0; k < 4; k += 1) skin[n * 4 + k] = laid[k] * 255;
      if (j && i < AROUND) { const b = n - AROUND - 1; index.push(b, b + 1, n, b + 1, n + 1, n); }
    } });
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals(); g.setAttribute("low", new BufferAttribute(low, 1)); g.setAttribute("level", new BufferAttribute(new Float32Array(many), 1)); g.setAttribute("dye", new BufferAttribute(dye, 4, true)); g.setAttribute("skin", new BufferAttribute(skin, 4, true)); g.boundingSphere = new Sphere(new Vector3(0, it.land.height(x, z), 0), r * 3);
    const mesh = new Mesh(g, stuff); mesh.position.set(x, 0, z); mesh.receiveShadow = mesh.castShadow = true; mesh.updateMatrixWorld(); mesh.matrixAutoUpdate = false; it.scene.add(mesh); held.push(g, { dispose: () => mesh.removeFromParent() });
  }
  return { dispose() { for (const one of held) one.dispose(); } };
};

const MANY = 170;
/** Soft low clouds of sand behind whoever runs. */
export const createDust = ({ it }) => {
  const text = skyLook(it.all).fragmentShader, air = text.slice(text.indexOf("uniform float seconds"), text.indexOf("vec3 hangs(")), g = new InstancedBufferGeometry(), at = new InstancedBufferAttribute(new Float32Array(MANY * 4), 4), how = new InstancedBufferAttribute(new Float32Array(MANY * 4), 4), rows = Array.from({ length: MANY }, () => ({ life: 0 })), rgb = [0, 0, 0]; let next = 0;
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute("aAt", at); g.setAttribute("aHow", how); at.setUsage(35048); how.setUsage(35048);
  it.land.paint(it.camera.position.x, it.camera.position.z, it.land.height(it.camera.position.x, it.camera.position.z), 1, rgb);
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...it.all, sand: { value: rgb } },
    vertexShader: "attribute vec4 aAt,aHow;varying vec2 q,p;varying vec3 vAt;varying vec2 vHow;void main(){q=position.xy;float c=cos(aHow.y),n=sin(aHow.y);p=vec2(c*q.x-n*q.y,n*q.x+c*q.y);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vAt=aAt.xyz+(r*q.x+vec3(0.,1.,0.)*q.y*.62)*aAt.w;vHow=vec2(aHow.x,aHow.z);gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}",
    fragmentShader: `precision highp float;varying vec2 q,p;varying vec3 vAt;varying vec2 vHow;uniform vec3 sand;${air}
    void main(){float r=length(q);if(r>1.)discard;float n=texture2D(grain,p*.21+vHow.y).r*.65+texture2D(grain,p*.55+vHow.y*1.7).g*.35,a=smoothstep(1.,.15,r+(.5-n)*.8)*vHow.x*smoothstep(1.2,5.,distance(vAt,eye))*smoothstep(-1.,-.35,q.y);if(a<.004)discard;vec3 v=normalize(vAt-eye);vec3 c=mix(sand,vec3(.80,.62,.44),.45)*(sunlit*(1.55+.55*q.y+.9*pow(max(dot(v,toSun),0.),4.))+.25);gl_FragColor=vec4(shown(hazed(c,vAt)),1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a);}` });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 11; it.scene.add(mesh);
  return {
    puff(x, y, z, size, much = 0.4, vx = 0, vz = 0) { rows[next] = { x, y, z, size, much, vx, vz, life: 1.6 + Math.random() * 1.4, age: 0, turn: Math.random() * 6.28, luck: Math.random() }; next = (next + 1) % MANY; },
    step(dt) { let n = 0; for (const one of rows) { if (one.life <= 0) continue; one.age += dt; const t = one.age / one.life; if (t >= 1) { one.life = 0; continue; } one.x += (one.vx * (1 - t) + 0.35) * dt; one.z += one.vz * (1 - t) * dt; one.y += 0.28 * dt; at.setXYZW(n, one.x, one.y, one.z, one.size * (0.5 + 1.5 * Math.sqrt(t))); how.setXYZW(n, one.much * Math.min(1, one.age * 7) * (1 - t) ** 1.4, one.turn + t * 0.5, one.luck, 0); n += 1; } g.instanceCount = n; mesh.visible = n > 0; at.needsUpdate = how.needsUpdate = true; },
    dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); },
  };
};
