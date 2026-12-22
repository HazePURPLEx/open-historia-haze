// Runs the plan's sums (war-sums.mjs) on the map that ships with the game, and checks a war cut into skips is the same war.
//   node docs/integration/war-rework/try-wars.mjs      (REGIONS=<regions.geojson with owner on each> for another map)
import { readFileSync } from "node:fs";
import { buildWorldGrid } from "../../../src/runtime/fronts/worldGrid.js";
import { openWar, reasons, run, worth } from "./war-sums.mjs";
const at = (path) => new URL(`../../../server/seed/default/${path}`, import.meta.url);
const geo = JSON.parse(readFileSync(process.env.REGIONS || at("regions.geojson"))); const cities = JSON.parse(readFileSync(at("cities.geojson"))).features;
const boxOf = (geometry) => { let b = [999, 999, -999, -999]; const walk = (c) => (typeof c[0] === "number" ? b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[0]), Math.max(b[3], c[1])] : c.forEach(walk)); walk(geometry.coordinates); return b; };
const regions = geo.features.map((f) => ({ id: f.properties.id, name: f.properties.name, owner: f.properties.owner, geometry: f.geometry, bbox: boxOf(f.geometry) }));
const sheet = buildWorldGrid(regions, {}); const { cols, rows, region, ids } = sheet;
const facts = new Map(regions.map((r) => [r.id, { owner: "", cells: 0, coast: false, x: 0, y: 0 }]));
for (let cell = 0; cell < region.length; cell += 1) { const own = facts.get(ids[region[cell]]); if (!own) continue; const x = cell % cols, y = (cell - x) / cols; own.cells += Math.max(0.05, Math.cos(((86 - y * 0.25) * Math.PI) / 180)); own.x += x; own.y += y; own.n = (own.n || 0) + 1;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const nx = (x + dx + cols) % cols, ny = y + dy; if (ny < 0 || ny >= rows) continue; const other = region[ny * cols + nx]; if (!other) own.coast = true; else if (other !== region[cell]) own.edge = { ...own.edge, [ids[other]]: (own.edge?.[ids[other]] || 0) + 1 }; } }
const ownerOf = new Map(regions.map((r) => [r.id, r.owner]));
for (const [id, f] of facts) f.owner = ownerOf.get(id);
// (Two countries' regions touch where more than a corner or a strait of the sheet's cells do: Dover and Calais do not.)
for (const f of facts.values()) { f.near = Object.keys(f.edge || {}).filter((id) => f.edge[id] > 2 || ownerOf.get(id) === f.owner).sort(); f.km = Math.max(20, Math.sqrt((f.cells || 0.2) * 772)); f.x /= f.n || 1; f.y /= f.n || 1; }
// (A region smaller than one of the sheet's cells is on none: it is put by its box, beside the three nearest of its own country.)
for (const r of regions) { const f = facts.get(r.id); if (f.cells) continue; f.x = ((r.bbox[0] + r.bbox[2]) / 2 + 180) * 4; f.y = (86 - (r.bbox[1] + r.bbox[3]) / 2) * 4;
  const close = regions.filter((o) => o.owner === r.owner && o.id !== r.id && facts.get(o.id).cells).map((o) => [Math.hypot(facts.get(o.id).x - f.x, facts.get(o.id).y - f.y), o.id]).sort((p, q) => p[0] - q[0]).slice(0, 3).map(([, id]) => id);
  f.near = close; for (const id of close) facts.get(id).near.push(r.id); }
const inside = (point, r) => { if (point[0] < r.bbox[0] || point[0] > r.bbox[2] || point[1] < r.bbox[1] || point[1] > r.bbox[3]) return false; let hit = false; const rings = r.geometry.type === "Polygon" ? r.geometry.coordinates : r.geometry.coordinates.flat(); for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) if ((ring[i][1] > point[1]) !== (ring[j][1] > point[1]) && point[0] < ((ring[j][0] - ring[i][0]) * (point[1] - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) hit = !hit; return hit; };
const homeOf = (name) => new Set(regions.filter((r) => r.owner === name).map((r) => r.id));
const capitalOf = (name) => { const own = regions.filter((r) => r.owner === name); for (const c of cities.filter((c) => c.properties.capital === "primary").sort((p, q) => q.properties.population - p.properties.population)) { const r = own.find((one) => inside(c.geometry.coordinates, one)); if (r) return r.id; } return own[0]?.id; };
const nameOf = (id) => regions.find((r) => r.id === id)?.name;
export const mapFor = (a, b) => ({ of: (id) => facts.get(id), home: [homeOf(a), homeOf(b)], capital: [capitalOf(a), capitalOf(b)], far: (x, y) => { const p = facts.get(x), q = facts.get(y); return Math.hypot(p.x - q.x, p.y - q.y); } });
// Size: thousands, 2016 (World Bank MS.MIL.TOTL.P1, armed forces with paramilitary, CC BY 4.0). People: thousands. Quality and reach: guesses to try the sums with.
export const FORCES = { "United States": [1348, 85, 98, 321000], China: [2695, 60, 40, 1370000], Russia: [1454, 60, 50, 144000], "United Kingdom": [150, 80, 65, 65000], France: [306, 77, 60, 66000], Germany: [179, 66, 25, 82000], Poland: [178, 55, 10, 38000], Ukraine: [292, 42, 5, 45000], "Saudi Arabia": [252, 45, 20, 32000], Yemen: [20, 25, 2, 27000], Iraq: [209, 30, 3, 36000], Kuwait: [23, 35, 3, 4000], Spain: [198, 60, 35, 46000], Portugal: [75, 55, 20, 10000], India: [2981, 45, 25, 1310000], Nepal: [159, 25, 1, 28000], Luxembourg: [1.5, 50, 1, 570], Estonia: [6.4, 50, 1, 1300], Latvia: [5, 48, 1, 2000], Lithuania: [17, 48, 1, 2900], Iran: [563, 42, 8, 79000] };
const forceOf = (name) => { const [size, quality, reach, people] = FORCES[name]; return { size, quality, reach, people, condition: 100 }; };
export const fight = (a, b, cuts, { effort = "medium", back = "medium", aim = "attack", help = [], allies = [], nuclear = false } = {}) => {
  const map = mapFor(a, b), forces = Object.fromEntries([a, b, ...allies.map((ally) => ally.who)].map((name) => [name, forceOf(name)]));
  let war = openWar({ who: a, aim, effort, nuclear }, { who: b, aim: "hold", effort: back, allies }, { help });
  // Saved and opened again between one skip and the next, as a game is.
  for (const days of cuts) { run(war, forces, map, days); war = JSON.parse(JSON.stringify(war)); }
  return { war, forces, map };
};
const CUTS = [[30, 60, 90, 185], Array(73).fill(5), [1, 13, 101, 7, 243], Array(365).fill(1)];
const tell = (title, a, b, options, year = 365) => {
  const { war, forces, map } = fight(a, b, [year], options); const whole = JSON.stringify([war, forces]);
  const same = CUTS.every((cuts) => { const other = fight(a, b, cuts, options); return JSON.stringify([other.war, other.forces]) === whole; });
  const held = Object.values(war.taken).filter((side) => side === 0).length; const capital = war.log.find(([, side, id]) => side === 0 && id === map.capital[1]);
  const most = war.log.reduce(({ now, top }, [, side]) => ({ now: now + (side ? -1 : 1), top: Math.max(top, now + (side ? -1 : 1)) }), { now: 0, top: 0 }).top;
  console.log(`${title}: ${a} holds ${held} of ${b}'s ${map.home[1].size} regions${most > held ? ` (${most} at most)` : ""}${capital ? `, its capital taken on day ${capital[0]}` : ""}. ${war.over ? `${war.over} (day ${war.day})` : "Still going after a year"}. Support ${war.support.map(Math.round).join(" v ")}, condition ${[a, b].map((name) => Math.round(forces[name].condition)).join(" v ")}. Same however cut: ${same}`);
  return { war, forces, map };
};
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log("-- The plan's example. 40 robots, each counting for 50 soldiers, from day 10; a British brigade of 8,000, quality 80, from day 15.");
  const british = { from: 15, side: 1, thousands: 8 * worth(80) }, robots = { from: 10, side: 1, thousands: (40 * 50) / 1000 };
  for (const [name, help] of [["nobody helps", []], ["40 robots", [robots]], ["a British brigade", [british]], ["both", [robots, british]]]) {
    const { war } = tell(name, "Iraq", "Kuwait", { effort: "large", help });
    console.log(`     ${war.log.map(([day, side, id]) => `day ${day} ${side ? "back:" : "taken:"} ${nameOf(id)}`).join(", ")}`);
  }
  console.log("\n-- A war that starts stuck stays stuck: both hold.");
  tell("Yemen, both holding", "Saudi Arabia", "Yemen", { effort: "small", aim: "hold" });
  tell("Ukraine, both holding", "Russia", "Ukraine", { effort: "small", aim: "hold" });
  console.log("\n-- An alliance. Russia into Estonia, putting in a quarter of its army.");
  const near = [["Latvia", 2, "huge"], ["Lithuania", 2, "large"], ["Poland", 4, "large"]].map(([who, from, effort]) => ({ who, from, effort, near: true }));
  const later = [["Germany", 8, "medium"], ["United Kingdom", 8, "medium"], ["France", 10, "medium"], ["United States", 14, "medium"]].map(([who, from, effort]) => ({ who, from, effort }));
  for (const [name, allies] of [["alone", []], ["its neighbours", near], ["and Germany, Britain and France", [...near, ...later.slice(0, 3)]], ["and America", [...near, ...later]], ["and America, all a month later", [...near, ...later].map((ally) => ({ ...ally, from: ally.from + 30 }))]]) tell(name, "Russia", "Estonia", { effort: "medium", allies, nuclear: true });
  const his = (count) => [{ from: 6, side: 1, thousands: (count * 50) / 1000 }];
  for (const [name, count, allies] of [["alone, and 40 of his robots from day 6", 40, []], ["its neighbours, and 40", 40, near], ["Germany, Britain and France too, and 40", 40, [...near, ...later.slice(0, 3)]], ["the same, and 400", 400, [...near, ...later.slice(0, 3)]], ["the same, and 1,000", 1000, [...near, ...later.slice(0, 3)]]]) tell(name, "Russia", "Estonia", { effort: "medium", allies, nuclear: true, help: his(count) });
  console.log("\n-- Two countries.");
  for (const [a, b, effort] of [["Russia", "Ukraine", "small"], ["Russia", "Ukraine", "medium"], ["Russia", "Ukraine", "huge"], ["Germany", "Poland", "large"], ["Poland", "Germany", "large"], ["Germany", "Luxembourg", "small"], ["India", "Nepal", "medium"], ["Spain", "Portugal", "large"], ["United States", "Iraq", "medium"], ["United Kingdom", "France", "huge"], ["Saudi Arabia", "Yemen", "small"], ["Saudi Arabia", "Yemen", "medium"], ["China", "India", "medium"]]) {
    const { war, forces } = tell(`${a} attacks ${b}, ${effort}`, a, b, { effort }); console.log(`     Why: ${reasons(war, forces).join("; ")}`);
  }
}
