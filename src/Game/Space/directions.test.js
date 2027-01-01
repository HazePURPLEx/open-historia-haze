// Every point of a model faces some way: without that its light is no number, and a black dot with a glow round it stands on the thing (directions.js).
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { allDirected } from "./directions.js";
import { readFound } from "./fly/found.js";
import { readThing } from "./life/wild/bring.js";
import { readParts } from "./parts/parts.js";
import { readFleetShip } from "./ships/fleetShips.js";

const FOLDER = new URL("../../../public/space-age/", import.meta.url), bytes = (name) => { const file = readFileSync(new URL(name, FOLDER)); return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength); };
const bare = (normals, wide = 3, full = 1) => { let many = 0; for (let n = 0; n < normals.length; n += wide) if (!(Math.hypot(normals[n], normals[n + 1], normals[n + 2]) > full / 2)) many += 1; return many; };

test("a point without a direction gets that of its triangle, the rest keep theirs", () => {
  const places = [0, 0, 0, 1, 0, 0, 0, 0, -1, 5, 5, 5], normals = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]; allDirected(places, normals, [0, 1, 2]);
  assert.deepEqual(normals.map((v) => v + 0), [0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0]);
});
test("ships, plants, animals and the things of a harbour have a direction at every point", () => {
  for (const [folder, read, shapes] of [["found-ships", readFound, ({ parts }) => Object.values(parts).map((one) => one.attributes.normal.array)], ["fleet-ships", readFleetShip, ({ parts }) => Object.values(parts).map((one) => one.normals)], ["parts", readParts, (all) => [...all.values()].map(({ shape }) => shape.attributes.normal.array)]]) for (const file of readdirSync(new URL(folder, FOLDER)).filter((name) => name.endsWith(".bin"))) for (const one of shapes(read(bytes(`${folder}/${file}`)))) assert.equal(bare(one), 0, file);
  for (const file of readdirSync(new URL("wild", FOLDER)).filter((name) => name.endsWith(".bin") && name !== "first-lamp.bin")) for (const { attributes } of readThing(bytes(`wild/${file}`)).fine) assert.equal(bare(attributes.normal.array, 4, 127), 0, file);
});
test("vehicles and suits too, near and far off, and both shapes have their pictures", () => {
  for (const name of [...readdirSync(new URL("vehicles", FOLDER)).filter((one) => one.endsWith(".glb")).map((one) => `vehicles/${one}`), "suits/suit.glb"]) {
    const file = bytes(name), long = new DataView(file).getUint32(12, true), doc = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, long))); assert.equal(doc.meshes.length, 2);
    for (const { primitives: [{ attributes }] } of doc.meshes) { const one = doc.accessors[attributes.NORMAL], view = doc.bufferViews[one.bufferView]; assert.ok(attributes.TEXCOORD_0 !== undefined, name); assert.equal(bare(new Int8Array(file, 28 + long + view.byteOffset, one.count * 4), 4, 127), 0, name); }
    for (const from of ["", "-far"]) for (const what of ["skin", "bumps", "rough"]) assert.ok(existsSync(new URL(name.replace(".glb", `${from}-${what}.webp`), FOLDER)), `${name} ${from} ${what}`);
  }
});
