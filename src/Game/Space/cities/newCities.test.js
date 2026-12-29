// Whoever is about in the cities of the Kessari, the Hurn, the Ouranth and the Ordin begins clear of what stands there, and has room to go about.
import assert from "node:assert/strict"; import fs from "node:fs"; import { test } from "node:test"; import { Matrix4, Vector3 } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { folkInCity } from "../../../runtime/space/age/greatCities.js";
import { withKnown } from "../../../runtime/space/age/others.js";
import { createWays } from "../arms/folk.js";
import { readCasts, rockOf } from "../walk/hold/casts.js"; import { boulders, cityParts, streetHouses, wayFire } from "../walk/hold/parts.js"; import { FIRES, groundOf as canyon, STREET_HOUSES } from "../walk/hold/plan.js"; import { fallen } from "../walk/hold/rock.js"; import { wayOf } from "../walk/hold/way.js";
import { cityParts as kessariParts } from "../walk/brass/parts.js"; import { groundOf as brass } from "../walk/brass/plan.js"; import { createSolid } from "../walk/solid.js";
import { groundOf as streets } from "../walk/kept/plan.js"; import { createWays as keptWays } from "../walk/kept/solid.js";
import { groundOf as valley } from "../walk/shell/plan.js"; import { solidOf } from "../walk/shell/way.js";
import { homesOf, onFloor, placed, reachOf, STREETS } from "./streets.js";

const DAY = "2041-01-02", put = ({ x, y = 0, z, turn = 0, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z);
const walls = async () => {
  await MeshoptDecoder.ready; readCasts(new Uint8Array(fs.readFileSync(new URL("../../../../public/space-age/hold/casts.bin", import.meta.url)))); const nets = [], add = (shape, one) => { const own = one ? shape.clone().applyMatrix4(put(one)) : shape; nets.push([own.attributes.position.array, own.index.array]); };
  for (const shape of cityParts({ floor: true }).shapes) add(shape); for (const [kinds, rows] of [[streetHouses(1), STREET_HOUSES], [[wayFire(1)], FIRES.map((one) => ({ ...one, kind: 0 }))], [boulders(), fallen()]]) for (const one of rows) for (const shape of kinds[one.kind].shapes) add(shape, one);
  return wayOf(nets, rockOf().near.map(([shape]) => shape.attributes.position.array));
};
const round = () => { const solid = createSolid(); for (const { attributes, index } of kessariParts().shapes) solid.add({ position: attributes.position.array, stuff: attributes.stuff.array, index: index.array }); return solid; };
for (const [id, ground, made] of [["kessari", brass, round], ["hurn", canyon, walls], ["ouranth", valley, () => solidOf()], ["ordin", streets, () => keptWays()]]) test(`the city of the ${id}: everybody begins clear of everything, and whoever goes about has room`, async () => {
  const solid = await made(), its = STREETS[id], met = withKnown({ hisSpace: { on: DAY } }, id, "met", DAY), rows = [...placed(folkInCity(id, DAY), its), ...placed(folkInCity(id, DAY, met), its).filter(({ stands }) => stands)], { domes, under } = homesOf(its), off = [];
  for (const { x, z, name, stands, stays } of [{ ...its.from, name: "he himself", stands: true }, ...rows]) { const y = ground(x, z), to = solid.clear(x, z, 0.4, y), by = Math.hypot(to.x - x, to.z - z); if (by > 0.02 || (!stands && y !== 0) || (!stands && its.within && !its.within(x, z))) off.push(`${name}${stays ? "" : " goes"} ${x.toFixed(1)}, ${z.toFixed(1)}: ${by.toFixed(2)}, ${y}`); }
  assert.deepEqual(off, []);
  const kept = onFloor(solid, ground, (x, z) => domes[under(x, z)], reachOf(its, rows)), free = (x, z) => { const to = kept.clear(x, z, 0.4); return Math.hypot(to.x - x, to.z - z) < 1e-6; };
  for (const { name, x, z } of rows.filter(({ stays }) => stays)) { const to = kept.clear(x, z); assert.ok(Math.hypot(to.x - x, to.z - z) < 0.05, `${name} is pushed away from ${x}, ${z}`); }
  for (const one of rows.filter(({ stays }) => !stays)) { const { spots } = createWays(domes[under(one.x, one.z)], free); assert.ok(spots.length > 40, `${one.name}: ${spots.length}`); for (const [x, z] of spots) { assert.ok(ground(x, z) > -1); assert.ok(!its.within || its.within(x, z)); } }
});
