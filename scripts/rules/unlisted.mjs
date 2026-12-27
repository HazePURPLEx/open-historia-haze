// What the game's code has written in it that isn't on the list of rules (build.mjs), for a person to read through: is any of it told to the AI? Most isn't: it is said
// to the player, logged, or belongs to making a scenario. Whatever is goes in table.mjs.
//   node scripts/rules/unlisted.mjs            files the AI's own code reads that have no row in table.mjs
//   node scripts/rules/unlisted.mjs --listed   what is left out of files that have one
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FILES } from "./table.mjs";
import { linesOf, notTold, textsOf } from "./build.mjs";

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../src"), code = (file) => /\.jsx?$/.test(file) && !/\.test\./.test(file);
const read = new Set(), waiting = fs.readdirSync(path.join(src, "Game/AI")).filter(code).map((file) => `Game/AI/${file}`);
while (waiting.length) {
  const file = waiting.pop();
  if (read.has(file) || !fs.existsSync(path.join(src, file))) continue;
  read.add(file);
  for (const [, to] of fs.readFileSync(path.join(src, file), "utf8").matchAll(/(?:from|import\()\s*["'](\.[^"']+\.jsx?)["']/g)) { const next = path.posix.normalize(path.posix.join(path.posix.dirname(file), to)); if (!/^\.\.|SceneMaker\/|GameUI\/|Game\/Map\/|rules\/catalog/.test(next)) waiting.push(next); }
}
const listed = process.argv.includes("--listed"), rows = new Map();
for (const row of FILES) rows.set(row.file, [...(rows.get(row.file) || []), row]);
for (const file of [...(listed ? rows.keys() : read)].sort()) {
  if (!listed && rows.has(file)) continue;
  const found = new Map();
  for (const { parts, top } of textsOf(file)) {
    if (listed && !notTold(file, top) && rows.get(file).some((row) => !row.only || row.only.includes(top))) continue;
    for (const line of linesOf(parts)) found.set(top, [...(found.get(top) || []), line]);
  }
  for (const [top, lines] of found) console.log(`${file} | ${top || "-"} | ${lines.length}: ${lines[0].slice(0, 140)}`);
}
