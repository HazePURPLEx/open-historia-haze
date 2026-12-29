/*! Open Historia — draws one sketch of a new superweapon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import * as THREE from "three";
import { createStage } from "./stage.js";
import { STORM } from "./storm.js";
import { MAW } from "./maw.js";
import { GRASP } from "./grasp.js";
import { KNELL } from "./knell.js";
import { SCYTHE } from "./scythe.js";
import { HUSH } from "./hush.js";

const ALL = { storm: STORM, maw: MAW, grasp: GRASP, knell: KNELL, scythe: SCYTHE, hush: HUSH };
window.draw = async (key, width, finer, own) => {
  const it = ALL[key], canvas = document.getElementById("space"), height = Math.round((width * 9) / 16), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(width * finer, height * finer, false);
  const stage = await createStage(renderer, { ...it.stage, ...own }); it.make(stage, own); stage.draw(width * finer, height * finer); let tris = 0; stage.body.traverse((one) => { tris += one.geometry?.index?.count / 3 || 0; }); console.log(key, "triangles", Math.round(tris));
  if (finer === 1) return canvas.toDataURL("image/jpeg", 0.93); const small = document.createElement("canvas"); small.width = width; small.height = height; const pen = small.getContext("2d"); pen.imageSmoothingQuality = "high"; pen.drawImage(canvas, 0, 0, width, height); return small.toDataURL("image/jpeg", 0.93);
};
