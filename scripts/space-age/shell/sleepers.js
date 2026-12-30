/*! Open Historia — draws the sleepers that hang in the Ouranth's violet glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A page like walk-test/shell.js. Takes the people's own body (public/space-age/races/ouranth.glb), lays it into four ways of sleeping and draws each from eight sides, from the front round by its left: public/space-age/shell/sleepers.webp,
// a row for each way of sleeping. Red: how light it is there; green: how near (white: nearest); blue: whether there is anybody. window.shoot() gives the picture; it is saved without any other change.
import { AmbientLight, AnimationMixer, DirectionalLight, MeshBasicMaterial, OrthographicCamera, Quaternion, Scene, ShaderMaterial, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const W = 256, H = 512, SIDES = 8, TALL = 4.1, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
/** Each way of sleeping: [bone, the axis of the room it turns about, degrees], in turn; for both sides at once with `*` (mirrored). */
const WAYS = [
  // Arms crossed over the chest, head bowed, the long leaves folded down before the legs.
  [["leaf*1", Z, 40], ["leaf*2", Z, 10], ["petal*1", Z, 52], ["petal*2", Z, 10], ["frond*1", Z, 16], ["arm*", Z, 38], ["arm*", X, -24], ["fore*", Y, -78], ["fore*", X, -62], ["neck", X, 16], ["head", X, 24], ["leg*", Z, 4]],
  // Hanging loose, the head sunk to one side, everything let go.
  [["leaf*1", Z, 12], ["petal*1", Z, 74], ["petal*2", Z, 16], ["frond*1", Z, 22], ["spine", Z, 9], ["chest", Z, 6], ["arm*", Z, 26], ["fore*", X, -14], ["neck", Z, 18], ["head", Z, 22], ["head", X, 16], ["legL", X, -34], ["shinL", X, 58]],
  // Curled up like a child, knees drawn in, arms round them.
  [["leaf*1", X, -34], ["leaf*1", Z, 26], ["leaf*2", X, -34], ["leaf*3", X, -20], ["petal*1", Z, 40], ["petal*2", X, -26], ["petal*3", X, -20], ["frond*1", Z, 18], ["spine", X, 26], ["chest", X, 26], ["neck", X, 22], ["head", X, 24], ["leg*", X, -112], ["shin*", X, 126], ["foot*", X, 34], ["arm*", Z, 40], ["arm*", X, -46], ["fore*", X, -40], ["fore*", Y, -50]],
  // Turned on one side, both hands under the cheek, wrapped in the leaves.
  [["hips", Z, 14], ["leaf*1", Y, -36], ["leaf*1", Z, 34], ["leaf*2", Y, -24], ["petal*1", Y, -44], ["petal*1", Z, 34], ["petal*2", Y, -24], ["frond*1", Z, 24], ["chest", Y, 22], ["arm*", Z, 30], ["arm*", X, -46], ["fore*", X, -92], ["fore*", Y, -34], ["neck", Z, -14], ["head", Z, -24], ["head", X, 12], ["leg*", X, -40], ["shin*", X, 66]],
];
const canvas = document.getElementById("c"), axis = new Vector3(), whole = new Quaternion(), own = new Quaternion(), above = new Quaternion();
const turn = (bone, way, degrees) => { bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(above); whole.setFromAxisAngle(axis.set(...way), (degrees * Math.PI) / 180); own.copy(above).invert().multiply(whole).multiply(above); bone.quaternion.premultiply(own); };
const lay = (body, way) => { const bones = {}; body.traverse((one) => { if (one.isBone) bones[one.name] = one; }); for (const [name, about, degrees] of way) for (const [side, sign] of name.includes("*") ? [["L", 1], ["R", -1]] : [["", 1]]) turn(bones[name.replace("*", side)], about, about === X ? degrees : -degrees * sign); body.updateMatrixWorld(true); };
window.shoot = async ({ ways = WAYS.map((_, n) => n) } = {}) => {
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }), scene = new Scene(), rows = ways.length, camera = new OrthographicCamera(-TALL * 0.25, TALL * 0.25, TALL / 2, -TALL / 2, 0.1, 20), sheets = [], key = new DirectionalLight("#ffffff", 2.6), rim = new DirectionalLight("#ffffff", 1.6); renderer.setSize(W * SIDES, H * rows, false); renderer.outputColorSpace = SRGBColorSpace; renderer.autoClear = false; scene.add(camera, new AmbientLight("#ffffff", 0.5)); camera.add(key, rim, key.target, rim.target); key.position.set(-2, 5, 3); rim.position.set(3, 2, -4);
  const bodies = await Promise.all(ways.map(async (n) => { const { scene: body, animations } = await new GLTFLoader().loadAsync("/space-age/races/ouranth.glb"), mixer = new AnimationMixer(body); mixer.clipAction(animations.find(({ name }) => name === "stand")).play(); mixer.update(1.3); lay(body, WAYS[n]); return body; }));
  const far = new ShaderMaterial({ vertexShader: "#include <common>\n#include <skinning_pars_vertex>\nvarying float d_;void main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\nd_=mvPosition.z;}", fragmentShader: "varying float d_;void main(){gl_FragColor=vec4(vec3(clamp((d_+10.)/2.6+.5,0.,1.)),1.);}" });
  for (const pass of ["light", "near", "there"]) {
    renderer.setClearColor("#000000", 1); renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
    bodies.forEach((body, row) => { body.traverse((mesh) => { if (!mesh.isMesh) return; mesh.frustumCulled = false; mesh.userData.own ??= mesh.material; mesh.material = pass === "light" ? mesh.userData.own : pass === "near" ? far : new MeshBasicMaterial({ color: "#ffffff" }); }); scene.add(body); const box = { lo: Infinity, hi: -Infinity }, at = new Vector3(); body.traverse((mesh) => { if (mesh.isSkinnedMesh) for (let n = 0; n < mesh.geometry.attributes.position.count; n += 40) { mesh.getVertexPosition(n, at); at.applyMatrix4(mesh.matrixWorld); box.lo = Math.min(box.lo, at.y); box.hi = Math.max(box.hi, at.y); } });
      const middle = (box.lo + box.hi) / 2 + 0.05; for (let side = 0; side < SIDES; side += 1) { const a = (side / SIDES) * Math.PI * 2; camera.position.set(Math.sin(a) * 10, middle, Math.cos(a) * 10); camera.lookAt(0, middle, 0); camera.updateMatrixWorld(true); const x = side * W, y = (rows - 1 - row) * H; renderer.setViewport(x, y, W, H); renderer.setScissor(x, y, W, H); renderer.render(scene, camera); } scene.remove(body); });
    const sheet = new OffscreenCanvas(W * SIDES, H * rows).getContext("2d"); sheet.drawImage(canvas, 0, 0); sheets.push(sheet.getImageData(0, 0, W * SIDES, H * rows).data);
  }
  const out = document.createElement("canvas"); out.width = W * SIDES; out.height = H * rows; const to = out.getContext("2d"), all = to.createImageData(out.width, out.height); for (let n = 0; n < all.data.length; n += 4) { all.data[n] = 0.3 * sheets[0][n] + 0.55 * sheets[0][n + 1] + 0.15 * sheets[0][n + 2]; all.data[n + 1] = sheets[1][n]; all.data[n + 2] = sheets[2][n]; all.data[n + 3] = 255; } to.putImageData(all, 0, 0); renderer.dispose(); return { url: out.toDataURL("image/png"), said: { wide: out.width, high: out.height } };
};
window.ready = true;
