// Read only a few camera tiles. Never send location queries to a tile provider.
import { open } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { PMTiles } from "pmtiles";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { isAtlasPack } from "../../../../src/Game/Map/atlas/data/resolveAtlasSource.js";
import london from "./london.json" with { type: "json" };
import tokyo from "./tokyo.json" with { type: "json" };
import rio from "./rio.json" with { type: "json" };
import sparse from "./sparse.json" with { type: "json" };

export const samples = new Map([
  ["london", { pack: london, views: [
    { id: "thames", center: [-0.106, 51.506], zoom: 12 },
    { id: "hackney", center: [-0.055, 51.545], zoom: 14 },
    { id: "hackney-street", center: [-0.055, 51.545], zoom: 16 },
  ] }],
  ["tokyo", { pack: tokyo, views: [{ id: "tokyo", center: [139.765, 35.665], zoom: 12 }] }],
  ["rio", { pack: rio, views: [{ id: "rio", center: [-43.193, -22.967], zoom: 12 }] }],
  ["sparse", { pack: sparse, views: [{ id: "sparse", center: [11.7, 25], zoom: 12 }] }],
]);

export async function inspect(path, { pack, views }) {
  assert.ok(isAtlasPack(pack));
  const file = await open(path);
  try {
    assert.equal((await file.stat()).size, pack.bytes, "Wrong archive size");
    const hash = createHash("sha256");
    for await (const chunk of file.createReadStream({ autoClose: false })) hash.update(chunk);
    assert.equal(hash.digest("hex"), pack.sha256, "Wrong archive digest");

    const archive = new PMTiles({
      getKey: () => pack.assetKey,
      async getBytes(offset, length) {
        const { buffer, bytesRead } = await file.read(Buffer.alloc(length), 0, length, offset);
        return { data: buffer.buffer.slice(0, bytesRead) };
      },
    });
    const h = await archive.getHeader();
    const meta = await archive.getMetadata();
    assert.deepEqual([h.specVersion, h.tileType, h.minZoom, h.maxZoom], [3, 1, pack.minZoom, pack.maxZoom]);
    // go-pmtiles truncates bounds to 1e-7 degrees in the header.
    assert.ok([h.minLon, h.minLat, h.maxLon, h.maxLat].every((v, i) =>
      Math.abs(v - pack.bounds[i]) < 1.01e-7), "Wrong region");
    assert.equal(meta.version, "4.15.2");
    console.log(pack.id, h.numAddressedTiles, "tiles", meta.version, meta["planetiler:osm:osmosisreplicationtime"]);
    const rows = [];
    for (let z = h.minZoom; z <= h.maxZoom; z++) {
      const row = { z };
      const seen = new Set();
      for (const { center: [lon, lat] } of views) {
        const x = Math.floor((lon + 180) / 360 * 2 ** z);
        const y = Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) * 2 ** (z - 1));
        if (seen.has(x + "/" + y)) continue;
        seen.add(x + "/" + y);
        const tile = await archive.getZxy(z, x, y);
        if (!tile) continue;
        const { layers } = new VectorTile(new Pbf(new Uint8Array(tile.data)));
        for (const layer of ["roads", "water", "landuse", "buildings", "places"]) {
          for (let i = 0; i < (layers[layer]?.length || 0); i++) {
            const { properties: p, type } = layers[layer].feature(i);
            const count = key => { row[key] = (row[key] || 0) + 1; };
            if (layer === "roads") {
              if (["highway", "major_road", "minor_road", "path", "rail"].includes(p.kind)) count(p.kind);
              if (p.is_bridge === true) count("bridge");
              if (p.is_tunnel === true) count("tunnel");
              if (p.name) count("named");
              if (p.layer != null) count("level");
            }
            if (layer === "water") count(["unknown", "point", "line", "area"][type]);
            if (layer === "landuse" && p.kind === "park") count("park");
            if (layer === "buildings" && type === 3 && p.kind === "building") count("building");
            if (layer === "places" && p.name && ["macrohood", "neighbourhood"].includes(p.kind)) count(p.kind);
          }
        }
      }
      rows.push(row);
    }
    console.table(rows);
    return rows;
  } finally {
    await file.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await inspect(process.argv[2], samples.get(process.argv[3] ?? "london"));
}
