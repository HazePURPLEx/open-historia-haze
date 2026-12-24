// The plain name of the part of the outside of somebody that a line into the room meets: "Shoulder", "Knee", "Nape". Clothes are looked past; their underwear
// counts as the skin it lies on. It names what a doctor's chart for a child would name, and nothing more private.
//   skinName(person, ray) -> { name, point } or null      ray: a Raycaster, or { origin, direction }
import { Ray, Vector3 } from "three";

const A = new Vector3(), B = new Vector3(), C = new Vector3(), AT = new Vector3(), side = (b) => (/\.L$/.test(b) ? "L" : "R");
/** Where the line first meets this mesh as it stands now, and the nearest of the three points of that face. */
const meets = (mesh, I, ray) => {
  const g = mesh.geometry.attributes, p = g.position, si = g.skinIndex, sw = g.skinWeight, m = mesh.skeleton.boneMatrices, n = p.count, W = new Float32Array(n * 3); let best = null;
  for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (!w) continue; const o = si.getComponent(i, c) * 16; W[i * 3] += w * (m[o] * x + m[o + 4] * y + m[o + 8] * z + m[o + 12]); W[i * 3 + 1] += w * (m[o + 1] * x + m[o + 5] * y + m[o + 9] * z + m[o + 13]); W[i * 3 + 2] += w * (m[o + 2] * x + m[o + 6] * y + m[o + 10] * z + m[o + 14]); } }
  for (let f = 0; f < I.length; f += 3) { A.fromArray(W, I[f] * 3); B.fromArray(W, I[f + 1] * 3); C.fromArray(W, I[f + 2] * 3); if (!ray.intersectTriangle(A, B, C, true, AT)) continue; const far = AT.distanceTo(ray.origin); if (best && far >= best.far) continue; const d = [A, B, C].map((v) => v.distanceToSquared(AT)), k = d.indexOf(Math.min(...d)); best = { far, v: I[f + k], point: AT.clone(), mesh }; }
  return best;
};
/** The navel: where the middle of the belly goes in the most. Kept until the body is changed. */
const navels = new WeakMap(), navelOf = (person) => {
  const known = navels.get(person); if (known?.version === person.version) return known; const p = person.body.geometry.attributes.position, low = person.rest["upperleg01.L"].head[1] + .06, high = person.rest.spine03.head[1], rows = new Map(); let best = { y: (low + high) / 2, d: 0 };
  for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i); if (x > .03 || y < low || y > high || z < 0) continue; const k = Math.round(y / .006), r = rows.get(k) ?? { mid: 9, near: -9 }; if (x < .006) r.mid = Math.min(r.mid, z); else if (x > .012) r.near = Math.max(r.near, z); rows.set(k, r); }
  for (const [k, r] of rows) if (r.mid < 9 && r.near > -9 && r.near - r.mid > best.d) best = { y: k * .006, d: r.near - r.mid }; best.version = person.version;
  const h = person.head.geometry.attributes.position, eye = person.rest.head.head[1] + person.eyes.left[1]; let far = 0; for (let i = 0; i < h.count; i++) { const x = h.getX(i), y = h.getY(i); if (x > far && Math.abs(y - eye) < .07) { far = x; best.ear = [x, y, h.getZ(i)]; } }   // (nothing of a head stands out as far as the ear)
  navels.set(person, best); return best;
};
export const nameAt = (person, mesh, v) => {
  const g = mesh.geometry.attributes, x = g.position.getX(v), y = g.position.getY(v), z = g.position.getZ(v), nz = g.normal.getZ(v), ny = g.normal.getY(v), rest = person.rest, H = (n) => rest[n].head, names = mesh.skeleton.bones; let b = 0, w = -1; for (let c = 0; c < 4; c++) { const e = g.skinWeight.getComponent(v, c); if (e > w) { w = e; b = g.skinIndex.getComponent(v, c); } } const bone = names[b].name, q = x >= 0 ? "L" : "R", along = (a, e) => { const [p, r] = [H(a), H(e)], d = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; return ((x - p[0]) * d[0] + (y - p[1]) * d[1] + (z - p[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2); };
  const k = H("head")[1] / 1.5, data = person.figure?.data, mark = data?.meta.regions?.[(mesh === person.head ? data.headR : mesh === person.body ? data.bodyR : null)?.[v]];
  if (/^(head|neck|jaw)/.test(bone) || mesh === person.head) {
    if (mark) { const m = mark.split(".")[0]; if (m === "ear") return "Ear"; if (m === "eye") return "Eye"; if (m === "nose") return "Nose"; if (m === "mouth") return "Lips"; }
    const h = H("head"), e = person.eyes.left, eye = h[1] + e[1], lips = h[1] + person.mouth.lips[1], chin = h[1] + person.mouth.chin[1], front = h[2] + e[2]; const back = z < front - .085 * k;
    if (/^neck/.test(bone) || y < chin - .012 * k || (back && y < eye - .055 * k)) return z < H("neck02")[2] - .012 && nz < .35 ? "Nape" : "Neck";
    const ear = navelOf(person).ear; if (ear && Math.abs(x) > ear[0] - .026 * k && Math.abs(y - ear[1]) < .042 * k && Math.abs(z - ear[2]) < .026 * k) return "Ear"; if (y > eye + .085 * k) return "Top of the head"; if (back) return y > eye - .06 * k ? "Back of the head" : "Nape"; if (z < front - .035 * k) return y > eye - .01 ? "Temple" : "Jaw"; const off = Math.abs(Math.abs(x) - Math.abs(e[0]));
    if (y > eye + .031 * k) return "Forehead"; if (y > eye + .015 * k) return off < .024 * k ? "Eyebrow" : "Forehead"; if (Math.abs(y - eye) <= .015 * k && off < .019 * k) return "Eye"; if (Math.abs(x) < .013 * k && y > lips + .012 * k) return "Nose"; if (y < (lips * .35 + chin * .65)) return "Chin"; return Math.abs(y - lips) < .011 * k && Math.abs(x) < .026 * k ? "Lips" : "Cheek";
  }
  if (/^finger/.test(bone)) return /^finger1/.test(bone) ? "Thumb" : /-1/.test(bone) && along(bone, bone.replace("-1", "-2")) < .25 ? "Hand" : "Fingers";
  if (/^wrist/.test(bone)) return along(bone, `finger3-1.${side(bone)}`) < .26 ? "Wrist" : "Hand";
  if (/^lowerarm/.test(bone)) { const t = along(`lowerarm01.${side(bone)}`, `wrist.${side(bone)}`); return t < .13 ? "Elbow" : t > .93 ? "Wrist" : "Forearm"; }
  if (/^(upperarm|shoulder|clavicle)/.test(bone)) { const s = side(bone), t = along(`upperarm01.${s}`, `lowerarm01.${s}`); if (/^upperarm/.test(bone) && t > .90) return "Elbow"; if (ny < -.25 && t < .22) return "Armpit"; if (/^upperarm/.test(bone) ? t > .24 : false) return "Upper arm"; if (/^clavicle/.test(bone) && nz > .3 && y < H(`clavicle.${s}`)[1] - .035) return "Chest"; return z < H(`shoulder01.${s}`)[2] - .05 && y < H(`shoulder01.${s}`)[1] - .03 ? "Back" : "Shoulder"; }
  if (/^toe/.test(bone)) return "Toes"; if (/^foot/.test(bone)) { const a = H(`foot.${side(bone)}`); return y > a[1] - .012 ? "Ankle" : z < a[2] - .012 ? "Heel" : "Foot"; }
  if (/^lowerleg/.test(bone)) { const s = side(bone), t = along(`lowerleg01.${s}`, `foot.${s}`), front = z > H(`lowerleg01.${s}`)[2] + t * (H(`foot.${s}`)[2] - H(`lowerleg01.${s}`)[2]) + .008; return t < .12 ? (front || nz > -.2 ? "Knee" : "Back of the knee") : t > .93 ? "Ankle" : front ? "Shin" : "Calf"; }
  const hip = H(`upperleg01.${q}`); if (/^upperleg/.test(bone)) { const t = along(bone.replace("02", "01"), `lowerleg01.${side(bone)}`); if (t > .90) return nz > -.2 ? "Knee" : "Back of the knee"; if (t < .20) return nz < -.25 ? "Bottom" : "Hip"; return "Thigh"; }
  if (y < hip[1] + .078 * k && nz < -.35 && z < hip[2]) return "Bottom"; const navel = navelOf(person); if (y < Math.min(navel.y - .055 * k, hip[1] + .085 * k)) return "Hip"; if (nz > .15 && Math.hypot(x, y - navel.y) < .019 * k) return "Navel"; const waist = H("spine03")[1], chest = H("spine02")[1];
  if (nz < -.25 || (z < H("spine02")[2] && nz < .25)) return y < H("spine03")[1] ? "Lower back" : "Back"; return y > waist * .3 + chest * .7 ? "Chest" : Math.abs(nz) < .35 ? "Waist" : "Belly";
};
export const skinName = (person, ray) => {
  const r = ray?.ray ?? (ray instanceof Ray ? ray : new Ray(ray.origin, ray.direction)); person.root.updateWorldMatrix(true, true); person.skeleton.update(); const under = person.worn?.under, off = person.off; let best = null;
  for (const [mesh, I] of [[person.body, person.figure?.data?.bodyI], [person.head, person.head.geometry.index.array], [under?.mesh, under?.data.I]]) { if (!mesh || !I) continue; const hit = meets(mesh, off?.body && mesh === person.body ? Array.from(I).filter((_, i) => { const f = i - i % 3; return !off.body[I[f]] && !off.body[I[f + 1]] && !off.body[I[f + 2]]; }) : I, r); if (hit && (!best || hit.far < best.far)) best = hit; }
  return best && { name: nameAt(person, best.mesh, best.v), point: best.point };
};
