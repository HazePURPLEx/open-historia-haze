/*! Open Historia — the test page for the swamp's animals: one of them before grey © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. beastSheet.mjs opens it.
import { Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from "three";
import { createBody, createKind, FINE } from "../../../src/Game/Space/made/creatures/body.js";
import { BODIES, grownOf } from "../../../src/Game/Space/made/beasts/bodies.js";

const canvas = document.getElementById("c"), renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = 4;
const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.05, 200), sun = new DirectionalLight("#fff2e0", 3.2), sky = new HemisphereLight("#a8c0d8", "#6a5a50", 1.5), ground = new Mesh(new PlaneGeometry(80, 80), new MeshStandardMaterial({ roughness: 1, color: "#2c4a4c" })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.02; scene.add(sun, sun.target, sky, ground); scene.background = new Color("#8f86b8");
const shared = { seconds: { value: 3 }, toSun: { value: new Vector3(0.5, 0.75, 0.45).normalize() }, sunlit: { value: new Vector3(1, 0.95, 0.88) } };
window.sheet = (names, views, { w = 800, h = 600, across = 2, jaw = 0 } = {}) => {
  const out = document.createElement("canvas"), c = out.getContext("2d"), told = []; out.width = w * across; out.height = h * Math.ceil((names.length * views.length) / across); renderer.setSize(w, h, false); camera.aspect = w / h; let cell = 0;
  for (const name of names) { const t0 = performance.now(), made = FINE.map((fine) => grownOf(name, fine)), ms = Math.round(performance.now() - t0), of = createKind({ body: BODIES[name] }, shared, { made }), one = createBody(of); scene.add(one.object);
    for (const v of views) { const { long, high, front, rear } = of.size, mid = (front + rear) / 2; for (let n = 0; n < (v === "walk" ? 47 : 3); n += 1) { one.pose(1 / 30, { speed: v === "walk" ? BODIES[name].pace.walk : 0, turn: 0, floor: () => 0, looks: 0, jaw }); if (v === "walk") one.object.position.z += BODIES[name].pace.walk / 30; } const z0 = one.object.position.z, big = Math.max(high * 1.25, long * 0.72), head = BODIES[name].head.long, at = { side: [big * 2.6, high * 0.7, mid], walk: [big * 2.5, high * 0.8, mid + big * 0.7], front: [big * 1.55, high * 0.95 + 0.15, mid + big * 2.05], back: [big * 1.1, high * 1.5, mid - big * 1.7] }[v]; one.object.updateMatrixWorld(true);
      if (at) { camera.position.set(at[0], at[1], at[2] + z0); camera.lookAt(0, high * 0.47, mid + z0); } else { const p = one.object.getObjectByName("head").getWorldPosition(new Vector3()); camera.position.set(p.x + head * 2.6, p.y + head * 0.7, p.z + head * 3.0); camera.lookAt(p.x, p.y + head * 0.05, p.z + head * 0.3); } camera.updateProjectionMatrix();
      const S = big * 1.3; Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 0.1, far: 60 }); sun.shadow.camera.updateProjectionMatrix(); sun.target.position.set(0, 0, z0 + mid); sun.position.copy(shared.toSun.value).multiplyScalar(25).add(sun.target.position); sun.target.updateMatrixWorld(); renderer.render(scene, camera); c.drawImage(canvas, (cell % across) * w, Math.floor(cell / across) * h); cell += 1; }
    told.push(`${name}: ${of.size.high.toFixed(2)} m high, ${of.size.long.toFixed(2)} m long, ${of.triangles.join("/")} triangles, grown in ${ms} ms`); one.dispose(); of.dispose(); }
  return { told, url: out.toDataURL("image/jpeg", 0.92) };
};
window.ready = true;
