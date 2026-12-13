import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAdjacency, adjacencyFromJson, adjacencyToJson } from "./adjacency.js";
import { fightWar, frontsOf, staffStance, deployArmies, FALLS_AT } from "./engine.js";
import { normalizeWarCommand, withAim, withFrontGeneral, withGeneral, withMobilisation, withStance, withVeto, withGeneralDismissed } from "./model.js";

// A grid of square regions, `cols` x `rows`, named "r<x>-<y>"; the columns below `split` are A's, the rest B's.
const grid = (cols = 8, rows = 4) => {
  const regions = [];
  for (let x = 0; x < cols; x += 1) for (let y = 0; y < rows; y += 1) {
    regions.push({ id: `r${x}-${y}`, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
  }
  return regions;
};
const world = ({ cols = 8, rows = 4, split = 4 } = {}) => {
  const regions = grid(cols, rows);
  const { neighbours } = buildAdjacency(regions);
  const owners = new Map(regions.map((r) => [r.id, Number(r.id.slice(1).split("-")[0]) < split ? "A" : "B"]));
  return { regions, neighbours, owners };
};
const WAR = [{ id: "w1", sideA: ["A"], sideB: ["B"], status: "active" }];
const held = (owners, who) => [...owners.values()].filter((h) => h === who).length;

test("regions border where they share an edge, not a corner", () => {
  const { neighbours } = buildAdjacency(grid(3, 3));
  assert.deepEqual([...neighbours.get("r1-1")].sort(), ["r0-1", "r1-0", "r1-2", "r2-1"]);
  assert.ok(!neighbours.get("r0-0").has("r1-1"));
  const again = adjacencyFromJson(JSON.parse(JSON.stringify(adjacencyToJson(buildAdjacency(grid(3, 3))))));
  assert.deepEqual([...again.neighbours.get("r1-1")].sort(), ["r0-1", "r1-0", "r1-2", "r2-1"]);
});

test("a front runs along the border between the two sides", () => {
  const { neighbours, owners } = world();
  const [front] = frontsOf({ owners, neighbours, wars: WAR });
  assert.equal(front.id, "w1:A|B");
  assert.deepEqual(front.borderA, ["r3-0", "r3-1", "r3-2", "r3-3"]);
  assert.deepEqual(front.borderB, ["r4-0", "r4-1", "r4-2", "r4-3"]);
  assert.equal(frontsOf({ owners, neighbours, wars: [{ ...WAR[0], status: "ended" }] }).length, 0);
});

test("evenly matched sides left to their generals hold the line", () => {
  const { neighbours, owners } = world();
  const run = fightWar({ state: {}, owners, neighbours, wars: WAR, weights: { A: 10, B: 10 }, days: 30 });
  assert.equal(run.flips.length, 0);
  assert.equal(held(run.owners, "A"), 16);
});

test("a much stronger side advances region by region, with its reasons", () => {
  const { neighbours, owners } = world();
  const run = fightWar({ state: {}, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 20, players: ["A"], date: "1940-05-10" });
  assert.ok(run.flips.length >= 3, `only ${run.flips.length} taken`);
  assert.ok(run.flips.every((f) => f.to === "A" && f.from === "B"));
  assert.ok(held(run.owners, "A") > 16);
  const taken = run.battles.find((b) => b.result === "taken");
  assert.ok(taken.odds > 1);
  assert.match(taken.reasons[0], /to 1 for A/);
  assert.ok(taken.lostA > 0 && taken.lostD > 0);
  const [dispatch] = run.dispatches;
  assert.equal(dispatch.country, "A");
  assert.match(dispatch.lines.join(" "), /Taken: /);
  assert.match(dispatch.lines.join(" "), /strength, organisation/);
});

test("the same orders against the same armies always give the same war", () => {
  const { neighbours, owners } = world();
  const one = fightWar({ state: {}, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 25 });
  const two = fightWar({ state: {}, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 25 });
  assert.deepEqual(one.flips, two.flips);
  assert.deepEqual(one.state.armies, two.state.armies);
});

test("a run in two halves comes out as one run in one", () => {
  const { neighbours, owners } = world();
  const whole = fightWar({ state: {}, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 20 });
  const first = fightWar({ state: {}, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 10 });
  const second = fightWar({ state: first.state, owners: first.owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 10 });
  assert.equal(held(second.owners, "A"), held(whole.owners, "A"));
});

test("the head of state's orders: stance, veto, aims", () => {
  const { neighbours, owners } = world();
  // Ordered to push at even strength it grinds forward slowly, concentrating on a point of their line; with the
  // advantage, far faster. Ordered to dig in, the stronger side never attacks.
  const even = fightWar({ state: withStance({}, "A", "w1:A|B", "push"), owners, neighbours, wars: WAR, weights: { A: 10, B: 10 }, days: 10 });
  const strong = fightWar({ state: withStance({}, "A", "w1:A|B", "push"), owners, neighbours, wars: WAR, weights: { A: 24, B: 10 }, days: 10 });
  assert.ok(even.flips.length <= 1);
  assert.ok(strong.flips.length > even.flips.length);
  const dug = fightWar({ state: withStance({}, "A", "w1:A|B", "dig in"), owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 20 });
  assert.equal(dug.flips.length, 0);
  // A vetoed region is never attacked.
  let state = {};
  for (const r of ["r4-0", "r4-1", "r4-2"]) state = withVeto(state, "A", r);
  const vetoed = fightWar({ state, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 6 });
  assert.ok(vetoed.battles.every((b) => !["r4-0", "r4-1", "r4-2"].includes(b.region)));
  // A war aim's regions go first.
  const aimed = fightWar({ state: withAim({}, "A", "w1", { goal: "take regions", regions: ["r4-3"] }), owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 8 });
  assert.equal(aimed.flips[0].region, "r4-3");
  // A war aim to defend never attacks of itself.
  const defend = fightWar({ state: withAim({}, "A", "w1", { goal: "defend", regions: [] }), owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 10 });
  assert.equal(defend.flips.length, 0);
});

test("generals: a cautious one waits for good odds, a bold one gets there faster", () => {
  const { neighbours, owners } = world();
  const front = "w1:A|B";
  const appoint = (traits) => withFrontGeneral(withStance(withGeneral({}, { id: "g1", country: "A", name: "Volkov", traits, skill: 3 }), "A", front, "push"), "A", front, "g1");
  const weights = { A: 13, B: 10 };
  const plain = fightWar({ state: withStance({}, "A", front, "push"), owners, neighbours, wars: WAR, weights, days: 15 });
  const cautious = fightWar({ state: appoint(["cautious"]), owners, neighbours, wars: WAR, weights, days: 15 });
  const bold = fightWar({ state: appoint(["bold"]), owners, neighbours, wars: WAR, weights, days: 15 });
  assert.ok(cautious.flips.length <= plain.flips.length);
  assert.ok(bold.flips.length >= plain.flips.length);
  const general = bold.state.generals.find((g) => g.id === "g1");
  if (bold.flips.length) assert.ok(general.renown > 0 && general.xp > 0);
  assert.ok(bold.battles.some((b) => b.reasons.some((r) => /Volkov is bold/.test(r))));
});

test("mobilisation fields more men", () => {
  const fronts = [{ id: "f", a: "A", b: "B", borderA: ["x"], borderB: ["y"] }];
  const partial = deployArmies({}, { country: "A", weight: 10, fronts });
  const total = deployArmies(withMobilisation({}, "A", "total"), { country: "A", weight: 10, fronts });
  const sum = (s) => s.armies.reduce((n, a) => n + a.max, 0);
  assert.equal(Math.round(sum(partial)), 100);
  assert.equal(Math.round(sum(total)), 150);
  assert.ok(partial.armies.every((a) => a.front === "f"));
});

test("a pocket cut off from its side defends at half strength", () => {
  // A ring of B round one region of A at the middle: that region is a pocket, and falls first.
  const regions = grid(5, 5);
  const { neighbours } = buildAdjacency(regions);
  const owners = new Map(regions.map((r) => [r.id, Number(r.id.slice(1).split("-")[0]) < 2 ? "A" : "B"]));
  owners.set("r3-2", "A");
  const run = fightWar({ state: {}, owners, neighbours, wars: [{ id: "w", sideA: ["B"], sideB: ["A"], status: "active" }], weights: { A: 8, B: 14 }, days: 10 });
  assert.equal(run.flips[0]?.region, "r3-2");
  assert.ok(run.battles.find((b) => b.region === "r3-2").reasons.some((r) => /cut off/.test(r)));
});

test("the staff's stance follows the odds, the side that began the war bolder", () => {
  assert.equal(staffStance({ mine: 20, theirs: 10 }), "offensive");
  assert.equal(staffStance({ mine: 13, theirs: 10 }), "push");
  assert.equal(staffStance({ mine: 10, theirs: 10 }), "hold");
  assert.equal(staffStance({ mine: 5, theirs: 10 }), "dig in");
  assert.equal(staffStance({ mine: 11, theirs: 10, began: true }), "push");
  assert.equal(staffStance({ mine: 30, theirs: 10, defendOnly: true }), "hold");
});

test("a general commands one front, and a dismissed one leaves it", () => {
  let s = withGeneral({}, { id: "g1", country: "A", name: "Volkov" });
  s = withFrontGeneral(s, "A", "f1", "g1");
  s = withFrontGeneral(s, "A", "f2", "g1");
  assert.equal(s.councils.A.fronts.f1?.general ?? "", "");
  assert.equal(s.councils.A.fronts.f2.general, "g1");
  s = withGeneralDismissed(s, "g1");
  assert.equal(s.councils.A.fronts.f2?.general ?? "", "");
  assert.equal(s.generals[0].status, "dismissed");
  assert.deepEqual(normalizeWarCommand(JSON.parse(JSON.stringify(s))), s);
});

test("progress carries over between runs and falls at 100", () => {
  const { neighbours, owners } = world();
  const one = fightWar({ state: withStance({}, "A", "w1:A|B", "push"), owners, neighbours, wars: WAR, weights: { A: 16, B: 10 }, days: 2 });
  const halfway = Object.values(one.state.progress);
  assert.ok(halfway.length && halfway.every((p) => p.by === "A" && p.n > 0 && p.n < FALLS_AT));
});

import { councilView } from "./council.js";

test("the War Council shows each front, its stance and the attacks planned next, as the engine will make them", () => {
  const { neighbours, owners } = world();
  const view = councilView({ state: withVeto({}, "A", "r4-3"), owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, country: "A", regionName: (id) => `Region ${id}` });
  assert.equal(view.wars[0].enemies[0], "B");
  assert.equal(view.wars[0].began, true);
  const [front] = view.fronts;
  assert.equal(front.enemy, "B");
  assert.equal(front.length, 4);
  assert.equal(front.ordered, false);
  assert.equal(front.stance, "offensive");
  assert.ok(front.balance > 1);
  assert.ok(front.armies.length >= 1 && front.armies[0].men > 0);
  assert.ok(front.planned.length >= 1);
  assert.ok(front.planned.every((p) => p.region !== "r4-3" && p.odds > 0 && p.name.startsWith("Region")));
  assert.deepEqual(front.vetoed, [{ region: "r4-3", name: "Region r4-3" }]);
  // What the screen planned is what a day of war attacks.
  const day = fightWar({ state: withVeto({}, "A", "r4-3"), owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, days: 1 });
  assert.deepEqual(front.planned.map((p) => p.region).sort(), day.battles.filter((b) => b.attacker === "A").map((b) => b.region).sort());
  // And the stance it shows is the one the engine fought in, a general's bonus counted.
  assert.equal(front.stance, day.stances["w1:A|B"].A);
  const led = withFrontGeneral(withGeneral({}, { id: "g", country: "A", name: "Brandt", traits: ["bold"], skill: 3 }), "A", "w1:A|B", "g");
  const close = councilView({ state: led, owners, neighbours, wars: WAR, weights: { A: 15, B: 10 }, country: "A" });
  const fought = fightWar({ state: led, owners, neighbours, wars: WAR, weights: { A: 15, B: 10 }, days: 1 });
  assert.equal(close.fronts[0].stance, fought.stances["w1:A|B"].A);
  // The weaker side sees the threat.
  const theirs = councilView({ state: {}, owners, neighbours, wars: WAR, weights: { A: 24, B: 6 }, country: "B" });
  assert.equal(theirs.fronts[0].stance, "dig in");
  assert.ok(theirs.fronts[0].threatened.length >= 1);
});

import { armyPoints, arrowPolygon, attackArrows, frontLines } from "./mapShapes.js";

test("on the map: the front is the shared border, armies stand along it, attacks point into their targets", () => {
  const { regions, neighbours, owners } = world();
  const { centres } = buildAdjacency(regions);
  const geometryOf = (id) => regions.find((r) => r.id === id)?.geometry;
  const fronts = frontsOf({ owners, neighbours, wars: WAR });
  const lines = frontLines({ fronts, geometryOf });
  // The border between columns 3 and 4 is the line x = 4, from y = 0 to y = 4.
  const points = lines.features.flatMap((f) => f.geometry.coordinates);
  assert.ok(lines.features.length >= 1);
  assert.ok(points.every(([x]) => x === 4));
  assert.deepEqual([...new Set(points.map(([, y]) => y))].sort(), [0, 1, 2, 3, 4]);
  const armies = armyPoints({ armies: [{ id: "a1", name: "1st Army", country: "A", front: "w1:A|B", men: 120000, org: 90 }, { id: "a2", name: "2nd Army", country: "A", front: "w1:A|B", men: 80000, org: 90 }], fronts, centres, player: "A" });
  assert.equal(armies.features.length, 2);
  assert.ok(armies.features.every((f) => f.geometry.coordinates[0] === 3.5 && f.properties.mine));
  assert.notDeepEqual(armies.features[0].geometry.coordinates, armies.features[1].geometry.coordinates);
  assert.match(armies.features[0].properties.label, /1st Army\n120k/);
  const arrows = attackArrows({ attacks: [{ region: "r4-1", name: "R", odds: 2, attacker: "A", mine: true }], neighbours, owners, centres });
  const ring = arrows.features[0].geometry.coordinates[0];
  const xs = ring.map(([x]) => x);
  // From behind the attacker's middle (x 3.5) to just past the target's (x 4.5).
  assert.ok(Math.min(...xs) < 3.5 && Math.min(...xs) > 3 && Math.max(...xs) > 4.5 && Math.max(...xs) < 4.6);
  assert.equal(arrows.features[0].properties.label, "2.0:1");
  assert.equal(arrowPolygon([0, 0], [0, 0]), null);
});
