/*! Open Historia — what a find is worth to him today, and where he uses it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A find says what it does (techs.js, techsMore.js). Here is what that comes to for him as he stands: "It is at work in your 3 companies", or that he has
// none yet and it counts from the day he has; and the page where he does something with it. For the card of a find, and for the news of it after a skip.
//   worthNow(world, name, date)   { says, press, go, none }: `says` may be "", `press` and `go` are both there or neither.
//   none   true where he has nothing yet that it could be at work on, which is worth knowing before he looks into it as well
//   go   { screen, tab } a page of one of the windows (GameUI/window/openSpot.js) | { space } what openSpace takes (Game/Space/openSpace.js)
//   gainsSaid(world, keys, date)   what all he has found of some kinds comes to, a line each, for the page those kinds move
// Nothing of it is told to the AI. Pure.
import { coined } from "../coins.js";
import { yearlyLettings } from "../../character.js";
import { enterpriseOf } from "../../enterprise.js";
import { forcesOf } from "../../hisPart.js";
import { contractsOf } from "../../stateContracts.js";
import { techAtWork } from "../../techAtWork.js";
import { costsToRun, normalizeVentures } from "../../ventures.js";
import { normalizeSpace, satellitesOn } from "../atWork.js";
import { siteOf } from "../program.js";
import { placeSaid } from "../places.js";
import { coloniesOf } from "./colony.js";
import { RESEARCH } from "./dials.js";
import { fleetsOf } from "./fleets.js";
import { gainOf } from "./gains.js";
import { ageOf } from "./record.js";
import { techNamed } from "./techs.js";
import { gainSaid } from "./techsMore.js";

const many = (number, one, more) => (number === 1 ? `1 ${one}` : `${number.toLocaleString("en-GB")} ${more}`);
const pounds = coined((value) => `${(value >= 1e6 ? Math.round(value / 1e4) * 1e4 : Math.round(value)).toLocaleString("en-GB")}`);
const at = (number, one, more, none, press, first, go) => (number ? { says: `It is at work in your ${number === 1 ? one : many(number, one, more)}.`, press, go } : { says: none, press: first, go, none: true });

// --- Those that are a sum of the game's own -------------------------------------------------------------------------------------------------------------------------
const VENTURES = { screen: "business", tab: "ventures" }, WARS = { screen: "power", tab: "wars" }, COUNTRY = { screen: "power", tab: "country" }, SUN = { space: { level: 2, star: "sun" } }, FLEETS = { space: { place: "fleets" } };
const running = (world) => normalizeVentures(world?.ventures).ventures.filter((one) => one.stage !== "closed");
const companies = ({ world }) => at(running(world).length, "company", "companies", "You have no company yet: it counts from the day you open one.", "Open your companies", "Open a company", VENTURES);
// (What they cost to run less, in pounds a month, for all he has found of it.)
const cheaper = (all) => { const use = companies(all), saves = running(all.world).reduce((sum, one) => sum + costsToRun(one), 0) * gainOf(all.world, "costs", all.date); return saves >= 1 ? { ...use, says: `Your companies cost you ${pounds(saves)} a month less now, for all you have found.` } : use; };
const factories = ({ world }) => at((enterpriseOf(world || {})?.firms || []).length, "factory", "factories", "You have no factory yet: it counts from the day you run one.", "Open your companies", "See your companies", VENTURES);
const soldiers = ({ world, date }) => { const sum = forcesOf(world, { date }).reduce((all, one) => all + one.count, 0); return sum ? { says: `It counts for all ${sum.toLocaleString("en-GB")} of your own.`, press: "Open your army", go: WARS } : { says: "You have nobody who fights for you yet: it counts from the first.", press: "Start an army of your own", go: WARS, none: true }; };
const guards = (all) => { const sum = forcesOf(all.world, { date: all.date }).filter((one) => one.kind === "guards").reduce((sum, one) => sum + one.count, 0); return sum ? { says: `It counts for your ${many(sum, "guard", "guards")}.`, press: "Open your army", go: WARS } : { says: "You have no guards yet: a security company of your own has them.", press: "Open your companies", go: VENTURES, none: true }; };
const robots = (all) => { const sum = forcesOf(all.world, { date: all.date }).filter((one) => one.kind === "robots").reduce((sum, one) => sum + one.count, 0); return sum ? { says: `It counts for your ${many(sum, "robot", "robots")}.`, press: "Open your robots", go: { screen: "science", tab: "robots" } } : { says: "You have no robot yet: it counts from the first you build.", press: "Build a robot", go: { screen: "science", tab: "workshop" }, none: true }; };
const contract = (kinds, one) => ({ world, date }) => { const sum = contractsOf(world?.deals, date).filter(({ state }) => kinds.includes(state.does)).length; return sum ? { says: `It is at work in ${sum === 1 ? "the contract you have for it" : `the ${sum} contracts you have for it`}.`, press: "Open the country", go: COUNTRY } : { says: `You have no contract ${one} yet. Ask a government for one: it pays you, and comes to need you.`, press: "See what a country needs", go: COUNTRY, none: true }; };
const rent = ({ world, date }) => { const year = world?.character ? yearlyLettings(world.character) : 0, by = gainOf(world, "rent", date); return year > 0 ? { says: by > 0 ? `Your homes pay ${pounds((year * by) / 12)} a month more now, for all you have found.` : `Your homes pay you ${pounds(year / 12)} a month now.`, press: "Open your properties", go: { screen: "you", tab: "properties" } } : { says: "You let no home yet: it counts from the first you let.", press: "Open your properties", go: { screen: "you", tab: "properties" }, none: true }; };
const body = () => ({ says: "", press: "Open Body and looks", go: { screen: "you", tab: "body" } }), workshop = () => ({ says: "", press: "Open the Workshop", go: { screen: "science", tab: "workshop" } });
const colonies = ({ world, date }) => { const all = coloniesOf(world, date); return at(all.length, "colony", "colonies", "You have no colony yet: it counts from the first.", "Open your colonies", "See how to begin one", SUN); };
const fleets = ({ world }) => at(fleetsOf(world).length, "fleet", "fleets", "You have no ships yet: it counts from the first.", "Open your fleets", "Open your fleets", FLEETS);
const sells = (kinds) => ({ world }) => { const sum = ageOf(world).sells.filter(({ what, country }) => country && (!kinds || kinds.includes(what))).length; return { says: sum ? `It counts for ${sum === 1 ? "the one sale" : `the ${sum} sales`} you have.` : "You sell no country anything from space yet: it counts from the first.", press: "See what you sell from space", go: SUN, ...(sum ? {} : { none: true }) }; };
const GAIN_USE = Object.freeze({
  costs: cheaper, growth: companies, making: factories, rent, healing: body, training: body, workshop, parts: workshop, robots,
  soldiers, holding: soldiers, recovery: soldiers, lasting: soldiers, guardsHold: guards, learning: () => ({ says: "It is at work in everything you research.", press: "Open your research", go: { screen: "science", tab: "earth" } }),
  food: contract(["food"], "to feed a country"), power: contract(["power"], "for a country's power and water"), hospitals: contract(["hospitals"], "for a country's hospitals"), homes: contract(["homes"], "to build a country's homes"), roads: contract(["roads"], "for a country's roads"),
  sunPower: sells(["power"]), needed: sells(null), trade: fleets, shipKeep: fleets, come: colonies, colonyMoney: colonies, colonyKeep: colonies, green: () => ({ says: "", press: "Open Mars", go: { space: { place: "mars" } } }),
  aloft: () => ({ says: "It counts for whatever you build up there from today.", press: "Open space", go: SUN }), galaxy: () => ({ says: "", press: "Open the galaxy", go: { space: { level: 4 } } }), fills: () => ({ says: "", press: "Open the galaxy", go: { space: { level: 4 } } }), tree: () => ({ says: "", press: "Open the space tree", go: { space: { tree: true } } }),
});

// --- Those that open something, or make it better ---------------------------------------------------------------------------------------------------------------------
const base = (world, date) => normalizeSpace(world?.hisSpace).bases.find((one) => !one.closed && one.since <= date && one.place !== "orbit");
const to = (space, press, says = "") => () => ({ says, press, go: { space } }), planet = (place, press) => to({ place }, press ?? `Open ${placeSaid(place)}`), build = (press) => to({ place: "fleets" }, press), stars = (press) => to({ level: 3 }, press), after = (name) => to({ tree: true, craft: name }, `See ${name}`, `It opens the way to ${name}.`);
const NOW = Object.freeze({
  Rocketry: ({ world }) => ({ says: "", press: siteOf(world) ? "Send something up" : "Choose where they leave from", go: { space: { place: "orbit", ...(siteOf(world) ? {} : { form: "site" }) } } }),
  "Reusable Rockets": ({ world }) => ({ says: "", press: normalizeSpace(world?.hisSpace).business ? "Send something up" : "Open a launch business", go: { space: { place: "orbit", ...(normalizeSpace(world?.hisSpace).business ? {} : { form: siteOf(world) ? "business" : "site" }) } } }),
  "Small Satellites": ({ world, date }) => { const sum = Object.values(satellitesOn(world, date)).reduce((all, one) => all + one, 0); return { says: sum ? `It is at work in your ${many(sum, "satellite", "satellites")}.` : "You have none up there yet.", press: "Put satellites up", go: { space: { place: "orbit" } }, ...(sum ? {} : { none: true }) }; },
  "Life Support": planet("moon"), "Living off the Land": planet("mars"), "Long Voyages": to(SUN.space, "Choose where to send people"), "Long Sleep": to(SUN.space, "Choose where to send people"),
  Domes: ({ world, date }) => { const one = coloniesOf(world, date)[0] || base(world, date); return one ? { says: `${one.name} can have them.`, press: "Show it", go: { space: { place: one.place } } } : { says: "You need a base on another world first.", press: "Open the Moon", go: { space: { place: "moon" } }, none: true }; },
  "Ion Engine": to(SUN.space, "Choose where to send a craft"), "Nuclear Engine": to(SUN.space, "Choose where to send a craft"), "Fusion Engine": to(SUN.space, "Choose where to send a craft"), "Torch Engine": to(SUN.space, "Choose where to go"), "Deep Probes": to(SUN.space, "Choose where to send a craft"),
  "Antimatter Engine": stars("Choose a star"), "Warp One": stars("Choose a star"), "Warp Two": stars("Choose a star"), "Warp Three": stars("Choose a star"), "Great Telescope": stars("See the nearest stars"), "Star Map": stars("See what each star is good for"), "Star Harvest": stars("Choose a star"), "Star Gates": stars("Choose a star"),
  "Orbital Dock": build("Build a ship"), "Builder Ships": build("Build one"), Cruisers: build("Build one"), "Ark Ships": build("Build one"), "Great Arks": build("Build one"), Worldships: build("Build one"), "The Flagship": build("Build it"), "Lift Engine": fleets, "Robot Crews": fleets, Shields: fleets, "Star Lances": fleets, "Fleet Mind": fleets, "Sun Swarm": fleets, "World Factories": build("Build ships"),
  "Orbital Works": ({ world, date }) => { const works = normalizeSpace(world?.hisSpace).bases.some((one) => one.adds.some(({ what, on }) => what === "works" && on <= date)) || coloniesOf(world, date).some((one) => one.plots.some(({ what }) => what === "works")); return works ? { says: "Your works make twice as much from today.", press: "Go and see", go: SUN } : { says: "You have no works off the Earth yet.", press: "Open space", go: SUN, none: true }; },
  "Sun Power": sells(["power"]), "Moon Mines": to(SUN.space, "Open space", "It counts for whatever you build up there from today."), "Asteroid Mines": fleets, "Self-Building Machines": colonies, "Star Metal": soldiers,
  "Far Laboratories": ({ world, date }) => { const one = coloniesOf(world, date)[0] || base(world, date); return { says: "", press: "Build a laboratory", go: { space: { place: one?.place || "moon" } } }; }, "Particle Ring": to({ tree: true }, "Open the space tree"), "Thinking Star": to({ tree: true }, "Open the space tree"), "First Wormhole": fleets, "Bending Space": after("Warp One"), "Fast Talk": after("First Wormhole"),
  "Turning Cities": colonies, "City Gardens": colonies, "Colony Seeds": to(SUN.space, "Choose a world for one"), "City Seeds": stars("Choose a world for one"), "At Home Anywhere": colonies,
  "Sky Mirrors": planet("mars"), "Air Makers": planet("mars"), "Ice Steering": planet("mars"), "First Green": planet("mars"), "Weather Making": planet("mars"), "Second Earths": to(SUN.space, "Choose a world"), "Moved Worlds": to(SUN.space, "Choose a world"), Worldmaker: to(SUN.space, "Choose a world"), "Cool Skies": planet("venus"), "Roofed Worlds": planet("moon"),
  "The Far Door": to({ level: 4 }, "Choose a region"), "A Thousand Doors": to({ level: 4 }, "Choose a region"), "Seed Ships": to({ level: 4 }, "Open the galaxy"),
  "No More Ageing": () => ({ says: "", press: "Choose who has it", go: { screen: "science", tab: "earth", find: "No More Ageing" } }),
});

const NOTHING = Object.freeze({ says: "", press: "", go: null });
export const worthNow = (world, name, date = "") => {
  const tech = techNamed(name); if (!tech) return NOTHING;
  // (A step of a line brings one thing at a time, the last it brought: knows.js.)
  const key = tech.step ? ageOf(world).tree?.steps?.[tech.line]?.last || Object.keys(RESEARCH.steps[tech.line])[0] : Object.keys(tech.does || {})[0], of = NOW[tech.name] || GAIN_USE[key];
  return of ? of({ world, date }) : NOTHING;
};
// Those that all his research moves, on Earth as well as here: said as they are at work in full (techAtWork.js), so that a page of his and
// Science say the same figure.
const IN_FULL = Object.freeze({
  healing: (all) => all.healing - 1, training: (all) => all.training - 1, learning: (all) => all.learning - 1, costs: (all) => 1 - all.companies.costs, growth: (all) => all.companies.growth - 1, making: (all) => all.making.capacity - 1,
  workshop: (all) => all.workshop - 1, parts: (all) => 1 - all.parts, robots: (all) => all.robots - 1, soldiers: (all) => all.soldiers - 1, holding: (all) => all.holding - 1, guardsHold: (all) => all.guardsHold - 1, recovery: (all) => all.recovery - 1, lasting: (all) => 1 - all.lasting,
});
export const gainsSaid = (world, keys, date = "") => { const all = world && keys.some((key) => IN_FULL[key]) ? techAtWork(world, { date }) : null; return keys.map((key) => [key, all && IN_FULL[key] ? IN_FULL[key](all) : gainOf(world, key, date)]).filter(([, by]) => by > 0.0005).map(([key, by]) => `${gainSaid(key, by)}.`); };
