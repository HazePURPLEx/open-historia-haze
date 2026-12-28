/*! Open Historia — the maps of a world, for the graphics card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import * as THREE from "three";
import { heightAt } from "../world/worldMaps.js";

export const dressed = (one) => { one.wrapS = THREE.RepeatWrapping; one.magFilter = THREE.LinearFilter; one.minFilter = THREE.LinearMipmapLinearFilter; one.generateMipmaps = true; one.anisotropy = 4; one.needsUpdate = true; return one; };
export const pictureOf = ({ w, h, data }) => dressed(new THREE.DataTexture(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), w, h, THREE.RGBAFormat));
// Its heights in kilometres, and how deep a lake would stand there.
export const heightsOf = ({ w, h, data }) => { const out = new Uint16Array(w * h * 2); for (let n = 0; n < w * h; n += 1) { out[n * 2] = THREE.DataUtils.toHalfFloat(heightAt(data[n * 4], data[n * 4 + 1]) / 1000); out[n * 2 + 1] = THREE.DataUtils.toHalfFloat(data[n * 4 + 2] / 100); } return dressed(new THREE.DataTexture(out, w, h, THREE.RGFormat, THREE.HalfFloatType)); };
