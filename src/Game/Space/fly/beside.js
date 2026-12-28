/*! Open Historia — what stands round an exotic world, seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The air a star blows off a giant, and the air two worlds share: zoom/exoticOn.js draws both on the map, and here the same two round the balls he flies by.
// `kind`: "tail", of the giant beside the moon he comes to, or "twin", between the world he is at and the other one; `balls`: { at, r } of both.
import * as THREE from "three";
import { createExotics } from "../zoom/exoticOn.js";

export const createBeside = (kind, balls) => {
  const all = createExotics(), [first, second] = balls, one = kind === "tail" ? second : first, way = new THREE.Vector3(), turn = new THREE.Quaternion();
  return {
    group: all.group,
    set: ({ camera, sun, seconds, much }) => {
      all.group.position.copy(one.at); if (kind === "tail") way.copy(sun).negate(); else way.copy(second.at).sub(first.at); const long = way.length() / one.r; way.normalize().applyQuaternion(turn.copy(camera.quaternion).invert());
      // (Of air he is in the middle of himself, there is nothing to see: it fades as he comes near.)
      const off = camera.position.distanceTo(one.at) / one.r, clear = Math.min(1, Math.max(0, (off - 1.6) / 1.6)); all.draw([{ kind, x: 0, y: 0, size: one.r, along: way.toArray(), seconds, much: much * (kind === "tail" ? 1 : clear), apart: long, other: second.r / first.r }]);
      for (const mesh of all.group.children) mesh.renderOrder = kind === "tail" ? -5.5 : -4.5;
    },
    dispose: all.dispose,
  };
};
