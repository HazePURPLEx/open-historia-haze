/*! Open Historia — everything of his, by province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want the game to be built around this" (HazePURPLEx, 2026-12-23 03:33: docs/integration/the-map/README.md). What lights up
// when he presses Yours, and the last rows of a province's card. Nothing is stored: it is read each time from the records that
// have it already (lifeOnMap.js for homes, cars, businesses, work, studies and people; the robots' jobs; those who follow him).
//
// A row: { kind, name, say, open }, `open` the page it belongs to. `provinceAt(lng, lat)` gives a province's id, "" at sea. Pure.
import { neverMet } from "../../circle.js";
import { partsOf } from "../../hisPart.js";
import { lifeOnMap } from "../../lifeOnMap.js";
import { provinceOfBranch } from "../../ventureAbroad.js";
import { movementsOf } from "../../movements.js";
import { seatsOf } from "../../races.js";
import { countOf } from "../../workshopRecords.js";
import { jobText, workersOf } from "../../workers.js";
import { hisArmies } from "../../wars.js";
import { provincesOf, tableProvince } from "../provinces.js";
import { followingsOf } from "./faith.js";

const OPEN = Object.freeze({ home: "properties", vehicle: "possessions", business: "business", study: "study", job: "study", robot: "robots", faith: "household", circle: "circle", friend: "circle", agent: "circle", people: "circle", seat: "power", movement: "power" });
// What counts most first: how the rows stand on a card.
const ORDER = Object.freeze(["army", "seat", "movement", "home", "business", "robot", "faith", "circle", "friend", "agent", "people", "job", "study", "vehicle"]);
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
  const { him, things } = lifeOnMap(world, date, find);
  // (The people of his story are on the circle from the first day: none is his until he has met them, or a card would give them away.)
  const strangers = new Set((world?.circle?.people || []).filter(neverMet).map((one) => clean(one.name).toLowerCase()));
  for (const thing of things) if (!(OPEN[thing.kind] === "circle" && strangers.has(clean(thing.name).toLowerCase()))) put(thing, { kind: thing.kind, name: thing.name, say: thing.detail });
  // What he has sent to a war is in the biggest province of the country it is beside (hisPart.js), and nowhere else.
  const sent = partsOf(world).filter((one) => one.force && !one.coming), away = new Map();
  for (const one of sent) {
    away.set(one.force.name, (away.get(one.force.name) || 0) + one.force.count);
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
  // A robot is where its job is; one with no place of its own is with him.
  for (const robot of workersOf(world?.character)) {
    if (robot.status === "broken" || (away.get(robot.name) || 0) >= countOf(robot)) continue;
    const place = clean(robot.job?.place);
    put((place && find(place)) || him, { kind: "robot", name: robot.name, say: jobText(robot.job) || "No job yet", count: countOf(robot) - (away.get(robot.name) || 0) });
  }
  // A company of his in another country, in the province it opened in.
  for (const venture of world?.ventures?.ventures || []) {
    const id = venture?.country && venture.stage !== "closed" ? provinceOfBranch(venture) : "";
    if (!id) continue;
    if (!by.has(id)) by.set(id, []);
    by.get(id).push({ kind: "business", name: clean(venture.name), say: `${(Number(venture.staff) || 0).toLocaleString("en-GB")} work here`, open: OPEN.business, count: 1 });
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
  return { by, at: him ? provinceAt(him.lng, him.lat) : "" };
};

// How much of him is in a place, 0 to 100, for the colour of it: a home and a business weigh most, and more of a kind weighs less.
const WEIGHS = Object.freeze({ army: 60, seat: 20, movement: 15, home: 20, business: 25, robot: 12, faith: 15, circle: 10, friend: 6, agent: 10, people: 4, job: 8, study: 5, vehicle: 3 });
export const holdOf = (rows) => {
  const kinds = {};
  for (const row of rows || []) kinds[row.kind] = (kinds[row.kind] || 0) + (["robot", "faith", "movement"].includes(row.kind) ? Math.log10(1 + row.count) : 1);
  return Math.min(100, Math.round(Object.entries(kinds).reduce((sum, [kind, n]) => sum + (WEIGHS[kind] || 3) * Math.sqrt(n), 0)));
};
