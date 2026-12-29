/*! Open Historia — the walk above the pools of Aronax IV © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { DirectionalLight, FogExp2, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { createFinish } from "../../walk/finish.js";
import { town, valley } from "./parts.js";
import { ground, RIM } from "./plan.js";
import { heavens, masonry } from "./look.js";

export function createTerraces({ canvas, dark = false }) {
  const renderer = new WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new Scene(), camera = new PerspectiveCamera(68, 1, 0.08, 1900);
  const finish = createFinish(renderer, { samples: 4 });
  finish.last.uniforms.white.value = new Vector3(1, 1, 1);
  const night = { value: dark ? 1 : 0 }, sun = new Vector3(-0.68, 0.65, 0.54).normalize();
  const sky = heavens(night, sun);
  const key = new DirectionalLight(dark ? 0x9acbff : 0xffebcf, dark ? 0.52 : 3.65);
  key.position.copy(sun).multiplyScalar(210);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(4096);
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.039;
  Object.assign(key.shadow.camera, { left: -92, right: 92, bottom: -92, top: 92, near: 90, far: 330 });
  key.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  const fill = new HemisphereLight(0xd6f5ff, 0xb8a684, dark ? 0.47 : 1.23);
  scene.fog = new FogExp2(dark ? 0x374e5b : 0xc2dedc, dark ? 0.0028 : 0.0021);
  scene.add(key, key.target, fill, sky);
  const { shapes, lamps, solid } = town();
  const material = masonry(lamps, night), land = valley();
  for (const g of [...shapes, land]) {
    const mesh = new Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = g !== land;
    scene.add(mesh);
  }
  return {
    camera, solid: () => solid, ground, edge: RIM,
    size(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    render() {
      renderer.info.reset();
      finish.render(scene, camera);
      return renderer.info.render.triangles;
    },
    dispose() {
      for (const g of [...shapes, land, sky.geometry]) g.dispose();
      sky.material.dispose();
      material.dispose();
      key.shadow.dispose();
      finish.dispose();
      renderer.dispose();
    },
  };
}
