/*! Open Historia — how the boats of the Liss are drawn: their bodies out of made/kitBoats.js, and the clear glass over them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { AIR, noted } from "../made/look.js";
import { ROW } from "../made/spread.js";
import { BOAT, domeAt } from "../made/kitBoats.js";

/** Where a spot of a boat is in the world: `a` to its right, `b` up, `c` ahead of its middle. (As made/look.js leans it: to its side first, then its nose, then round.) */
export const spotOf = ({ x, y, z, turn, lean = 0, nose = 0 }, a, b, c) => { const p = a * Math.cos(lean) - b * Math.sin(lean), q = a * Math.sin(lean) + b * Math.cos(lean), up = q * Math.cos(nose) + c * Math.sin(nose), on = c * Math.cos(nose) - q * Math.sin(nose), s = Math.sin(turn), k = Math.cos(turn); return [x + p * k + on * s, y + up, z + p * s - on * k]; };

/** The glass: one shape, drawn as often as there are boats near. */
const glass = () => { const U = 22, V = 20, pos = [], nor = [], along = [], index = [], e = 1e-3; for (let j = 0; j <= V; j += 1) for (let i = 0; i <= U; i += 1) { const u = i / U, v = 0.012 + (j / V) * 0.80, p = domeAt(u, v), a = domeAt(Math.min(1, u + e), v), b = domeAt(Math.max(0, u - e), v), c = domeAt(u, v + e), d = domeAt(u, v - e), s = a.map((w, k) => w - b[k]), t = c.map((w, k) => w - d[k]); let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = Math.hypot(...n) || 1, out = n[0] * p[0] + n[1] * (p[1] - 0.4) + n[2] * (p[2] + 0.4) < 0 ? -1 : 1; n = n.map((w) => (w / l) * out); pos.push(...p); nor.push(...n); along.push(u, v); if (i < U && j < V) { const k = j * (U + 1) + i; index.push(k, k + 1, k + U + 1, k + 1, k + U + 2, k + U + 1); } } const g = new InstancedBufferGeometry(); const plain = (list, size) => new BufferAttribute(new Float32Array(list), size); g.setAttribute("position", plain(pos, 3)); g.setAttribute("normal", plain(nor, 3)); g.setAttribute("on", plain(along, 2)); g.setIndex(index); return g; };
const TURNED = "vec3 turned(vec3 p){float a=sin(how.x),b=cos(how.x),c=sin(how.y),d=cos(how.y),s=sin(at.w),k=cos(at.w);p.xy=vec2(p.x*b-p.y*a,p.x*a+p.y*b);p.yz=vec2(p.y*d-p.z*c,p.y*c+p.z*d);return vec3(k*p.x-s*p.z,p.y,s*p.x+k*p.z);}";
const glassLook = (all) => noted(new ShaderMaterial({ uniforms: all, transparent: true, depthWrite: false, side: 2, forceSinglePass: true, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205, toneMapped: false,
  vertexShader: `attribute vec2 on;attribute vec4 at;attribute vec3 how;attribute float big;varying vec3 vAt,vN;varying vec2 vOn;varying float vWet;${TURNED}void main(){vAt=turned(position*big)+at.xyz;vN=turned(normal);vOn=on;vWet=how.z;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}`,
  // (Clear in the middle, the sky and the lamps in it at its edges, a breath of the sea's own green, and drops that run back along it when it is wet.)
  fragmentShader: `precision highp float;varying vec3 vAt,vN;varying vec2 vOn;varying float vWet;${AIR}\n#ifdef FINE\nuniform highp samplerCube mfCity;\n#endif
  void main(){vec3 v=normalize(vAt-eye),n=normalize(vN);bool in_=dot(n,v)>0.;if(in_)n=-n;vec2 g=vec2(vOn.x*3.1,vOn.y*2.2-seconds*.22*vWet);vec4 d=texture2D(grain,g*1.7),e_=texture2D(grain,g*4.3+.3);float drop_=smoothstep(.60,.72,d.r*.55+e_.g*.5)*vWet*smoothstep(0.,.15,vOn.y);n=normalize(n+vec3(d.b-.5,e_.b-.5,d.a-.5)*(.02+.75*drop_));
  float c=max(dot(n,-v),0.),f=.035+.965*pow(1.-c,4.6);f=min(f,.86)*(in_?.45:1.);vec3 r=reflect(v,n);r.y=abs(r.y);vec3 sky=skyAt(r);
#ifdef FINE
sky=mix(sky,textureLod(mfCity,r,1.).rgb,.85);
#endif
  float spec=pow(max(dot(r,toSun),0.),320.)*step(0.,toSun.y)*(in_?.2:1.);float rim_=pow(1.-c,2.2);vec3 tint=vec3(.10,.42,.42)*(.25+.5*rim+.3*sunlit);float a=clamp(f+.055+.16*rim_+.22*drop_,0.,.93);
  vec3 col=(sky*f+tint*(.055+.16*rim_)*.7+sky*drop_*.22)/max(a,.02)+sunlit*spec*3.;col=shown(hazed(col,vAt));a=clamp(a+spec,0.,1.);gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a);}` }), all);

/** Draws boats: `show(list)`, each { x, y, z, turn, lean, nose, luck, fold: 0 fins out to 1 folded up, steer: -1 to 1, wet: 0 to 1 }. */
export const createBoatLooks = (made, most = 48) => {
  const parts = Object.fromEntries(["skiff", "skiffFin0", "skiffFin1", "skiffHelm"].map((name) => [name, { put: made.moving(name), list: new Float32Array(most * ROW) }])), g = glass(), at = new InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(DynamicDrawUsage), how = new InstancedBufferAttribute(new Float32Array(most * 3), 3).setUsage(DynamicDrawUsage), look = glassLook(made.all), dome = new Mesh(g, look), { fin, helm } = BOAT;
  g.setAttribute("at", at); g.setAttribute("how", how); g.setAttribute("big", new InstancedBufferAttribute(new Float32Array(most).fill(1), 1)); dome.frustumCulled = false; dome.matrixAutoUpdate = false; dome.renderOrder = 11; g.instanceCount = 0; dome.name = "boat glass"; made.scene.add(dome); const row = (list, o, x, y, z, turn, lean, nose, luck) => { list[o] = x; list[o + 1] = y; list[o + 2] = z; list[o + 3] = turn; list[o + 4] = 1; list[o + 5] = 1; list[o + 6] = lean; list[o + 7] = nose; list[o + 8] = 1; list[o + 9] = 2 + luck * 0.99; };
  return {
    show(list, many = list.length) {
      let k = 0; for (let n = 0; n < many && k < most; n += 1) {
        const one = list[n], o = k * ROW, { lean = 0, nose = 0, luck = 0.5, fold = 1, steer = 0, wet = 0 } = one; row(parts.skiff.list, o, one.x, one.y, one.z, one.turn, lean, nose, luck);
        for (const s of [-1, 1]) { const p = spotOf(one, s * fin.x, fin.y, -fin.z), own = s * (fold * 1.38 - 0.08) - steer * 0.10; row(parts[s < 0 ? "skiffFin0" : "skiffFin1"].list, o, ...p, one.turn, lean + own, nose, luck); }
        row(parts.skiffHelm.list, o, ...spotOf(one, helm.x, helm.y, -helm.z), one.turn, lean - steer * 1.1, nose, luck); at.array.set([one.x, one.y, one.z, one.turn], k * 4); how.array.set([lean, nose, wet], k * 3); k += 1;
      }
      for (const { put, list: rows } of Object.values(parts)) put(rows, k); g.instanceCount = k; dome.visible = k > 0; for (const one of [at, how]) { one.clearUpdateRanges(); one.addUpdateRange(0, k * one.itemSize); one.needsUpdate = true; }
    },
    dome, dispose() { dome.removeFromParent(); g.dispose(); look.dispose(); },
  };
};

/** The glass over the boats that only lie there (`openboat` among what a world says is found in it), all in one: { dome, dispose }, or null where there are none. */
export const createStillGlass = (made, finds = []) => {
  const all = finds.filter(({ shape }) => shape === "openboat"); if (!all.length) return null; const g = glass(), look = glassLook(made.all), dome = new Mesh(g, look), many = (each, of) => new InstancedBufferAttribute(new Float32Array(all.flatMap(of)), each);
  g.setAttribute("at", many(4, ({ at: [x, z], y = 0, turn = 0 }) => [x, y, z, (turn * Math.PI) / 180])); g.setAttribute("how", many(3, () => [0, 0, 0])); g.setAttribute("big", many(1, ({ size = 1 }) => [size])); g.instanceCount = all.length; dome.frustumCulled = false; dome.matrixAutoUpdate = false; dome.renderOrder = 11; dome.name = "still boats' glass"; made.scene.add(dome);
  return { dome, dispose() { dome.removeFromParent(); g.dispose(); look.dispose(); } };
};
