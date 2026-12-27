// The table of the research of the second stage, written from the game's own numbers: node scripts/space-age/research-table.mjs
import fs from "node:fs";
import { RESEARCH } from "../../src/runtime/space/age/dials.js";
import { EARTH_LINES, SPACE_LINES, techsOf } from "../../src/runtime/space/age/techs.js";
import { FURTHER_LINES, GAINS, gainSaid, NAMED_PLACES } from "../../src/runtime/space/age/techsMore.js";

const count = (value) => Math.round(value).toLocaleString("en-GB"), pct = (value) => `${Math.round(value * 1000) / 10}%`;
const rows = (line) => [`### ${line}`, "", "| Level | Name | Needs | What he reads | The sum it moves | How much |", "|---|---|---|---|---|---|",
  ...techsOf(line).map((one) => `| ${one.level} | ${one.name} | ${[...one.needs, ...(one.place ? [`somebody or a laboratory at ${NAMED_PLACES[one.place]}`] : [])].join(", ") || "nothing"} | ${one.gives} | ${Object.keys(one.does).map((key) => GAINS[key].sum).join("; ") || "ages (ageless.js)"} | ${Object.values(one.does).map(pct).join("; ") || ""} |`), ""];
const text = [
  "# More research: every technology, what it moves and by how much", "",
  "Written by `node scripts/space-age/research-table.mjs` from the game's own numbers (`src/runtime/space/age/dials.js`, `RESEARCH`). Change a number there and run it again.", "",
  "They are in `TREE` with the 65 (`techs.js`), each with its `line` and its `side` (\"earth\" or \"space\"). `knows(world, name, date)` answers for all of them, as before. The factions read the line \"Living together\"; beside the sum in the table, each of those also makes the factions more content.", "",
  "## On Earth", "", "Anybody can find these, with nothing in space. How long one of each level takes at plain pace, and what it costs a year with standard money:", "",
  "| Level | Days | Never fewer than | Pounds a year |", "|---|---|---|---|", ...RESEARCH.earthDays.map((days, n) => `| ${n + 1} | ${count(days)} | ${count(RESEARCH.least[n])} | £${count(RESEARCH.earthCosts[n])} |`), "", `Both are times what its line takes, on Earth and in space: ${Object.entries(RESEARCH.takes).map(([line, by]) => `${line} ${by}`).join(", ")}. So the lines don't all find something on one day.`, "", ...EARTH_LINES.flatMap(rows),
  "## In space", "", "Days and prices are the tree's own, by level, and the fewest days: " + RESEARCH.least.map((days, n) => `${count(days)} at level ${n + 1}`).join(", ") + ".", "", ...FURTHER_LINES.flatMap(rows),
  "## Steps for ever", "", `When a line has nothing left to find it goes on by numbered steps ("Engines, step 1"), and never ends. The first takes ${count(RESEARCH.step.days)} days at plain pace (times what its line takes), never fewer than ${count(RESEARCH.step.least)}; each after it takes ${pct(RESEARCH.step.more)} of that more. What one costs goes by what space brings him, never less than £${count(RESEARCH.late.least.earth)} a year on Earth or £${count(RESEARCH.late.least.space)} in space. He chooses which of two things it brings, or has them in turn. Every step brings as much as the last.`, "",
  "| Line | A step brings | Or |", "|---|---|---|", ...[...SPACE_LINES, ...EARTH_LINES].map((line) => `| ${line} | ${Object.entries(RESEARCH.steps[line]).map(([key, by]) => gainSaid(key, by)).join(" | ")} |`), "",
].join("\n");
fs.writeFileSync(new URL("../../docs/integration/space-age/next/research.md", import.meta.url), text);
