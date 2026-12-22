// The war's sums and Claude A's sums for a country (plan/stats, country.mjs) in ONE loop a day at a time, as REVIEW.md point 2 asks: war, then the
// country, then what falls due that day. The war keeps no Support of its own here: it reads and moves the country's `leader` (point 5).
//   REGIONS=<regions.json of 6.6's own map> node docs/integration/war-rework/together.mjs <path to country.mjs of plan/stats>
// EVERY NUMBER IS A FIRST GUESS. Not game code.
import path from "node:path"; import { pathToFileURL } from "node:url";
import { oneDay, openWar, standing } from "./war-sums.mjs"; import { FORCES, mapFor } from "./try-wars.mjs";
const { country, day, event, inCrisis } = await import(pathToFileURL(path.resolve(process.argv[2] || "docs/integration/stats/country.mjs")));
const START = { growth: 55, jobs: 60, prices: 70, money: 50, pay: 55, services: 55, safety: 65, leader: 50, trust: 50, order: 70, unity: 60, loyalty: 70, trade: 60, friends: 60, name: 60 };
const LEADER = { Russia: 82, Estonia: 50, Iraq: 45, Kuwait: 55, Ukraine: 25, "Saudi Arabia": 70, Yemen: 30, "United Kingdom": 42, Argentina: 45 }; // 6.6's own approval, where it has one
const TALKS = 30;   // days from a government asking for peace to having it: both sides hold. His window, and a leader's own side votes on them on the same day
const QUIET = 180;  // days with no ground taken: it costs nobody anything till it wakes
const lostBy = (war, map, side) => [...map.home[side]].filter((id) => (war.taken[id] ?? side) !== side).length;
// What a war does to a side's country, once a month (the War row of plan.md).
const LAND = [[0.15, "-small"], [0.4, "-medium"], [0.7, "-large"], [1, "-huge"]]; // how much of its land is held: what that does to its leader
const month = (war, side, lost, all) => {
  const how = standing(war, side), quiet = war.day - Math.max(...war.gained) > QUIET;
  return [...(lost ? [["leader", LAND.find(([most]) => lost / all <= most)[1]], ["order", "-medium"], ["unity", "-small"], ["growth", "-medium"], ["safety", "-medium"], ["trade", "-medium"]] : []),
    ...(how === "losing" && !lost ? [["leader", "-medium"]] : how === "even" && !quiet && !lost && (war.day / 30) % 2 === 0 ? [["leader", "-small"]] : [])];
};
const step = (s, map) => {
  const war = s.war;
  if (!war.over && war.asked) { // talking: nobody fights, armies mend
    war.day += 1; for (const force of Object.values(s.forces)) force.condition = Math.min(100, force.condition + 0.15);
    if (war.day >= war.asked.day + TALKS) war.over = `${war.sides[war.asked.side].who} has its peace`;
  } else if (!war.over) {
    if (war.day === 0) for (const [part, size] of [["leader", "large"], ["unity", "medium"]]) if (war.sides[0].aim === "attack" && !s.quietStart) event(s.at[1], part, size, "heals"); // attacked: people stand behind whoever leads
    war.support = [50, 50]; oneDay(war, s.forces, map); war.support = [50, 50];
    if (war.day % 30 === 0) for (const side of [0, 1]) for (const [part, size] of month(war, side, lostBy(war, map, side), map.home[side].size)) event(s.at[side], part, size, "heals");
  }
  for (const one of s.at) day(one);
  if (!war.over && !war.asked) for (const side of [0, 1]) if (inCrisis(s.at[side], "leader")) { war.asked = { side, day: war.day }; break; }
};
const play = (a, b, cuts, { effort = "medium", aim = "attack", nuclear = false, allies = [], help = [] } = {}) => {
  const map = mapFor(a, b); const lead = (name) => LEADER[name] ?? 50;
  let s = { war: openWar({ who: a, aim, effort, nuclear }, { who: b, aim: "hold", effort: "medium", allies }, { help }), at: [a, b].map((name) => country({ ...START, leader: lead(name) })),
    forces: Object.fromEntries([a, b, ...allies.map((one) => one.who)].map((name) => { const [size, quality, reach, people] = FORCES[name]; return [name, { size, quality, reach, people, condition: 100 }]; })) };
  for (const days of cuts) { for (let i = 0; i < days; i += 1) step(s, map); s = JSON.parse(JSON.stringify(s)); }
  const held = [0, 1].map((side) => lostBy(s.war, map, side));
  return { s, line: `${s.war.asked ? `${s.war.sides[s.war.asked.side].who} asks for peace, day ${s.war.asked.day}; ` : ""}${s.war.over || "still at war"}, day ${s.war.day} | ground lost ${held[0]} of ${map.home[0].size}, ${held[1]} of ${map.home[1].size} | leader ${s.at.map((one) => one.now.leader.toFixed(0)).join(" and ")}` };
};
const near = [["Latvia", 2, "huge"], ["Lithuania", 2, "large"], ["Poland", 4, "large"]].map(([who, from, effort]) => ({ who, from, effort, near: true }));
const west = [["Germany", 8, "medium"], ["United Kingdom", 8, "medium"], ["France", 10, "medium"]].map(([who, from, effort]) => ({ who, from, effort }));
const usa = [{ who: "United States", from: 14, effort: "medium" }];
const robots = (n) => [{ from: 10, side: 1, thousands: n * 0.05 }];
const into = (more) => ["Russia", "Estonia", { nuclear: true, ...more }];
const CASES = { "Estonia alone": into({}), "and its neighbours": into({ allies: near }), "and Britain, France, Germany": into({ allies: [...near, ...west] }), "the same and 40 robots": into({ allies: [...near, ...west], help: robots(40) }),
  "the same and 1,000 robots": into({ allies: [...near, ...west], help: robots(1000) }), "and America": into({ allies: [...near, ...west, ...usa] }), "Iraq into Kuwait": ["Iraq", "Kuwait", { effort: "large" }],
  "Ukraine, both holding": ["Russia", "Ukraine", { effort: "small", aim: "hold", nuclear: true }], "Yemen, both holding": ["Saudi Arabia", "Yemen", { effort: "small", aim: "hold" }],
  "Russia attacks Ukraine, small": ["Russia", "Ukraine", { effort: "small", nuclear: true }], "Russia attacks Ukraine, large": ["Russia", "Ukraine", { effort: "large", nuclear: true }] };
const CUTS = [[730], [1, 29, 45, 7, 300, 348], Array(146).fill(5), [173, 557], Array(730).fill(1)];
let same = 0; for (const [name, [a, b, more]] of Object.entries(CASES)) {
  const all = CUTS.map((cuts) => play(a, b, cuts, more)); const one = all.every((each) => JSON.stringify(each.s) === JSON.stringify(all[0].s)); same += one; console.log(`${name}: ${all[0].line}${one ? "" : " | NOT THE SAME HOWEVER CUT"}`);
}
console.log(`${same} of ${Object.keys(CASES).length} the same in all ${CUTS.length} cuts`);
// How the plan's example goes, week by week, and what army contracts of his do for Estonia (its Quality up while they last).
console.log("Regions of Estonia's 15 held by Russia on days 30, 60, 90, 120, 180, 240:");
for (const name of ["and its neighbours", "and Britain, France, Germany", "the same and 40 robots", "the same and 1,000 robots"]) console.log(`  ${name}: ${[30, 60, 90, 120, 180, 240].map((days) => { const { s } = play(CASES[name][0], CASES[name][1], [days], CASES[name][2]); return `${Object.keys(s.war.taken).length}${s.war.over ? " (over)" : ""}`; }).join(", ")}`);
const plain = [...FORCES.Estonia];
for (const [size, more] of [["none", 0], ["medium", 5], ["large", 10], ["huge", 20]]) { FORCES.Estonia = [plain[0], plain[1] + more, ...plain.slice(2)]; console.log(`  an army contract, ${size}: alone, ${play(...CASES["Estonia alone"].slice(0, 2), [730], CASES["Estonia alone"][2]).line.split(" | ")[0]}; with Britain, France and Germany, ${play("Russia", "Estonia", [730], CASES["and Britain, France, Germany"][2]).line.split(" | ")[0]}`); }
FORCES.Estonia = plain;
// What one of his machines counts for, in soldiers: the same 1,000 of them beside Britain, France and Germany.
for (const each of [1, 3, 5, 10, 20, 50]) console.log(`  1,000 machines, each worth ${each}: ${play("Russia", "Estonia", [730], { ...CASES["and Britain, France, Germany"][2], help: [{ from: 10, side: 1, thousands: each }] }).line.split(" | ").slice(0, 2).join(" | ")}`);
// An Action on day 60 in one war, another war beside it: the first run gave both their results; the second runs again from day 60. Is the other war untouched?
{ const other = play("Iraq", "Kuwait", [200], CASES["Iraq into Kuwait"][2]), again = play("Iraq", "Kuwait", [60, 140], CASES["Iraq into Kuwait"][2]); const before = play("Russia", "Estonia", [200], CASES["and Britain, France, Germany"][2]);
  const whole = play("Russia", "Estonia", [200], { ...CASES["and Britain, France, Germany"][2], help: [{ from: 60, side: 1, thousands: 50 }] }), rerun = play("Russia", "Estonia", [59, 141], { ...CASES["and Britain, France, Germany"][2], help: [{ from: 60, side: 1, thousands: 50 }] });
  console.log(`An Action on day 60 (1,000 machines): the war it names, ${before.line.split(" | ")[1]} -> ${whole.line.split(" | ")[1]}; run again from its day gives the same: ${JSON.stringify(whole.s) === JSON.stringify(rerun.s)}; the war it doesn't name is untouched: ${JSON.stringify(other.s) === JSON.stringify(again.s)}`); }
