/*! Open Historia — photographs the swamp's animals before grey, to judge how they are built © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/beastSheet.mjs <out.jpg> [walker,lurker,lampkin] [front,side,back,head,walk]      (JAW=1: with its mouth open)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse, watched } from "./shoot.mjs";

const [, , out, names = "walker,lurker,lampkin", views = "front,head"] = process.argv, here = path.dirname(fileURLToPath(import.meta.url)), text = (await build({ entryPoints: [path.join(here, "beastSheetPage.js")], bundle: true, write: false, format: "iife", define: { "import.meta.env": "undefined", "import.meta.url": "undefined" }, logLevel: "error" })).outputFiles[0].text;
const server = http.createServer((ask, answer) => { answer.setHeader("content-type", ask.url === "/p.js" ? "text/javascript" : "text/html"); answer.end(ask.url === "/p.js" ? text : '<body><canvas id="c"></canvas><script src="/p.js"></script>'); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const browser = await browse(); try { const page = await watched(browser, `http://localhost:${server.address().port}/`), { told, url } = await page.evaluate(([a, b, more]) => window.sheet(a, b, more), [names.split(","), views.split(","), { jaw: Number(process.env.JAW) || 0 }]); fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); console.log(told.join("\n")); } finally { await browser.close(); server.close(); }
