// One time only, not to be joined: an installed earlier build finds the one just published and updates to it.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const N = "Open Historia Fate Test";
const dir = path.join(process.env.LOCALAPPDATA, "Programs", "open-historia-fate-test");
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
spawnSync("taskkill", ["/im", `${N}.exe`, "/T", "/F"]);
await wait(1500);
execFileSync(path.resolve(process.argv[2]), ["/S"]);
console.log("installed the earlier build");
const start = Date.now();
spawn(path.join(dir, `${N}.exe`), [], { stdio: "ignore", detached: true }).unref();
let build = "";
for (const end = Date.now() + 240000; Date.now() < end && build !== process.env.GITHUB_RUN_ID; await wait(500)) {
  try { const k = await (await fetch("http://localhost:3100/api/app-kind")).json(); if (k.build !== build) { build = k.build; console.log(`running build ${build} after ${((Date.now() - start) / 1000).toFixed(1)} s`); } } catch { /* not up */ }
}
const log = path.join(process.env.APPDATA, N, "server", "data", "logs", "app.log");
console.log(fs.readFileSync(log, "utf8").split("\n").filter((l) => /updater|app\.files|client\.scenarios/.test(l)).slice(-25).join("\n"));
spawnSync("taskkill", ["/im", `${N}.exe`, "/T", "/F"]);
if (build !== process.env.GITHUB_RUN_ID) { console.error("it did not update"); process.exit(1); }
