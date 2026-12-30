// What the log says of a freeze, and what it never may. Run: node --test src/runtime/freezeLog.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { doing, doneBetween, freezeLine, scriptsOf, teller } from "./freezeLog.js";

const wait = (ms) => new Promise((go) => { setTimeout(go, ms); });

test("what it was doing at the time is told, and what was over before is not", async () => {
  const over = doing("the main menu"); over(); await wait(5); const from = performance.now(), skip = doing("a skip of time"), saved = doing("saving"); await wait(5); saved(); const to = performance.now(); skip(); await wait(5); doing("Settings");
  assert.deepEqual(doneBetween(from, to), ["a skip of time", "saving"]);
});

test("a line: how long, what, which files, and no more", () => {
  const from = performance.now() + 1e6, [says, more] = freezeLine({ from, to: from + 1640, scripts: [{ duration: 1500, sourceURL: "https://localhost/assets/SpaceMap-abc123.js?v=Somebody", sourceFunctionName: "xe", sourceCharPosition: 4021, invoker: "BUTTON#Somebody.onclick", name: "Somebody" }] });
  assert.equal(says, "The game stood still for 1.6 s."); assert.equal(more.by, "SpaceMap-abc123.js xe:4021 1.5 s"); assert.ok(!JSON.stringify([says, more]).includes("Somebody"));
  assert.deepEqual(Object.keys(more), ["doing", "by", "card"]);
  assert.match(freezeLine({ from, to: from + 700, picture: true })[0], /^The picture stood still/);
});

test("many in one minute don't fill the log, and every one of them is counted", () => {
  let now = 0, due = null; const lines = [], tell = teller((says) => lines.push(says), { now: () => now, later: (go, ms) => { due = { go, at: now + ms }; } });
  for (let k = 0; k < 40; k += 1) { tell({ from: 1e7 + now, to: 1e7 + now + (k === 20 ? 2000 : 600) }); now += 1000; }
  assert.equal(lines.length, 6); assert.equal(due.at, 60000); due.go(); assert.equal(lines.length, 7);
  assert.equal(lines[6], "It stood still 34 more times in that minute, for 21.8 s in all. The longest: The game stood still for 2.0 s.");
  now = 61000; tell({ from: 1e7, to: 1e7 + 700 }); assert.equal(lines.length, 8);
});

test("an address that is no file of the game, and a name that is no function, aren't told", () => {
  assert.equal(scriptsOf([{ duration: 600, sourceURL: "data:text/javascript,Somebody", sourceFunctionName: "Some body", sourceCharPosition: -1 }]), "elsewhere 0.6 s");
  assert.equal(scriptsOf([{ duration: 20, sourceURL: "/a.js" }]), "");
});

// Whatever is told comes from the code: a part put in is one of these, all of them keys and none a name from his game.
const KEYS = new Set(["activeBottomPanel", "at.place", "city.people", 'LEVELS[at.level] || "another"', 'flat.globe ? "Globe" : flat.net ? "Net" : flat.ground ? "Atlas" : "Political map"']);
test("every word a freeze is told by stands in the code", () => {
  const src = path.join(path.dirname(url.fileURLToPath(import.meta.url)), ".."), files = fs.readdirSync(src, { recursive: true }).filter((file) => /\.jsx?$/.test(file) && !/\.test\.js$|freezeLog\.js$|useDoing\.js$/.test(file)); let many = 0;
  for (const file of files) for (const [, said] of fs.readFileSync(path.join(src, file), "utf8").matchAll(/\b(?:useDoing|doing)\((.*?)\);/g)) {
    if (!/["`]/.test(said)) continue; many += 1;
    for (const [, part] of said.matchAll(/\$\{((?:[^{}`]|`[^`]*`)*)\}/g)) if (!/^placeAt\(at\.place\) \? `, \$\{at\.place\}?$/.test(part) && !part.startsWith("placeAt(at.place)")) assert.ok(KEYS.has(part), `${file}: ${part}`);
  }
  assert.ok(many > 15, `${many}`);
});
