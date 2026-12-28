/*! Open Historia — pictures of what lives on other worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One for each kind, made the first time it is looked at and kept while the game is open: its body from a worker (animals.js, plants.js), drawn here once
// into a small flat picture. The graphics card is asked for one picture at a time and given back when no more are wanted for a while.
import * as THREE from "three";

export const WIDE = 640, HIGH = 420;
const kept = new Map(), MOST = 200;
let worker, asked = 0, studio = null, rest = 0, line = Promise.resolve(); const waiting = new Map();

const hire = () => {
  if (worker !== undefined) return worker;
  try { worker = new Worker(new URL("./lifeWorker.js", import.meta.url), { type: "module", name: "openhistoria-life" }); } catch { return (worker = null); }
  const giveUp = (why) => { console.warn("[life]", why); worker?.terminate(); worker = null; for (const done of waiting.values()) done(null); waiting.clear(); };
  worker.onmessage = ({ data }) => { if (data.problem) console.warn("[life]", data.problem); waiting.get(data.id)?.(data.body || null); waiting.delete(data.id); };
  worker.onerror = (event) => { event.preventDefault?.(); giveUp(event.message); }; return worker;
};
const bodyOf = (kind, seed) => { const its = hire(); return its ? new Promise((done) => { const id = (asked += 1); waiting.set(id, done); its.postMessage({ id, kind: { ...kind }, seed }); }) : Promise.resolve(null); };

// Where they are drawn: a lamp from the upper left, a weak one from behind, and a floor under those that stand on one.
const BACK = { land: 0x20262c, water: 0x14252c, air: 0x28323b };
const openStudio = () => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, WIDE / HIGH, 0.01, 60), lamp = new THREE.DirectionalLight(0xfff0dc, 3.4), behind = new THREE.DirectionalLight(0x9fc4d8, 1.5), stage = new THREE.Group(), floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.ShadowMaterial({ opacity: 0.42 }));
  renderer.setPixelRatio(1); renderer.setSize(WIDE, HIGH, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35; renderer.shadowMap.enabled = true;
  lamp.position.set(2.2, 5, 3.6); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); Object.assign(lamp.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 1, far: 14 }); lamp.shadow.bias = -0.0008; lamp.shadow.normalBias = 0.01;
  behind.position.set(-3, 2, -4); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(new THREE.HemisphereLight(0xdce6ee, 0x4a4238, 1.5), lamp, behind, floor, stage);
  const draw = ({ skin, eyes, rough }, { medium, rooted }) => {
    const shape = new THREE.BufferGeometry(), hide = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide }), wet = new THREE.MeshStandardMaterial({ color: 0x060505, roughness: 0.08 }), dot = new THREE.SphereGeometry(1, 16, 12);
    for (const key of ["position", "normal", "color"]) shape.setAttribute(key, new THREE.BufferAttribute(skin[key], 3)); shape.setIndex(new THREE.BufferAttribute(skin.index, 1)); shape.computeBoundingBox();
    const body = new THREE.Mesh(shape, hide), box = shape.boundingBox, middle = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()); body.castShadow = true; body.receiveShadow = true; stage.add(body);
    for (const [x, y, z, big] of eyes) { const eye = new THREE.Mesh(dot, wet); eye.position.set(x, y, z); eye.scale.setScalar(big); stage.add(eye); }
    // (From a little above and in front; and as far off as it takes for each corner of it to be seen.)
    const way = new THREE.Vector3(rooted ? 0.25 : 0.62, medium === "land" || rooted ? 0.26 : 0.36, 1).normalize(), half = Math.tan(12 * Math.PI / 180), right = new THREE.Vector3(0, 1, 0).cross(way).normalize(), up = way.clone().cross(right), corner = new THREE.Vector3(); let far = 0;
    for (let n = 0; n < 8; n += 1) { corner.set(n & 1 ? size.x : -size.x, n & 2 ? size.y : -size.y, n & 4 ? size.z : -size.z).multiplyScalar(0.53); far = Math.max(far, corner.dot(way) + Math.max(Math.abs(corner.dot(right)) / (WIDE / HIGH), Math.abs(corner.dot(up))) / half); }
    camera.position.copy(middle).addScaledVector(way, far); camera.lookAt(middle); floor.visible = medium !== "air" && (rooted || medium === "land"); scene.background = new THREE.Color(BACK[medium] || BACK.land); lamp.target.position.copy(middle); lamp.target.updateMatrixWorld(); lamp.position.copy(middle).add(new THREE.Vector3(2.2, 5, 3.6));
    renderer.render(scene, camera); stage.clear(); shape.dispose(); hide.dispose(); wet.dispose(); dot.dispose();
    const picture = document.createElement("canvas"); picture.width = WIDE; picture.height = HIGH; picture.getContext("2d").drawImage(renderer.domElement, 0, 0); return picture;
  };
  return { draw, close: () => { floor.geometry.dispose(); floor.material.dispose(); lamp.shadow.dispose?.(); renderer.dispose(); renderer.forceContextLoss(); } };
};
const seedOf = (place, id) => [...place].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7) + id * 7919;
/** A kind's picture as a canvas, or null where there is no 3D. `wanted()` says no once nobody waits for it any more. */
export const lifePicture = (kind, place, wanted = () => true) => {
  const key = `${place}/${kind.id}`; if (kept.has(key)) return Promise.resolve(kept.get(key));
  const mine = line.then(async () => {
    if (kept.has(key)) return kept.get(key); if (!wanted()) return null;
    const body = await bodyOf(kind, seedOf(place, kind.id)); if (!body) return null;
    clearTimeout(rest); rest = setTimeout(() => { studio?.close(); studio = null; }, 8000);
    try { studio ||= openStudio(); const picture = studio.draw(body, kind); kept.set(key, picture); if (kept.size > MOST) kept.delete(kept.keys().next().value); return picture; } catch (error) { console.warn("[life]", error); return null; }
  });
  line = mine.catch(() => {}); return mine;
};
