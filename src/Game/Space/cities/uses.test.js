// Each city leaves out what it doesn't draw of a colony's materials (walk/stuff.js `uses`). Whatever its nets are made of must be in what is left.
import assert from "node:assert/strict"; import fs from "node:fs"; import { test } from "node:test"; import { InterleavedBuffer, InterleavedBufferAttribute } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { WOODEN } from "../walk/bough/look.js"; import { house, sprout, townParts as woodParts } from "../walk/bough/parts.js"; import { HOUSES as TREES } from "../walk/bough/plan.js";
import { KESSARI } from "../walk/brass/look.js"; import { cityParts as brassParts, desert } from "../walk/brass/parts.js";
import { NAIUN } from "../walk/deep/look.js"; import { cityParts as deepParts, groundHome, lampStalk, smallTrees } from "../walk/deep/parts.js";
import { VELUNE } from "../walk/dusk/look.js"; import { houses, island, townParts as duskParts, wayLamp } from "../walk/dusk/parts.js";
import { readCasts, rockOf } from "../walk/hold/casts.js"; import { pointsOf } from "../walk/hold/guests.js"; import { HURN } from "../walk/hold/look.js"; import { boulders, cityParts, holdHouses, streetHouses, wayFire } from "../walk/hold/parts.js";
import { carrier, core, KINDS as TOWERS, road } from "../walk/kept/built.js"; import { ORDIN } from "../walk/kept/look.js"; import { spire } from "../walk/kept/spire.js"; import { bastion, hall as towerHall, plinth, terrace } from "../walk/kept/terrace.js";
import { KINDS as SHELLS } from "../walk/shell/built.js"; import { arms, bridge, crown, hall, halo, stair, valley } from "../walk/shell/landmarks.js"; import { ouranth } from "../walk/shell/look.js";
import { createStuff } from "../walk/stuff.js";

const all = (made) => (Array.isArray(made) ? made.flatMap(all) : made?.isBufferGeometry ? [made] : made?.shapes ? all(made.shapes) : []);
const canyon = async () => { await MeshoptDecoder.ready; readCasts(new Uint8Array(fs.readFileSync(new URL("../../../../public/space-age/hold/casts.bin", import.meta.url)))); const { near, far } = rockOf(); return [cityParts({ floor: false }), [0, 1, 2].map((level) => [holdHouses(level), streetHouses(level)]), wayFire(0), wayFire(1), boulders(), near, far]; };
const CITIES = {
  kessari: [KESSARI, () => [brassParts(), desert()]], naiun: [NAIUN, () => [deepParts(), lampStalk(0), [0.5, 1].map((cell) => [smallTrees(cell), groundHome(cell)])]], green: [WOODEN, () => [woodParts(), TREES.map(({ R, h }, n) => house(n, R, h)), sprout(false)]], velune: [VELUNE, () => [duskParts(), island(), houses(0), wayLamp(0)]], hurn: [HURN, canyon],
  ordin: [ORDIN, () => [Object.values(TOWERS).map((make) => make(false)), core(90, 100), road(400, 20, 60), carrier(), spire(), towerHall(), plinth(), terrace(), bastion()]], ouranth: [ouranth(), () => [Object.values(SHELLS).map((make) => make(0)), valley(), stair(), arms(), bridge(20), halo(), crown(), hall()]],
};
for (const [id, [extra, made]] of Object.entries(CITIES)) test(`the city of the ${id} is given every material its nets are made of`, async () => {
  const s = { uniforms: {}, vertexShader: "", fragmentShader: "#include <color_fragment>" }; createStuff({}, { extra }).onBeforeCompile(s); const kinds = new Set(); for (const { attributes: { stuff } } of all(await made())) for (let n = 0; n < stuff.count; n += 1) kinds.add(Math.floor(stuff.getX(n) + 0.5));
  assert.ok(kinds.size > 3); for (const kind of kinds) assert.match(s.fragmentShader, new RegExp(`\\bk==${kind}\\.(?!\\d)`), `kind ${kind}`); assert.doesNotMatch(s.fragmentShader, /k==17\./); assert.doesNotMatch(s.fragmentShader, /office/);
});
test("a colony of people keeps all of them", () => { const s = { uniforms: {}, vertexShader: "", fragmentShader: "#include <color_fragment>" }; createStuff({}).onBeforeCompile(s); for (const kind of [0, 3, 4, 11, 17, 19]) assert.match(s.fragmentShader, new RegExp(`\\bk==${kind}\\.`)); assert.match(s.fragmentShader, /float office=step/); assert.match(s.fragmentShader, /float coat=step/); });
test("the points of a fetched model are read out from among its other numbers", () => {
  const rows = new InterleavedBuffer(Float32Array.from([1, 2, 3, 9, 9, 4, 5, 6, 9, 9]), 5); assert.deepEqual([...pointsOf({ attributes: { position: new InterleavedBufferAttribute(rows, 3, 0) } })], [1, 2, 3, 4, 5, 6]);
});
