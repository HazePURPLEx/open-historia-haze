/*! Open Historia — London: writes the opening's people in coarser cuts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// MESHOPT=<node_modules with meshoptimizer> node scripts/space-age/london/fewer.mjs <folder with the made files> <shots, by commas>   writes people-<place>.bin (packed) for each.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), [, , files, names] = process.argv, tmp = fs.mkdtempSync("/tmp/fewer-");
await build({ entryPoints: [path.join(here, "fewer.js")], outfile: path.join(tmp, "in.js"), bundle: true, format: "esm", external: ["*/people-worker.js"], nodePaths: [process.env.MESHOPT, path.resolve(here, "../../../node_modules")].filter(Boolean), define: { "import.meta.env": "undefined" }, logLevel: "warning" });
const { server, url } = await serve(tmp, path.relative(path.resolve(here, "../made-worlds"), path.join(tmp, "in.js"))), browser = await browse();
for (const name of names.split(",")) { const page = await watched(browser, url); await page.waitForFunction(() => window.ready); const { table, index, said } = await page.evaluate((one) => window.fewer(one), name), head = Buffer.from(JSON.stringify(table)), first = Buffer.alloc(4); first.writeUInt32LE(head.length); const file = zlib.gzipSync(Buffer.concat([first, head, Buffer.alloc(-head.length & 3), Buffer.from(index, "base64")]), { level: 9 }), to = path.join(files, `people-${name}.bin`); fs.writeFileSync(to, file); console.log(to, `${(file.length / 1e6).toFixed(1)} MB`); console.log(said.join("\n")); await page.close(); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
