/*! Open Historia — the page the things are photographed on: alone, in the hand, in a shop, in a chest and on a shelf © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it. The shop and the hands are the game's own; the chest and the shelf are only here (scenery.py).
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createHands } from "../../../src/Game/Space/arms/hands.js";
import { createArmStuff } from "../../../src/Game/Space/arms/kit.js";
import { createInsides } from "../../../src/Game/Space/made/inside/insides.js";
import { grainOf, noted, sharedOf } from "../../../src/Game/Space/made/look.js";
import { atHour } from "../../../src/Game/Space/made/scene.js";
import { loadSkins } from "../../../src/Game/Space/made/skins.js";
import day from "../../../src/Game/Space/made/worlds/liss-city.js";
import { createThing, SHAPED } from "../../../src/Game/Space/things/things.js";

const canvas = document.getElementById("c") || document.body.appendChild(document.createElement("canvas")), r = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(1);
// What smooth things mirror: a room with a few bright panes in it.
const around = (panes, walls, floor) => { const s = new T.Scene(), plain = (c, k = 1, side = 0) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side }); s.add(new T.Mesh(new T.BoxGeometry(12, 7, 12), plain(walls, 1, T.BackSide))); for (const [c, k, w, h, d, x, y, z] of [[floor, 1, 12, 0.1, 12, 0, -3, 0], ...panes]) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), plain(c, k)); m.position.set(x, y, z); s.add(m); } const maker = new T.PMREMGenerator(r), { texture } = maker.fromScene(s, 0.015); maker.dispose(); return texture; };
const STUDIO = around([["#fff0dc", 11, 3, 0.1, 2, -2, 3.3, 1], ["#dff3ff", 6, 0.1, 3, 4, -5.8, 0.6, 0], ["#ffe2b8", 5, 0.1, 2.4, 1.2, 5.8, 0.4, 2], ["#bfe6e2", 2.5, 5, 1.2, 0.1, 0, 1, -5.8], ["#ffffff", 8, 0.25, 4, 0.1, 3, 0, 5.8]], "#26302f", "#3a2f25");
const SHOP = around([["#fff0d8", 9, 1.2, 0.1, 1.2, -2, 3.3, 1], ["#fff0d8", 9, 1.2, 0.1, 1.2, 2, 3.3, -2], ["#ffe6c0", 3.5, 0.1, 1, 9, -5.8, 1.8, 0], ["#ffe6c0", 3.5, 0.1, 1, 9, 5.8, 1.8, 0], ["#fff4e0", 2, 9, 0.6, 0.1, 0, 1.5, 5.8]], "#8a8070", "#1d3b37");
const sun = (color, much, at, soft = 4, to = [0, 0, 0]) => { const l = new T.SpotLight(color, much, 0, 0.7, 0.9, 2); l.position.set(...at); l.target.position.set(...to); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.near = 0.1; l.shadow.camera.far = 6; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.0015; l.shadow.radius = soft; return [l, l.target]; };
const scenery = async (name) => { const { scene } = await new GLTFLoader().loadAsync(`/scenery/${name}.glb`); for (const one of [...scene.children]) if (one.name.endsWith("-far")) one.removeFromParent(); scene.traverse((one) => { if (one.isMesh) one.castShadow = one.receiveShadow = true; }); return scene; };
const say = atHour(day, "night"), all = sharedOf(say, grainOf()); let shop = null, hands = null;
const inShop = async () => { if (!shop) { all.skins.value = await loadSkins("/space-age/made/skins.webp"); all.seconds.value = 3; shop = createInsides({ say: { ...say.insides, units: [["food", 0, 0, 0]] }, all, noted }); await shop.ready(); } return shop; };
// The middle of the closed fist (arms/hands.js).
const FIST = [0.001, -0.048, 0.008];
/** `things`: [{ id, at, turn, roll, lean }]; `hand`: where his fist is, [x, y, z] from the eye; `where`: "alone", "shop", "chest", "shelf". */
window.shoot = async ({ where = "alone", things, hand, eye, to, fov = 24, w = 1200, h = 900, warm = 1 }) => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, w / h, 0.02, 60); cam.position.set(...eye); cam.lookAt(...to); cam.updateMatrixWorld(); r.setSize(w, h, false); scene.environment = where === "shop" ? SHOP : STUDIO; r.toneMappingExposure = 1; scene.background = new T.Color("#141b1c");
  if (where === "alone") { const g = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshStandardMaterial({ color: "#59605d", roughness: 0.75 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g, ...sun("#fff1dc", 9, [-0.8, 1.5, 0.9])); scene.fog = new T.Fog("#141b1c", 1, 5); }
  if (where === "shop") { const own = await inShop(); all.eye.value.copy(cam.position); const long = Math.hypot(to[0] - eye[0], to[2] - eye[2]) || 1; own.step(cam.position, { x: (to[0] - eye[0]) / long, z: (to[2] - eye[2]) / long }); scene.add(own.group, ...sun("#fff0d8", 7, [eye[0] - 0.6, 2.9, eye[2] + 0.2], 4, to)); }
  if (where === "chest" || where === "shelf") { const it = await scenery(where); scene.add(it); const wall = new T.MeshStandardMaterial({ color: where === "shelf" ? "#b9b2a4" : "#4b443b", roughness: 0.9 }), b = new T.Mesh(new T.PlaneGeometry(6, 6), wall); b.receiveShadow = true; if (where === "shelf") b.position.z = -0.131; else b.rotation.x = -Math.PI / 2; scene.add(b, ...sun("#ffe3bd", 8 * warm, where === "shelf" ? [-0.7, 1.1, 1.3] : [-0.9, 1.5, 1.1])); scene.environmentIntensity = 0.75; }
  for (const { id, at, turn = 0, lean = 0, roll = 0 } of things) {
    const { group, materials } = await createThing(id), box = new T.Group(); for (const m of materials) for (const k of ["map", "normalMap", "roughnessMap"]) if (m[k]) m[k].anisotropy = 8;
    group.rotation.set(lean, turn, roll, "YXZ"); box.add(group); if (at) box.position.set(...at);
    if (hand) {
      hands ||= createHands(createArmStuff(all)); const { grip, fist, lies } = SHAPED[id].held, right = hands.right, held = new T.Group(), at_ = new T.Vector3(...hand); group.rotation.set(...lies); right.rotation.set(...fist); right.position.copy(at_).sub(new T.Vector3(...FIST).applyEuler(right.rotation));
      group.position.copy(new T.Vector3(...grip).applyEuler(group.rotation)).negate(); box.position.copy(at_); held.add(right, box); held.applyMatrix4(cam.matrixWorld); scene.add(held);
    } else scene.add(box);
    if (id === "divers-lamp") { const l = new T.PointLight("#ffd9a0", 0.12, 1.5, 2); l.position.y = 0.076; group.add(l); }
  }
  await r.compileAsync(scene, cam); r.render(scene, cam); return { url: canvas.toDataURL("image/jpeg", 0.94), triangles: r.info.render.triangles, calls: r.info.render.calls };
};
window.ready = true;
