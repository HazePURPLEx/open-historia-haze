// THE COVERS: a duvet laid over whoever is in the bed. Real cloth: it falls, lies over them and over the edge of the bed, and goes with them as they breathe
// and turn. Everything of them below its top edge stays under it.
// Its top edge is held where it was pulled up to (`edge`), as if tucked round them: it rises and falls there, but doesn't slide down.
//   (into: a Matrix4 from the room to the bed's own place, if it has been moved; heads: they lie over heads too, once they are pulled up that far; arms: never under an arm that
//   stands out, always over it, hand and all; over: metres: what is no further than this through them is not seen, a finger or a strap, which they know nothing of.)
//   const covers = createCovers({ people: [him, her], bed: { x, z, half, foot, top }, edge, map }) ; scene.add(covers.mesh) ; covers.settle() ; covers.update(dt)
import * as THREE from "three";
const NX = 76, NZ = 52, STEP = 1 / 60, THICK = .024;
// The bones it lies on, thickest first: [bone, how much thicker than the bone's own radius].
const BONES = ["root", "spine05", "spine04", "spine03", "spine02", "spine01", ...["L", "R"].flatMap((s) => [`upperleg01.${s}`, `upperleg02.${s}`, `lowerleg01.${s}`, `lowerleg02.${s}`, `foot.${s}`, `shoulder01.${s}`, `upperarm01.${s}`, `upperarm02.${s}`, `lowerarm01.${s}`, `lowerarm02.${s}`])];
export const createCovers = ({ people, bed, edge, wide = 2.9, long = 1.95, colour = "#7d8a78", turned = "#e6dfd2", normalMap = null, into = null, heads = false, arms = false, over = 0 }) => {
  const n = NX * NZ, P = new Float32Array(n * 3), Q = new Float32Array(n * 3), dx = wide / (NX - 1), dz = long / (NZ - 1), at = (i, j) => j * NX + i;
  const lay = () => { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = at(i, j) * 3; P[k] = bed.x + (-wide / 2 + i * dx) * .84; P[k + 1] = 1.32 + .022 * Math.sin(i * .62 + 1.3 * Math.sin(j * .11)) + .014 * Math.sin(j * .34 - i * .31) + .008 * Math.sin(i * 1.37 + j * .5); P[k + 2] = edge + j * dz; } Q.set(P); };
  // Threads: along, across, both slants, and two apart so that it folds softly, not sharply.
  const A = [], B = [], L = [], K = [], tie = (a, b, l, k) => { A.push(a); B.push(b); L.push(l); K.push(k); }, d = Math.hypot(dx, dz);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { if (i + 1 < NX) tie(at(i, j), at(i + 1, j), dx, 1); if (j + 1 < NZ) tie(at(i, j), at(i, j + 1), dz, 1); if (i + 1 < NX && j + 1 < NZ) { tie(at(i, j), at(i + 1, j + 1), d, .35); tie(at(i + 1, j), at(i, j + 1), d, .35); } if (i + 3 < NX) tie(at(i, j), at(i + 3, j), dx * 3, .035); if (j + 3 < NZ) tie(at(i, j), at(i, j + 3), dz * 3, .035); }
  const ca = Uint16Array.from(A), cb = Uint16Array.from(B), cl = Float32Array.from(L), ck = Float32Array.from(K), m = ca.length;
  const caps = people.flatMap((p) => (heads ? [...BONES, "neck02", "head"] : BONES).filter((b) => p.bones[b] && p.rest[b]).map((b) => ({ p, b, a: new THREE.Vector3(), e: new THREE.Vector3(), r: 0 }))), thin = caps.filter((c) => /arm/.test(c.b)), v = new THREE.Vector3();
  const where = () => { for (const c of caps) { const r = c.p.rest[c.b], o = c.p.bones[c.b]; c.a.setFromMatrixPosition(o.matrixWorld); c.e.copy(v.set(r.tail[0] - r.head[0], r.tail[1] - r.head[1], r.tail[2] - r.head[2]).multiplyScalar(/foot/.test(c.b) ? 1.5 : arms && /lowerarm02/.test(c.b) ? 1.7 : 1).applyMatrix4(o.matrixWorld)); if (into) { c.a.applyMatrix4(into); c.e.applyMatrix4(into); } c.lo ||= new Float32Array(6); c.r = (c.p.radii[c.b] || .05) * (/spine|root/.test(c.b) ? 1 : /foot/.test(c.b) ? 2 : 1.12) + THICK; for (let i = 0; i < 3; i++) { const a = c.a.getComponent(i), e = c.e.getComponent(i); c.lo[i] = Math.min(a, e) - c.r; c.lo[i + 3] = Math.max(a, e) + c.r; } } };
  const step = (calm, times = 14) => {
    const g = -9.8 * STEP * STEP * .8, keep = calm;
    for (let k = 0; k < n * 3; k += 3) { for (let c = 0; c < 3; c++) { const now = P[k + c]; let by = (now - Q[k + c]) * keep; if (by > .03) by = .03; else if (by < -.03) by = -.03; Q[k + c] = now; P[k + c] = now + by + (c === 1 ? g : 0); } }
    for (let t = 0; t < times; t++) { for (let c = 0; c < m; c++) { const a = ca[c] * 3, b = cb[c] * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (l - cl[c]) / l * .5 * ck[c]; P[a] += x * f; P[a + 1] += y * f; P[a + 2] += z * f; P[b] -= x * f; P[b + 1] -= y * f; P[b + 2] -= z * f; } for (let i = 0; i < NX * 2; i++) { const k = i * 3, z = edge + (i < NX ? 0 : dz * .96); P[k + 2] += (z - P[k + 2]) * .6; const x = bed.x + (i % NX - (NX - 1) / 2) * dx * .82; P[k] += (x - P[k]) * .02; } if (t === times - 1 || (times > 8 && t % 4 === 3) || t === times >> 1) push(); }
  };
  const hold = (k, much) => { Q[k] += (P[k] - Q[k]) * much; Q[k + 1] += (P[k + 1] - Q[k + 1]) * much; Q[k + 2] += (P[k + 2] - Q[k + 2]) * much; };   // (it grips what it lies on)
  const push = () => {
    const x0 = bed.x - bed.half, x1 = bed.x + bed.half, z1 = bed.foot, low = bed.top + THICK;
    // (Cloth that is let fall on somebody is never under their arm.)
    if (arms) for (const c of thin) { const ax = c.a.x, az = c.a.z, ex = c.e.x - ax, ez = c.e.z - az, ll = ex * ex + ez * ez || 1e-9, o = c.lo; for (let k = 0; k < n * 3; k += 3) { if (P[k] < o[0] || P[k] > o[3] || P[k + 2] < o[2] || P[k + 2] > o[5]) continue; const px = P[k] - ax, pz = P[k + 2] - az; let t = (px * ex + pz * ez) / ll; t = t < 0 ? 0 : t > 1 ? 1 : t; const h2 = (px - ex * t) ** 2 + (pz - ez * t) ** 2; if (h2 >= c.r * c.r) continue; const y = c.a.y + (c.e.y - c.a.y) * t + Math.sqrt(c.r * c.r - h2), up = y - P[k + 1]; if (up > 0) { P[k + 1] += up < .06 ? up : .06; hold(k, .5); } } }
    for (let k = 0; k < n * 3; k += 3) {
      for (const c of caps) { const o = c.lo; if (P[k] < o[0] || P[k] > o[3] || P[k + 1] < o[1] || P[k + 1] > o[4] || P[k + 2] < o[2] || P[k + 2] > o[5]) continue; const ax = c.a.x, ay = c.a.y, az = c.a.z, ex = c.e.x - ax, ey = c.e.y - ay, ez = c.e.z - az, px = P[k] - ax, py = P[k + 1] - ay, pz = P[k + 2] - az, ll = ex * ex + ey * ey + ez * ez; let t = ll > 0 ? (px * ex + py * ey + pz * ez) / ll : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = px - ex * t, qy = py - ey * t, qz = pz - ez * t, dd = qx * qx + qy * qy + qz * qz; if (dd < c.r * c.r) { const l = Math.sqrt(dd) || 1e-6, f = (c.r - l) / l; P[k] += qx * f; P[k + 1] += qy * f; P[k + 2] += qz * f; hold(k, .55); } }
      const x = P[k], y = P[k + 1], z = P[k + 2], top = low + (z > -1 ? Math.min(1, (z + 1) * 5) * (bed.throw || 0) : 0); if (x > x0 && x < x1 && z < z1 && y < top) { const up = top - y, l = x - x0, r = x1 - x, f = z1 - z, s = Math.min(l, r, f); if (up <= s + .02) P[k + 1] = top; else if (s === f) P[k + 2] = z1; else P[k] = s === l ? x0 : x1; hold(k, .8); } if (P[k + 1] < .02) { P[k + 1] = .02; hold(k, .9); }
    }
  };
  // Drawn twice as fine as it is worked out, with a rolled hem all round, so that it looks filled.
  const F = 2, W = (NX - 1) * F + 1, H = (NZ - 1) * F + 1, N = W * H, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), ix = [], geo = new THREE.BufferGeometry();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { uv[(j * W + i) * 2] = i / (W - 1) * wide * 5; uv[(j * W + i) * 2 + 1] = j / (H - 1) * long * 5; if (i + 1 < W && j + 1 < H) { const a = j * W + i; ix.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); } }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(ix), 1));
  const curve = (p0, p1, p2, p3) => (-p0 + 9 * p1 + 9 * p2 - p3) / 16, cl_ = (x, hi) => (x < 0 ? 0 : x > hi ? hi : x);
  const draw = () => {
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const s = at(i, j) * 3, o = (j * F * W + i * F) * 3; pos[o] = P[s]; pos[o + 1] = P[s + 1]; pos[o + 2] = P[s + 2]; }
    for (let j = 0; j < H; j += 2) for (let i = 1; i < W; i += 2) for (let c = 0; c < 3; c++) { const q = (e) => pos[(j * W + cl_(e, W - 1)) * 3 + c]; pos[(j * W + i) * 3 + c] = curve(q(i - 3), q(i - 1), q(i + 1), q(i + 3)); }
    for (let j = 1; j < H; j += 2) for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) { const q = (e) => pos[(cl_(e, H - 1) * W + i) * 3 + c]; pos[(j * W + i) * 3 + c] = curve(q(j - 3), q(j - 1), q(j + 1), q(j + 3)); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); const nor = geo.attributes.normal.array; for (let j = 0; j <= BAND; j++) { const f = .011 * Math.sqrt(Math.max(0, 1 - ((j - BAND / 2) / (BAND / 2 + .4)) ** 8)); for (let i = 0; i < W; i++) { const o = (j * W + i) * 3; pos[o] += nor[o] * f; pos[o + 1] += nor[o + 1] * f; pos[o + 2] += nor[o + 2] * f; } } geo.computeVertexNormals(); geo.attributes.normal.needsUpdate = true; geo.boundingSphere = null;
  };
  // The top of it is turned down: a band of the lighter side, a little thicker.
  const col = new Float32Array(N * 3), one = new THREE.Color(colour), two = new THREE.Color(turned), BAND = 9; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) (j <= BAND ? two : one).toArray(col, (j * W + i) * 3); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, side: THREE.DoubleSide, normalMap, normalScale: new THREE.Vector2(.6, .6) }), mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  // Told to be nearer than they are, and only where it is asked which of two things is in front: nothing moves, and what comes a little way through is under them.
  if (over) mat.onBeforeCompile = (shader) => { shader.uniforms.over = { value: over }; shader.vertexShader = `uniform float over;\n${shader.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n  vec4 nearer = projectionMatrix * vec4(mvPosition.xyz * max(.05, 1. - over / length(mvPosition.xyz)), 1.); gl_Position.z = nearer.z / nearer.w * gl_Position.w;")}`; };
  let owed = 0;
  return {
    mesh, points: P, drawn: false, lay, pull(to) { edge = to; },
    // One step of it, and showing where it has got to: for whoever lays it a little at a time.
    step(calm = .8, times = 14) { where(); step(calm, times); }, show() { draw(); this.drawn = true; },
    // How far any of them has moved since this was last asked: [anything, their middles].
    moved() { where(); let far = 0, mid = 0; for (const c of caps) { if (!c.was) c.was = [c.a.clone(), c.e.clone()]; else { const d = Math.max(c.was[0].distanceToSquared(c.a), c.was[1].distanceToSquared(c.e)); if (d > far) far = d; if (d > mid && /spine|root/.test(c.b)) mid = d; c.was[0].copy(c.a); c.was[1].copy(c.e); } } return [Math.sqrt(far), Math.sqrt(mid)]; },
    settle(times = 260) { lay(); where(); for (let i = 0; i < times; i++) step(i < times * .7 ? .97 : .85); draw(); },
    update(dt) { owed += dt; if (owed < STEP * 1.9) return false; owed = 0; where(); step(.80, 8); draw(); return true; },   // (thirty times a second: they move slowly)
    dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
};
