/*! Open Historia — the test page for creatures: many of them on one sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. sheet.mjs opens it.
import { Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from "three";
import { createBody, createKind } from "../../../src/Game/Space/made/creatures/body.js";
import { kindOf } from "../../../src/Game/Space/made/creatures/kinds.js";

const canvas = document.getElementById("c"), renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = 4;
const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.05, 200), sun = new DirectionalLight("#fff2e0", 3.2), sky = new HemisphereLight("#a8c0d8", "#6a5a50", 1.5), ground = new Mesh(new PlaneGeometry(80, 80), new MeshStandardMaterial({ roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.02; scene.add(sun, sun.target, sky, ground);
const LOOK = { swamp: ["#8f86b8", "#2c4a4c"], red: ["#c4b4a4", "#9a6a4a"], coral: ["#a8bcb0", "#b89078"], light: ["#22382e", "#1c2e1e"], lilies: ["#c89c6c", "#4a5650"], rose: ["#c0a0b8", "#d8b0b4"], basalt: ["#a0a8a0", "#5c564e"], springs: ["#b0ccd8", "#d8d4c8"], eye: ["#c8b8ac", "#c8d8dc"], aurora: ["#16383a", "#3a6a70"] }, shared = { seconds: { value: 3 }, toSun: { value: new Vector3(0.5, 0.75, 0.45).normalize() }, sunlit: { value: new Vector3(1, 0.95, 0.88) } };
/** `jobs`: [[world, seed, plan]], `view`: how it is seen: side, front (three quarters), head, walk. */
window.sheet = (jobs, { view = "front", w = 480, h = 360, across = 4, fine = 0, t = 0 } = {}) => {
  const out = document.createElement("canvas"), c = out.getContext("2d"), views = view.split(","), told = []; out.width = w * across; out.height = h * Math.ceil((jobs.length * views.length) / across); renderer.setSize(w, h, false); camera.aspect = w / h;
  let cell = 0; for (const [world, seed, plan] of jobs) {
    const kind = kindOf(world, seed, plan || null), of = createKind(kind, shared), one = createBody(of); scene.add(one.object); scene.background = new Color(LOOK[world][0]); ground.material.color.set(LOOK[world][1]); one.fine([0, of.size.long * 6 + 6, 1e4][fine]);
    for (const v of views) { const { long, high, front, rear } = of.size, mid = (front + rear) / 2, walks = v === "walk" ? kind.pace.walk : 0; for (let n = 0; n < (walks ? 40 + Math.round(t * 30) : 2); n += 1) { one.pose(1 / 30, { speed: walks, turn: 0, floor: () => 0, looks: 0 }); one.object.position.z += walks / 30; }
      const z0 = one.object.position.z, big = Math.max(high * 1.25, long * 0.72), at = { side: [big * 2.6, high * 0.7, mid], walk: [big * 2.5, high * 0.8, mid + big * 0.7], front: [big * 1.55, high * 0.95 + 0.15, mid + big * 2.05], back: [big * 1.5, high * 1.3, mid - big * 2.1], head: null }[v], head = kind.body.head?.long || 1; one.object.updateMatrixWorld(true);
      if (at) { camera.position.set(at[0], at[1], at[2] + z0); camera.lookAt(0, high * 0.47, mid + z0); } else { const bone = one.object.getObjectByName(kind.body.head ? "head" : kind.body.jelly ? "mid" : kind.body.loose ? "p0" : "body") || one.object, p = bone.getWorldPosition(new Vector3()); camera.position.set(p.x + head * 2.9, p.y + head * 0.55, p.z + head * 3.0); camera.lookAt(p.x, p.y - head * 0.05, p.z + head * 0.25); } camera.updateProjectionMatrix();
      const S = big * 1.3; Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 0.1, far: 60 }); sun.shadow.camera.updateProjectionMatrix(); sun.target.position.set(0, 0, z0 + mid); sun.position.copy(shared.toSun.value).multiplyScalar(25).add(sun.target.position); sun.target.updateMatrixWorld();
      renderer.render(scene, camera); const x = (cell % across) * w, y = Math.floor(cell / across) * h; c.drawImage(canvas, x, y); c.fillStyle = "#fff"; c.font = "15px sans-serif"; c.fillText(`${kind.plan} ${seed}  ${kind.name}  ${high.toFixed(1)} m`, x + 8, y + 20); cell += 1; }
    told.push(of.triangles.join("/")); one.dispose(); of.dispose();
  }
  return { told, url: out.toDataURL("image/jpeg", 0.9) };
};
window.ready = true;
