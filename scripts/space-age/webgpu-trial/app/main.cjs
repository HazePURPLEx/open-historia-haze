/*! Open Historia — a small app to try looks and speeds on a real computer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not the game, and it knows nothing of it: its own window, its own settings folder, no server, no network. trials.json lists the pages it can show; any page works, and one that
// sets window.trial (see page.js) also gets buttons for its ways of drawing, its places and the full test.
const { app, BrowserWindow, Menu, clipboard, ipcMain, net, protocol, session } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const FREE = process.argv.includes("--free"), SOFT = process.argv.includes("--soft"), pages = path.join(__dirname, "pages");
app.setPath("userData", path.join(app.getPath("appData"), "Fate Street Test"));
// As the game has it (electron/main.cjs).
app.commandLine.appendSwitch("ignore-gpu-blocklist"); app.commandLine.appendSwitch("disable-gpu-process-crash-limit");
// For the full test only: draw as fast as the card can, not as often as the screen shows.
if (FREE) { app.commandLine.appendSwitch("disable-frame-rate-limit"); app.commandLine.appendSwitch("disable-gpu-vsync"); }
// (Only for trying it on a computer without a graphics card.)
if (SOFT) { app.commandLine.appendSwitch("enable-unsafe-webgpu"); app.commandLine.appendSwitch("use-webgpu-adapter", "swiftshader"); app.commandLine.appendSwitch("enable-unsafe-swiftshader"); }
protocol.registerSchemesAsPrivileged([{ scheme: "trial", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

const trials = () => JSON.parse(fs.readFileSync(path.join(__dirname, "trials.json"), "utf8")), notes = () => path.join(app.getPath("userData"), "numbers.txt");
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  protocol.handle("trial", (request) => { const file = path.normalize(path.join(pages, decodeURIComponent(new URL(request.url).pathname))); return file.startsWith(pages + path.sep) && fs.existsSync(file) ? net.fetch(pathToFileURL(file).href) : new Response("", { status: 404 }); });
  session.defaultSession.webRequest.onBeforeRequest((d, done) => done({ cancel: !/^(trial|file|blob|data|devtools):/.test(d.url) }));
  const win = new BrowserWindow({ width: 1600, height: 900, backgroundColor: "#020a0d", title: "Fate Street Test", show: false, webPreferences: { preload: path.join(__dirname, "preload.cjs"), backgroundThrottling: false } }); win.maximize(); win.show();
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" })); win.webContents.on("before-input-event", (e, k) => { if (k.type === "keyDown" && k.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (k.type === "keyDown" && k.key === "F12") win.webContents.toggleDevTools(); });
  win.webContents.on("render-process-gone", (_, d) => { fs.appendFileSync(notes(), `\nThe page went away: ${d.reason}\n`); win.reload(); });
  const open = (n) => win.loadURL(`trial://app/${trials()[n]?.page || trials()[0].page}`), panel = fs.readFileSync(path.join(__dirname, "panel.js"), "utf8"); win.webContents.on("dom-ready", () => win.webContents.executeJavaScript(panel).catch((e) => console.error(e)));
  const card = app.getGPUInfo("complete").then((i) => { const d = (i.gpuDevice || []).map((g) => [g.active ? "in use" : "idle", g.deviceString || `${g.vendorId}:${g.deviceId}`, g.driverVersion].filter(Boolean).join(" ")); return [i.auxAttributes?.glRenderer, ...d].filter(Boolean).join(" | "); }, () => "");
  ipcMain.handle("trial-know", async () => ({ trials: trials().map((t) => t.name), free: FREE, card: await card, electron: process.versions.electron, chrome: process.versions.chrome, system: `${process.platform} ${require("node:os").release()}`, processor: require("node:os").cpus()[0]?.model, memory: Math.round(require("node:os").totalmem() / 2 ** 30) }));
  ipcMain.on("trial-open", (_, n) => open(Number(n) || 0)); ipcMain.on("trial-copy", (_, text) => clipboard.writeText(String(text).slice(0, 60000))); ipcMain.on("trial-keep", (_, text) => { fs.mkdirSync(path.dirname(notes()), { recursive: true }); fs.appendFileSync(notes(), `\n${new Date().toISOString()}\n${String(text).slice(0, 60000)}\n`); });
  ipcMain.on("trial-again", (_, free) => { app.relaunch({ args: [...process.argv.slice(1).filter((a) => a !== "--free"), ...(free ? ["--free"] : [])] }); app.exit(0); });
  await open(0);
});
app.on("window-all-closed", () => app.quit());
