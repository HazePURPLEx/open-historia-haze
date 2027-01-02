/*! Open Historia — the trial app for the made worlds: what runs before the game's own files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its own folder on the computer, named before anything asks for one, and on the first start a game to begin with put into it. Then the game's own app starts (electron/bootstrap.cjs).
const fs = require("node:fs"), path = require("node:path"), { app, dialog } = require("electron"), { MULTIPLAYER_APP_NAME: NAME } = require("./electron/channel.cjs");

app.setName(NAME);
// (It comes in several zips, pack.py. Without one of them pictures or people would be missing, and nobody would know why.)
const list = path.join(__dirname, "parts.json"), here = path.join(__dirname, "..", ".."), lacks = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")).flatMap((files, n) => (files.every((one) => fs.existsSync(path.join(here, one))) ? [] : [`part ${n + 1}`])) : fs.existsSync(path.join(__dirname, "in-parts")) ? ["the part with the highest number"] : [];
const into = path.join(app.getPath("userData"), "server", "data"), from = path.join(__dirname, "first-game");
if (!fs.existsSync(into) && fs.existsSync(from)) { fs.mkdirSync(path.dirname(into), { recursive: true }); fs.cpSync(from, into, { recursive: true }); }
// How smoothly the way down from space runs here (meter.js): shown on the screen after the landing, and written into a file beside the program.
const meter = fs.readFileSync(path.join(__dirname, "meter.js"), "utf8"), told = "[fate-meter]";
app.on("web-contents-created", (_, page) => { page.on("dom-ready", () => { void page.executeJavaScript(meter).catch(() => {}); }); page.on("console-message", (event, level, old) => { const text = String(event?.message ?? old ?? ""); if (text.startsWith(told)) fs.appendFile(path.join(here, "The way down.txt"), `${new Date().toLocaleString()}\n${text.slice(told.length)}\n\n`, () => {}); }); });
// (The page keeps its settings by address: never the one of the game or of its test app.)
if (!process.env.PORT) process.env.PORT = "3277";
if (lacks.length) { dialog.showErrorBox(NAME, `Not everything is here yet. Please unpack ${lacks.join(" and ")} into the same place as the others, then start again.`); app.exit(1); } else require("./electron/bootstrap.cjs");
