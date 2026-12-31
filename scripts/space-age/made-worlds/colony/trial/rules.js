/*! Open Historia — the trial of a colony one walks in: its numbers, by the game's own rules © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. A town of five thousand on TRAPPIST-1 b, as the game would keep it; what a glasshouse costs, how long it takes and what it brings are worked out by the very functions the game uses today. Only where it stands is new.
import { firstSaid, gainSaid, whySaid } from "../../../../../src/Game/Space/colonySaid.js";
import { addGameDays, diffGameDays } from "../../../../../src/runtime/gameDates.js";
import { chooses, colonyBy, DISTRICTS, freePlots, gainOf, opensMore, priceOfDistrict, readyOn, roomOf, withColony, withDistrict, wouldDo } from "../../../../../src/runtime/space/age/colony.js";
import { spaceHolds } from "../../../../../src/runtime/space/age/credits.js";
import { withAge } from "../../../../../src/runtime/space/age/record.js";
import { settleSpace } from "../../../../../src/runtime/space/program.js";
import { STANDS } from "./beside.js";
import { TOWN } from "./places.js";

const HIM = "The founder", FIRST = "2094-03-01", BUILT = ["homes", "water", "power", "works", "park"], TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"];
export const begin = () => {
  const world = { person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 0 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: TECHS.map((name) => ({ name, date: "2090-01-01" })) }, hisSpace: { on: FIRST, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 400_000, tree: { found: [{ name: "Domes", on: "2090-01-01" }] } } } };
  const { world: now, id } = withColony(world, { name: "First Light", place: "p:trappist-1:1", site: "" }, "2092-01-01"); return { id, world: withAge(now, (age) => ({ colonies: age.colonies.map((one) => ({ ...one, people: 5000, plots: BUILT.map((what, at) => ({ at, what, since: "2093-01-01", on: "2093-06-01" })) })) })) };
};
// (Where the five it begins with stand in this town: homes and park under the glass, the tanks and the panels to the left of it, the workshops in the yard.)
const FIRSTS = [TOWN, { x: -12.6, z: -27.4, turn: 0, wide: 5, long: 10 }, { x: -23.5, z: -1, turn: 0, wide: 16, long: 26 }, { x: 25, z: 33, turn: 0, wide: 14, long: 10 }, TOWN];
const PACE = 5.3;   // (Days a second while something is being built: sixty go by in about eleven seconds.)
/** The colony's book: what one can build, what each costs and brings, building, and the days going by. How many he may have is the game's own rule: each takes the next free number. Where it stands is told to beside.js. */
export const createBook = () => {
  for (const [at, box] of FIRSTS.entries()) STANDS.set(at, box); let { world, id } = begin(), day = FIRST, clock = 0; const undo = [], own = () => colonyBy(world, id), since = new Map(), daysTo = (on) => diffGameDays(day, on), holds = () => spaceHolds(world);
  return {
    get day() { return day; }, get credits() { return holds(); }, get people() { return own().people; }, get ready() { return daysTo(readyOn(world, own(), day)); }, get builds() { return own().plots.some((one) => one.on > day); },
    /** Every kind, what the colony needs most first: { what, name, does, price, poor, first }. `first`: why, or "". */
    kinds() { const most = chooses(world, own(), day), all = DISTRICTS.map(({ key, name, does }) => { const price = priceOfDistrict(world, own(), key, day), said = most?.what === key ? firstSaid(most, roomOf(world, own(), day) - own().people) : ""; return { what: key, name, does, price, poor: price > holds(), first: said.startsWith(`${name}: `) ? said.charAt(name.length + 2).toUpperCase() + said.slice(name.length + 3) : said }; }); return all.sort((a, b) => Number(Boolean(b.first)) - Number(Boolean(a.first))); },
    /** The number the next one gets, or -1 while there is room for no more. */
    get next() { return freePlots(world, own(), day)[0] ?? -1; },
    /** How many people must live there before there is room for one more; 0: there never is. */
    get waits() { return opensMore(world, own(), day)?.people || 0; },
    /** What a kind would bring on a site ({ x, z, turn, wide, long }): a line for each thing. */
    brings(site, what) { const at = this.next; STANDS.set(at, site); const said = [...gainSaid(gainOf(world, own(), at, what, day), what), ...whySaid(wouldDo(own(), at, what), what)]; STANDS.delete(at); return said; },
    /** { at }, its number, or { problem }. */
    build(site, what) { const at = this.next; STANDS.set(at, site); const got = withDistrict(world, HIM, { colony: id, at, what }, { date: day }); if (got.problem) { STANDS.delete(at); return { problem: got.problem }; } undo.push({ world, day, clock, at }); since.set(at, { from: clock, to: clock + daysTo(got.on) }); world = got.world; return { at }; },
    /** What he built, the last one last: { at, what, part }. `part`: how far it has come, 0 to 1. */
    get his() { return undo.map(({ at }) => { const { from, to } = since.get(at); return { at, what: own().plots.find((one) => one.at === at).what, part: Math.min(1, (clock - from) / (to - from)), days: to - from, been: Math.min(to - from, Math.floor(clock - from)) }; }); },
    /** Days go by as long as something is being built, one after the other, by the game's own sums; none otherwise. */
    runs(dt) { if (!this.builds) return; clock += dt * PACE; while (this.builds && Math.floor(clock) > diffGameDays(FIRST, day)) { const to = addGameDays(day, 1); world = settleSpace(world, HIM, day, to).world; day = to; } if (!this.builds) clock = diffGameDays(FIRST, day); },
    /** The last one is taken back: the colony is as it was that day. */
    back() { const was = undo.pop(); if (!was) return -1; since.delete(was.at); STANDS.delete(was.at); ({ world, day, clock } = was); return was.at; },
  };
};
