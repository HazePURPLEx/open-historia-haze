// Saving, opening, files, drafts, the pretend AI.
import { open, errs } from "./lib.mjs"; const p = await open({ w: 1366, h: 768 }); const J = (f, a) => p.evaluate(f, a), T = (n, ok, more = "") => console.log(ok ? "ok  " : "BAD ", n, more);
await J(() => { app.stage.render = () => {}; window.nap = (ms) => new Promise((r) => setTimeout(r, ms)); window.S = () => JSON.stringify(app.scene); window.diff = (a, b) => { a = JSON.parse(a); b = JSON.parse(b); const d = []; const cmp = (x, y, path) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (typeof x === "number" && typeof y === "number" && Math.abs(x - y) < 2e-4) return; if (x && y && typeof x === "object" && typeof y === "object") { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) cmp(x[k], y[k], `${path}.${k}`); } else d.push(`${path}: ${JSON.stringify(x)?.slice(0, 60)} -> ${JSON.stringify(y)?.slice(0, 60)}`); }; cmp(a, b, ""); return d.slice(0, 6).join("; "); }; });
await J(async () => { await app.begin_(app.starts[0]); app.play(false); await nap(300); });
// act: one Undo
T("one Undo takes back a 'Keep moving'", await J(async () => { await app.begin_(app.starts[1]); return true; }).catch(() => false));
await p.waitForTimeout(500); await J(() => document.querySelectorAll("dialog button")[1]?.click()); await p.waitForTimeout(1500); await J(() => app.play(false));
T("act undo", await J(async () => { app.openTool("together", { tab: "act" }); await nap(50); const b = S(); [...document.querySelectorAll(".panel button")].find((x) => x.textContent === "Dance").click(); await nap(50); const h = app.pose.hold; app.undo(); return (S() === b && h === 8) || diff(b, S()); }) === true);
// dress and shape, save
await J(() => { app.openTool(null); app.edit(() => { app.scene.people.her.shape = { height: .5, jaw: -.4 }; app.scene.people.her.look = { hair: "bob", hairColour: "#123456", skin: "tan" }; }, { people: "her" }); });
for (const name of ["Plain", "<img src=x onerror=window.hacked=1>", "\"Quotes\" & 'more' \u{1F600} \u202Eabc", "x".repeat(200), "   "]) {
  await J(() => { void app.save({ as: true }); }); await p.waitForSelector("dialog input"); await p.fill("dialog input >> nth=0", name); await p.fill("dialog input >> nth=1", "Dance, dance,, DANCE , <b>x</b>,"); await p.keyboard.press("Enter"); await p.waitForTimeout(700);
  const still = await J(() => Boolean(document.querySelector("dialog"))); if (still) await p.keyboard.press("Escape"); await p.waitForTimeout(100); console.log("saved as", JSON.stringify(name.slice(0, 30)), "| dialog still up:", still, "|", await p.said(), "| words", await J(() => JSON.stringify(app.move.words)), await J(() => app.dirty)); }
T("no script ran", !(await J(() => window.hacked)));
const list = await J(() => JSON.parse(localStorage["maker-scenes"] || "null") ? Object.values(JSON.parse(localStorage["maker-scenes"])).map((v) => v.name) : Object.keys(localStorage)); console.log(list);
T("open again the same", await J(async () => { const id = app.id, was = S(); await app.begin_(app.starts[0]); await nap(300); app.play(false); await app.open(id); await nap(600); app.play(false); return diff(was, S()) || true; }) === true, await J(() => ""));
console.log("   ", await J(async () => { const id = app.id, was = S(); await app.begin_(app.starts[0]); await nap(300); app.play(false); app.dirty = false; await app.open(id); await nap(600); app.play(false); return diff(was, S()) + " dirty " + app.dirty; }));
await p.shot("s1-home"); 
// files
await J(async () => { const s = app; await s.give("My / scene: *?", { maker: "scene", ...JSON.parse(S()) }); }); console.log("file", await J(() => files.map((f) => [f.filename, f.data.length])));
const bring = (data, name = "a.json") => J(async ([d, n]) => { const c = Object.keys(JSON.parse(localStorage["maker-scenes"] || "{}")).length; await app.bring(new File([d], n)); await nap(100); return document.querySelector(".said").textContent + " | " + (Object.keys(JSON.parse(localStorage["maker-scenes"] || "{}")).length - c); }, [data, name]);
for (const [n, d] of Object.entries({ empty: "", array: "[]", nul: "null", num: "5", text: "hello", obj: "{}", moves: '{"moves":[{}]}', poses: '{"moves":[{"poses":[{}]}]}', halfpose: '{"moves":[{"poses":[{"him":{},"her":{}}]}]}', badpeople: '{"maker":"person","who":"it"}', person: '{"maker":"person","who":"her","name":"Ann","shape":{"height":99,"nope":4},"look":{"hair":"nope","wear":{"top":"nope"},"skin":5}}', person2: '{"maker":"person","who":"him","name":["a"],"look":[]}' })) console.log("bring", n, "->", await bring(d));
console.log("bring own", await bring(await J(() => files[0].data), "My.json"));
await p.b.close();
