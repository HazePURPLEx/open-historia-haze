/*! Open Historia — a list of one shape, many times, drawn at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import * as THREE from "three";

/** `parts`: { name: how many numbers }. A list is begun, filled and ended with every picture. (With none in it there is nothing to send: a row of no length would send all of it.) */
export const listOf = (shape, material, parts, most) => {
  const g = new THREE.InstancedBufferGeometry(); g.index = shape.index; for (const name of Object.keys(shape.attributes)) g.setAttribute(name, shape.attributes[name]);
  const rows = Object.entries(parts).map(([name, size]) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(most * size), size); one.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }), mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false; let used = 0; g.instanceCount = 0;
  return { mesh, begin: () => { used = 0; }, add: (...values) => { if (used >= most) return; rows.forEach((one, n) => one.array.set(values[n], used * one.itemSize)); used += 1; }, end: () => { g.instanceCount = used; for (const one of rows) { one.clearUpdateRanges(); if (!used) continue; one.addUpdateRange(0, used * one.itemSize); one.needsUpdate = true; } }, dispose: () => { g.dispose(); shape.dispose(); material.dispose(); } };
};
