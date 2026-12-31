import assert from "node:assert/strict";
import test from "node:test";
import { KINDS } from "./kinds.js";
import { beatAt } from "./music.js";
import city from "./liss/city.js";
import { createPlaces, hoursSaid, openAt } from "./places.js";
import { createLine } from "./ride.js";
import { createTrails, createWays, wayLeft } from "./way.js";

const T = Math.PI;
test("a place is open over midnight too, and says so", () => {
  const club = { open: [18, 5] }; assert.ok(openAt(club, 23) && openAt(club, 2) && !openAt(club, 5) && !openAt(club, 12)); assert.equal(hoursSaid(club, 23), "Open until 05:00"); assert.equal(hoursSaid(club, 12), "Opens at 18:00"); assert.equal(hoursSaid({}, 3), "Always open");
});
test("of two places he can reach it is the one he looks at", () => {
  const places = createPlaces([{ id: "a", kind: "arms", name: "A", at: [0, -2] }, { id: "b", kind: "food", name: "B", at: [0, 2] }, { id: "c", kind: "sight", name: "C", at: [0, 0] }]);
  assert.equal(places.near(0, 0, 0).one.id, "a"); assert.equal(places.near(0, 0, T).one.id, "b"); assert.equal(places.near(9, 0, 0), null); assert.throws(() => createPlaces([{ id: "a", kind: "nothing", at: [0, 0] }]));
});
test("the way goes round what stands in it, and there is none where nothing leads", () => {
  // Two squares with a bridge between them, a pillar on it.
  const off = (x, z) => Math.min(Math.max(Math.abs(x) - 20, Math.abs(z) - 20), Math.max(Math.abs(x - 80) - 20, Math.abs(z) - 20), Math.max(Math.abs(x - 40) - 25, Math.abs(z) - 5), Math.max(Math.abs(x) - 10, Math.abs(z - 90) - 10)), ways = createWays({ off, solids: [[40, 0, 2]], box: [-30, 110, -30, 110] });
  const way = ways.find([0, 10], [80, -10]); assert.ok(way.long > 82 && way.long < 100, String(way.long)); for (let k = 1; k < way.length; k += 1) for (let q = 0; q <= 20; q += 1) { const x = way[k - 1][0] + ((way[k][0] - way[k - 1][0]) * q) / 20, z = way[k - 1][1] + ((way[k][1] - way[k - 1][1]) * q) / 20; assert.ok(ways.roomAt(x, z) > 0.2, `${x}, ${z}`); }
  assert.equal(ways.find([0, 0], [0, 90]), null); const left = wayLeft(way, 40, 4); assert.ok(left.long < way.long && left.long > 35); assert.ok(left.off < 4);
});
test("whoever stands in a nook that no way of the net leads out of is still shown one", () => {
  // (Posts round one point of the net, close enough that nobody as wide as the net wants it gets out between them, but he does.)
  const posts = [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]].map(([x, z]) => [x, z, 0.5]), ways = createWays({ off: () => -9, solids: posts, box: [-30, 30, -30, 30] });
  const way = ways.find([0.2, 0.1], [21, 0]); assert.ok(way, "none"); assert.ok(way.long > 20 && way.long < 30, `${way.long} m`); assert.equal(createWays({ off: (x) => (Math.abs(x - 10) < 4 ? 9 : -9), box: [-30, 30, -30, 30] }).find([0, 0], [21, 0]), null);
});
test("a way is the same whether all there is to know of the place was worked out before or not", () => {
  const how = { off: (x, z) => Math.max(Math.abs(x) - 40, Math.abs(z) - 40), clear: (x, z, r) => (Math.hypot(x - 8, z) < 5 + r ? { x: 8 - (5 + r), z } : { x, z }), narrow: [[-20, -14, -4, 4]], box: [-42, 42, -42, 42] }, one = createWays(how), other = createWays(how); let many = 0;
  while (other.goesOn(0)) many += 1; assert.ok(many > 20, `${many}`); assert.equal(other.goesOn(1), false); for (const [a, b] of [[[-30, 0], [30, 1]], [[-17, 1], [20, -20]]]) { const way = one.find(a, b); assert.ok(way); assert.deepEqual(way, other.find(a, b)); }
});
test("where a great many ways are as long as one another the search still ends", () => {
  // (Six shops' worth of close points over one another in an alley-wide net: this very one hung the page.)
  let r = 60 * 7919; const luck = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }, x = -420 + luck() * 5, narrow = Array.from({ length: 6 }, () => { const a = x + 5 + luck() * 60, b = 5 + luck() * 60, l = 14 + luck() * 14; return [a, a + l, b, b + l]; }), ways = createWays({ off: () => -1.4, box: [x, x + 100, 0, 100], narrow }), from = performance.now(), way = ways.find([x + 3, 3], [x + 97, 90]); assert.ok(way.long < 140); assert.ok(performance.now() - from < 1500);
});
test("on open land the way takes the ramp, never the cliff, and stays out of deep water", () => {
  // A terrace 8 m high from z = 0 on; a ramp 6 m wide leads up to it at x = 30; the sea from x = 60 on.
  const ground = (x, z) => (x > 60 ? -5 : Math.abs(x - 30) < 3 ? Math.min(8, Math.max(0, (z + 24) / 3)) : z > 0 ? 8 : 0), box = [-40, 80, -40, 40], ways = createTrails({ land: ground, over: () => -Infinity, least: -0.5, clear: (x, z) => ({ x, z }), box }), way = ways.find([0, -10], [0, 10]);
  assert.ok(way && way.long > 60, String(way?.long)); for (let k = 1; k < way.length; k += 1) for (let q = 1; q <= 40; q += 1) { const at = (t, n) => way[k - 1][n] + (way[k][n] - way[k - 1][n]) * t, a = ground(at((q - 1) / 40, 0), at((q - 1) / 40, 1)), b = ground(at(q / 40, 0), at(q / 40, 1)); assert.ok(Math.abs(b - a) < 1.2, `${a} to ${b}`); }
  assert.equal(ways.find([0, -10], [75, -10]), null);
});
test("a stair that winds over itself is climbed to its top, and he is told the storey he is on", () => {
  // Round a rock 6 m wide, 4.5 m up for each time round, twice: every part of the upper round lies over the lower one.
  const over = (x, z, feet) => { const l = Math.hypot(x, z); if (l < 6) return feet > 8.2 ? 9 : -Infinity; if (l > 9) return -Infinity; const a = ((Math.atan2(z, x) / (2 * Math.PI)) + 1) % 1; let best = -Infinity; for (const n of [0, 1]) { const y = (a + n) * 4.5; if (y <= feet + 0.7) best = Math.max(best, y); } return best; };
  const clear = (x, z, r, y) => { const l = Math.hypot(x, z), least = 5.7 + r; return y > 8.5 || l >= least ? { x, z } : { x: (x * least) / (l || 1), z: (z * least) / (l || 1) }; }, ways = createTrails({ land: () => 0, over, least: -0.5, clear, box: [-20, 20, -20, 20] });
  const way = ways.find([15, 1, 0], [0, 0]); assert.ok(way && way.long > 70 && way.long < 120, String(way?.long)); assert.ok(Math.abs(way.at(-1)[2] - 9) < 0.1); const low = wayLeft(way, 0, 7.5, 1.1), high = wayLeft(way, 0, 7.5, 5.6); assert.ok(low.long > high.long + 35, `${low.long}, ${high.long}`);
});
test("a train is where the city's own sum has it, stands at every station and goes on to the next", () => {
  const [tram] = city.say.city.trams, stations = city.doings.filter(({ kind }) => kind === "train"), line = createLine(tram, stations); assert.deepEqual(line.stops.map(({ id }) => id), stations.map(({ id }) => id));
  for (const { id, halt, at } of line.stops) {
    assert.ok(Math.abs(halt.z - at[1]) < 1, `${id} lies ${halt.z}`); const { k, wait, stays } = line.next(id, 3); assert.equal(stays, 0); const p = line.at(k, 3 + wait + 0.5); assert.ok(Math.hypot(p[0] - halt.x, p[2] - halt.z) < 0.1); assert.ok(line.now(3 + wait + 0.5).stays > 0);
    const [next] = line.ahead(k, 3 + wait + 0.5), after = line.stops[line.stops.findIndex((one) => one.id === id) + 1]; if (after) { assert.equal(next.one.id, after.id); const q = line.at(k, 3 + wait + 0.5 + next.in + 0.2); assert.ok(Math.hypot(q[0] - after.halt.x, q[2] - after.halt.z) < 0.1, after.id); }
  }
  assert.ok(line.all(7).length < line.many, "those in the tunnels are not on the map");
});
test("the Liss' city: every place has a kind, says something, and there is a station, a teleporter and a keeper where one is named", () => {
  const places = createPlaces(city.doings); for (const one of places.all) { assert.ok(KINDS[one.kind].tint, one.id); assert.ok(one.name && one.says, one.id); } assert.ok(places.of("beam").length >= 5 && places.of("train").length === 4);
  const kept = places.all.filter(({ keeper }) => keeper); assert.deepEqual(kept.map(({ keeper }) => keeper.name).sort(), city.keepers.map(({ row }) => row.name).sort()); for (const { row, at } of city.keepers) { assert.ok(row.age >= 18); const [stand] = kept.find(({ keeper }) => keeper.name === row.name).stands, far = Math.hypot(stand.x - at[0], stand.z - at[1]); assert.ok(far > 1.5 && far < 4, `${row.name}: ${far}`); }
});
test("nobody is set down or has to stand in what is planted, least of all somebody who is let go", () => {
  const beds = city.say.city.marks.filter(({ shape }) => /^(green|strip\d)/.test(shape)).map(({ shape, at, wide = 1 }) => [...at, 3 * wide, shape.startsWith("strip") ? 2 : 3 * wide]), planted = ([x, z]) => beds.find(([a, b, half, long]) => Math.abs(x - a) < half + 0.4 && Math.abs(z - b) < long + 0.4); assert.ok(beds.length > 5);
  assert.equal(planted(city.law.free), undefined, "where he is let go"); for (const one of createPlaces(city.doings).all) for (const { x, z } of one.stands) assert.equal(planted([x, z]), undefined, one.id); for (const { x, z, name } of city.law.high) assert.equal(planted([x, z]), undefined, name);
});
test("music and lights keep one beat, two in a second", () => { const at = [0, 0.5, 1].map((s) => beatAt(s)); for (const one of at) assert.ok(Math.abs(one.hit - at[0].hit) < 1e-6); assert.ok(beatAt(0.25).hit < at[0].hit); });
test("the way leads through a narrow door that lies between the points it is reckoned on, in and out again", () => {
  // (A wall along x = 11 with a door 1.2 m wide at z = 4.4; a man is 0.42 wide here.)
  const solid = (x, z, r) => (Math.abs(x - 11) < r + 0.1 && Math.abs(z - 4.4) > 0.6 - r ? { x: 11 + (r + 0.1) * Math.sign(x - 11 || 1), z } : { x, z }), of = (more) => createWays({ off: () => -9, clear: solid, box: [0, 24, -12, 12], ...more }), wide = of({}), doors = of({ narrow: [[7, 15, 0, 9]] });
  const through = (way) => way.every(([x, z], n) => { if (!n) return true; const [a, b] = way[n - 1]; if ((a - 11) * (x - 11) > 0) return true; const k = (11 - a) / (x - a); return Math.abs(b + (z - b) * k - 4.4) < 0.2; });
  assert.ok(!wide.find([3, -6], [13, 7]) || !through(wide.find([3, -6], [13, 7]))); for (const [a, b] of [[[3, -6], [13, 7]], [[13, 7], [3, -6]]]) { const way = doors.find(a, b); assert.ok(way && through(way), JSON.stringify(way)); assert.ok(way.long < 24, way.long); }
});
