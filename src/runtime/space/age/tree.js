/*! Open Historia — research in the space tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A whole new research tree that progressively unlocks more tech with an endgame of wormholes" (HazePURPLEx, 2026-12-26). Kept apart from his
// Science, which knows nothing above level 5 and is told to his Advisor; this is told to nobody. Six lines, one technology at a time in each. He
// presses the one he is after, and what it needs is taken up by itself, lowest level first.
//
//   how fast   his own pace, as Science has it (science.js hisPace: his powers, his AIs, his best free laboratory), and what the tree itself adds
//   what for   each under way costs what its level does, a year (techs.js COSTS); one choice of funding for all of them
//
// Nothing found is ever lost, and one put aside keeps what is done. Pure.
import { fortuneOf } from "../../character.js";
import { diffGameDays, addGameDays } from "../../gameDates.js";
import { galaxyLearns } from "./galaxy.js";
import { wondersSeen } from "./starMap.js";
import { FUNDING, hisPace } from "../../science.js";
import { baseOn, handedOver, labsOpening, normalizeSpace } from "../atWork.js";
import { foundOn, knows, normalizeTree, TREE_FUNDING, treeEmpty, treeOf } from "./knows.js";
import { ageOf, told, withAge } from "./record.js";
import { leftWith } from "./theirs.js";
import { COSTS, DAYS, LINES, needsOf, techNamed, TREE } from "./techs.js";

export { LINES, TREE, techNamed } from "./techs.js";
export { knows, treeOf } from "./knows.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase();
const put = (world, change) => withAge(world, () => { const tree = treeOf(world), next = normalizeTree({ ...tree, ...change(tree) }); return { tree: treeEmpty(next) ? null : next }; });

// --- What he has, and what is under way ------------------------------------------------------------------------------------------------------
export const foundBy = (world, date = "") => new Set(TREE.filter((one) => knows(world, one.name, date)).map((one) => one.name));
// One of the nine that his Science has under way already (begun before the tree was, or by his Advisor): it goes on there.
const inScience = (world, name) => list(world?.science?.research).find((one) => fold(one?.tech) === fold(name)) || null;
// What a goal takes up, itself among it. (The Thinking Star comes first for the furthest: everything after it goes three times faster, so it is
// the quicker way there.)
const FAR = 9;
export const wayTo = (world, goal) => { const one = techNamed(goal); if (!one) return []; const all = new Set([...needsOf(one.name), one.name]); if (one.level >= FAR) for (const name of [...needsOf("Thinking Star"), "Thinking Star"]) all.add(name); return TREE.filter((tech) => all.has(tech.name) && !knows(world, tech.name)); };
// All 65, each with how it stands: "found" (`on`), "going" (`done`), "rests" (begun, and put aside), "next" (the goal will take it up), "open", "locked".
export const ageTechs = (world) => {
  const tree = treeOf(world), way = new Set(wayTo(world, tree.goal).map((one) => one.name));
  return TREE.map((one) => {
    const missing = one.needs.filter((name) => !knows(world, name)), row = tree.going.find((each) => each.name === one.name), science = inScience(world, one.name), found = knows(world, one.name);
    const status = found ? "found" : science ? "going" : row ? (row.rests ? "rests" : "going") : way.has(one.name) ? "next" : missing.length ? "locked" : "open";
    return { ...one, status, missing, ...(found ? { on: foundOn(world, one.name) } : {}), ...(science && !found ? { done: Number(science.progress) || 0, science: true } : row && !found ? { done: row.done } : {}), ...(tree.goal === one.name ? { goal: true } : {}) };
  });
};

// --- How fast ---------------------------------------------------------------------------------------------------------------------------------
// Laboratories of his off the Earth: a base's, and a colony's districts once a base has become one (which its base then no longer counts).
const labsAway = (world, date) => normalizeSpace(world?.hisSpace).bases.filter((base) => !handedOver(base, date) && baseOn(base, date)?.parts.lab).length
  + list(ageOf(world).colonies).filter((one) => !leftWith(world, one?.id)).reduce((sum, one) => sum + list(one?.plots).filter((plot) => plot?.what === "lab" && !(plot.on && date && plot.on > date)).length, 0);
const LABS_MOST = 10;
// How many times plain pace each line goes at on a day, funding apart.
const pacesOn = (world, player, date = "") => {
  const his = hisPace(date && world?.hisSpace ? { ...world, hisSpace: { ...world.hisSpace, on: date } } : world, player, { finds: foundBy(world, date).size })
    * (knows(world, "Thinking Star", date) ? 3 : 1) * (knows(world, "Far Laboratories", date) ? 1 + 0.1 * Math.min(LABS_MOST, labsAway(world, date)) : 1) * (1 + 0.1 * wondersSeen(world, date)) * galaxyLearns(world, date), ring = knows(world, "Particle Ring", date) ? 1.25 : 1;
  return Object.fromEntries(LINES.map((line) => [line, his * (["Engines", "Industry"].includes(line) ? ring : 1)]));
};
export const paceOfLine = (world, player, line, date = "") => pacesOn(world, player, date)[line];
const MILLION = 1e6;
// Percent a day, in whole millionths and never a day longer for it, so that a year in one go and in 365 comes to the same.
const perDay = (paces, tech, funding) => { const speed = (FUNDING[funding] || FUNDING.standard).speed; return speed ? Math.max(1, Math.ceil((100 / DAYS[tech.level - 1]) * paces[tech.line] * speed * MILLION - 1e-6)) / MILLION : 0; };
const daysTo = (done, a) => (a ? Math.max(1, Math.ceil(Math.round((100 - done) * MILLION) / Math.round(a * MILLION))) : null);
// How long one would take from now, needs apart and as things stand; null where nothing is spent on it.
export const daysLeft = (world, player, name, date = "") => { const tech = techNamed(name), tree = treeOf(world); return tech && !knows(world, tech.name) ? daysTo(tree.going.find((one) => one.name === tech.name)?.done || 0, perDay(pacesOn(world, player, date), tech, tree.funding)) : null; };
// The day he would have one if he went after it from now, with all it needs and as things stand; "" where nothing is spent on it.
export const dayOf = (world, player, name, when) => {
  const tech = techNamed(name), start = tech && !knows(world, tech.name) ? withGoal(world, tech.name, when) : null;
  if (!start || start.problem) return "";
  let next = start.world, at = when.date;
  for (let turn = 0; turn < 400; turn += 1) {
    const day = treePart.nextDay(ageOf(next), at, { world: next, player });
    if (!day) return "";
    next = treePart.onDay(next, day, { from: at, player }).world; at = day;
    if (knows(next, tech.name)) return day;
  }
  return "";
};
// What one costs a month while it is under way.
export const costOf = (world, name, funding = treeOf(world).funding) => { const tech = techNamed(name); return tech ? (COSTS[tech.level - 1] * (FUNDING[funding] || FUNDING.standard).cost) / 12 : 0; };
// And for so many days of it.
export const costFor = (world, name, days) => (costOf(world, name) * 12 * days) / 365;

// --- What is taken up ----------------------------------------------------------------------------------------------------------------------------
// Each line that stands idle goes on: with what the goal needs first, then with what he had put aside, then, where he wants every line busy, with
// anything it can. Lowest level first, and as the tree has them.
const takeUp = (world, date) => {
  const tree = treeOf(world), way = wayTo(world, tree.goal).map((one) => one.name), can = (tech) => !knows(world, tech.name) && !inScience(world, tech.name) && tech.needs.every((need) => knows(world, need));
  let going = tree.going.filter((one) => !knows(world, one.name) && !inScience(world, one.name));
  for (const line of LINES) {
    if (going.some((one) => !one.rests && techNamed(one.name).line === line)) continue;
    const open = TREE.filter((tech) => tech.line === line && can(tech)).sort((a, b) => a.level - b.level), aside = (tech) => going.some((one) => one.name === tech.name);
    const next = open.find((tech) => way.includes(tech.name)) || open.find(aside) || (tree.all ? open[0] : null);
    if (next) going = aside(next) ? going.map((one) => (one.name === next.name ? { name: one.name, since: one.since, done: one.done } : one)) : [...going, { name: next.name, since: date, done: 0 }];
  }
  return JSON.stringify(going) === JSON.stringify(tree.going) && !(tree.goal && knows(world, tree.goal)) ? world : put(world, () => ({ going, ...(tree.goal && knows(world, tree.goal) ? { goal: "" } : {}) }));
};
// One begun now, in its own line; what that line was on is put aside, and nothing of it is lost.
const begun = (world, tech, date) => {
  const { going } = treeOf(world), row = going.find((one) => one.name === tech.name) || { name: tech.name, since: date, done: 0 };
  return put(world, () => ({ going: [{ name: row.name, since: row.since, done: row.done }, ...going.filter((one) => one.name !== tech.name).map((one) => (techNamed(one.name).line === tech.line ? { ...one, rests: true } : one))] }));
};

// --- Pressing a button ------------------------------------------------------------------------------------------------------------------------------
// The one he is after: { world } or { world, problem }. "" for none.
export const withGoal = (world, name, when) => {
  const one = techNamed(name);
  if (!name) return { world: put(world, () => ({ goal: "" })) };
  if (!one || knows(world, one.name)) return { world, problem: one ? `You have ${one.name} already.` : "There is no such technology." };
  // (A line that is on something the goal has no need of, while the goal has something for it, goes over to that.)
  let next = put(world, () => ({ goal: one.name }));
  const way = wayTo(next, one.name), names = way.map((tech) => tech.name);
  for (const line of LINES) {
    const on = treeOf(next).going.find((row) => !row.rests && techNamed(row.name).line === line), first = way.filter((tech) => tech.line === line && !inScience(next, tech.name) && tech.needs.every((need) => knows(next, need))).sort((a, b) => a.level - b.level)[0];
    if (on && first && !names.includes(on.name)) next = begun(next, first, when.date);
  }
  return { world: takeUp(next, when.date) };
};
// One to be researched: now where it can be, else it is what he is after.
export const withResearch = (world, name, when) => {
  const one = techNamed(name);
  if (!one || knows(world, one.name)) return withGoal(world, name || " ", when);
  if (inScience(world, one.name)) return { world, problem: `${one.name} is under way on your Science screen.` };
  if (one.needs.some((need) => !knows(world, need))) return withGoal(world, one.name, when);
  return { world: takeUp(begun(world, one, when.date), when.date) };
};
// One stopped: put aside with what is done, till he takes it up again.
export const withRest = (world, name) => { const one = techNamed(name); return { world: one ? put(world, ({ going, goal }) => ({ going: going.map((row) => (row.name === one.name ? { ...row, rests: true } : row)), ...(goal && wayTo(world, goal).some((tech) => tech.name === one.name) ? { goal: "" } : {}), all: false })) : world }; };
export const withFunding = (world, funding) => (TREE_FUNDING.includes(funding) ? { world: put(world, () => ({ funding })) } : { world, problem: "Choose how much to spend." });
// Whether the lines the goal has nothing for go on with the rest of the tree.
export const withAllLines = (world, all, when) => ({ world: takeUp(put(world, () => ({ all: Boolean(all) })), when.date) });
// Some of them his at once (what the Vault holds): { world, happened }.
export const withFound = (world, names, date) => {
  const fresh = list(names).map((name) => techNamed(name)).filter((one) => one && !knows(world, one.name));
  if (!fresh.length) return { world, happened: [] };
  const happened = fresh.map((one) => ({ on: date, what: "found", id: one.name, says: `You found ${one.name}` }));
  let next = put(world, (tree) => ({ found: [...tree.found, ...fresh.map((one) => ({ name: one.name, on: date }))] }));
  for (const row of happened) next = withAge(next, (age) => told(age, row));
  return { world: takeUp(next, date), happened };
};

// --- A skip's days (settle.js) ------------------------------------------------------------------------------------------------------------------------
const FAR_AHEAD = 40000;
// What a day of all that is under way costs, and what he holds (null where the game keeps no fortune of his).
export const purseOf = (world, player) => { const tree = treeOf(world), has = fortuneOf(world, player); return { day: (active(tree).reduce((sum, one) => sum + costOf(world, one.name, tree.funding), 0) * 12) / 365, has: Number.isFinite(has) && has !== null ? Math.max(0, has) : null }; };
// Why nothing goes on, where that is for want of money: { day, has }, or null.
export const standsStill = (world, player) => { const { day, has } = purseOf(world, player); return day && (ageOf(world).unpaid || (has !== null && has < day)) ? { day, has: has || 0 } : null; };
const active = (tree) => (tree.funding === "paused" ? [] : tree.going.filter((one) => !one.rests));
// What each has done by a day, from what it had on the last day worked out: for the days that were paid for (settle.js).
const moved = (world, player, from, day, paid = Math.max(0, diffGameDays(from, day) || 0), known = null) => {
  const tree = treeOf(world), days = paid, on = new Set(active(tree).map((one) => one.name));
  if (!on.size) return tree.going;
  const paces = known || pacesOn(world, player, from);
  return tree.going.map((one) => (on.has(one.name) ? { ...one, done: Math.min(100, Math.round(one.done * MILLION + days * Math.round(perDay(paces, techNamed(one.name), tree.funding) * MILLION)) / MILLION) } : one));
};
export const treePart = {
  key: "tree",
  begin: (world, player, from) => ({ world, player, from }),
  // The next day one is found, or a laboratory opens off the Earth, after which all of it goes faster.
  nextDay: (age, from, kept) => {
    const { world, player } = kept;
    const now = { ...world, hisSpace: { ...world.hisSpace, age } }, tree = treeOf(now), rows = active(tree);
    if (!rows.length) return "";
    const paces = pacesOn(now, player, from); Object.assign(kept, { at: from, of: age, paces });
    const days = rows.map((one) => addGameDays(from, daysTo(one.done, perDay(paces, techNamed(one.name), tree.funding)))), labs = labsOpening(world, from, addGameDays(from, FAR_AHEAD))[0];
    return [...days, ...(labs ? [labs] : [])].sort((a, b) => (diffGameDays(a, b) > 0 ? -1 : 1))[0];
  },
  onDay: (world, day, { from, player, paid, kept }) => {
    if (!treeOf(world).going.length) return { world, happened: [] };
    // (How fast it goes was worked out just now, to know which day this is.)
    const going = moved(world, player, from, day, paid, kept?.at === from && kept.of === ageOf(world) ? kept.paces : null), done = going.filter((one) => one.done >= 100 && !one.rests).map((one) => one.name);
    const next = put(world, () => ({ going }));
    return done.length ? withFound(next, done, day) : { world: takeUp(next, day), happened: [] };
  },
  month: (world) => { const tree = treeOf(world), rows = active(tree), amount = rows.reduce((sum, one) => sum + costOf(world, one.name, tree.funding), 0); return amount ? [{ key: "tree", name: "Space research", amount: -amount, waits: true }] : []; },
  moved: (was, now) => {
    const before = normalizeTree(was?.tree), after = normalizeTree(now?.tree), had = new Set(before.found.map((one) => one.name)), on = (tree) => new Map(tree.going.filter((one) => !one.rests).map((one) => [one.name, one])), then = on(before), rows = [];
    // (One line for the research itself, however much of it moved: an order for a far goal begins several at once.)
    const names = (all) => (all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]), found = after.found.filter((one) => !had.has(one.name)).map((one) => one.name), begun = [...on(after).keys()].filter((name) => !then.has(name));
    const aside = [...then.keys()].filter((name) => !on(after).has(name) && !after.found.some((one) => one.name === name)), says = [];
    if (found.length) says.push(`${names(found)} found`);
    if (after.goal !== before.goal) says.push(after.goal ? `${after.goal} is what you are after` : "nothing in particular to be after");
    if (begun.length) says.push(`${names(begun)} begun`);
    if (aside.length) says.push(`${names(aside)} put aside`);
    if (Boolean(after.all) !== Boolean(before.all)) says.push(after.all ? "every line kept busy" : "only what you ask for");
    if (says.length) rows.push(`Space research: ${says.join("; ")}`);
    if (after.funding !== before.funding) rows.push({ paused: "Nothing more is spent on space research", low: "Little is spent on space research", standard: "Space research has what it needs", crash: "All that can be is spent on space research" }[after.funding]);
    return rows;
  },
};
