/*! Open Historia — a black hole with things round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own black hole (zoom/holeOn.js), as a thing that stands somewhere in a picture: what is nearer hides it, and it hides what is behind it. Its disc lies flat across `up`, and he may go all the way round it.
import * as THREE from "three";
import { OVER, plain } from "../../works/real/kit.js";
import { HALF } from "../../zoom/bend.js";
import { holeLook } from "../../zoom/holeOn.js";

/** `hues`: its two sets of colours. `set({ at, unit, up, eye, seconds, much })`: `unit`, how long one of the hole's own lengths is (its dark is 2.6 of them, half across; its disc 10.5). `light`: the colour of its light now. All in the lengths of what it stands in. */
export const createHeldHole = (hues = ["ember", "blue"]) => {
  const { uniforms, fragmentShader, hues: [first, second] } = holeLook(hues), mesh = plain(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...OVER, depthWrite: false, uniforms, vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader }));
  const right = new THREE.Vector3(), over = new THREE.Vector3(), to = new THREE.Vector3(), way = new THREE.Vector3(), turn = new THREE.Matrix4(), hue = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), seen = (v, into) => into.set(v.dot(right), v.dot(over), v.dot(to)); uniforms.seed.value = 2.4;
  return {
    mesh, get light() { return hue.set(...first).lerp(way.set(...second), 0.5 + 0.5 * Math.sin(uniforms.seconds.value * 0.07 + 2.94 + uniforms.seed.value)); },
    set: ({ at, unit, up, eye, seconds = 0, much = 1 }) => {
      mesh.visible = much > 0.003; mesh.position.copy(at); mesh.scale.setScalar(unit * HALF); to.copy(eye).sub(at).normalize(); right.crossVectors(Math.abs(to.y) > 0.98 ? X : Y, to).normalize(); over.crossVectors(to, right); mesh.quaternion.setFromRotationMatrix(turn.makeBasis(right, over, to));
      way.crossVectors(up, Math.abs(up.x) > 0.8 ? Y : X).normalize(); seen(way, uniforms.along.value); seen(way.cross(up).normalize(), uniforms.across.value); seen(up, uniforms.up.value); uniforms.seconds.value = seconds; uniforms.much.value = much;
    },
  };
};
