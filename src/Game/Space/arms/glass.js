/*! Open Historia — the glass of the domes as it is shot at: holes, cracks, panes that burst, shutters and air that streams out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It takes the domes that walk/scene.js drew over: the same panes, but each dome's by themselves, so that one can go. leak.js says what becomes of the air.
import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from "three";
import { DOME } from "../walk/plan.js";
import { builder, createArmStuff } from "./kit.js";

const HOLES = 240, SHARDS = 220;
// Marks where something was hit: a chip out of a wall, or a star of cracks in glass. x: how big; y: 1 for glass, 2 for the soot of a burst; z: luck; w: how far the pane has gone.
const markStuff = (light) => new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { sun: { value: light } }, vertexShader: "attribute vec4 dress;varying vec2 q;varying vec4 d;void main(){q=uv*2.-1.;d=dress;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}",
  fragmentShader: `precision highp float;varying vec2 q;varying vec4 d;uniform vec3 sun;float h(float n){return fract(sin(n*91.7+d.z*37.)*4371.3);}
  void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;if(d.y>1.5){float ray=.5+.5*sin(a*9.+d.z*31.+sin(a*4.+d.z*17.)*2.),far=mix(.62,.98,ray*h(floor(a*5.)));float soot=smoothstep(far,far*.25,r)*.82;gl_FragColor=vec4(vec3(.012),soot);return;}if(d.y<.5){float edge=.36+.16*sin(a*3.+d.z*20.)+.08*sin(a*7.+d.z*51.);float pit=smoothstep(edge,edge-.12,r),rim=smoothstep(edge+.3,edge,r)*(1.-pit);gl_FragColor=vec4(mix(sun*.34,vec3(.012),pit),max(pit*.95,rim*.5));return;}
  float line=0.;for(int k=0;k<13;k++){float f=float(k),t=6.2832*(f+.7*h(f))/13.,b=.05*sin(r*(5.+4.*h(f+3.))+f),w=abs(sin(a-t-b))*r;float side=step(0.,cos(a-t));float reach=.35+.65*h(f+9.);line=max(line,side*smoothstep(.016,.003,w)*smoothstep(reach,reach*.55,r));}
  for(int k=1;k<4;k++){float f=float(k),R=(.12+.17*f)*(1.+.12*sin(a*5.+f*2.+d.z*9.));line=max(line,.7*smoothstep(.012,.002,abs(r-R))*step(.45,h(floor((a+3.15)*2.2)+f*17.)));}
  float hole=smoothstep(.045,.03,r),white=smoothstep(.13,.03,r);gl_FragColor=vec4(mix(sun*(.55+.3*white),vec3(.01),hole),max(hole,max(line*.75,white*.55)));}` });
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export const createGlass = (walk, city, air, sparks) => {
  const { scene, all } = walk; let old = null; scene.traverse((mesh) => { if (mesh.isInstancedMesh && mesh.geometry.attributes.ways && mesh.geometry.attributes.luck) old = mesh; });
  const whole = old ? old.geometry.attributes.position.array.slice() : new Float32Array(0), panes = [], put = new Matrix4(), marks = new InstancedMesh(new PlaneGeometry(2, 2), markStuff(all.sunTint.value), HOLES), dress = new InstancedBufferAttribute(new Float32Array(HOLES * 4), 4), kept = []; let next = 0;
  marks.geometry.setAttribute("dress", dress); marks.count = 0; marks.frustumCulled = false; marks.renderOrder = 6; scene.add(marks); const q = new Quaternion(), at3 = new Vector3(), size3 = new Vector3(), z3 = new Vector3(0, 0, 1), n3 = new Vector3(), spin = new Quaternion();
  if (old) { old.visible = false; const ways = old.geometry.attributes.ways; city.domes.forEach((one, n) => { const shape = old.geometry.clone(); shape.setAttribute("position", new BufferAttribute(whole.slice(), 3)); shape.setAttribute("ways", new InstancedBufferAttribute(new Float32Array([ways.getX(n)]), 1)); const mesh = new InstancedMesh(shape, old.material, 1); mesh.setMatrixAt(0, put.makeTranslation(one.x, 0, one.z)); mesh.frustumCulled = false; mesh.renderOrder = 5; scene.add(mesh); panes.push({ mesh, ways: ways.getX(n), x: one.x, z: one.z }); }); }
  // (No glass where a passage goes through: as the shader of walk/stuff.js leaves it out.)
  const open = (dome, x, y, z) => { const a = Math.atan2(z, x), k = Math.floor((a - Math.PI / 6) / (Math.PI / 3) + 0.5), t = a - (k * (Math.PI / 3) + Math.PI / 6), l = Math.hypot(x, z), w = Math.abs(Math.sin(t) * l) / 2.92; return Math.cos(t) * l > 48 && w < 1 && y < Math.sqrt(1 - w * w) * 3.27 && Math.floor(dome.ways / 2 ** (((k % 6) + 6) % 6)) % 2 > 0.5; };
  // Shutters: a plate for each passage that comes up out of the floor.
  const stuff = createArmStuff(all, { size: 6, far: true }), b = builder(), arch = Array.from({ length: 15 }, (_, n) => { const a = (n / 14) * Math.PI; return [Math.cos(a) * 2900, Math.sin(a) * 3250]; }); b.of({ color: "#b9b4aa", rough: 0.5, metal: 0.4, kind: 0, wear: 0.6 }).along([[-2900, -300], ...[...arch].reverse(), [2900, -300]].reverse(), -90, 90, { b: 12 }).of({ color: "#c25a1c", rough: 0.6, metal: 0.1, kind: 0, wear: 0.7 }).block(-2500, 2500, 900, 1150, -100, 100, 6); const plate = b.done(), shutters = air.ways.map((way) => { const mesh = new Mesh(plate, stuff); mesh.position.set(way.x, -4, way.z); mesh.rotation.y = -way.turn + Math.PI / 2; mesh.castShadow = true; mesh.visible = false; scene.add(mesh); return mesh; });
  // Splinters of a pane that burst.
  const bit = new PlaneGeometry(1, 1, 1, 1); bit.attributes.position.setXYZ(3, 0.1, -0.2, 0); const shards = new InstancedMesh(bit, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { sun: { value: all.sunTint.value } }, vertexShader: "varying vec3 n;varying vec3 v;void main(){vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*vec3(0.,0.,1.));v=normalize(p.xyz);gl_Position=projectionMatrix*p;}", fragmentShader: "varying vec3 n;varying vec3 v;uniform vec3 sun;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(sun*(.25+.6*f),.22+.6*f);}" }), SHARDS), flying = []; shards.count = 0; shards.frustumCulled = false; shards.renderOrder = 7; scene.add(shards);
  const mark = (at, n, big, pane = "", luck = Math.random(), soot = false) => { const glass = Boolean(pane); kept[next] = pane; at3.set(at[0] + n[0] * 0.012, at[1] + n[1] * 0.012, at[2] + n[2] * 0.012); q.setFromUnitVectors(z3, n3.set(...n)); q.multiply(spin.setFromAxisAngle(z3, luck * 6.28)); marks.setMatrixAt(next, put.compose(at3, q, size3.setScalar(big))); dress.setXYZW(next, big, soot ? 2 : glass ? 1 : 0, luck, 0); marks.count = Math.max(marks.count, next + 1); marks.instanceMatrix.needsUpdate = dress.needsUpdate = true; next = (next + 1) % HOLES; };
  let streams = 0; const middleOf = (dome, pane) => { const p = panes[dome], out = [0, 0, 0]; for (let v = 0; v < 3; v += 1) for (let k = 0; k < 3; k += 1) out[k] += whole[pane * 9 + v * 3 + k] / 3; return [out[0] + p.x, out[1], out[2] + p.z]; };
  return {
    mark, /** The soot a burst leaves on a wall or the ground. */ soot(at, n, big) { mark(at, n, big, "", Math.random(), true); },
    /** The first glass a shot meets nearer than `most`: { far, dome, pane, at, n } or null. `past`: panes it has gone through already. */
    meets(from, way, most, past = []) {
      let best = null;
      panes.forEach((dome, d) => {
        // (Only domes the shot comes near to at all.)
        const ox = from[0] - dome.x, oz = from[2] - dome.z, l2 = way[0] ** 2 + way[2] ** 2, t0 = l2 > 1e-9 ? Math.max(0, -(ox * way[0] + oz * way[2]) / l2) : 0; if (Math.hypot(ox + way[0] * t0, oz + way[2] * t0) > DOME + 1) return;
        const o = [ox, from[1], oz], p = dome.mesh.geometry.attributes.position.array;
        for (let n = 0; n < p.length; n += 9) {
          const a = [p[n], p[n + 1], p[n + 2]], e = [p[n + 3] - a[0], p[n + 4] - a[1], p[n + 5] - a[2]], g = [p[n + 6] - a[0], p[n + 7] - a[1], p[n + 8] - a[2]], h = cross(way, g), det = dot(e, h); if (Math.abs(det) < 1e-9) continue; const s = sub(o, a), u = dot(s, h) / det; if (u < 0 || u > 1) continue; const w = cross(s, e), v = dot(way, w) / det; if (v < 0 || u + v > 1) continue; const far = dot(g, w) / det; if (far < 0.02 || far >= (best?.far ?? most)) continue;
          const pane = n / 9; if (past.some((one) => one.dome === d && one.pane === pane)) continue; const at = [o[0] + way[0] * far, o[1] + way[1] * far, o[2] + way[2] * far]; if (open(dome, ...at)) continue; const m = cross(e, g), l = Math.hypot(...m), sign = dot(m, way) > 0 ? -1 : 1; best = { far, dome: d, pane, at: [at[0] + dome.x, at[1], at[2] + dome.z], n: m.map((k) => (k / l) * sign) };
        }
      });
      return best;
    },
    /** Every pane whose middle is within `wide` of a point: [{ dome, pane, at, n, away }]. */
    near(point, wide) {
      const out = []; panes.forEach((one, d) => { if (Math.hypot(point[0] - one.x, point[2] - one.z) > DOME + 6 + wide) return; for (let pane = 0; pane * 9 < whole.length; pane += 1) { const at = middleOf(d, pane), away = Math.hypot(...at.map((v, k) => v - point[k])); if (away > wide || open(one, at[0] - one.x, at[1], at[2] - one.z)) continue; const n = [at[0] - one.x, at[1], at[2] - one.z].map((v) => -v), l = Math.hypot(...n); out.push({ dome: d, pane, at, n: n.map((v) => v / l), away }); } }); return out;
    },
    /** Something went through it. Gives what leak.js says: "hole" or "burst". */
    struck({ dome, pane, at, n }, harm) {
      const what = air.hit(dome, pane, harm, middleOf(dome, pane)); if (what === "hole") mark(at, n, 0.34 + Math.min(1.1, harm / 90), `${dome}/${pane}`); if (what !== "burst") return what;
      const { mesh } = panes[dome], p = mesh.geometry.attributes.position; for (let k = 0; k < 9; k += 1) p.array[pane * 9 + k] = 0; p.needsUpdate = true; kept.forEach((one, k) => { if (one === `${dome}/${pane}`) { kept[k] = ""; marks.setMatrixAt(k, put.makeScale(0, 0, 0)); } }); marks.instanceMatrix.needsUpdate = true;
      const mid = middleOf(dome, pane), out = [mid[0] - panes[dome].x, mid[1] * 0.8, mid[2] - panes[dome].z], l = Math.hypot(...out), v = [0, 1, 2].map((c) => [0, 1, 2].map((k) => whole[pane * 9 + c * 3 + k] + (k === 0 ? panes[dome].x : k === 2 ? panes[dome].z : 0)));
      for (let k = 0; k < 70; k += 1) { let a = Math.random(), c = Math.random(); if (a + c > 1) { a = 1 - a; c = 1 - c; } const at_ = [0, 1, 2].map((i) => v[0][i] + (v[1][i] - v[0][i]) * a + (v[2][i] - v[0][i]) * c), go = 2 + Math.random() * 9; if (flying.length >= SHARDS) flying.shift(); flying.push({ at: at_, v: out.map((x, i) => (x / l) * go + (Math.random() - 0.5) * 2.4 + (i === 1 ? 1 : 0)), size: 0.08 + Math.random() ** 2 * 0.7, a: Math.random() * 6, spin: 2 + Math.random() * 9, axis: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5], life: 9 }); }
      return what;
    },
    /** One moment: air streams out as white mist, splinters fall, shutters rise. `me`: { x, z }. */
    step(dt, me) {
      streams += dt; const often = streams > 0.03; if (often) streams = 0;
      air.domes.forEach((one, d) => { if (!often || one.air < 0.02) return; for (const { at } of one.open) { const out = [at[0] - one.x, at[1] * 0.6, at[2] - one.z], l = Math.hypot(...out), to = out.map((v) => v / l); if (Math.hypot(at[0] - me.x, at[2] - me.z) > 140) continue; for (let k = 0; k < 2; k += 1) sparks.mist([0, 1, 2].map((i) => at[i] - to[i] * (1 + Math.random() * 7) + (Math.random() - 0.5) * (2 + 3 * Math.random())), to.map((v) => v * (9 + 14 * Math.random()) * (0.3 + one.air)), 1.1 + Math.random(), 0.9, 4.5, 0.15 * one.air); }
        // (The air under the dome clouds over as it thins.)
        const [px, pz] = [me.x + (Math.random() - 0.5) * 50, me.z + (Math.random() - 0.5) * 50]; if (one.open.length && one.air > 0.12 && Math.hypot(px - one.x, pz - one.z) < DOME - 6) sparks.mist([px, 1 + Math.random() * 9, pz], [0, 0.2, 0], 2.6, 3, 5, 0.05 * Math.min(1, (1 - one.air) * 4)); });
      air.ways.forEach((way, n) => { const mesh = shutters[n]; mesh.position.y = way.shut ? Math.min(0, mesh.position.y + dt * 2.6) : -4; mesh.visible = way.shut; });
      while (flying.length && flying[0].life <= 0) flying.shift(); shards.count = flying.length; flying.forEach((one, n) => { one.life -= dt; if (!one.still) { one.v[1] -= 3.7 * dt; for (let k = 0; k < 3; k += 1) one.at[k] += one.v[k] * dt; one.a += one.spin * dt; if (one.at[1] < 0.02) { one.at[1] = 0.02; one.still = true; one.axis = [1, 0, 0]; one.a = Math.PI / 2; } } q.setFromAxisAngle(n3.set(...one.axis).normalize(), one.a); shards.setMatrixAt(n, put.compose(at3.set(...one.at), q, size3.setScalar(one.size))); }); shards.instanceMatrix.needsUpdate = true;
    },
    clear() { panes.forEach(({ mesh }) => { mesh.geometry.attributes.position.array.set(whole); mesh.geometry.attributes.position.needsUpdate = true; }); kept.length = 0; next = 0; marks.count = 0; flying.length = 0; air.clear(); },
    dispose() { for (const { mesh } of panes) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.dispose(); } if (old) old.visible = true; for (const one of [marks, shards, ...shutters]) one.removeFromParent(); for (const one of [marks.geometry, marks.material, bit, shards.material, plate, stuff]) one.dispose(); marks.dispose(); shards.dispose(); },
  };
};
