#!/usr/bin/env node
// Tries the owner's test app the way it is used, on the Windows machine that built it, before it is published
// (.github/workflows/desktop-test.yml): a client's folder with Fate: Rise to Power in it, the installer run beside it,
// and the app opened twice.
//
//   node scripts/check-test-client.mjs --setup <installer.exe> --out <folder for the screenshot and the log>
//
// It writes to this user's own app folders, so it refuses to run where a client or a test app already is.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import JSZip from "jszip";

const ROOT = path.join(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const flag = (name) => process.argv[process.argv.indexOf(name) + 1];
const setup = path.resolve(flag("--setup"));
const out = path.resolve(flag("--out"));
const NAME = "Open Historia Fate Test";
const SCENARIO = "fate-rise-to-power";
const client = path.join(process.env.APPDATA, "Open Historia Fate");
const own = path.join(process.env.APPDATA, NAME);
// A one-click installer names its folder after package.json's name, which the workflow stamps.
const exe = path.join(process.env.LOCALAPPDATA, "Programs", "open-historia-fate-test", `${NAME}.exe`);

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const check = (ok, what) => {
  if (!ok) throw new Error(`Not so: ${what}`);
  console.log(`ok  ${what}`);
};
const until = async (address, seconds) => {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await wait(250)) {
    try {
      const reply = await fetch(address);
      if (reply.ok) return await reply.json();
    } catch { /* not up yet */ }
  }
  throw new Error(`Nothing answered at ${address} in ${seconds} s`);
};
const kill = (child) => spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
const contents = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => {
  const file = path.join(entry.parentPath, entry.name);
  return `${path.relative(dir, file)} ${crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex")}`;
}).sort().join("\n");

for (const dir of [client, own, path.dirname(exe)]) if (fs.existsSync(dir)) throw new Error(`${dir} is already there: this check is for a clean machine.`);
fs.mkdirSync(out, { recursive: true });

// A client's library, made by the game's own server from the scenario's zip.
const zipName = fs.readdirSync(path.join(ROOT, "scenarios")).filter((name) => name.startsWith("Fate-Rise-to-Power-")).sort().at(-1);
const zip = await JSZip.loadAsync(fs.readFileSync(path.join(ROOT, "scenarios", zipName)));
const { restoreBundleFiles } = await import(url.pathToFileURL(path.join(ROOT, "src", "runtime", "bundleFiles.js")));
const held = {
  has: (name) => Boolean(zip.file(name)),
  bytes: (name) => zip.file(name).async("uint8array"),
  text: (name) => zip.file(name).async("string"),
};
const bundle = await restoreBundleFiles(JSON.parse(await held.text("scenario.json")), held);
const server = spawn(process.execPath, [path.join(ROOT, "server", "server.js")], { env: { ...process.env, OH_DATA_DIR: path.join(client, "server", "data"), PORT: "3000" }, stdio: "ignore" });
await until("http://localhost:3000/api/scenarios", 60);
// The client has it from its zip, as he imported it: this version of the game ships it too (server/bundledScenarios.js), so its own is taken out first.
const taken = await fetch(`http://localhost:3000/api/scenarios/${SCENARIO}`, { method: "DELETE" });
check(taken.ok || taken.status === 404, "the client starts without the one this version ships");
const imported = await fetch("http://localhost:3000/api/scenarios/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bundle) });
check(imported.ok, `${zipName} is in the client's library`);
kill(server);
await wait(1000);
const shipped = path.join(client, "server", "data", "bundled-scenarios.json");
if (fs.existsSync(shipped)) fs.writeFileSync(shipped, JSON.stringify({ ...JSON.parse(fs.readFileSync(shipped, "utf8")), [SCENARIO]: undefined }, null, 2));
const before = contents(client);

const opened = async (name) => {
  const start = Date.now();
  const child = spawn(exe, [], { stdio: "ignore" });
  const kind = await until("http://localhost:3100/api/app-kind", 300);
  const { scenarios, selectedScenarioId } = await until("http://localhost:3100/api/scenarios", 30);
  console.log(`${name}: up in ${((Date.now() - start) / 1000).toFixed(1)} s`);
  return { child, kind, scenarios, selectedScenarioId };
};

try {
  const size = Math.round(fs.statSync(setup).size / 1e6);
  const start = Date.now();
  execFileSync(setup, ["/S"]);
  check(fs.existsSync(exe), `installed in ${Math.round((Date.now() - start) / 1000)} s from ${size} MB`);

  const first = await opened("first start, with the map to download");
  check(first.kind.channel === "test", "it knows it is the test app");
  check(first.selectedScenarioId === SCENARIO, "Fate: Rise to Power is there and selected");
  check(new Set(first.scenarios.map((scenario) => scenario.name)).size === first.scenarios.length, `each scenario once: ${first.scenarios.map((scenario) => scenario.name).join(", ")}`);
  await wait(20000);
  spawnSync("powershell", ["-NoProfile", "-Command", `Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object System.Drawing.Bitmap $b.Width,$b.Height; [System.Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size); $i.Save('${path.join(out, "opened.png")}')`]);
  kill(first.child);
  await wait(2000);

  const second = await opened("second start");
  check(second.scenarios.length === first.scenarios.length, "the same scenarios at the second start");
  kill(second.child);
  await wait(1000);
  check(contents(client) === before, "the client's folder is exactly as it was");
} finally {
  const log = path.join(own, "server", "data", "logs", "app.log");
  if (fs.existsSync(log)) fs.copyFileSync(log, path.join(out, "app.log"));
}
