/*! Open Historia — made worlds: water that flies: drops, sheets of them, and the fine mist over a splash © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One cloud of small squares, turned to the eye and drawn out the way they fly. In the colours of the sky over that world. What falls back leaves a ring (`lands`).
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { AIR, noted } from "../look.js";

const MANY = 1200;
export const createSpray = ({ made, gravity = 9.8, lands = () => {}, dice = Math.random }) => {
  const g = new InstancedBufferGeometry(), sheet = new PlaneGeometry(1, 1), at = new Float32Array(MANY * 3), way = new Float32Array(MANY * 3), more = new Float32Array(MANY * 3), rows = Array.from({ length: MANY }, () => ({ life: 0 })), held = { at, way, more }; let next = 0, flying = 0; g.index = sheet.index; g.setAttribute("position", sheet.attributes.position);
  for (const [name, list] of Object.entries(held)) g.setAttribute(name, new InstancedBufferAttribute(list, 3).setUsage(DynamicDrawUsage)); g.instanceCount = 0;
  const look = noted(new ShaderMaterial({
    uniforms: made.all, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205, side: 2,
    vertexShader: "attribute vec3 at,way,more;varying vec2 q;varying vec3 vAt;varying vec2 vHow;void main(){vAt=at;vHow=more.yz;q=position.xy*2.;vec4 p=viewMatrix*vec4(at,1.);vec3 d=(viewMatrix*vec4(way,0.)).xyz;float fast=length(d.xy);vec2 u=fast>.05?d.xy/fast:vec2(0.,1.);float long_=more.z>.5?1.:1.+min(5.,fast*.016/max(more.x,.004));p.xy+=(u*position.y*long_+vec2(u.y,-u.x)*position.x)*more.x;gl_Position=projectionMatrix*p;}",
    fragmentShader: `precision highp float;varying vec2 q;varying vec3 vAt;varying vec2 vHow;${AIR}
void main(){float r=dot(q,q);if(r>1.)discard;vec3 sky=skyAt(vec3(0.,1.,0.))*.45+skyAt(vec3(0.,.15,-1.))*.45;float a;vec3 c;if(vHow.y>.5){float lump=texture2D(grain,q*.13+vAt.xz*.31).r;a=pow(1.-r,1.6)*smoothstep(.25,.75,lump+.25)*vHow.x;c=sky*.95+sunlit*.30;}else{float edge=smoothstep(.15,.95,r);a=mix(.62,.9,edge)*smoothstep(1.,.70,r)*vHow.x;c=mix(sky*.8,sky*1.5+sunlit*.5,smoothstep(.1,.8,q.y*.5+.5));c+=sunlit*1.4*smoothstep(.30,.0,length(q-vec2(-.25,.4)))*step(0.,toSun.y);}
gl_FragColor=vec4(shown(hazed(c,vAt)),1.);
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`,
  }), made.all), mesh = new Mesh(g, look); mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.userData.dry = mesh.userData.unshot = true; made.scene.add(mesh);
  const wild = (k) => (dice() - 0.5) * 2 * k, put = (row) => { rows[next] = { drag: 0.4, grow: 0, mist: 0, alpha: 1, ...row, whole: row.life }; next = (next + 1) % MANY; };
  return {
    mesh,
    /** Water thrown up at x, y, z. `big`: 0.1 a finger, 1 somebody who jumps in; `to`: the way it is thrown besides up; `ring`: how wide the place is it comes from. */
    splash([x, y, z], big, to = [0, 0], ring = 0.1 + big * 0.28) {
      const many = Math.round(18 + big * 380), up = 1.1 + 3.4 * Math.sqrt(big);
      for (let n = 0; n < many; n += 1) { const a = dice() * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), out = (0.35 + dice()) * (0.35 + 0.95 * Math.sqrt(big)); put({ x: x + s * ring, y: y + 0.01, z: z + c * ring, vx: s * out + to[0], vy: up * (0.35 + 0.75 * dice() ** 1.5), vz: c * out + to[1], size: 0.0016 + dice() ** 5 * (0.005 + 0.007 * big), life: 1.6 }); }
      for (let n = 0; n < Math.round(2 + big * 22); n += 1) put({ x: x + wild(ring), y: y + 0.05, z: z + wild(ring), vx: wild(0.5) + to[0] * 0.5, vy: 0.5 + dice() * up * 0.35, vz: wild(0.5) + to[1] * 0.5, size: 0.07 + 0.14 * big, grow: 0.45, life: 0.45 + dice() * 0.35, drag: 2.6, fall: 0.35, mist: 1, alpha: 0.42 });
    },
    /** A drop or two that run off something wet. */ drips([x, y, z], many = 1) { for (let n = 0; n < many; n += 1) put({ x: x + wild(0.03), y, z: z + wild(0.03), vx: wild(0.12), vy: -0.1, vz: wild(0.12), size: 0.0025 + dice() * 0.002, life: 1.5 }); },
    step(dt, level) {
      flying = 0; for (const row of rows) { if (row.life <= 0) continue; row.life -= dt; const k = Math.exp(-dt * row.drag); row.vx *= k; row.vz *= k; row.vy = row.vy * (row.mist ? k : 1) - gravity * dt * (row.fall ?? 1); row.x += row.vx * dt; row.y += row.vy * dt; row.z += row.vz * dt; row.size += row.grow * dt; if (!row.mist && row.vy < 0 && row.y < level) { row.life = 0; if (row.size > 0.004) lands(row.x, row.z, row.size); } if (row.life <= 0) continue;
        const o = flying * 3; at[o] = row.x; at[o + 1] = row.y; at[o + 2] = row.z; way[o] = row.vx; way[o + 1] = row.vy; way[o + 2] = row.vz; more[o] = row.size * 2; more[o + 1] = row.alpha * (row.mist ? row.life / row.whole : Math.min(1, row.life * 6)); more[o + 2] = row.mist; flying += 1; }
      g.instanceCount = flying; mesh.visible = flying > 0; if (flying) for (const name of Object.keys(held)) g.attributes[name].needsUpdate = true;
    },
    get flying() { return flying; }, dispose() { mesh.removeFromParent(); g.dispose(); sheet.dispose(); look.dispose(); },
  };
};
