/*! Open Historia — every shader a made world asks for, taken as the graphics card gets them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node shaders.mjs <folder> <shots.json>      The first shot of the file is drawn, with its crowd. Then time them with Windows' own compiler: docs/integration/worlds/windows-shaders.md.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { browse, serve } from "./shoot.mjs";

const [, , dir, list] = process.argv; fs.mkdirSync(dir, { recursive: true }); const tmp = fs.mkdtempSync("/tmp/shaders-"), { server, url } = await serve(tmp), browser = await browse(), page = await browser.newPage(); page.setDefaultTimeout(600000);
await page.addInitScript(() => { const P = WebGL2RenderingContext.prototype, put = P.shaderSource; window.sums = []; P.shaderSource = function (s, text) { window.sums.push([this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER ? "vert" : "frag", text]); return put.call(this, s, text); }; });
await page.goto(url); await page.waitForFunction("window.ready"); const shot = JSON.parse(fs.readFileSync(list, "utf8"))[0]; await page.evaluate((one) => window.shoot(one).then(() => 1), { ...shot, w: 480, h: 272 });
const all = new Map((await page.evaluate(() => window.sums)).map(([kind, text]) => [crypto.createHash("md5").update(text).digest("hex").slice(0, 8) + `.${kind}`, text])); for (const [name, text] of all) { const own = (/#define SHADER_NAME (\S+)/.exec(text) || [])[1] || "raw"; fs.writeFileSync(path.join(dir, `${own}-${name}`), text); } console.log(all.size, "shaders");
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
