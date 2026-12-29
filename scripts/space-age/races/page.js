// A page for looking at people of the races alone, as the game draws them (createPeople). ?who=liss:her:Name,ilvane&form=blue&eye=x,y,z&to=x,y,z&lens=24&spin=turn
import * as THREE from "three";
import { createPeople } from "/src/Game/Space/arms/people.js";
import { createSolid } from "/src/Game/Space/walk/solid.js";
import { lookOfRace } from "/src/Game/Space/races/looks.js";
const ask = new URLSearchParams(location.search), num = (k, d) => (ask.get(k) || d).split(",").map(Number), W = Number(ask.get("w") || 1200), H = Number(ask.get("h") || 800);
const start = async () => {
  const canvas = document.getElementById("c"), r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#8fa3ab"); { const room = new THREE.Scene(); room.background = new THREE.Color("#a9b4b8"); const make = new THREE.PMREMGenerator(r); scene.environment = make.fromScene(room).texture; scene.environmentIntensity = 0.8; }
  const sun = new THREE.DirectionalLight("#ffe6c4", 3.3); sun.position.set(-4.6, 4.4, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.004; Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.2, bottom: -0.5, near: 0.5, far: 14 }); const rim = new THREE.DirectionalLight("#bfe0ff", 1.6); rim.position.set(3, 3, -4); scene.add(sun, rim);
  const camera = new THREE.PerspectiveCamera(Number(ask.get("lens") || 24), W / H, 0.1, 100); camera.position.set(...num("eye", "0,1.55,4.2")); camera.lookAt(...num("to", "0,1.35,0")); camera.updateMatrixWorld();
  const keys = (ask.get("who") || "ilvane").split(","), spin = Number(ask.get("spin") || 0), rows = keys.map((key, n) => { const [kind, drawn = "her", name = kind, nth = "-1"] = key.split(":"); return { kind, name, body: name, drawn, nth: Number(nth), age: 34, x: (n - (keys.length - 1) / 2) * Number(ask.get("apart") || 0.85), z: 0, turn: spin, stays: true }; }), solid = createSolid(), air = { domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) };
  const looks = new Map(); for (const row of rows) looks.set(row, await lookOfRace(row.kind, row, "/public/"));
  const all = createPeople({ scene, base: "/public/scene-maker/assets/", city: { domes: [], ways: [], plots: [] }, air, solid, looks: (row) => looks.get(row) }); await all.fill(rows);
  for (let n = 0; n < 30; n += 1) all.step(1 / 30, { threat: null, camera }); if (ask.get("form")) { const [a, b, reach] = ask.get("form").split(":"); looks.get(rows[0]).ways.form(a, b || a, Number(reach || 2)); } if (ask.get("shut")) all.all[0].view.person.setFace({ blinkL: 1, blinkR: 1 }); all.step(1 / 30, { threat: null, camera });
  scene.updateMatrixWorld(true); r.render(scene, camera); r.render(scene, camera); return { drawn: r.info.render.triangles, turn: all.all[0].turn };
};
start().then((told) => { window.told = told; window.ready = true; }).catch((e) => { console.error(e.stack); window.ready = true; });
