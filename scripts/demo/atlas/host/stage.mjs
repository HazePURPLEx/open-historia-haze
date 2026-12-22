/*! Open Historia — verify local Living Atlas packs before a desktop trial. AGPL-3.0-or-later. */
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { copyFile, mkdir, readFile, rename, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { isAtlasPack } from "../../../../src/Game/Map/atlas/data/resolveAtlasSource.js";

const [directory, ...cities] = process.argv.slice(2);
if (!directory || !cities.length || cities.some(city => !["london", "tokyo", "rio"].includes(city))) {
  throw Error("Usage after npm run build: node scripts/demo/atlas/host/stage.mjs <pack-directory> london [tokyo rio]");
}
await stat("dist/index.html");
const target = "dist/assets/atlas";
await mkdir(target, { recursive: true });
for (const city of new Set(cities)) {
  const pack = JSON.parse(await readFile(new URL(`../data/${city}.json`, import.meta.url)));
  if (!isAtlasPack(pack) || pack.id !== city) throw Error("Invalid reference descriptor");
  const name = pack.assetKey + ".pmtiles";
  const staged = join(target, name + "." + process.pid + ".part");
  try {
    await copyFile(join(directory, name), staged);
    if ((await stat(staged)).size !== pack.bytes) throw Error("Wrong length for " + name);
    const hash = createHash("sha256");
    for await (const part of createReadStream(staged)) hash.update(part);
    if (hash.digest("hex") !== pack.sha256) throw Error("Checksum mismatch for " + name);
    await rename(staged, join(target, name));
    console.log("Verified and staged", name, pack.bytes);
  } finally {
    await rm(staged, { force: true });
  }
}
