/*! Open Historia — what grows on the farms of a city off Earth, plant by plant © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `bedsOf` says where a farm's beds lie and which of them are ripe: walk/city.js builds them, quarters.js sets round them what they are tended with, and `createCrops` plants them, for farms near him only. Nothing here is in a save. Metres.
import { InstancedMesh, Matrix4, Quaternion, Color, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { createGrassShape, createTreeShapes } from "../walk/green.js";
import { plotMiddle } from "../walk/plan.js";

const REACH = 95, ROW = 1.4, STEP = 0.52, UP = new Vector3(0, 1, 0);
/** Of the farm on plot `at`: [{ x, z, half (as long as it is to each side), side, n, ripe }], measured from the middle of the plot; each is 2.8 metres deep to each side. */
export const bedsOf = (at) => { const out = []; for (let n = 0; n < 11; n += 1) for (const side of [-1, 1]) { const z = -40 + (n + 0.5) * 7.4, room = Math.min(46, 60 - Math.abs(z) * 0.5); out.push({ x: side * room * 0.5, z, half: room * 0.47, side, n, ripe: hash(n >> 1, side + 1 + at, 2) > 0.62 }); } return out; };

/** `town`: the group they are hung in; `all`: the light they stand in (scene.js). */
export const createCrops = (town, city, all) => {
  const farms = city.plots.filter(({ what }) => what === "farm").map(({ at }) => ({ at, ...plotMiddle(at) })); if (!farms.length) return { near() {}, dispose() {} };
  const leaves = createTreeShapes(all), corn = createGrassShape(all, { blades: ["#a8863a", "#c2a04c", "#8d7a34", "#7f7a3a"], colours: { light: "#d8b765" } }), kinds = { green: [leaves.sprig, leaves.leafy], ripe: [corn.shape, corn.material] }, made = new Map();
  const plant = ({ at, x, z }) => {
    const rows = { green: [], ripe: [] }; for (const bed of bedsOf(at)) for (let k = Math.ceil((x + bed.x - bed.half + 0.4) / ROW - 0.5); (k + 0.5) * ROW < x + bed.x + bed.half - 0.3; k += 1) for (let m = 0; m < 10; m += 1) { const own = (n) => hash(k * 31 + m, bed.n * 7 + bed.side + at, n), kind = bed.ripe ? "ripe" : "green"; if (own(1) < 0.04) continue; const px = (k + 0.5) * ROW + (own(2) - 0.5) * 0.22, edge = bed.ripe ? 0.75 : 0.45; if (Math.abs(px - x - bed.x) > bed.half - edge) continue; rows[kind].push([px, z + bed.z + (m - 4.5) * (bed.ripe ? 0.45 : STEP) + (own(3) - 0.5) * 0.1, own(4), own(5), hash(bed.n, bed.side + at, 6)]); }
    const put = new Matrix4(), turn = new Quaternion(), at_ = new Vector3(), big = new Vector3(), hue = new Color(); return Object.entries(rows).filter(([, list]) => list.length).map(([kind, list]) => {
      const [shape, stuff] = kinds[kind], mesh = new InstancedMesh(shape, stuff, list.length); list.forEach(([px, pz, a, b, bed], n) => { const r = kind === "ripe" ? 0.95 + 0.35 * a : 0.27 + 0.14 * a; mesh.setMatrixAt(n, put.compose(at_.set(px, 0.48, pz), turn.setFromAxisAngle(UP, b * 6.283), big.set(r, kind === "ripe" ? 1.9 + 0.5 * b : r * (1.5 + 0.7 * bed), r))); const v = 0.72 + 0.4 * b; mesh.setColorAt(n, kind === "ripe" ? hue.setRGB(v * 1.05, v, v * 0.9) : hue.setRGB(v * (0.55 + 0.6 * bed), v * 0.95, v * (0.85 - 0.35 * bed))); });
      mesh.receiveShadow = true; mesh.computeBoundingSphere(); town.add(mesh); return mesh;
    });
  };
  return {
    near(x, z) { for (const farm of farms) { const here = Math.hypot(farm.x - x, farm.z - z) < REACH; if (here && !made.has(farm.at)) made.set(farm.at, plant(farm)); for (const mesh of made.get(farm.at) || []) mesh.visible = here; } },
    dispose() { for (const list of made.values()) for (const mesh of list) { mesh.removeFromParent(); mesh.dispose(); } leaves.dispose(); corn.dispose(); },
  };
};
