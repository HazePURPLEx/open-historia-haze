/*! Open Historia — what the Earth's own page says of his satellites and of what is being built there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For EarthPanel.jsx and EarthCard.jsx. Every sum is the game's own (runtime/space/). Pure.
import { diffGameDays } from "../../../runtime/gameDates.js";
import { techAtWork } from "../../../runtime/techAtWork.js";
import { fleetNamed, SHIPS, shipsSaid, yardDone } from "../../../runtime/space/age/fleets.js";
import { isYou } from "../../../runtime/space/age/parties.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { sizeOf, stationsOn } from "../../../runtime/space/age/stations.js";
import { normalizeSpace } from "../../../runtime/space/atWork.js";
import { JOBS, PARTS } from "../../../runtime/space/places.js";
import { monthOn } from "../../../runtime/space/program.js";
import { isCountrys } from "../../../runtime/space/purse.js";
import { moneySaid } from "../spaceView.js";

// (What the other two do is for companies and for his own soldiers, and a country that is played has neither of its own here.)
export const jobsFor = (world, player) => Object.entries(JOBS).filter(([key]) => !isCountrys(world, player) || ["internet", "weather"].includes(key)).map(([key, one]) => [key, isCountrys(world, player) && key === "weather" ? { ...one, does: "Others buy the forecast." } : one]);

const percent = (value) => `${Math.round(value * 1000) / 10}%`;
// The same world with none of his satellites, and all else he has up there and knows: so what is said of them is theirs alone, and not his research's.
const without = (world) => { const space = normalizeSpace(world?.hisSpace); return { ...world, hisSpace: { ...space, craft: space.craft.filter(({ kind }) => kind !== "satellites"), jobs: {} } }; };
/** What the satellites he has do now, by their job, from the very sums that use it. */
export const doing = (world, date) => {
  const now = techAtWork(world, { date }), plain = techAtWork(without(world), { date }), money = Object.fromEntries(monthOn(world, date).map((row) => [row.key, row.amount]));
  return { internet: money.internet ? `${moneySaid(money.internet)} a month` : "", weather: [money.weather ? `${moneySaid(money.weather)} a month` : "", now.companies.costs < plain.companies.costs ? `companies cost ${percent(plain.companies.costs - now.companies.costs)} less` : ""].filter(Boolean).join(", "), phones: now.companies.growth > plain.companies.growth ? `companies grow ${percent(now.companies.growth - plain.companies.growth)} faster` : "", watch: now.soldiers > plain.soldiers ? `your soldiers fight ${percent(now.soldiers / plain.soldiers - 1)} better` : "" };
};

const number = new Intl.NumberFormat("en-GB");
const partOf = (from, due, date) => { const all = from ? diffGameDays(from, due) : 0; return all > 0 ? Math.min(1, Math.max(0, diffGameDays(from, date) / all)) : null; };
/** What is being built round the Earth, what is there first at the top: { id, name, says, due (a day), part (0 to 1, or null where nobody knows when it was begun), left (days), station (its size) or ship (its kind) }. */
export const beingBuilt = (world, date) => {
  const stations = stationsOn(world, date, { place: "earth", building: true }).filter((one) => isYou(one.owner) && one.since > date).map((one) => ({ id: one.id, name: one.name, says: `Space station, for ${number.format(sizeOf(one).people)} people`, due: one.since, from: one.begun, station: one.size }));
  const bases = normalizeSpace(world?.hisSpace).bases.filter((one) => one.place === "orbit" && !one.closed).flatMap((one) => (one.since > date ? [{ id: one.id, name: one.name, says: "Space station", due: one.since, from: one.left, station: "outpost" }] : one.adds.filter((add) => add.on > date && add.what !== "people").map((add, n) => ({ id: `${one.id}:${n}`, name: PARTS[add.what].label, says: `For ${one.name}`, due: add.on, from: add.left, station: "outpost" }))));
  const ships = ageOf(world).yards.filter((one) => one.at === "earth").map((one) => ({ id: one.id, name: shipsSaid({ [one.what]: one.count }), says: `${SHIPS[one.what].does.replace(/\.$/, "")}. For ${fleetNamed(world, one.fleet)?.name || "a new fleet"}`, due: yardDone(world, one.id, date), from: one.since, ship: one.what }));
  return [...stations, ...bases, ...ships].filter((one) => one.due > date).map(({ from, ...one }) => ({ ...one, part: partOf(from, one.due, date), left: diffGameDays(date, one.due) })).sort((a, b) => a.left - b.left);
};
/** How long that still is, in words. */
export const leftSaid = (days) => (days < 14 ? (days === 1 ? "1 day left" : `${days} days left`) : days < 60 ? `${Math.round(days / 7)} weeks left` : days < 730 ? `${Math.round(days / 30.44)} months left` : `${Math.round(days / 365.25)} years left`);

// Which of its pages does what he asked for (`at.form` on the map: SpaceMap.jsx), or shows what he pressed (`at.pick`).
const PAGE_OF = Object.freeze({ satellites: "satellites", station: "stations", base: "stations", site: "launch", business: "launch", port: "port", ship: "ship", fly: "ship", jobs: "jobs" });
export const earthPage = (world, { form = "", pick = "" } = {}) => PAGE_OF[form] || (pick && (stationsOn(world, "9999-12-31", { place: "earth", building: true }).some(({ id }) => id === pick) ? "stations" : normalizeSpace(world?.hisSpace).craft.some(({ id, kind }) => id === pick && kind === "satellites") ? "satellites" : "")) || "overview";
