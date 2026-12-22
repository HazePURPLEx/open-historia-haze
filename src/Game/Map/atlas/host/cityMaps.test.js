/*! Open Historia — the Living Atlas's downloaded city maps. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { resolveAssetTarget } from "../../../../../scripts/fetch-map-assets.mjs";
import { isAtlasPack } from "../data/resolveAtlasSource.js";

const read = (file) => fs.readFileSync(new URL(`../../../../../${file}`, import.meta.url), "utf8");
const list = JSON.parse(read("scripts/atlas-maps.json"));

test("each city map downloaded is the one its descriptor asks for, byte for byte", () => {
  assert.ok(list.assets.length > 0);
  for (const { path, bytes, sha256 } of list.assets) {
    const [, city] = path.match(/^public\/assets\/atlas\/([a-z-]+)-\d{8}\.pmtiles$/);
    const pack = JSON.parse(read(`scripts/demo/atlas/data/${city}.json`));
    assert.ok(isAtlasPack(pack));
    assert.deepEqual([path, bytes, sha256], [`public/assets/atlas/${pack.assetKey}.pmtiles`, pack.bytes, pack.sha256]);
    assert.ok(resolveAssetTarget(path, { root: "/game" }));
  }
});

test("a city map is never in Git, nor copied into a build (vite.config.ts)", () => {
  assert.match(read(".gitignore"), /^\/public\/assets\/atlas\/$/m);
  const dropped = read("vite.config.ts");
  for (const { path } of list.assets) assert.ok(dropped.includes(`'${path.replace(/^public\//, "")}'`), path);
});

test("npm run dev fetches what is missing first, from this list and not the world map's", () => {
  assert.equal(JSON.parse(read("package.json")).scripts.predev, "node scripts/fetch-map-assets.mjs --ensure --manifest scripts/atlas-maps.json");
});
