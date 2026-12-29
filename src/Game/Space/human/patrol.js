/*! Open Historia — the body of the robot that goes round the streets: its tracks turn, and it has a shadow under it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The body comes out of the owner's own model (parts/parts.js, "robots") and is one piece; the plates of its tracks lie over those it has, so that they can go round. How far it has gone is
// walk/machines.js's. Metres; it stands on 0 and looks along +z.
import { BoxGeometry, DataTexture, DynamicDrawUsage, InstancedMesh, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RGBAFormat } from "three";

// The way a track goes, seen from its side: along, and up from the ground (measured on the model, 0.64 metres to a unit).
const ROUND = [[0, 0.002], [0.3, 0.002], [0.47, 0.004], [0.56, 0.03], [0.615, 0.095], [0.628, 0.185], [0.6, 0.285], [0.53, 0.36], [0.43, 0.386], [0.3, 0.375], [0.15, 0.345], [0, 0.333], [-0.15, 0.345], [-0.3, 0.375], [-0.43, 0.386], [-0.53, 0.36], [-0.6, 0.285], [-0.628, 0.185], [-0.615, 0.095], [-0.56, 0.03], [-0.47, 0.004], [-0.3, 0.002]];
const FAR = [0]; ROUND.forEach(([z, y], n) => { const [a, b] = ROUND[(n + 1) % ROUND.length]; FAR.push(FAR[n] + Math.hypot(a - z, b - y)); });
export const LONG = FAR.at(-1), PLATES = 40, OUT = 0.348, WIDE = 0.176;
/** Where a plate is that has gone `far` along its track: { z, y, turn }. Below, it goes backwards as fast as the robot goes on, so that it lies still on the ground. */
export const plateAt = (far) => { const v = LONG - (((far % LONG) + LONG) % LONG); let n = 0; while (n < ROUND.length - 1 && FAR[n + 1] < v) n += 1; const [z, y] = ROUND[n], [a, b] = ROUND[(n + 1) % ROUND.length], t = (v - FAR[n]) / (FAR[n + 1] - FAR[n]); return { z: z + (a - z) * t, y: y + (b - y) * t, turn: Math.atan2(b - y, a - z) }; };

/** `set`: the parts; `light(material)`: how the place lights it. `body()`: a new one, [meshes, roll(far)]. */
export const createPatrol = (set, light) => {
  const skin = light(set.stuff()), rubber = light(new MeshStandardMaterial({ color: "#23211f", roughness: 0.92, metalness: 0 })), plate = new BoxGeometry(WIDE, 0.016, (LONG / PLATES) * 0.66).translate(0, 0.004, 0), side = 32, soft = new Uint8Array(side * side * 4);
  for (let j = 0; j < side; j += 1) for (let i = 0; i < side; i += 1) { const x = Math.max(0, Math.abs((i + 0.5) / side - 0.5) * 2 - 0.45) / 0.55, z = Math.max(0, Math.abs((j + 0.5) / side - 0.5) * 2 - 0.55) / 0.45; soft[(j * side + i) * 4 + 3] = 255 * Math.max(0, 1 - Math.hypot(x, z)) ** 1.5; }
  const dark = new DataTexture(soft, side, side, RGBAFormat); dark.magFilter = dark.minFilter = LinearFilter; dark.needsUpdate = true; const shade = new MeshBasicMaterial({ map: dark, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), floor = new PlaneGeometry(1.12, 1.56).rotateX(-Math.PI / 2).translate(0, 0.008, 0), m = new Matrix4(), held = [];
  return {
    body() {
      const hull = new Mesh(set.shape("patrol"), skin), tracks = new InstancedMesh(plate, rubber, PLATES * 2), under = new Mesh(floor, shade); hull.rotation.y = -Math.PI / 2; hull.castShadow = hull.receiveShadow = tracks.receiveShadow = true; tracks.instanceMatrix.setUsage(DynamicDrawUsage); tracks.frustumCulled = false; under.renderOrder = 1; held.push(tracks);
      const roll = (far) => { for (let n = 0; n < PLATES; n += 1) { const { z, y, turn } = plateAt(far + (n / PLATES) * LONG); m.makeRotationX(-turn).setPosition(OUT, y, z); tracks.setMatrixAt(n, m); m.setPosition(-OUT, y, z); tracks.setMatrixAt(PLATES + n, m); } tracks.instanceMatrix.needsUpdate = true; }; roll(0); return { meshes: [hull, tracks, under], roll };
    },
    dispose() { for (const one of [skin, rubber, plate, dark, shade, floor, ...held]) one.dispose(); },
  };
};
