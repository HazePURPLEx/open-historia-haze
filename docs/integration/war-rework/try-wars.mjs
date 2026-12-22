// Runs the plan's sums (war-sums.mjs) on the map that ships with the game, and checks a war cut into skips is the same war.
//   node docs/integration/war-rework/try-wars.mjs
import { readFileSync } from "node:fs";
import { buildWorldGrid } from "../../../src/runtime/fronts/worldGrid.js";
import { openWar, reasons, run, worth } from "./war-sums.mjs";
const at = (path) => new URL(`../../../server/seed/default/${path}`, import.meta.url);
const geo = JSON.parse(readFileSync(at("regions.geojson"))); const cities = JSON.parse(readFileSync(at("cities.geojson"))).features;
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
const inside = (point, r) => { if (point[0] < r.bbox[0] || point[0] > r.bbox[2] || point[1] < r.bbox[1] || point[1] > r.bbox[3]) return false; let hit = false; const rings = r.geometry.type === "Polygon" ? r.geometry.coordinates : r.geometry.coordinates.flat(); for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) if ((ring[i][1] > point[1]) !== (ring[j][1] > point[1]) && point[0] < ((ring[j][0] - ring[i][0]) * (point[1] - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) hit = !hit; return hit; };
const homeOf = (name) => new Set(regions.filter((r) => r.owner === name).map((r) => r.id));
const capitalOf = (name) => { const own = regions.filter((r) => r.owner === name); for (const c of cities.filter((c) => c.properties.capital === "primary").sort((p, q) => q.properties.population - p.properties.population)) { const r = own.find((one) => inside(c.geometry.coordinates, one)); if (r) return r.id; } return own[0]?.id; };
const nameOf = (id) => regions.find((r) => r.id === id)?.name;
export const mapFor = (a, b) => ({ of: (id) => facts.get(id), home: [homeOf(a), homeOf(b)], capital: [capitalOf(a), capitalOf(b)], far: (x, y) => { const p = facts.get(x), q = facts.get(y); return Math.hypot(p.x - q.x, p.y - q.y); } });
// Size: thousands, 2016 (World Bank MS.MIL.TOTL.P1, armed forces with paramilitary, CC BY 4.0). People: thousands. Quality and reach: guesses to try the sums with.
export const FORCES = { "United States": [1348, 85, 98, 321000], China: [2695, 60, 40, 1370000], Russia: [1454, 60, 50, 144000], "United Kingdom": [150, 80, 65, 65000], France: [306, 77, 60, 66000], Germany: [179, 66, 25, 82000], Poland: [178, 55, 10, 38000], Ukraine: [292, 42, 5, 45000], "Saudi Arabia": [252, 45, 20, 32000], Yemen: [20, 25, 2, 27000], Iraq: [209, 30, 3, 36000], Kuwait: [23, 35, 3, 4000], Spain: [198, 60, 35, 46000], Portugal: [75, 55, 20, 10000], India: [2981, 45, 25, 1310000], Nepal: [159, 25, 1, 28000], Luxembourg: [1.5, 50, 1, 570], Estonia: [6.4, 50, 1, 1300], Iran: [563, 42, 8, 79000] };
const forceOf = (name) => { const [size, quality, reach, people] = FORCES[name]; return { size, quality, reach, people, condition: 100 }; };
export const fight = (a, b, cuts, { effort = "medium", back = "medium", help = [] } = {}) => { const map = mapFor(a, b), forces = [forceOf(a), forceOf(b)]; let war = openWar({ who: a, aim: "attack", effort }, { who: b, aim: "hold", effort: back }); war.help = help; for (const days of cuts) { run(war, forces, map, days); war = JSON.parse(JSON.stringify(war)); } return { war, forces, map }; };
if (import.meta.url === `file://${process.argv[1]}`) {
  const cases = [["Russia", "Ukraine", "small"], ["Russia", "Ukraine", "medium"], ["Russia", "Ukraine", "huge"], ["Germany", "Poland", "large"], ["Poland", "Germany", "large"], ["Iraq", "Kuwait", "large"], ["Germany", "Luxembourg", "small"], ["Russia", "Estonia", "small"], ["India", "Nepal", "medium"], ["Spain", "Portugal", "large"], ["United States", "Iraq", "medium"], ["United Kingdom", "France", "huge"], ["United Kingdom", "Kuwait", "medium"], ["Saudi Arabia", "Yemen", "medium"], ["China", "India", "medium"]];
  // The plan's example: Iraq goes into Kuwait. Left alone; his 40 robots (each counts for 50 soldiers) on day 10; a British brigade
  // (8,000, quality 80) on day 15; and both.
  const british = { from: 15, side: 1, thousands: 8 * worth(80) }, robots = { from: 10, side: 1, thousands: (40 * 50) / 1000 };
  for (const [name, help] of [["nobody helps", []], ["40 robots", [robots]], ["a British brigade", [british]], ["both", [robots, british]]]) {
    const { war, forces, map } = fight("Iraq", "Kuwait", [180], { effort: "large", help }); const again = fight("Iraq", "Kuwait", Array(36).fill(5), { effort: "large", help });
    console.log(`Iraq and Kuwait, ${name}: Iraq holds ${Object.values(war.taken).filter((side) => side === 0).length} of ${map.home[1].size}; ${war.over || "still going"} (day ${war.day}). ${war.log.map(([day, side, id]) => `day ${day} ${side ? "Kuwait back in" : "Iraq takes"} ${nameOf(id)}`).join(", ")}. Condition ${forces.map((f) => Math.round(f.condition)).join(" v ")}. Same however cut: ${JSON.stringify(again.war) === JSON.stringify(war)}`);
  }
  for (const [a, b, effort] of cases) {
    const started = Date.now(); const { war, forces, map } = fight(a, b, [365], { effort }); const ms = Date.now() - started;
    const whole = JSON.stringify([war, forces]);
    const same = [[30, 60, 90, 185], Array(73).fill(5), [1, 13, 101, 7, 243], Array(365).fill(1)].every((cuts) => { const other = fight(a, b, cuts, { effort }); return JSON.stringify([other.war, other.forces]) === whole; });
    const capital = war.log.find(([, side, id]) => side === 0 && id === map.capital[1]);
    console.log(`${a} attacks ${b} (${effort}): ${Object.values(war.taken).filter((s) => s === 0).length} of ${map.home[1].size} regions${capital ? `, ${nameOf(map.capital[1])} on day ${capital[0]}` : ""}; ${war.over || "still going after a year"}${war.over ? ` (day ${war.day})` : ""}. Condition ${forces.map((f) => Math.round(f.condition)).join(" v ")}, size ${forces.map((f) => Math.round(f.size)).join(" v ")}k. Same however it is cut: ${same}. ${ms} ms. ${reasons(war, forces, map).join("; ")}`);
  }
}

