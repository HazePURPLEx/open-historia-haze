// The page crowd.mjs opens: each of the pirates from every side, once in their colours and once with which way each place faces.
import { Color, Group, Mesh, NoBlending, NoToneMapping, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from "three";
import { createPeople } from "../../../src/Game/Space/arms/people.js";
import { CAST, CELL, SIDES } from "../../../src/Game/Space/hideout/crowd.js";
import { dressed } from "../../../src/Game/Space/hideout/crew.js";

const OPEN = { domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, MORE = 4, ways = { value: 0 };
const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), scene = new Scene(), AWAY = 40, camera = new PerspectiveCamera(); renderer.toneMapping = NoToneMapping; renderer.setClearColor(new Color(0, 0, 0), 0); renderer.setSize(CELL.wide * MORE, CELL.high * MORE, false);
// (From far off through a long lens: how deep hair lies is worked out for a camera with a perspective, and with none it all fell behind the head.)
const half = CELL.metres / 2; Object.assign(camera, { fov: (Math.atan(half / AWAY) * 360) / Math.PI, aspect: CELL.wide / CELL.high, near: AWAY - 5, far: AWAY + 5 }); camera.updateProjectionMatrix();
const bare = (m) => { if (m.userData.bare || !m.isMeshStandardMaterial) return; m.userData.bare = true; if (!m.transparent) { m.blending = NoBlending; m.alphaToCoverage = false; } const was = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { was?.call(m, s, r); s.uniforms.crowdWay = ways; const end = s.fragmentShader.lastIndexOf("}"); s.fragmentShader = `uniform float crowdWay;\n${s.fragmentShader.slice(0, end)}gl_FragColor=vec4(crowdWay>.5?normalize((vec4(normal,0.)*viewMatrix).xyz)*.5+.5:pow(max(diffuseColor.rgb,vec3(0.)),vec3(1./2.2)),${m.transparent ? "gl_FragColor.a" : "1."});}`; }; m.customProgramCacheKey = () => `bare${key ? key() : ""}`; m.needsUpdate = true; };

/** One of them: two long pictures, its colours and its ways, SIDES cells beside each other, four times as large as they are kept. */
window.one = async (n) => {
  const row = { ...CAST[n], x: 0, z: 0, turn: 0, stays: true }, holder = new Group(); scene.add(holder);
  const people = createPeople({ scene: { add: (group) => holder.add(group) }, base: "/assets/", city: { domes: [], ways: [], plots: [] }, air: OPEN, solid: { clear: (x, z) => ({ x, z }) }, looks: dressed, ground: 0 }); await people.fill([row]);
  const { group, person } = people.all[0].view; group.rotation.y = 0; group.updateMatrixWorld(true); person.update?.(0); await new Promise((go) => { setTimeout(go, 1500); }); group.traverse((mesh) => { if (mesh.isMesh) [mesh.material].flat().forEach(bare); });
  const out = []; for (const kind of [0, 1]) { ways.value = kind; const sheet = document.createElement("canvas"), pen = sheet.getContext("2d"); sheet.width = CELL.wide * MORE * SIDES; sheet.height = CELL.high * MORE; for (let k = 0; k < SIDES; k += 1) { const a = (k / SIDES) * Math.PI * 2; camera.position.set(Math.sin(a) * AWAY, half - 0.04, Math.cos(a) * AWAY); camera.lookAt(0, half - 0.04, 0); camera.updateMatrixWorld(true); renderer.render(scene, camera); pen.drawImage(renderer.domElement, k * CELL.wide * MORE, 0); } out.push(sheet.toDataURL("image/png").split(",")[1]); }
  people.dispose(); scene.remove(holder); return out;
};
window.many = CAST.length; window.size = renderer.getSize(new Vector2()).toArray(); window.ready_ = Boolean(Mesh);
