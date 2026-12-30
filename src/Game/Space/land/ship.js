/*! Open Historia — his ship as it stands on the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In space a ship lights itself (fly/ships.js). Down here it stands in the light of the place, throws a shadow and has the sky on its glass: the same shapes, in three.js's own
// material, with three legs that come out of it. Measured in lengths of ships.js; whoever holds it makes it larger (way.js FOOT).
import { BackSide, Box3, BoxGeometry, Color, CylinderGeometry, FrontSide, Group, Mesh, MeshStandardMaterial, Ray, Vector3 } from "three";

// One leg, `high` from the hull to the ground: a thick sleeve with a bright rod sliding in it, a joint, a brace back up to the hull (`way`: along the ship), and a broad foot on a hinge.
const part = (shape, stuff, [x, y, z] = [0, 0, 0], turn = [0, 0, 0]) => { const mesh = new Mesh(shape, stuff); mesh.position.set(x, y, z); mesh.rotation.set(...turn); mesh.castShadow = mesh.receiveShadow = true; return mesh; };
const strut = (high, way, { steel, bright }) => {
  const knee = -high + 0.13, sleeve = Math.max(0.05, high - 0.16), round = (r0, r1, long, n = 20) => new CylinderGeometry(r0, r1, long, n), far = 0.2, up = Math.max(0.04, -knee - 0.09), long = Math.hypot(far, up), lean = Math.atan2(far, up) * way, across = [0, 0, Math.PI / 2];
  return [
    part(round(0.031, 0.027, sleeve), steel, [0, -sleeve / 2, 0]), part(round(0.036, 0.036, 0.022), steel, [0, -sleeve + 0.011, 0]), part(round(0.017, 0.017, high - 0.03, 16), bright, [0, -high / 2, 0]),
    part(round(0.012, 0.012, long, 12), steel, [0, knee + 0.09 + up / 2, (far / 2) * way], [lean, 0, 0]), part(round(0.02, 0.02, 0.075, 14), steel, [0, knee + 0.09, 0], across),
    part(round(0.019, 0.019, 0.085, 16), steel, [0, -high + 0.05, 0], across), ...[-1, 1].map((s) => part(new BoxGeometry(0.014, 0.05, 0.05), steel, [s * 0.036, -high + 0.04, 0])),
    part(round(0.074, 0.098, 0.022, 28), steel, [0, -high + 0.022, 0]), part(round(0.098, 0.098, 0.011, 28), bright, [0, -high + 0.0055, 0]),
  ];
};
const UP = new Vector3(0, 1, 0), LEGS = [[0, -0.3], [-0.128, 0.2], [0.128, 0.2]], OVER_GROUND = 0.28, GLOW = 0.08; // (`legs` of a ship: where its own come out, in parts of its length, if not there. `over`: how far its lowest part is over the ground, if not OVER_GROUND: fins that hang down would have it on stilts.)

// What a line straight up from (x, z) meets of a ship: how high each face lies that looks its way, the lowest first. (Its plan is laid once, so that only the few faces over that spot are asked: it has a great many.)
const planOf = (solid) => solid.map((mesh) => {
  const { index, attributes: { position }, drawRange } = mesh.geometry, e = mesh.matrixWorld.elements, flat = new Float64Array(position.count * 2), back = mesh.matrixWorld.clone().invert();
  for (let n = 0; n < position.count; n += 1) { const x = position.getX(n), y = position.getY(n), z = position.getZ(n); flat[n * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; flat[n * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
  const many = index ? index.count : position.count; return { mesh, flat, back, position, at: index?.array || null, from: Math.max(0, drawRange.start), to: Math.min(many, drawRange.start + drawRange.count), side: mesh.material.side };
});
const metOver = (plan, x, z) => {
  const rows = [], near = 1e-5, ray = new Ray(), [a, b, c, p] = [0, 1, 2, 3].map(() => new Vector3());
  for (const { mesh, flat, back, position, at, from, to, side } of plan) {
    ray.set(new Vector3(x, -9, z), UP).applyMatrix4(back);
    for (let n = from; n + 2 < to; n += 3) {
      const i = at ? at[n] : n, j = at ? at[n + 1] : n + 1, k = at ? at[n + 2] : n + 2, ax = flat[i * 2] - x, bx = flat[j * 2] - x, cx = flat[k * 2] - x; if ((ax > near && bx > near && cx > near) || (ax < -near && bx < -near && cx < -near)) continue;
      const az = flat[i * 2 + 1] - z, bz = flat[j * 2 + 1] - z, cz = flat[k * 2 + 1] - z; if ((az > near && bz > near && cz > near) || (az < -near && bz < -near && cz < -near)) continue;
      a.fromBufferAttribute(position, i); b.fromBufferAttribute(position, j); c.fromBufferAttribute(position, k); if (side === BackSide ? ray.intersectTriangle(c, b, a, true, p) : ray.intersectTriangle(a, b, c, side === FrontSide, p)) rows.push(p.applyMatrix4(mesh.matrixWorld).y);
    }
  }
  return rows.sort((one, other) => one - other);
};
/** `make`: what fly/scene.js craftOf has. Gives { group, stand (how high its middle is over the ground), legs(0 to 1), feet: [[x, z]], hull (its solid shapes), long, half, dispose }. */
export const createStanding = (make) => {
  const made = make(), group = new Group(), hull = [], stuff = new Map(), box = new Box3(); made.set({ burn: 0, sun: UP, eye: UP, earth: UP.clone().negate(), seconds: 0 });
  made.group.traverse((mesh) => {
    if (!mesh.isMesh) return; if (mesh.userData.stands) { const its = mesh.userData.stands(); stuff.set(mesh.uuid, its); mesh.userData.was = mesh.material; mesh.material = its; mesh.castShadow = !its.transparent; mesh.receiveShadow = true; mesh.frustumCulled = false; hull.push(mesh); return; } const own = mesh.material?.uniforms; if (!own?.paint) { mesh.visible = false; return; }
    const paint = own.paint.value, how = own.how.value, key = [...paint.toArray(), how.x, how.y].join(); if (!stuff.has(key)) stuff.set(key, new MeshStandardMaterial({ color: new Color().setRGB(...paint.toArray()), roughness: Math.max(0.32, how.x), metalness: how.y * 0.8 }));
    mesh.userData.was = mesh.material; mesh.material = stuff.get(key); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; hull.push(mesh);
  });
  made.group.updateMatrixWorld(true); for (const mesh of hull) if (!mesh.isInstancedMesh) box.expandByObject(mesh);
  const stand = -box.min.y + (made.over ?? OVER_GROUND), steel = new MeshStandardMaterial({ color: "#6a6f75", roughness: 0.45, metalness: 0.45 }), bright = new MeshStandardMaterial({ color: "#c3c8cc", roughness: 0.25, metalness: 0.8 }), legs = [], solid = hull.filter((mesh) => !mesh.isInstancedMesh); let plan = null; group.add(made.group);
  for (const [a, b] of made.legs || LEGS) {
    // (Under its body, not under the thin end of a wing: from there it is moved in until there is something over it that is thick enough.)
    const z = b * made.long, under = (x) => metOver(plan ||= planOf(solid), x, z), thick = (rows) => rows.length > 1 && rows.at(-1) - rows[0] > 0.1; let x = a * made.long, over = under(x); for (let n = 0; n < 6 && !thick(over); n += 1) { x *= 0.85; over = under(x); }
    const top = (over[0] ?? 0) + 0.05, high = top + stand, leg = new Group();
    leg.position.set(x, top, z); leg.add(...strut(high, b < 0 ? 1 : -1, { steel, bright })); leg.visible = false; group.add(leg); legs.push(leg);
  }
  return {
    group, stand, hull, long: made.long, half: Math.max(box.max.x, -box.min.x), feet: legs.map((leg) => [leg.position.x, leg.position.z]),
    /** By night its own lamps lie on its plates: `much`, 0 to 1. */
    night(much) { for (const [key, one] of stuff) if (key.includes(",")) one.emissive.copy(one.color).multiplyScalar(GLOW * much); },
    legs(out) { for (const leg of legs) { leg.visible = out > 0.01; leg.scale.y = Math.max(0.01, out); } },
    dispose() { for (const mesh of hull) mesh.material = mesh.userData.was; for (const leg of legs) for (const mesh of leg.children) mesh.geometry.dispose(); for (const one of stuff.values()) one.dispose(); steel.dispose(); bright.dispose(); made.dispose(); group.removeFromParent(); },
  };
};
