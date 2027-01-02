/*! Open Historia — the trial app for the made worlds: the private copy of the game as a Windows app of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
//   node scripts/space-age/trial-app/build.mjs <built game> <unpacked Electron> <new folder> [a data folder to begin with]
// Then pack.py makes zips of it.
// Not a release and not an update of anything: a folder to unpack and start. It is the game's own app with another name (so that its saves, settings and windows are its own), without updates, and
// without taking anything over from an installed game. For that it runs as the multiplayer build does (electron/main.cjs: no feed, no payload, no carrying over), under the name below. Nothing of
// the game's own files is changed: the name is put into the copy.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildScenarioDiplomacyServerBundle, RUNTIME_DEPENDENCIES } from "../../package-desktop.mjs";

const NAME = "Fate Worlds Trial 5", ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../.."), [built, electron, out, first] = process.argv.slice(2).map((each) => path.resolve(each));
if (!built || !electron || !out) throw new Error("Say which built game, which unpacked Electron and which new folder.");
if (fs.existsSync(out)) throw new Error(`${out} is there already.`);
const app = path.join(out, "resources", "app"), copy = (from, to, filter = () => true) => fs.cpSync(from, path.join(app, to), { recursive: true, filter, dereference: true });
fs.cpSync(electron, out, { recursive: true }); fs.rmSync(path.join(out, "resources", "default_app.asar"), { force: true });
if (fs.existsSync(path.join(out, "electron.exe"))) fs.renameSync(path.join(out, "electron.exe"), path.join(out, `${NAME}.exe`));
const own = (from) => !/\.test\.js$/.test(from) && !from.endsWith(".map");
copy(built, "dist", own); copy(path.join(ROOT, "electron"), "electron", (from) => own(from) && !/channel\.json$|build-id\.json$/.test(from)); copy(path.join(ROOT, "server"), "server", (from) => own(from) && path.relative(path.join(ROOT, "server"), from).split(path.sep)[0] !== "data");
for (const file of ["scripts/fetch-map-assets.mjs", "scripts/map-assets.json", "LICENSE"]) copy(path.join(ROOT, file), file); buildScenarioDiplomacyServerBundle(path.join(app, "server", "scenarioDiplomacyReview.generated.mjs"));
// The packages its server needs, and what those need.
const seen = new Set(), take = (name, from) => { let dir = from; while (!fs.existsSync(path.join(dir, "node_modules", name))) { const up = path.dirname(dir); if (up === dir) throw new Error(`${name} isn't installed.`); dir = up; } const at = path.join(dir, "node_modules", name), to = path.relative(ROOT, at); if (seen.has(to)) return; seen.add(to); copy(at, to); for (const next of Object.keys(JSON.parse(fs.readFileSync(path.join(at, "package.json"), "utf8")).dependencies || {})) take(next, at); };
for (const name of RUNTIME_DEPENDENCIES) take(name, ROOT);
const channel = path.join(app, "electron", "channel.cjs"), said = fs.readFileSync(channel, "utf8"), line = /MULTIPLAYER_APP_NAME = "[^"]+"/; if (!line.test(said)) throw new Error("electron/channel.cjs no longer names the multiplayer build that way."); fs.writeFileSync(channel, said.replace(line, `MULTIPLAYER_APP_NAME = "${NAME}"`)); fs.writeFileSync(path.join(app, "electron", "channel.json"), JSON.stringify({ channel: "multiplayer" }));
for (const file of ["first.cjs", "meter.js"]) fs.copyFileSync(path.join(ROOT, "scripts/space-age/trial-app", file), path.join(app, file)); if (first) copy(first, "first-game", (from) => path.relative(first, from).split(path.sep)[0] !== "logs");
const { version, type } = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")); fs.writeFileSync(path.join(app, "package.json"), JSON.stringify({ name: "fate-worlds-trial", productName: NAME, version, type, main: "first.cjs" }, null, 2));
console.log(`${NAME}: ${out}`);
