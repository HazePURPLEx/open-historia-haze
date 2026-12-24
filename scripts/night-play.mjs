/*! Open Historia — hundreds of nights played in bare node © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sums of src/runtime/sceneNight.js, played by different players with different women, no AI and no screen: how long he
// lasts, how often each of them finishes, and what the other bars come to. What the numbers were tuned by.
//
//   node scripts/night-play.mjs [nights each, 60 by default] [presses a night, 30 by default]
//
// Every choice a player makes comes from his own seed, so two runs come to the same.
import { nightAhead, nightEnds, nightOf, withNight } from "../src/runtime/sceneNight.js";
import { lovedCloseness, lovedPace, secretSpotOf } from "../src/runtime/herSpot.js";
import { barsAhead as oldAhead, barsText as oldText, withBarsPushed as oldPushed } from "./night-play-before.mjs";

const EACH = Number(process.argv[2]) || 60, PRESSES = Number(process.argv[3]) || 30, DAY = "2016-01-10";
const POSITIONS = [["Missionary"], ["Legs Over Shoulders"], ["Doggy"], ["Prone Bone"], ["Cowgirl"], ["Reverse Cowgirl"], ["Spooning"], ["Standing/Against the Wall"], ["Lotus"], ["Edge of the Bed"]].map(([name]) => ({ name, label: "Sex" }));
const PRACTICES = [...POSITIONS, { name: "Blowjob", label: "Oral (him)" }, { name: "Going down on her" }, { name: "Inside her", finish: true, label: "Cum inside (vaginal)" }, { name: "On her back", finish: true }];
const NAMES = "Ana Bea Cat Dee Eve Fay Gia Hana Isla Jo Kat Lea Mia Nadia Olga Pia Quin Rosa Sue Tess Una Vera Wren Xena Yara Zoe".split(" "), LAST = "Holt Lane Vale Marsh Cole West Hart".split(" ");
const nameAt = (n) => `${NAMES[n % NAMES.length]} ${LAST[Math.floor(n / NAMES.length) % LAST.length]}`;
const rollsOf = (seed) => { let h = (seed * 2654435761 + 1) >>> 0; return () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }; };

// Who is there. `him`: played nights before (they set his stage: 0 to 4 the first, 5 the second, 20 the third).
const LIKES = "Missionary, Cowgirl";
const worldOf = (n, { stage = 5, women = 1, score = 7, experience = "some", ease = 40, tie = "", control = "", older = false, nights = 3, protection = "none" } = {}) => {
  const names = Array.from({ length: women }, (_, at) => nameAt(n * women + at));
  return {
    names, protection,
    character: { born: "1990-01-01", looks: 8, powers: [{ name: "The Creamer", settings: "Off, Low, Full", setting: "Full" }] },
    circle: { people: names.map((name, at) => ({ id: `p${at}`, name, born: older ? "1976-01-01" : "1991-01-01", status: "active" })) },
    household: {
      settings: { tiers: "Virgin Phase 0 x3, Awakening 5 x4, Mastery 20 x6, Apex 60", tiersBy: "scenes", begins: "let" },
      bedroom: { body: "As it is.", practices: PRACTICES }, lovers: tie ? names.map((name) => ({ name, cheatingOn: "Tom Reed", tie })) : [],
      profiles: names.map((name) => ({ name, attraction: score, experience, ease, likes: LIKES, ...(control ? { control } : {}) })),
      log: { rows: nights ? names.map((name) => ({ name, times: nights, lastNight: "2016-01-06" })) : [], nights: Array.from({ length: stage }, (_, at) => ({ date: "2015-06-01", name: `Earlier ${at}`, sceneId: `e${at}`, report: "a night" })) },
    },
  };
};

// What each kind of player does next: { how, asked }. `see`: the screen as he sees it.
const pick = (roll, all) => all[Math.floor(roll() * all.length)];
const PLAYERS = {
  // Changes something now and then, holds back once in a while, lets go inside her or not.
  ordinary: (see, roll, at) => {
    const how = { closeness: see.closeness, pace: see.pace, position: see.position || "Missionary", whom: see.whom };
    if (at && at % 3 === 0) how.position = pick(roll, POSITIONS).name;
    if (roll() < 0.3) how.closeness = pick(roll, ["tease", "close", "close", "all"]);
    if (roll() < 0.3) how.pace = pick(roll, ["gentle", "steady", "steady", "hard", "rough"]);
    if (see.him.at >= 100) { if (see.him.holds < 1 && roll() < 0.4) how.held = true; else how.where = "inside"; }
    return how;
  },
  careful: (see, roll, at) => ({ closeness: at % 6 < 4 ? "tease" : "close", pace: "gentle", position: POSITIONS[Math.floor(at / 3) % 10].name, whom: see.whom, ...(see.him.at >= 100 ? { where: "elsewhere" } : {}) }),
  autopilot: (see) => ({ closeness: "all", pace: "rough", position: "Doggy", whom: see.whom, ...(see.him.at >= 100 ? { where: "inside" } : {}) }),
  "holds back": (see, roll, at) => ({ ...PLAYERS.ordinary(see, roll, at), where: "", held: false, ...(see.him.at >= 100 ? (see.him.holds < 4 ? { held: true } : { where: "inside" }) : {}) }),
  // Finds the pace and the closeness she loves, then keeps to them and to positions she likes, changing as it builds.
  "finds what she loves": (see, roll, at, her) => ({ closeness: lovedCloseness(her), pace: lovedPace(her), position: at % 6 < 4 ? secretSpotOf({ practices: PRACTICES }, her) : pick(roll, ["Missionary", "Cowgirl"]), whom: see.whom, ...(see.him.at >= 100 ? { where: "inside" } : {}) }),
  "each in turn": (see, roll, at, her, names) => ({ ...PLAYERS.ordinary(see, roll, at), whom: names[Math.floor(at / 3) % names.length] }),
};
const mean = (all) => (all.length ? all.reduce((sum, value) => sum + value, 0) / all.length : 0), said = (value, places = 1) => value.toFixed(places);

const playNight = (n, player, about) => {
  const world = worldOf(n, about), roll = rollsOf(n + 1), her = world.names[0];
  let scene = { id: `n${n}`, with: world.names, started: DAY, closeness: "close", pace: "steady", protection: world.protection, beats: [{ asked: "Begin the scene", text: "x", women: world.names.map((name) => ({ name })), turn: { kind: "begin", response: "welcomes", sexual: true } }] };
  const rounds = [], firsts = []; let since = 0;
  for (let at = 0; at < PRESSES; at += 1) {
    const see = nightOf(world, scene), how = PLAYERS[player](see, roll, at, her, world.names), turn = { kind: "move", response: "welcomes", sexual: true };
    const ahead = nightAhead(world, scene, { asked: "Go on", how, turn });
    const beat = withNight({ asked: "Go on", text: "x", turn, women: world.names.map((name) => ({ name, ...(world.names.length > 1 ? { part: name === ahead.how.whom ? "inside" : ["with", "other", "watching"][Math.floor(roll() * 3)] } : {}) })), acts: [], came: [] }, ahead, { world, scene });
    scene = { ...scene, beats: [...scene.beats, beat] };
    since += 1;
    if (!firsts.length && beat.came.some((who) => who !== "Him")) firsts.push(at + 1);
    if (beat.came.includes("Him")) { rounds.push(since); since = 0; }
  }
  const end = nightOf(world, scene), ends = nightEnds(world, scene);
  return { him: end.him.finishes, her: mean(end.women.map((woman) => woman.finishes)), rounds, first: firsts[0] ?? null, tension: end.tension.at, cream: end.creamer.at, load: end.load.at, fill: mean(Object.values(end.fill).map((one) => one.at)), risk: mean(Object.values(end.fill).map((one) => one.risk)), together: scene.beats.filter((beat) => (beat.came || []).length > 1).length, after: Object.values(ends.women)[0]?.after };
};
const RUNS = [
  ["Ordinary, 7/10, second stage", "ordinary", {}], ["Careful", "careful", {}], ["Autopilot: All in, Rough", "autopilot", {}], ["Finds what she loves", "finds what she loves", {}],
  ["Holds back", "holds back", {}], ["First stage, a 10/10", "ordinary", { stage: 1, score: 10, nights: 0 }], ["Married, older, 8/10", "ordinary", { tie: "married", older: true, score: 8, experience: "plenty" }],
  ["A 6/10, on the pill", "ordinary", { score: 6, control: "yes" }], ["With a condom", "ordinary", { protection: "used" }], ["Third stage", "ordinary", { stage: 25 }], ["Three women", "each in turn", { women: 3 }],
];
const rows = RUNS.map(([label, player, about]) => {
  const nights = Array.from({ length: EACH }, (_, n) => playNight(n, player, about)), of = (key) => mean(nights.map((night) => night[key]));
  const round = (k) => mean(nights.map((night) => night.rounds[k]).filter(Boolean));
  return [label, `${said(round(0))}, ${said(round(1))}, ${said(round(2))}`, said(of("him")), said(of("her")), said(of("her") / (of("him") || 1), 2), said(mean(nights.map((night) => night.first).filter(Boolean))), said(of("together")), said(of("tension"), 0), said(of("cream"), 0), said(of("fill"), 0), said(mean(nights.map((night) => night.risk).filter(Boolean)), 0)];
});
const HEAD = ["Who", "Presses in his 1st, 2nd, 3rd round", "He finishes", "She finishes", "Hers to his", "Her first, at press", "Together", "Tension %", "Creamer %", "Fill %", "Risk % on one of her days"];
const table = (head, body) => [head, head.map(() => "---"), ...body].map((row) => `| ${row.join(" | ")} |`).join("\n");
console.log(`${EACH * RUNS.length} nights of ${PRESSES} presses\n\n${table(HEAD, rows)}`);

// B-63 (2): the step his first finish and hers come on, by who she is; the bars as they were, and as they are.
const WHO = [["A first-timer", { experience: "none", ease: 5 }], ["Some experience, new to him", { experience: "some", ease: 30, nights: 0 }], ["Used to him", { experience: "some", ease: 80 }], ["Plenty, used to him", { experience: "plenty", ease: 85 }], ["Older, plenty", { experience: "plenty", ease: 60, older: true }]];
const DOES = Array.from({ length: 14 }, (_, at) => (at < 7 ? "Missionary" : "Cowgirl"));
const steps = (n, about, before) => {
  // (How attractive he finds her differs too: a 5, a 7 or a 9.)
  const world = worldOf(n, { ...about, score: [5, 7, 9][n % 3] }), found = { him: null, her: null };
  let scene = { id: `b${n}`, with: world.names, started: DAY, pace: "steady", closeness: "close", beats: [{ asked: "Begin the scene", text: "x", him: 5, depth: 0, women: [{ name: world.names[0], pct: 10 }], turn: { kind: "begin", sexual: true } }] };
  DOES.forEach((position, at) => {
    const asked = before ? `${position} (pace: intense)` : position, turn = { kind: "move", response: "welcomes", sexual: true }, blank = { asked, text: "x", him: 0, depth: 60, women: world.names.map((name) => ({ name, pct: 0 })), acts: [position], came: [], turn };
    const see = before ? null : nightOf(world, scene), how = { position, ...(see?.him.at >= 100 ? { where: "inside" } : {}) };
    const beat = before ? oldPushed(blank, oldAhead(scene, world.household, world.character, { asked }), { scene, household: world.household, character: world.character, asked }) : withNight(blank, nightAhead(world, scene, { asked, how, turn }), { world, scene });
    if (beat.came.includes("Him")) found.him ??= at + 1;
    if (beat.came.includes(world.names[0])) found.her ??= at + 1;
    scene = { ...scene, beats: [...scene.beats, beat] };
  });
  return found;
};
const timing = WHO.map(([label, about]) => {
  const line = [true, false].flatMap((before) => { const all = Array.from({ length: EACH }, (_, n) => steps(n, about, before)), hers = all.map((one) => one.her || 0).filter(Boolean).sort((a, b) => a - b), near = all.filter((one) => one.him && one.her && Math.abs(one.him - one.her) <= 1).length; return [said(mean(all.map((one) => one.him).filter(Boolean))), `${said(mean(hers))} (${hers[0]} to ${hers.at(-1)})`, `${Math.round((near / all.length) * 100)}%`]; });
  return [label, ...line];
});
console.log(`\nWhen each first finishes, the same fourteen moves with each (as every scene opened then, and at Steady and Close now)\n\n${table(["Her", "Before: him", "Before: her", "Before: within a press", "Now: him", "Now: her", "Now: within a press"], timing)}`);

// What a beat is told of the bars, in characters, as it was and as it is: the same nights, both ways.
const measured = RUNS.filter(([, player]) => player !== "each in turn").map(([label, player, about]) => {
  const before = [], now = [];
  for (let n = 0; n < Math.min(EACH, 20); n += 1) {
    const world = worldOf(n, about), roll = rollsOf(n + 1), her = world.names[0];
    let scene = { id: `n${n}`, with: world.names, started: DAY, closeness: "close", pace: "steady", beats: [{ asked: "Begin the scene", text: "x", him: 5, depth: 0, women: [{ name: her, pct: 10 }], turn: { kind: "begin", sexual: true } }] };
    for (let at = 0; at < 14; at += 1) {
      const turn = { kind: "move", response: "welcomes", sexual: true }, ahead = nightAhead(world, scene, { asked: "Go on", how: PLAYERS[player](nightOf(world, scene), roll, at, her, world.names), turn });
      before.push(oldText(oldAhead(scene, world.household, world.character, { asked: "Go on" })).length); now.push(ahead.line.length);
      scene = { ...scene, beats: [...scene.beats, withNight({ asked: "Go on", text: "x", turn, women: [{ name: her }], acts: [], came: [] }, ahead, { world, scene })] };
    }
  }
  return [label, said(mean(before), 0), Math.max(...before), said(mean(now), 0), Math.max(...now)];
});
console.log(`\nThe line to the AI about the bars, in characters\n\n${table(["Who", "Before", "Longest", "Now", "Longest"], measured)}`);
