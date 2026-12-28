/*! Open Historia — his ship as it stands on the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In space a ship lights itself (fly/ships.js). Down here it stands in the light of the place, throws a shadow and has the sky on its glass: the same shapes, in three.js's own
// material, with three legs that come out of it. Measured in lengths of ships.js; whoever holds it makes it larger (way.js FOOT).
import { Box3, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Raycaster, Vector3 } from "three";

const UP = new Vector3(0, 1, 0), LEGS = [[0, -0.3], [-0.128, 0.2], [0.128, 0.2]], OVER_GROUND = 0.28, GLOW = 0.08; // (`legs` of a ship: where its own come out, in parts of its length, if not there. `over`: how far its lowest part is over the ground, if not OVER_GROUND: fins that hang down would have it on stilts. `stout`: how thick its legs are.)

/** `make`: what fly/scene.js craftOf has. Gives { group, stand (how high its middle is over the ground), legs(0 to 1), feet: [[x, z]], hull (its solid shapes), long, half, dispose }. */
export const createStanding = (make) => {
  const made = make(), group = new Group(), hull = [], stuff = new Map(), box = new Box3(); made.set({ burn: 0, sun: UP, eye: UP, earth: UP.clone().negate(), seconds: 0 });
  made.group.traverse((mesh) => {
    if (!mesh.isMesh) return; if (mesh.userData.stands) { const its = mesh.userData.stands(); stuff.set(mesh.uuid, its); mesh.userData.was = mesh.material; mesh.material = its; mesh.castShadow = !its.transparent; mesh.receiveShadow = true; mesh.frustumCulled = false; hull.push(mesh); return; } const own = mesh.material?.uniforms; if (!own?.paint) { mesh.visible = false; return; }
    const paint = own.paint.value, how = own.how.value, key = [...paint.toArray(), how.x, how.y].join(); if (!stuff.has(key)) stuff.set(key, new MeshStandardMaterial({ color: new Color().setRGB(...paint.toArray()), roughness: Math.max(0.32, how.x), metalness: how.y * 0.8 }));
    mesh.userData.was = mesh.material; mesh.material = stuff.get(key); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; hull.push(mesh);
  });
  made.group.updateMatrixWorld(true); for (const mesh of hull) if (!mesh.isInstancedMesh) box.expandByObject(mesh);
  const stand = -box.min.y + (made.over ?? OVER_GROUND), ray = new Raycaster(), steel = new MeshStandardMaterial({ color: "#5c6066", roughness: 0.4, metalness: 0.7 }), stout = made.stout || 1, legs = [], solid = hull.filter((mesh) => !mesh.isInstancedMesh); group.add(made.group);
  for (const [a, b] of made.legs || LEGS) {
    // (Under its body, not under the thin end of a wing: from there it is moved in until there is something over it that is thick enough.)
    const z = b * made.long, under = (x) => { ray.set(new Vector3(x, -9, z), UP); return ray.intersectObjects(solid, false); }, thick = (rows) => rows.length > 1 && rows.at(-1).point.y - rows[0].point.y > 0.1; let x = a * made.long, over = under(x); for (let n = 0; n < 6 && !thick(over); n += 1) { x *= 0.85; over = under(x); }
    const met = over[0], top = (met ? met.point.y : 0) + 0.05, high = top + stand, leg = new Group();
    const bar = new Mesh(new CylinderGeometry(0.013 * stout, 0.017 * stout, high, 12), steel), foot = new Mesh(new CylinderGeometry(0.05 * stout, 0.06 * stout, 0.018 * stout, 18), steel); bar.position.y = -high / 2; foot.position.y = -high + 0.009 * stout; bar.castShadow = foot.castShadow = true; leg.position.set(x, top, z); leg.add(bar, foot); leg.visible = false; group.add(leg); legs.push(leg);
  }
  return {
    group, stand, hull, long: made.long, half: Math.max(box.max.x, -box.min.x), feet: legs.map((leg) => [leg.position.x, leg.position.z]),
    /** By night its own lamps lie on its plates: `much`, 0 to 1. */
    night(much) { for (const [key, one] of stuff) if (key.includes(",")) one.emissive.copy(one.color).multiplyScalar(GLOW * much); },
    legs(out) { for (const leg of legs) { leg.visible = out > 0.01; leg.scale.y = Math.max(0.01, out); } },
    dispose() { for (const mesh of hull) mesh.material = mesh.userData.was; for (const leg of legs) for (const mesh of leg.children) mesh.geometry.dispose(); for (const one of stuff.values()) one.dispose(); steel.dispose(); made.dispose(); group.removeFromParent(); },
  };
};
