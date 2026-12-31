/*! Open Historia — makes the page of one colony by itself, as a folder © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node tryPage.mjs <folder> <picture.jpg>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../../../.."), [, , out, picture] = process.argv; fs.mkdirSync(out, { recursive: true });
await build({ bundle: true, minify: true, format: "iife", target: "es2022", jsx: "automatic", entryPoints: [path.join(here, "show.jsx")], outfile: path.join(out, "page.js"), define: { "import.meta.env": "{}", "import.meta.url": "undefined", "process.env.NODE_ENV": "\"production\"" }, nodePaths: [path.join(root, "node_modules")], loader: { ".woff2": "empty", ".png": "empty", ".webp": "empty" }, logLevel: "error" }); fs.copyFileSync(picture, path.join(out, "town.jpg"));
fs.writeFileSync(path.join(out, "index.html"), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fate: the page of a colony</title><link rel="stylesheet" href="page.css"><style>html,body{margin:0;background:#0d1115}#page{display:flex;flex-direction:column;min-height:100vh}#page>main{flex:1}.oh-show{align-items:center;background:#1a2026;color:#f4f1ea;display:flex;flex-wrap:wrap;font:500 .95rem/1.4 Figtree,system-ui,sans-serif;gap:.5rem 1rem;padding:.6rem 1.75rem}.oh-show span:nth-child(2){flex:1}.oh-show button{background:none;border:1px solid #57626c;border-radius:9px;color:inherit;cursor:pointer;font:inherit;min-height:2.75rem;padding:.3rem 1rem}</style></head><body><div id="page"></div><script src="page.js"></script></body></html>`);
