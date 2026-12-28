/*! Open Historia — the test page for the street inside a station: draws single pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it. The people are the walk's (walk-test/cast.js).
import * as THREE from "three";
import { createFly, craftOf } from "../../../src/Game/Space/fly/scene.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { createInside } from "../../../src/Game/Space/stations/inside.js";
import { createMover } from "../../../src/SceneMaker/js/move/move.js";
import { hangFree, makePerson, peopleLoaded } from "../walk-test/cast.js";

const V = (a) => new THREE.Vector3(...a), rest = (ms) => new Promise((go) => { setTimeout(go, ms); }), BOTH = ["him", "her"], SIDE = 1536;
// What hangs outside, as the flight draws it, on the six sides of a box. `turn`: how the wheel stands to the ground below it, in degrees.
const FACES = [[[0, 0, 1], [0, 1, 0], [1, 0, 0]], [[0, 0, -1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, -1]]]; // (right, up, ahead)
const beyondOf = async ({ place: key = "earth", over = [-72, 22], high = 120, turn = [0, 0, 0], sun }) => {
  const place = await placeToFly({ place: key, bars: barsNow(asFound(key)), towns: await fetch("earth/towns.json").then((answer) => answer.json()), marks: [{ key: "", name: "", lng: over[0], lat: over[1] }] }), a = (over[0] * Math.PI) / 180, b = (over[1] * Math.PI) / 180, up = V([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]), east = V([Math.cos(a), 0, -Math.sin(a)]), ground = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, up, east.clone().cross(up))), wheel = ground.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn.map((v) => (v * Math.PI) / 180), "ZYX")));
  if (sun) place.sun = V(sun).applyQuaternion(ground).normalize().toArray(); const canvas = document.createElement("canvas"), renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true }), fly = createFly(canvas, { place, craft: craftOf("kestrel"), on: renderer }), sheet = document.createElement("canvas"), pen = sheet.getContext("2d"), at = up.clone().multiplyScalar(place.balls[0].r + high); sheet.width = SIDE * 3; sheet.height = SIDE * 2; fly.size(SIDE, SIDE, 1);
  FACES.forEach(([right, top, ahead], n) => { const look = wheel.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(right), V(top), V(ahead).negate()))); fly.beyond({ at, turn: look, fov: 90, left: 0 }); pen.drawImage(canvas, (n % 3) * SIDE, Math.floor(n / 3) * SIDE); });
  const map = new THREE.CanvasTexture(sheet); map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; map.flipY = false; renderer.dispose(); renderer.forceContextLoss();
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { map: { value: map }, r: { value: FACES.map((one) => V(one[0])) }, u: { value: FACES.map((one) => V(one[1])) }, f: { value: FACES.map((one) => V(one[2])) } }, vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}", fragmentShader: `varying vec3 d;uniform sampler2D map;uniform vec3 r[6],u[6],f[6];void main(){vec3 w=normalize(d);int k=0;float best=-2.;for(int i=0;i<6;i++){float t=dot(w,f[i]);if(t>best){best=t;k=i;}}vec2 q=vec2(0.);for(int i=0;i<6;i++)if(i==k)q=vec2(dot(w,r[i]),-dot(w,u[i]))/best;q=clamp(q*.5+.5,.5/${SIDE}.,1.-.5/${SIDE}.);vec2 at=(vec2(float(k-(k/3)*3),float(k/3))+q)/vec2(3.,2.);gl_FragColor=vec4(pow(textureLod(map,at,0.).rgb,vec3(2.2))*1.25,1.);}` })); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, sun: V(place.sun).applyQuaternion(wheel.clone().invert()).toArray() };
};
const peopleIn = async (inside, rows) => {
  const cast = await peopleLoaded("/assets/"), left = [...rows], { scene } = inside;
  while (left.length) {
    const one = left.shift(), n = left.findIndex((other) => other.who !== one.who), pair = [one, n < 0 ? null : left.splice(n, 1)[0]], mover = createMover({ ground: () => 0, places: () => ({}) }), them = [];
    for (const who of BOTH) { const row = pair.find((each) => each?.who === who), person = await makePerson(cast, who, row); mover.attach(who, person); them.push([who, person, row]); }
    for (const [who, person, row] of them) { person.root.visible = Boolean(row); if (!row) { mover.absent(who, true); continue; } for (const key of (row.pose || "stand").split("+")) mover.ready(key, who); if (row.face) mover.set(who, "face", "key", row.face); }
    for (const [, person, row] of them) {
      if (!row) continue; person.root.updateMatrixWorld(true); for (let k = 0; k < 30; k += 1) person.update?.(k ? 1 / 30 : 0);
      const e = person.bones.root.matrixWorld.elements, spot = new THREE.Group(), turned = new THREE.Group(), middle = new THREE.Group(); middle.position.set(-e[12], 0, -e[14]); middle.add(person.root); turned.add(middle); turned.rotation.y = -Math.atan2(e[8], e[10]); spot.add(turned); spot.position.set(...inside.bend(row.at)); spot.quaternion.copy(inside.lean(row.at[0])).multiply(new THREE.Quaternion().setFromAxisAngle(V([0, 1, 0]), (row.turn * Math.PI) / 180)); scene.add(spot); scene.updateMatrixWorld(true); hangFree(person);
    }
  }
  await rest(400);
};
window.shoot = async (one) => {
  const canvas = document.getElementById("c"), { mesh, sun } = await beyondOf(one.beyond || {}), inside = createInside({ canvas, beyond: mesh, sun, ...one.inside }); if (one.people) { await peopleIn(inside, one.people); inside.render(one.eye, one.to, one.fov, one.w, one.h); await rest(300); }
  console.info(JSON.stringify(inside.render(one.eye, one.to, one.fov, one.w, one.h))); return canvas.toDataURL("image/jpeg", 0.94);
};
window.ready = true;
