/*! Open Historia — what a government needs him for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Somebody in a government needs something done ... You're paid. The country gets better at that thing. They need you. You can stop."
// (docs/integration/business-rework/plan.md, "Contracts with a state" and "Lending to a state", which HazePURPLEx said yes to.)
//
// It is a deal like any other (deals.js: its terms, its money, its dates, signed and ended by him alone) that also says which country, what
// for and how big: `state: { country, does, size }`. While it runs, that part of the country is the better for it, for as long as it runs
// (countrySums.js `yours`, as jobs are), and it counts as something he holds over them (grip.js). If he ends it, they go short of it for a
// while and whoever leads is blamed. One that runs its course ends quietly: they had time to find somebody else.
//
// A loan is one of these: he pays it out as it is signed, and it pays him from then on.
//
// How it is said on his screens: `FOR`, what it is for; the sizes are words he chooses from.
//
// Pure, and no money is worked out here.
import { compareGameDates, isGameDate } from "./gameDates.js";
import { whereSaid } from "./regions/whereSaid.js";
import { gainOf } from "./space/age/gains.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

// What it does for a country: `part` is the part of it that is the better for it (countryParts.js), `also` what else the field may say.
export const DOES = Object.freeze({
  hospitals: { part: "services", also: ["health", "health care", "healthcare", "doctors", "medicine"] },
  schools: { part: "services", also: ["education", "teachers", "universities"] },
  food: { part: "services", also: ["meals", "farming"] },
  roads: { part: "growth", also: ["transport", "railways", "building", "infrastructure", "ports"] },
  power: { part: "growth", also: ["electricity", "energy", "gas", "water"] },
  homes: { part: "pay", also: ["housing", "houses"] },
  safety: { part: "safety", also: ["police", "prisons", "security", "borders"] },
  army: { part: "loyalty", also: ["defence", "defense", "arms", "military", "weapons"] },
  loan: { part: "money", also: ["lending", "a loan", "debt", "money"] },
});
export const CONTRACT_SIZES = Object.freeze({ small: 2, medium: 4, large: 8, huge: 14 });
export const FOR = Object.freeze({ hospitals: "Hospitals", schools: "Schools", food: "Food", roads: "Roads and building", power: "Power and water", homes: "Homes", safety: "Safety and prisons", army: "The army", loan: "A loan" });
const PART_MOST = 20;
const SMALLER = Object.freeze({ small: "small", medium: "small", large: "medium", huge: "large" });

const doesOf = (value) => { const said = fold(value); return Object.keys(DOES).find((key) => key === said || DOES[key].also.includes(said)) || ""; };
// `raw`: as it is kept, or as a line's fields gave it ({ state, does, size }). null where it names no country or nothing it knows.
export const contractSaid = (raw) => {
  const country = whereSaid(raw?.country ?? raw?.state)?.country, does = doesOf(raw?.does), size = fold(raw?.size);
  return country && does ? { country, does, size: Object.hasOwn(CONTRACT_SIZES, size) ? size : "medium" } : null;
};

// The day one stopped: its last, or the day somebody ended it. "" for one that runs.
const endOf = (deal) => deal.ends || (deal.status === "accepted" ? "" : list(deal.history).at(-1)?.date || "");
export const runsOn = (deal, date) => {
  if (!deal?.state || !deal.signed || !["accepted", "ended", "off"].includes(deal.status)) return false;
  const from = deal.starts && compareGameDates(deal.starts, deal.signed) > 0 ? deal.starts : deal.signed, to = endOf(deal);
  if (!isGameDate(date)) return deal.status === "accepted";
  return compareGameDates(from, date) <= 0 && (!isGameDate(to) || compareGameDates(to, date) > 0);
};
export const contractsOf = (record, date = "", country = "") => list(record?.deals).filter((deal) => runsOn(deal, date) && (!country || fold(deal.state.country) === fold(country)));
export const contractCountries = (record, date = "") => [...new Set(contractsOf(record, date).map((deal) => deal.state.country))];
// What they do for a country on a day: { "<part>": points }.
// (`more`: how much more each kind of it does for them, by what he has found: { food: 0.25 }, worksBetter below.)
export const contractParts = (record, country, date = "", more = {}) => contractsOf(record, date, country).reduce((parts, { state }) => { const { part } = DOES[state.does]; return { ...parts, [part]: Math.min(PART_MOST, (parts[part] || 0) + CONTRACT_SIZES[state.size] * (1 + (more[state.does] || 0))) }; }, {});
// What he holds over them by it, for his standing there (grip.js): [{ what, worth }].
export const NEEDS = Object.freeze({ small: 2, medium: 4, large: 8, huge: 14 });
export const neededFor = (record, country, date = "", more = {}) => contractsOf(record, date, country).map(({ state }) => ({ what: state.does === "loan" ? "They owe you money" : `They need you for their ${state.does}`, worth: Math.round(NEEDS[state.size] * (1 + (more[state.does] || 0))) }));
// What he has found that makes a contract worth more to a country, by what it is for (space/age/dials.js).
const BETTER = Object.freeze(["food", "power", "hospitals", "homes", "roads"]);
export const worksBetter = (world, date = "") => Object.fromEntries(BETTER.map((key) => [key, gainOf(world, key, date)]).filter(([, by]) => by));

// What it does to a country when he, or they, end one before its day: [{ country, stat, way, size, kind, what }]. `before` and `after`: the
// deals. Letting them off a loan hurts nobody.
export const stoppedBetween = (before, after, date) => {
  const now = new Map(list(after?.deals).map((deal) => [deal.id, deal]));
  return contractsOf(before, date).flatMap((deal) => {
    const left = now.get(deal.id);
    // (Where they pulled out of it themselves, they had somebody else.)
    if (deal.state.does === "loan" || ["accepted", "off"].includes(left?.status)) return [];
    const { country, does, size } = deal.state, what = `The ${does} went short when a contract was ended`;
    return [{ country, stat: DOES[does].part, way: "down", size, kind: "heals", what, date }, { country, stat: "leader", way: "down", size: SMALLER[size], kind: "heals", what, date }];
  });
};
