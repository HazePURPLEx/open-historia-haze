// The sums the plan rests on: node docs/integration/space-age/sums.mjs (Claude C, 26 Dec 2026). Engines that are there today are the game's own (orbits.js).
import { journeyOf, kmBetween } from "../../../src/runtime/space/orbits.js";
import fs from "node:fs";
const DAY = 86400, G = 9.81, C = 299792.458, LY = 9.4607e12, date = "2020-01-01";
const said = (d) => (d < 1 / 24 ? `${Math.max(1, Math.round(d * 1440))} min` : d < 2 ? `${Math.round(d * 24)} h` : d < 60 ? `${Math.round(d)} days` : d < 700 ? `${Math.round(d / 30.4)} months` : d < 36525 ? `${(d / 365.25).toFixed(d < 3650 ? 1 : 0)} years` : `${Math.round(d / 365.25).toLocaleString("en-GB")} years`);
// Speeding up half the way and slowing down the other half, or to a top speed (km/s).
export const push = (km, a, top) => { const m = km * 1000, v = top * 1000, reach = (v * v) / a; return (m <= reach ? 2 * Math.sqrt(m / a) : (2 * v) / a + (m - reach) / v) / DAY; };
export const NEW = { torch: [G, C * 0.1], antimatter: [G, C * 0.5], "warp 1": [0, C * 10], "warp 2": [0, C * 100], "warp 3": [0, C * 1000] };
export const days = (engine, km) => { const [a, top] = NEW[engine]; return a ? push(km, a, top) : km / top / DAY; };
console.log("— Planets, setting off 1 Jan 2020");
for (const to of ["moon", "mars", "jupiter", "saturn", "neptune", "pluto"]) { const km = to === "moon" ? 384400 : kmBetween("earth", to, date); console.log(to.padEnd(8), ...["rocket", "nuclear", "fusion"].map((e) => `${e} ${said(journeyOf(to === "moon" ? "orbit" : "earth", to, e, date).days)}`), `| torch ${said(days("torch", km))}`); }
console.log("— Stars"); const FAR = [["Proxima", 4.24], ["Tau Ceti", 11.9], ["TRAPPIST-1", 40.7], ["Orion Nebula", 1344], ["The centre", 26000], ["The far rim", 76000]];
for (const [name, ly] of FAR) console.log(name.padEnd(13), ...Object.keys(NEW).map((e) => `${e} ${said(days(e, ly * LY))} |`));
console.log("— In the air: London to New York 5,570 km, to Sydney 17,000 km"); for (const [n, v] of [["Lift", 5000], ["with Torch", 12000], ["with Antimatter", 25000]]) console.log(n, `${v} km/h`, said(5570 / v / 24), said(17000 / v / 24));
console.log("— Mars, trips there and back in a year (a week in port each end)"); for (const [n, d] of [["fusion", 40], ["torch", 3], ["torch + Fleet Mind", 3]]) { const trips = (365 / (2 * d + (n.includes("Mind") ? 4 : 7))); console.log(n.padEnd(20), trips.toFixed(1), "trips | ten Arks bring", Math.round(trips * 10 * 1000).toLocaleString("en-GB"), "people a year | a freighter's metal £", (trips * 25).toFixed(0) + "m a year"); }

// --- Making a world green. Four bars, 0 to 100; each kind of work moves its own, and how many works and which technologies set the pace.
const START = { Mars: [1, 30, 12, 0], Venus: [100, 0, 2, 0], Titan: [90, 5, 25, 0], Moon: [0, 45, 5, 0], "A near miss round Tau Ceti": [55, 60, 45, 5] };
const PACE = { "First Green": 1, "Weather Making": 2, "Second Earths": 4, Worldmaker: 24 }, WORK = 0.8; // points a year for one full work, of its own bar
console.log("— Green worlds: years to 100 on every bar, with 4 / 8 / 16 works of each kind"); // (life can only follow air and water: it is never ahead of the lower of them)
for (const [world, bars] of Object.entries(START)) console.log(world.padEnd(28), Object.entries(PACE).map(([t, x]) => `${t}: ${[4, 8, 16].map((n) => { const rate = WORK * Math.sqrt(n / 4) * 4 * x, most = Math.max(...bars.slice(0, 3).map((b) => 100 - b)) / rate; return Math.max(most, (100 - bars[3]) / rate + 0.15 * most).toFixed(1); }).join(" / ")}`).join("  "));

// --- People. Ships bring them; families add 3% a year; never more than there is room for.
const grow = (years, { arks, trips, load, room, start = 6 }) => { let n = start; for (let y = 0; y < years; y += 1) n = Math.min(room(y), n * 1.03 + arks * trips * load); return Math.round(n); };
console.log("— Mars, ten Arks from its first year, room growing with the districts"); for (const [n, trips, load] of [["fusion, Arks", 4.2, 1000], ["torch, Arks", 28, 1000], ["torch, Great Arks", 28, 20000]]) console.log(n.padEnd(20), [1, 5, 10, 20].map((y) => `${y} y: ${grow(y, { arks: 10, trips, load, room: () => 1e9 }).toLocaleString("en-GB")}`).join(" | "));

// --- The galaxy: 480 regions. One he sends a fleet or opens a door to fills by itself, S-shaped; worlds it could hold: 1 star in 50 has one worth it.
const STARS = 2e11, REGIONS = 480, WORTH = STARS / REGIONS / 50;
const filled = (years, pace) => 1 / (1 + Math.exp(9 - years * pace)); // from one world in eight thousand to nearly all of them
console.log("— One region:", Math.round(WORTH).toLocaleString("en-GB"), "worlds worth living on"); for (const [n, p] of [["Warp Two", 0.3], ["Warp Three", 0.6], ["Far Door", 2]]) console.log(n.padEnd(11), [1, 5, 10, 20, 40].map((y) => `${y} y ${(filled(y, p) * 100).toFixed(1)}%`).join(" | "));
// A region a tenth full goes on to more of its own, the way he has pointed it; he may send to others himself. Month by month.
const fill = ({ pace, to, wait = (9 - Math.log(9)) / pace }, his) => { const begun = Array(his || 1).fill(0), sent = new Set(); let y = 0; while (begun.length < REGIONS && y < 400) { y += 1 / 12; for (let i = 0, n = begun.length; i < n; i += 1) if (!sent.has(i) && y - begun[i] >= wait) { sent.add(i); for (let k = 0; k < to; k += 1) begun.push(y); } if (his && Math.round(y * 12) % 12 === 0) for (let k = 0; k < his; k += 1) begun.push(y); } return [y, y + 12 / pace]; };
for (const [n, o] of [["Warp Three", { pace: 0.6, to: 2 }], ["Far Door", { pace: 2, to: 2 }], ["Far Door, Seed Ships", { pace: 6, to: 4 }], ["A Thousand Doors", { pace: 6, to: 6, wait: 0.25 }]]) for (const his of [0, 12]) { const [all, full] = fill(o, his); console.log(`${n}, ${his} a year by his own hand: every region begun after ${all.toFixed(1)} years, full after ${full.toFixed(1)}`); }

// --- What it weighs in a save: a very big game.
const colony = (n) => ({ id: `c${n}`, name: "Tranquility", place: "p:tau-ceti:3", since: "2031-04-02", run: "person-120", calling: "science", people: 1250000, on: "2040-01-01", bars: [44.2, 61.3, 70.1, 22.8], plots: Array.from({ length: 61 }, (_, at) => [at, "homes", 3]) });
const save = { colonies: Array.from({ length: 60 }, (_, n) => colony(n)), fleets: Array.from({ length: 40 }, (_, n) => ({ id: `f${n}`, name: "First Fleet", lead: "person-31", ships: { scout: 4, freighter: 30, builder: 10, cruiser: 20, ark: 10 }, engine: "warp2", order: { do: "trade", from: "earth", to: "mars" }, at: "mars", left: "2039-12-01", due: "2039-12-04" })), systems: Array.from({ length: 600 }, (_, n) => [`s:${n}:41`, "2041-05-01", 3]), regions: Array.from({ length: 480 }, (_, n) => [n, "2044-01-01", "paradise", "person-88"]), found: JSON.parse(fs.readFileSync(new URL("./tree.json", import.meta.url))).map((t) => [t.name, "2030-01-01"]) };
console.log("— Save:", Object.entries(save).map(([k, v]) => `${k} ${(JSON.stringify(v).length / 1024).toFixed(0)} KB`).join(", "), "| in all", (JSON.stringify(save).length / 1024).toFixed(0), "KB, beside a game's 1,300 KB today");
