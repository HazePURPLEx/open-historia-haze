/*! Open Historia — the trial app for the made worlds: what runs before the game's own files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its own folder on the computer, named before anything asks for one, and on the first start a game to begin with put into it. Then the game's own app starts (electron/bootstrap.cjs).
const fs = require("node:fs"), path = require("node:path"), { app } = require("electron"), { MULTIPLAYER_APP_NAME: NAME } = require("./electron/channel.cjs");

app.setName(NAME);
const into = path.join(app.getPath("userData"), "server", "data"), from = path.join(__dirname, "first-game");
if (!fs.existsSync(into) && fs.existsSync(from)) { fs.mkdirSync(path.dirname(into), { recursive: true }); fs.cpSync(from, into, { recursive: true }); }
// (The page keeps its settings by address: never the one of the game or of its test app.)
if (!process.env.PORT) process.env.PORT = "3277";
require("./electron/bootstrap.cjs");
