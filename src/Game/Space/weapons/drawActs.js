/*! Open Historia — a superweapon at work over a world of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A picture of its own over the world he is at (`below` is the last of the map's pictures under it), for what is thrown at the ground is seen on the ground. Its frame is his own, as in
// drawNear.js: he himself at 0. The graphics card is asked for when something begins (acts.js), and given back when that is over.
import * as THREE from "three";
import { createAct } from "./acts.js";
import { HANGS } from "./onMap.js";

// Where on the round of the world it happens, as he sees it: nearer to him than where the weapon hangs at rest, for there the blow would be on the world's edge.
const NEARER = Object.freeze({ thief: [-0.42, 0.52, 0.74], comets: [0.42, 0.42, 0.8], legion: [-0.42, 0.5, 0.76] });

export const createActsOn = (below) => {
  let on = null; const at = new THREE.Vector3(), eye = new THREE.Vector3();
  const begin = (kind) => {
    const canvas = document.createElement("canvas"); Object.assign(canvas.style, { height: "100%", inset: 0, pointerEvents: "none", position: "absolute", width: "100%" });
    let renderer = null; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }); } catch { return { kind, none: true }; }
    renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; below.after(canvas);
    // (The world itself isn't drawn here, but it hides what is behind it.)
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.001, 200), act = createAct(kind), solid = new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 48), new THREE.MeshBasicMaterial({ colorWrite: false })); solid.renderOrder = -1; scene.add(solid, act.group); if (NEARER[kind]) act.group.quaternion.setFromUnitVectors(new THREE.Vector3(...HANGS[kind].way), new THREE.Vector3(...NEARER[kind]).normalize()); let was = "";
    return {
      kind,
      draw: (stars, { x, y, size, seconds, sun, much, tint }, w, h, ratio) => {
        const now = `${w} ${h} ${ratio}`; if (now !== was) { was = now; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = stars.fov; camera.updateProjectionMatrix(); }
        at.set(x, y, 0).applyMatrix4(stars.matrixWorldInverse); for (const it of [solid, act.group]) { it.position.copy(at); it.scale.setScalar(size); } act.group.updateMatrixWorld(true); act.set({ seconds, sun, eye: eye.set(0, 0, 0), tint, much }); renderer.render(scene, camera);
      },
      dispose: () => { act.dispose(); solid.geometry.dispose(); solid.material.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); },
    };
  };
  const end = () => { on?.dispose?.(); on = null; };
  return {
    // `stars`: the stars' own camera; `one`: { kind, x, y: where its world is to that, size, seconds, sun, much, tint }, or null when nothing is at work.
    draw: (stars, one, w, h, ratio) => { if (on && on.kind !== one?.kind) end(); if (!one) return; on ??= begin(one.kind); on.draw?.(stars, one, w, h, ratio); },
    destroy: end,
  };
};
