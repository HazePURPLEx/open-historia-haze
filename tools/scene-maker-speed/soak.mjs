// Whether the scene maker stays small and right when it is used for long: somebody new again and again (as "Surprise me" makes them, but the same ones every time), undone and done again, saved, and scenes from before opened in between.
//   PLAYWRIGHT=/path/to/playwright CHROME=/usr/bin/google-chrome node tools/scene-maker-speed/soak.mjs [game folder: this one] [--people 24] [--from 10] [--out numbers.json]
// From the `--from`th on nothing may grow any more: what the page holds (its own memory and the shapes and pictures in it) and how many pictures and shapes the graphics card holds. It says so and ends with 1 if something does,
// if an undone, saved or opened scene isn't what it was, or if the page says an error. About a minute. How long a press took is told too, but judged by nobody: the painting is left out but for one picture each, as it is the processor's work where there is no graphics card.
// Nothing is sent, and what is saved is in a browser that is thrown away.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT || "playwright"), argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv.splice(i, 2)[1]; };
const many = +opt("people", 24), from = +opt("from", 10), outFile = opt("out", ""), dir = path.resolve(argv[0] || path.join(import.meta.dirname, "../.."));
// How much more there may be at the end than after the `--from`th: what is worn differs from one to the next, so it goes up and down by about this much.
const ROOM = { megabytes: 60, pictures: 15, shapes: 25 };
const TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".json": "application/json", ".css": "text/css", ".woff2": "font/woff2" };
const page = `<!doctype html><link rel="stylesheet" href="/src/SceneMaker/style.css"><script type="importmap">{"imports":{"react":"/tools/scene-maker-moves/react-stand-in.js","three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><div id="m" class="maker" style="position:fixed;inset:0"></div><script type="module">
import { openMaker } from "/src/SceneMaker/js/main.js"; import { anyhead } from "/src/SceneMaker/js/people/anyhead.js"; window.anyhead = anyhead; window.start = async () => { window.maker = await openMaker(document.getElementById("m"), { base: "/public/scene-maker/assets/", light: false, quality: "low", reach: async () => null }); }; window.ready = true;
</script>`;
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") { r.setHeader("content-type", "text/html"); return r.end(page); } try { const d = fs.readFileSync(path.join(dir, u)); r.setHeader("content-type", TYPES[path.extname(u)] || "application/octet-stream"); r.end(d); } catch { r.statusCode = 404; r.end(); } }).listen(0, "127.0.0.1"); await new Promise((r) => server.once("listening", r));

const IN_PAGE = async () => {
  const app = maker.page.app, stage = app.stage, crew = maker.crew, people = crew.people, wait = (ms) => new Promise((r) => setTimeout(r, ms)), copy = (v) => JSON.parse(JSON.stringify(v)), paint = stage.render, px = new Uint8Array(4), gl = stage.renderer.getContext();
  stage.render = () => false; stage.rest = () => {};   // (painted by hand, once for each of them)
  const S = window.S = {
    paint() { paint(0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); },
    // Until everybody has on what the scene says, long hair laid and all
    async there() { for (const w of ["him", "her"]) { const c = crew.get(crew.on), on = () => !c.late?.[w] && c.worn[w]?.[1] === JSON.stringify(app.lookOf(w, app.scene.people[w])), end = performance.now() + 20000; while (!on()) { if (performance.now() > end) throw new Error(`${w} never came`); await wait(5); } let s; do { s = c.people[w].settled; await s; } while (s !== c.people[w].settled); } },
    async somebody(i) { const w = i % 4 === 3 ? "him" : "her", { shape, look } = anyhead(w, `soak ${i}`, { last: app.scene.people[w].look?.head }), t = performance.now(); app.edit(() => { app.scene.people[w] = { shape, look }; }, { people: w }); app.showTool(); await S.there(); const took = performance.now() - t; S.paint(); return took; },
    who: () => JSON.stringify(copy(app.scene.people)),
    // What stands in the page: the shape of each of them as it is drawn, their head and what they have on
    drawn: () => ["him", "her"].map((w) => { const p = people[w]; return `${p.whole?.key ?? ""} ${Object.values(p.worn).map((o) => o.key).sort().join()} ${p.meshes.filter((m) => m.visible).map((m) => { let sum = 0; const a = m.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 7) sum += a[i] * (1 + i % 5); return sum.toFixed(3); }).sort().join()}`; }).join(" | "),
    async back(n) { const now = S.who(), seen = S.drawn(); for (let i = 0; i < n; i++) app.undo(); const other = S.who() !== now; await S.there(); S.paint(); for (let i = 0; i < n; i++) app.redo(); await S.there(); S.paint(); return !other ? "undo changed nothing" : S.who() !== now ? "somebody else after undo and redo" : S.drawn() !== seen ? `drawn differently after undo and redo: ${seen} / ${S.drawn()}` : ""; },
    kept: () => JSON.parse(localStorage.getItem("maker-scenes") || "{}"),
    async save() { const now = S.who(); if (!(await app.save())) return "not saved"; return JSON.stringify(S.kept()[app.id]?.what?.people) === now ? "" : "saved as somebody else"; },
    async open(id) { await app.open(id); app.play(false); await S.there(); S.paint(); return app.id === id ? "" : "not opened"; },
  };
  // Scenes as they were made before: without a version, with hair under its old name, with hardly anything said of anybody, one move alone
  const old = [["Old one", "talk", { him: {}, her: { look: { hair: "long" } } }], ["Old two", "dance", { him: { shape: { weight: .3 }, look: { wear: { top: "tee" } } }, her: { shape: {}, look: { hair: "bob", wear: { onepiece: "dress" } } } }]];
  for (const [name, start, who] of old) { const { moves, place } = copy(app.starts.find((s) => s.key === start).make ? soundOf(app.starts.find((s) => s.key === start)) : {}); await app.bring(new File([JSON.stringify(name === "Old one" ? { name, place, people: who, moves } : { ...moves[0], name, place, people: who })], `${name}.json`)); }
  function soundOf(s) { const made = s.make(); return { place: s.place, moves: made.moves || [made] }; }
  S.ids = Object.entries(S.kept()).filter(([, v]) => v.name.startsWith("Old")).map(([id]) => id); if (S.ids.length !== 2) throw new Error("the old scenes weren't taken in");
  await S.open(S.ids[0]); app.openTool("people");
};
const errors = [], launch = process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--use-angle=vulkan", "--ignore-gpu-blocklist", "--no-sandbox"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
const b = await chromium.launch(launch), ctx = await b.newContext({ viewport: { width: 400, height: 300 } }), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); p.on("pageerror", (e) => errors.push(e.message.slice(0, 300))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction("window.ready"); await p.evaluate(() => window.start()); await p.evaluate(IN_PAGE);
const say = (what, why) => { if (why) errors.push(`${what}: ${why}`); }, rows = [], times = [];
const weigh = async (n) => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"), { textures, geometries } = await p.evaluate(() => ({ ...maker.stage.renderer.info.memory })); rows.push({ people: n, megabytes: Math.round((h.usedSize + (h.backingStorageSize || 0)) / 1e6), pictures: textures, shapes: geometries }); console.log(JSON.stringify(rows.at(-1))); };
await weigh(0);
for (let i = 1; i <= many; i++) {
  times.push(await p.evaluate((i) => S.somebody(i), i));
  if (i % 5 === 0) say(`after ${i}, undo`, await p.evaluate(() => S.back(2)));
  if (i % 6 === 0) { say(`after ${i}, save`, await p.evaluate(() => S.save())); say(`after ${i}, an old scene`, await p.evaluate((k) => S.open(S.ids[k]), (i / 6) % 2)); await p.evaluate(() => maker.page.app.openTool("people")); }
  if (i === from || i === many || i % 6 === 0) await weigh(i);
}
const then = rows.find((r) => r.people === from) || rows[0], last = rows.at(-1); for (const k in ROOM) if (last[k] > then[k] + ROOM[k]) errors.push(`${k} grew from ${then[k]} after ${then.people} people to ${last[k]} after ${last.people}`);
const sorted = [...times].sort((x, y) => x - y), sum = { press: { middle: Math.round(sorted[sorted.length >> 1]), longest: Math.round(sorted.at(-1)) }, rows, errors }; console.log(JSON.stringify(sum.press)); console.log(errors.length ? `NOT RIGHT\n${errors.join("\n")}` : `All right: nothing grew after ${from} people, and what was undone, saved and opened is what it was.`);
if (outFile) fs.writeFileSync(outFile, JSON.stringify(sum, null, 1)); await b.close(); server.close(); process.exit(errors.length ? 1 : 0);
