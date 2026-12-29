/*! Open Historia — what stands on a world of blocks, out to the horizon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The stones, towers and pillars of slabs.js, each a box of its true size, all the same in their ranks. The ground itself has them only where its points lie a metre apart, so that nobody walks
// through them; seen from any further it would make hills of them, and these stand there instead.
import { BoxGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Vector3 } from "three";
import { FAR, SKY } from "../walk/air.js";
import { faceAt, spotAt, WIDE } from "./slabs.js";

// How far off each kind is still drawn, in metres, and how many there can be.
const KINDS = Object.freeze({ stone: [9000, 5200], tower: [16000, 3200], pillar: [3600, 9000] }), MOVED = 500;
const stuffOf = (all, look) => {
  const m = new MeshStandardMaterial({ roughness: 0.94 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { dust: look.dust, sand: look.sand, cliff: look.cliff }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt,vBox,vSide;varying float vTop;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=instanceMatrix*vec4(transformed,1.);vAt=(modelMatrix*q).xyz;vec3 k=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vBox=(position+vec3(.5,0.,.5))*k;vTop=k.y;vSide=normal;}");
    // (Cast in courses four metres high, with a narrow slot from top to bottom at every eighth metre.)
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vBox,vSide;varying float vTop;uniform sampler2D grain;uniform vec3 dust,sand,cliff;${SKY}${FAR}`).replace("#include <color_fragment>", `{float off=length(vAt-cameraPosition),top_=step(.5,vSide.y),l_=abs(vSide.x)>.5?vBox.z:vBox.x;vec2 q_=vec2(l_,vBox.y),w_=max(fwidth(q_),vec2(1e-3));
      float slot_=clamp((.22-abs(mod(l_+4.,8.)-4.))/w_.x+.5,0.,1.)*min(1.,.44/w_.x),course_=clamp((.05-abs(mod(q_.y+2.,4.)-2.))/w_.y+.5,0.,1.)*min(1.,.1/w_.y);vec2 id_=floor(q_/vec2(8.,4.));float luck_=fract(sin(dot(id_,vec2(12.9898,78.233)))*43758.5453);
      float run_=texture2D(grain,vec2(l_*.05,q_.y*.0035)).r,mid_=texture2D(grain,q_*.03).r,fine_=texture2D(grain,q_*.31).g;vec3 wall_=mix(cliff,dust,.62)*(.97+.13*(run_-.5)+.08*(mid_-.5)+.06*(luck_-.5)*smoothstep(900.,200.,off)+.07*(fine_-.5)*smoothstep(80.,8.,off));wall_*=(1.-.62*slot_)*(1.-.32*course_);wall_*=mix(.80,1.,smoothstep(0.,5.,vBox.y));diffuseColor.rgb=mix(wall_,mix(dust,sand,.5),top_);}`)
      .replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "open-ranks"; return m;
};
/** `slabs`: slabs.js createSlabs; `radius`: half across the world, in metres; `all`, `look`: as createOpen has them. `from` and `round` are called as those of scene.js are. */
export const createRanks = ({ slabs, radius, all, look }) => {
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), stuff = stuffOf(all, look), group = new Group(), put = new Matrix4(), p = new Vector3(), q = new Vector3(), x = new Vector3(), y = new Vector3(), z = new Vector3(); let site = null, last = null;
  const sets = Object.fromEntries(Object.entries(KINDS).map(([kind, [, room]]) => { const mesh = new InstancedMesh(box, stuff, room); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.renderOrder = 5; group.add(mesh); return [kind, mesh]; })), { step } = slabs;
  const place = (face, a, b, high, out) => { out.set(...faceAt(face, (a * step) / radius, (b * step) / radius)).applyQuaternion(back).multiplyScalar(radius + high); out.y -= site.radius; return out; }; let back = null;
  return {
    group, from(to) { site = to; back = site.turn.clone().invert(); last = null; },
    round(eye) {
      if (!site || (last && Math.hypot(eye.x - last.x, eye.z - last.z) < MOVED)) return; last = { x: eye.x, z: eye.z }; const at = p.set(eye.x, eye.y + site.radius, eye.z).normalize().applyQuaternion(site.turn), { face, a, b } = spotAt(at.x, at.y, at.z, slabs.half), long = WIDE.block * step, i0 = Math.floor(a / WIDE.block), j0 = Math.floor(b / WIDE.block), many = Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, 0])), reach = Math.ceil(KINDS.tower[0] / long), blocks = [], last_ = Math.floor(slabs.half / WIDE.block);
      for (let j = Math.max(-last_, j0 - reach); j <= Math.min(last_ - 1, j0 + reach); j += 1) for (let i = Math.max(-last_, i0 - reach); i <= Math.min(last_ - 1, i0 + reach); i += 1) blocks.push([Math.hypot((i + 0.5) * WIDE.block - a, (j + 0.5) * WIDE.block - b) * step - long * 0.7, i, j]);
      for (const [off, i, j] of blocks.sort((m, n) => m[0] - n[0])) { if (off > KINDS.tower[0]) break; for (const one of slabs.on(face, i, j)) { const [far, room] = KINDS[one.kind]; if (off > far || many[one.kind] >= room) continue; const { a: A, b: B, wide, long: deep, foot, high } = one; place(face, A + wide / 2, B + deep / 2, foot - 1.5, p); place(face, A + wide, B + deep / 2, foot - 1.5, q); x.subVectors(q, p).multiplyScalar(2); place(face, A + wide / 2, B + deep / 2, foot + high + 0.15, q); y.subVectors(q, p); place(face, A + wide / 2, B, foot - 1.5, q); z.subVectors(q, p).multiplyScalar(2); if (z.dot(new Vector3().crossVectors(x, y)) < 0) z.negate(); put.makeBasis(x, y, z).setPosition(p); sets[one.kind].setMatrixAt(many[one.kind], put); many[one.kind] += 1; } }
      for (const [kind, mesh] of Object.entries(sets)) { mesh.count = many[kind]; mesh.instanceMatrix.needsUpdate = true; }
    },
    dispose() { box.dispose(); stuff.dispose(); for (const mesh of Object.values(sets)) mesh.dispose(); },
  };
};
