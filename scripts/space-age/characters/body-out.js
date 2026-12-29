// One of the scene maker's own people, dressed and standing, as plain points, faces, colours' places and pictures: what a bust gets its legs, arms and hands from. Used by body-out.mjs. ?ask={who, shape, head, wear, pose, rest}
import * as THREE from "three";
import { createStage } from "/src/SceneMaker/js/stage/stage.js";
import { loadPeople } from "/src/SceneMaker/js/people/people.js";
import { createMover } from "/src/SceneMaker/js/move/move.js";
const base = "/public/scene-maker/assets/", it = JSON.parse(new URLSearchParams(location.search).get("ask")), NONE = { onepiece: "none", under: "none", top: "none", bottom: "none", over: "none", shoes: "none", earrings: "none", necklace: "none" };
const pictureOf = (t) => {
  if (!t?.image) return null; const { image } = t, c = document.createElement("canvas"); c.width = image.width; c.height = image.height; const x = c.getContext("2d");
  if (image.data) x.putImageData(new ImageData(new Uint8ClampedArray(image.data.buffer, image.data.byteOffset, image.width * image.height * 4), image.width, image.height), 0, 0); else x.drawImage(image, 0, 0); return { flip: t.flipY, url: c.toDataURL("image/png") };
};
// (Bent the way the game's own drawing bends them, seven parts in ten as dual quaternions.)
const bend = (g, M) => {
  const P = g.attributes.position, I = g.attributes.skinIndex, S = g.attributes.skinWeight, pos = [], from = new THREE.Vector3(), v = new THREE.Vector3(), qa = [0, 0, 0, 1];
  for (let n = 0; n < P.count; n += 1) {
    from.fromBufferAttribute(P, n); let lx = 0, ly = 0, lz = 0, all = 0; const R = [0, 0, 0, 0], D = [0, 0, 0, 0];
    for (let k = 0; k < 4; k += 1) {
      const w = S.getComponent(n, k); if (!w) continue; const b = I.getComponent(n, k) * 16, { x, y, z } = from; all += w; lx += w * (M[b] * x + M[b + 4] * y + M[b + 8] * z + M[b + 12]); ly += w * (M[b + 1] * x + M[b + 5] * y + M[b + 9] * z + M[b + 13]); lz += w * (M[b + 2] * x + M[b + 6] * y + M[b + 10] * z + M[b + 14]);
      let q = [M[b + 3], M[b + 7], M[b + 11], M[b + 15]]; if (all === w) qa.splice(0, 4, ...q); else if (q[0] * qa[0] + q[1] * qa[1] + q[2] * qa[2] + q[3] * qa[3] < 0) q = q.map((c) => -c);
      const t = [M[b + 12], M[b + 13], M[b + 14]], d = [0.5 * (q[3] * t[0] + t[1] * q[2] - t[2] * q[1]), 0.5 * (q[3] * t[1] + t[2] * q[0] - t[0] * q[2]), 0.5 * (q[3] * t[2] + t[0] * q[1] - t[1] * q[0]), -0.5 * (t[0] * q[0] + t[1] * q[1] + t[2] * q[2])]; for (let c = 0; c < 4; c += 1) { R[c] += w * q[c]; D[c] += w * d[c]; }
    }
    const l = 1 / Math.hypot(...R), r = R.map((c) => c * l), d = D.map((c) => c * l); v.copy(from).applyQuaternion(new THREE.Quaternion(...r)); v.x += 2 * (r[3] * d[0] - d[3] * r[0] + r[1] * d[2] - r[2] * d[1]); v.y += 2 * (r[3] * d[1] - d[3] * r[1] + r[2] * d[0] - r[0] * d[2]); v.z += 2 * (r[3] * d[2] - d[3] * r[2] + r[0] * d[1] - r[1] * d[0]);
    pos.push(lx / all * 0.28 + v.x * 0.72, ly / all * 0.28 + v.y * 0.72, lz / all * 0.28 + v.z * 0.72);
  }
  return pos;
};
const run = async () => {
  const hidden = document.createElement("canvas"); hidden.style.cssText = "width:64px;height:64px"; document.body.append(hidden); const stage = await createStage(hidden, { base, quality: "high" }), cast = await loadPeople({ base, light: false }); stage.setPlace("plain"); const p = cast.create(it.who), other = it.who === "her" ? "him" : "her", o = cast.create(other); await p.settled; await o.settled;
  const m = createMover({ ground: stage.ground, places: () => stage.places }); m.attach(it.who, p); m.attach(other, o); m.absent(other, true); p.setShape(it.shape); await p.setLook({ head: it.head, hair: "none", wear: { ...NONE, ...it.wear } }); await p.settled; m.ready("stand", it.who); for (const [part, key, value] of it.pose || []) m.set(it.who, part, key, value);
  for (let n = 0; n < 40; n += 1) m.update?.(1 / 30); p.root.updateMatrixWorld(true); p.update?.(0); p.skeleton.update(); const M = p.skeleton.boneMatrices, out = { pieces: {}, bones: {} };
  // (`rest`: as they were built, straight and even on both sides, with how much each bone pulls each point.)
  const plain = (g) => ({ pos: [...g.attributes.position.array], bone: [...g.attributes.skinIndex.array], pull: [...g.attributes.skinWeight.array] }), names = p.skeleton.bones.map((b) => Object.keys(p.bones).find((k) => p.bones[k] === b) || b.name); out.names = names;
  const put = (name, mesh, index) => { const g = mesh.geometry, mat = [mesh.material].flat()[0]; out.pieces[name] = { ...(it.rest ? plain(g) : { pos: bend(g, M) }), uv: g.attributes.uv ? [...g.attributes.uv.array] : null, ix: [...(index || g.index.array)], map: pictureOf(mat.map), normal: pictureOf(mat.normalMap), attributes: Object.keys(g.attributes) }; };
  put("body", p.body, p.figure.data.bodyI); for (const [slot, w] of Object.entries(p.worn)) if (w?.mesh) put(slot, w.mesh);
  for (const [k, b] of Object.entries(p.bones)) { const e = (it.rest ? p.skeleton.boneInverses[p.skeleton.bones.indexOf(b)].clone().invert() : b.matrixWorld).elements; out.bones[k] = [e[12], e[13], e[14]]; } return out;
};
run().then((o) => { window.out = o; window.ready = true; }).catch((e) => { console.error(e.stack); window.ready = true; });
