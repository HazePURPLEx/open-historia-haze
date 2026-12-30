/*! Open Historia — photographs the night street in the game's own Electron © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// xvfb-run electron shoot.mjs is started by hand: electron <this folder>/shoot.mjs --page=<built app> --out=<folder> --ways=webgl,webgpu,more --views=0,1 --size=1280x720
import { app, BrowserWindow, net, protocol } from "electron";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const say = Object.fromEntries(process.argv.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("="))), [w, h] = (say.size || "1280x720").split("x").map(Number);
for (const [k, v] of [["enable-unsafe-webgpu"], ["use-webgpu-adapter", "swiftshader"], ["enable-unsafe-swiftshader"], ["ignore-gpu-blocklist"], ["force-device-scale-factor", "1"]]) app.commandLine.appendSwitch(k, v);
protocol.registerSchemesAsPrivileged([{ scheme: "trial", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.whenReady().then(async () => {
  protocol.handle("trial", (r) => net.fetch(pathToFileURL(path.join(say.page, "pages", new URL(r.url).pathname)).href)); const win = new BrowserWindow({ width: w, height: h, useContentSize: true, frame: false, show: true }); win.webContents.on("console-message", (e) => { if (e.level !== "info" && e.level !== "debug") console.log("PAGE", e.message.slice(0, 1500)); });
  await win.loadURL(`trial://app/${say.trial || "street"}/index.html?still`); const run = (code) => win.webContents.executeJavaScript(code, true);
  for (const way of (say.ways || "webgl,webgpu,more").split(",")) for (const v of (say.views || "0").split(",")) { try { const t = await run(`(async()=>{await trial.use("${way}");trial.stand(${v});trial.at(${say.at || 16});await trial.once();await trial.once();return trial.cost()})()`); await new Promise((go) => { setTimeout(go, 700); }); const shot = await win.webContents.capturePage(); fs.writeFileSync(path.join(say.out, `${say.trial || "street"}-${way}-${v}.png`), shot.toPNG()); console.log(way, v, JSON.stringify(t)); } catch (error) { console.log("FAILED", way, v, String(error?.stack || error)); } }
  app.quit();
});
