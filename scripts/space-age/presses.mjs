/*! Open Historia — what a big game in space asks of him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Takes a game kept by play-money.mjs (--keep), puts every governor on Automatic, and plays on for some years as a sensible player would: whatever waits
// is answered, then the next skip. Prints everything that asked for a press, by kind, how often it came, and what "What you need next" said.
//
//   node scripts/space-age/presses.mjs --game=<folder>/governors-50.json [--from=2066-01-01] [--years=5] [--days=30] [--all] [--always]
// (--always: he answers each kind for good the first time it is asked, as he can.)
import fs from "node:fs";
import { addGameDays, diffGameDays } from "../../src/runtime/gameDates.js";
import { alwaysOf, withAlways } from "../../src/runtime/space/age/always.js";
import { withAskAnswered } from "../../src/runtime/space/age/asks.js";
import { asksOf } from "../../src/runtime/space/age/programmes.js";
import { choicesOf, choiceSaid, withChoiceAlways } from "../../src/runtime/space/age/choices.js";
import { postsOf } from "../../src/runtime/space/age/governed.js";
import { withRule } from "../../src/runtime/space/age/governors.js";
import { nextUp } from "../../src/runtime/space/age/nextUp.js";
import { settleSpace } from "../../src/runtime/space/program.js";
import { coloniesOf } from "../../src/runtime/space/age/standing.js";
import { act, ME, PLAYERS } from "./play-money.mjs";

const asked = (name, usual) => process.argv.find((one) => one.startsWith(`--${name}=`))?.split("=")[1] || usual, ALL = process.argv.includes("--all");
const FROM = asked("from", "2066-01-01"), YEARS = Number(asked("years", 5)), DAYS = Number(asked("days", 30)), who = PLAYERS.governors, END = `${Number(FROM.slice(0, 4)) + YEARS}${FROM.slice(4)}`;
let world = JSON.parse(fs.readFileSync(asked("game", ""), "utf8")), at = FROM;
// (Set once, over each star and region; nothing is set lower down.)
for (const { key, mode } of postsOf(world)) if (mode !== "auto") { const done = withRule(world, key, { mode: "auto" }, { date: at, round: 1 }); world = done.world || done; }

const ANSWERS = { sea: ["theirs"], runner: ["robots"], wish: ["yes"], rich: ["share"], faction: ["give", "trade"] }, forGood = (start) => {
  let now = start; const when = { date: at, round: 1 };
  for (const one of choicesOf(now).open) for (const answer of one.kind === "dig" ? one.finds : ANSWERS[one.kind]) { const done = withChoiceAlways(now, ME, one.id, answer, when); if (!done.problem) { now = done.world; break; } }
  for (const one of asksOf(now)) { const done = withAskAnswered(now, ME, one.id, "sell", when); if (!done.problem) now = withAlways(done.world, `country:${one.kind}`, "sell", when).world; }
  return now;
};
const seen = new Set(), kinds = {}, rows = {}, skips = [], kindOf = (one) => (one.kind === "wish" ? `wish: ${one.what}` : one.kind === "faction" ? `faction: ${one.want}` : one.kind);
const homes = coloniesOf(world, at).length;
while (at < END) {
  const waits = [...choicesOf(world).open.map((one) => ({ id: one.id, kind: kindOf(one), says: choiceSaid(one) })), ...asksOf(world).map((one) => ({ id: one.id, kind: `country: ${one.kind}`, says: `${one.country}, ${one.kind}` }))], fresh = waits.filter(({ id }) => !seen.has(id));
  for (const one of fresh) { seen.add(one.id); (kinds[one.kind] ||= []).push(one.says); if (ALL) console.log(`${at}  ${one.kind}: ${one.says}`); }
  for (const row of nextUp(world, ME, at)) { const [key] = row.key.split(":"); const all = (rows[key] ||= new Map()), had = all.get(row.key) || { skips: 0, says: row.words, first: at }; had.skips += 1; all.set(row.key, had); }
  skips.push(fresh.length); if (process.argv.includes("--always")) world = forGood(world); world = act(world, who, at);
  const next = addGameDays(at, DAYS) < END ? addGameDays(at, DAYS) : END; world = settleSpace(world, ME, at, next).world; at = next;
}
const months = diffGameDays(FROM, END) / (365.25 / 12), sum = skips.reduce((all, one) => all + one, 0);
console.log(`\n${homes} colonies at first, ${coloniesOf(world, at).length} at the end; ${skips.length} skips of ${DAYS} days. ${sum} things asked, ${(sum / months).toFixed(2)} a month, at most ${Math.max(...skips)} on one day; ${skips.filter((one) => !one).length} skips with nothing.\n`);
console.log("| What asked | Times | The first of them |\n|---|---|---|"); for (const [kind, all] of Object.entries(kinds).sort((a, b) => b[1].length - a[1].length)) console.log(`| ${kind} | ${all.length} | ${all[0]} |`);
console.log("\n| What you need next | Different ones | Skips it was shown | One of them |\n|---|---|---|---|"); for (const [kind, all] of Object.entries(rows)) { const list = [...all.values()]; console.log(`| ${kind} | ${list.length} | ${list.reduce((n, one) => n + one.skips, 0)} | ${list.sort((a, b) => b.skips - a.skips)[0].says} |`); }
if (alwaysOf(world).length) console.log(`\nDone for him without a question: ${alwaysOf(world).map(({ key, answer, times }) => `${key} ${answer} (${times})`).join(", ")}`);
