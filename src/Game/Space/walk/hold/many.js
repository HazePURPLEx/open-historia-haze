/*! Open Historia — many of the same thing in the canyon, drawn finely only where he is near, and the smoke over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AdditiveBlending, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, ShaderMaterial, Vector3, InstancedBufferAttribute, Color } from "three";
import { hash } from "../../ground/land.js";
import { FAR, SKY } from "../air.js";

const place = new Matrix4(), turn = new Quaternion(), up = new Vector3(0, 1, 0), size = new Vector3(), where = new Vector3(), tone = new Color();
export const createMany = (scene, stuff) => {
  const kinds = [], held = [];
  return {
    /** `levels`: [fine, rough], each the nets of one thing; `rows`: { x, y, z, turn, s, hex }; the fine one is drawn up to `near` metres off. */
    add(levels, rows, near) { kinds.push({ rows, near, meshes: levels.map((nets) => nets.map((net) => { const mesh = new InstancedMesh(net, stuff, rows.length); mesh.setColorAt(0, tone.set("#ffffff")); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); held.push(mesh, net); return mesh; })) }); },
    follow(x, y, z) { for (const { rows, near, meshes } of kinds) { const many = meshes.map(() => 0); for (const one of rows) { const k = Math.min(meshes.length - 1, Math.hypot(one.x - x, (one.y || 0) - y, one.z - z) < near ? 0 : 1); place.compose(where.set(one.x, one.y || 0, one.z), turn.setFromAxisAngle(up, -one.turn), size.setScalar(one.s || 1)); tone.set(one.hex || "#ffffff"); for (const mesh of meshes[k]) { mesh.setMatrixAt(many[k], place); mesh.setColorAt(many[k], tone); } many[k] += 1; } meshes.forEach((nets, k) => { for (const mesh of nets) { mesh.count = many[k]; mesh.visible = many[k] > 0; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; } }); } },
    dispose() { for (const one of held) { one.removeFromParent?.(); one.dispose(); } },
  };
};
/** Chains: links set down one after the other along each hanging line, every second one turned on its side. */
export const chainLinks = (chains, net, stuff) => {
  const all = [], a = new Vector3(), b = new Vector3(), way = new Vector3(), ahead = new Vector3(0, 0, 1), roll = new Quaternion(); for (const { from, to, sag, size: big } of chains) { const at = (t, v) => v.set(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t); let long = 0; for (let n = 0; n < 24; n += 1) long += at(n / 24, a).distanceTo(at((n + 1) / 24, b)); const many = Math.max(2, Math.round(long / (0.92 * big))); for (let n = 0; n < many; n += 1) { at(n / many, a); at((n + 1) / many, b); way.subVectors(b, a).normalize(); turn.setFromUnitVectors(ahead, way); roll.setFromAxisAngle(ahead, n % 2 ? Math.PI / 2 : 0); all.push(new Matrix4().compose(a.add(b).multiplyScalar(0.5).clone(), turn.clone().multiply(roll), size.setScalar(big).clone())); } }
  const mesh = new InstancedMesh(net, stuff, all.length); all.forEach((one, n) => mesh.setMatrixAt(n, one)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
};
/** Smoke from the chimneys: soft puffs that rise, lean with the wind (which blows as it does over the rest of this world, open/ and walk/ there) and thin out. `from`: [[x, y, z, how wide]]. */
export const createSmoke = (all, from) => {
  const PUFFS = 16, flat = new PlaneGeometry(1, 1), one = new Float32Array(from.length * PUFFS * 4), more = new Float32Array(from.length * PUFFS * 4);
  from.forEach(([x, y, z, r], n) => { for (let k = 0; k < PUFFS; k += 1) { one.set([x, y, z, r], (n * PUFFS + k) * 4); more.set([k / PUFFS, hash(n, k, 391), hash(n, k, 392), hash(n, 1, 393)], (n * PUFFS + k) * 4); } });
  flat.setAttribute("from", new InstancedBufferAttribute(one, 4)); flat.setAttribute("more", new InstancedBufferAttribute(more, 4));
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: all, vertexShader: `attribute vec4 from,more;uniform float seconds;varying vec2 vOn;varying vec3 vAt;varying vec3 vHow;void main(){float t=fract(more.x+seconds*.016),big=from.w*(1.5+t*13.);vec3 at=from.xyz+vec3((more.y-.5)*from.w*(1.+t*7.)+t*t*40.*(.7+.6*more.w),t*(26.+18.*more.w)*sqrt(from.w)*(1.-.25*t),(more.z-.5)*from.w*(1.+t*7.)+t*t*24.);vOn=uv-.5;vHow=vec3(t,more.y*9.+more.z,more.z);vec4 v=viewMatrix*vec4(at,1.);float a=more.y*6.28+t*1.5;vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;v.xy+=p*big;vAt=at;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `precision highp float;varying vec2 vOn;varying vec3 vAt,vHow;uniform sampler2D grain;${SKY}${FAR}void main(){float r=length(vOn)*2.,n=texture2D(grain,vOn*.045+vHow.yz*.37).r*.65+texture2D(grain,vOn*.13+vHow.zy*.71+seconds*.002).r*.35;float a=smoothstep(1.,.15,r+(n-.45)*1.5)*smoothstep(0.,.07,vHow.x)*pow(1.-vHow.x,1.4)*.36;if(a<.004)discard;vec3 c=mix(vec3(.050,.034,.028),vec3(.34,.20,.13),.35+.65*vHow.x)*(.55+.9*n)*airy.y;c+=vec3(1.,.35,.07)*smoothstep(.10,.0,vHow.x)*.35;gl_FragColor=vec4(seenFar(c,vAt,cameraPosition),a);}` });
  const mesh = new InstancedMesh(flat, stuff, from.length * PUFFS), still = new Matrix4(); for (let n = 0; n < mesh.count; n += 1) mesh.setMatrixAt(n, still); mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, dispose() { mesh.removeFromParent(); mesh.dispose(); flat.dispose(); stuff.dispose(); } };
};
/** Flames over coals: they always turn to whoever looks. `from`: [[x, y, z, how wide]]. */
export const createFlames = (all, from) => {
  const flat = new PlaneGeometry(1, 1), one = new Float32Array(from.length * 4), still = new Matrix4(); from.forEach((row, n) => one.set(row, n * 4)); flat.setAttribute("from", new InstancedBufferAttribute(one, 4));
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: all, vertexShader: "attribute vec4 from;varying vec2 vOn;varying float vOwn;void main(){vOn=uv;vOwn=fract(from.x*.37+from.z*.71+from.y*.13);vec3 at=from.xyz;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));at+=r*position.x*from.w*2.6+vec3(0.,(position.y+.5)*from.w*3.4,0.);vec4 v=viewMatrix*vec4(at,1.);v.xyz*=1.-.25*from.w/max(1.,-v.z);gl_Position=projectionMatrix*v;}",
    fragmentShader: "precision highp float;varying vec2 vOn;varying float vOwn;uniform sampler2D grain;uniform float seconds,forge;void main(){float t=seconds*(.55+.2*vOwn)+vOwn*9.;vec2 p=vec2((vOn.x-.5)*2.,vOn.y);p.x+=(texture2D(grain,vec2(vOwn,p.y*.05-t*.12)).r-.45)*1.3*p.y;float n=texture2D(grain,vec2(p.x*.055+vOwn,p.y*.045-t*.10)).r*.62+texture2D(grain,vec2(p.x*.15+vOwn*3.,p.y*.11-t*.22)).r*.38;float body=1.-abs(p.x)/(.66*pow(max(0.,1.-p.y),.55)+.02),f=body-1.55*p.y*p.y-.9*(.62-n)*(.5+2.*p.y);float a=smoothstep(.05,.45,f)*smoothstep(0.,.08,p.y+.05);vec3 c=mix(vec3(1.5,.16,.012),vec3(5.5,2.1,.42),smoothstep(.15,.85,f));gl_FragColor=vec4(c*a*.8*forge,1.);}" });
  const mesh = new InstancedMesh(flat, stuff, from.length); for (let n = 0; n < from.length; n += 1) mesh.setMatrixAt(n, still); mesh.frustumCulled = false; mesh.renderOrder = 4; return { mesh, dispose() { mesh.removeFromParent(); mesh.dispose(); flat.dispose(); stuff.dispose(); } };
};
