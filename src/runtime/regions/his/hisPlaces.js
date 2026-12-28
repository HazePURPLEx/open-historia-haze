/*! Open Historia — everything of his, by province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want the game to be built around this" (HazePURPLEx, 2026-12-23 03:33: docs/integration/the-map/README.md). What lights up
// when he presses Yours, and the last rows of a province's card. Nothing is stored: it is read each time from the records that
// have it already (lifeOnMap.js for homes, cars, businesses, work, studies and people; the robots' jobs; those who follow him).
//
// A row: { kind, name, say, open }, `open` the page it belongs to. `provinceAt(lng, lat)` gives a province's id, "" at sea. Pure.
import { neverMet } from "../../circle.js";
import { partsOf } from "../../hisPart.js";
import { gripOf, gripsWorth } from "../../grip.js";
import { lifeOnMap } from "../../lifeOnMap.js";
import { portOf } from "../../space/age/port.js";
import { siteOf } from "../../space/program.js";
import { CITIES } from "../../turf/areas.js";
import { PLOT_USES, plotSize, plotsOf } from "../../plots.js";
import { cityGround } from "../../turf/ground.js";
import { provinceOfBranch } from "../../ventureAbroad.js";
import { movementsOf } from "../../movements.js";
import { seatsOf } from "../../races.js";
import { hisArmies } from "../../wars.js";
import { provincesOf, tableProvince } from "../provinces.js";
import { followingsOf } from "./faith.js";
import { robotsWhere } from "./robots.js";

const OPEN = Object.freeze({ home: "properties", vehicle: "possessions", business: "business", study: "study", job: "study", robot: "robots", faith: "household", circle: "circle", friend: "circle", agent: "circle", people: "circle", seat: "power", movement: "power", turf: "power", launch: "space", plot: "plot", port: "space" });
// What counts most first: how the rows stand on a card.
const ORDER = Object.freeze(["army", "turf", "seat", "movement", "port", "launch", "home", "plot", "business", "robot", "faith", "circle", "friend", "agent", "people", "job", "study", "vehicle"]);
const NAMED = 3; // of his boroughs, by name in their row
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const list = (value) => (Array.isArray(value) ? value : []);

export const hisPlaces = (world, { date = "", find = () => null, provinceAt = () => "" } = {}) => {
  const by = new Map();
  const put = (at, row) => {
    const id = at && Number.isFinite(at.lng) && Number.isFinite(at.lat) ? provinceAt(at.lng, at.lat) : "";
    if (!id) return;
    if (!by.has(id)) by.set(id, []);
    by.get(id).push({ kind: row.kind, name: clean(row.name), say: clean(row.say), open: OPEN[row.kind] || "", count: row.count || 1 });
  };
  const life = lifeOnMap(world, date, find), { him, things } = life;
  // (The people of his story are on the circle from the first day: none is his until he has met them, or a card would give them away.)
  const strangers = new Set((world?.circle?.people || []).filter(neverMet).map((one) => clean(one.name).toLowerCase()));
  for (const thing of things) if (!(OPEN[thing.kind] === "circle" && strangers.has(clean(thing.name).toLowerCase()))) put(thing, { kind: thing.kind, name: thing.name, say: thing.detail });
  // Where his own rockets leave from, and where goods from space land.
  const site = siteOf(world), port = portOf(world);
  if (site?.own) put(site, { kind: "launch", name: site.name, say: "Your launch site" });
  if (port) put(port, { kind: "port", name: port.name, say: "Your port for space" });
  // What he has sent to a war is in the biggest province of the country it is beside (hisPart.js), and nowhere else.
  const sent = partsOf(world).filter((one) => one.force && !one.coming);
  for (const one of sent) {
    const id = provincesOf(world).filter((each) => each.holder === one.country).sort((a, b) => (tableProvince(b.id)?.people || 0) - (tableProvince(a.id)?.people || 0) || (a.id < b.id ? -1 : 1))[0]?.id;
    if (!id) continue;
    if (!by.has(id)) by.set(id, []);
    by.get(id).push({ kind: "robot", name: clean(one.what), say: "At war", open: one.force.kind === "guards" ? OPEN.business : OPEN.robot, count: one.force.count });
  }
  // What an army of his own holds.
  const armies = new Set(hisArmies(world));
  if (armies.size) for (const one of provincesOf(world)) {
    const who = armies.has(one.holder) ? one.holder : list(one.parts).find((part) => armies.has(part.holder))?.holder;
    if (!who) continue;
    if (!by.has(one.id)) by.set(one.id, []);
    by.get(one.id).push({ kind: "army", name: who, say: who === one.holder ? "Holds it" : "Holds some of it", open: "", count: 1 });
  }
  // The boroughs he holds, all of a city's in one row (turf/ground.js).
  for (const city of CITIES) {
    const his = cityGround(world, city).filter((area) => area.his);
    if (!his.length) continue;
    if (!by.has(city.province)) by.set(city.province, []);
    by.get(city.province).push({ kind: "turf", name: his.slice(0, NAMED).map((area) => area.name).join(", "), say: his.length > NAMED ? `And ${his.length - NAMED} more boroughs of yours` : his.length > 1 ? "Boroughs of yours" : "A borough of yours", open: OPEN.turf, count: 1, held: his.length });
  }
  // A robot is where its job is; one with no place of its own is with him (robots.js).
  const robots = robotsWhere(world, { find, provinceAt, life });
  for (const robot of robots) {
    if (!robot.id) continue;
    if (!by.has(robot.id)) by.set(robot.id, []);
    by.get(robot.id).push({ kind: "robot", name: clean(robot.name), say: robot.say || "No job yet", open: OPEN.robot, count: robot.count });
  }
  // A company of his in another country, in the province it opened in.
  for (const venture of world?.ventures?.ventures || []) {
    const id = venture?.country && venture.stage !== "closed" ? provinceOfBranch(venture) : "";
    if (!id) continue;
    if (!by.has(id)) by.set(id, []);
    by.get(id).push({ kind: "business", name: clean(venture.name), say: `${(Number(venture.staff) || 0).toLocaleString("en-GB")} work here`, open: OPEN.business, count: 1 });
  }
  // A plot of his on the Atlas.
  for (const plot of plotsOf(world)) if (plot.place) {
    if (!by.has(plot.place)) by.set(plot.place, []);
    by.get(plot.place).push({ kind: "plot", id: plot.id, name: clean(plot.name), say: plot.build ? "Being built" : plot.use ? `${PLOT_USES[plot.use].name}, ${plot.floors} ${plot.floors === 1 ? "floor" : "floors"}` : plotSize(plot.m2), open: OPEN.plot, count: 1 });
  }
  // A seat he won, or that somebody of his did, where it was won.
  for (const seat of seatsOf(world)) if (seat.place) {
    if (!by.has(seat.place)) by.set(seat.place, []);
    by.get(seat.place).push({ kind: "seat", name: clean(seat.title), say: seat.him ? "Your seat" : clean(seat.who), open: OPEN.seat, count: 1 });
  }
  for (const one of movementsOf(world)) for (const [id, n] of Object.entries(one.backers?.by || {})) {
    if (!by.has(id)) by.set(id, []);
    by.get(id).push({ kind: "movement", name: clean(one.name), say: `${n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : n.toLocaleString("en-GB")} behind it`, open: OPEN.movement, count: n });
  }
  for (const { cult, followers } of followingsOf(world)) for (const [id, n] of Object.entries(followers.by)) {
    if (!by.has(id)) by.set(id, []);
    by.get(id).push({ kind: "faith", name: cult, say: `${n.toLocaleString("en-GB")} followers`, open: OPEN.faith, count: n });
  }
  for (const rows of by.values()) rows.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.count - a.count || a.name.localeCompare(b.name));
  return { by, at: him ? provinceAt(him.lng, him.lat) : "", robots };
};

// How much of him is in a place, 0 to 100, for the colour of it: a home and a business weigh most, and more of a kind weighs less.
const WEIGHS = Object.freeze({ army: 60, seat: 20, turf: 15, movement: 15, home: 20, business: 25, port: 20, launch: 15, robot: 12, faith: 15, circle: 10, friend: 6, agent: 10, people: 4, job: 8, study: 5, vehicle: 3 });
export const holdOf = (rows) => {
  const kinds = {};
  for (const row of rows || []) kinds[row.kind] = (kinds[row.kind] || 0) + (["robot", "faith", "movement"].includes(row.kind) ? Math.log10(1 + row.count) : row.kind === "turf" ? row.held : 1);
  return Math.min(100, Math.round(Object.entries(kinds).reduce((sum, [kind, n]) => sum + (WEIGHS[kind] || 3) * Math.sqrt(n), 0)));
};

// How strong he is in a place, in the three steps of the gold edge (docs/integration/one-map/plan.md, "His mark on the map"; his yes, 2026-12-25):
// 1 a foothold, 2 known there, 3 a stronghold; 0 where he has nothing. The same words as the Yours button has for them (layers.js).
export const STRONG = Object.freeze({ known: 20, stronghold: 50 });
export const stepOf = (value) => (!(value > 0) ? 0 : value < STRONG.known ? 1 : value < STRONG.stronghold ? 2 : 3);
// { regions: Map(region id -> 1..3), countries: Map(country -> 1..3) }, and nobody in them where he has nothing. A country's is his grip on it or his
// strongest region there, whichever is more. (Being famous gives him a point or two in every country there is: by itself that is no foothold
// anywhere, or the whole world would be gold.) `by`: hisPlaces' own; `provinces`: provincesOf(world). Pure.
export const hisMark = (world, { by = new Map(), provinces = [], date = "", beats = [], player = "" } = {}) => {
  const regions = new Map(), countries = new Map(), holder = new Map(provinces.map((one) => [one.id, one.holder]));
  const raise = (country, step) => { if (country && step > (countries.get(country) || 0)) countries.set(country, step); };
  for (const [id, rows] of by) { const step = stepOf(holdOf(rows)); if (step && holder.has(id)) { regions.set(id, step); raise(holder.get(id), step); } }
  for (const country of gripsWorth(world, [...new Set(holder.values())], { date, player })) { const grip = gripOf(world, country, { date, beats, player }); if (grip.foothold || grip.leads) raise(country, stepOf(grip.value)); }
  return { regions, countries };
};
