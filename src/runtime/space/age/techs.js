/*! Open Historia — the 65 technologies of the space tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As docs/integration/space-age/tree.json has them (a test holds the two together). Six lines, ten levels; `needs`: what is found first; `gives`: what
// he gets by it, as he reads it; `moves`: the sum it moves, for whoever builds that; `opens`: it opens a new layer, or speeds everything up.
// Its names are never sent to an AI, but for the nine that were on his Science tree before it (places.js SPACE_TECHS).
import { ruleNumber } from "../../rules/numbers.js";
import { RESEARCH, TREE_DIALS } from "./dials.js";
import { EARTH_LINES, FURTHER_LINES, MORE } from "./techsMore.js";

const tech = (line, level, name, needs, gives, moves, opens = false) => Object.freeze({ name, line, level, side: "space", needs: Object.freeze(needs), gives, moves, ...(opens ? { opens } : {}) });
export const FIRST_LINES = Object.freeze(["Engines", "Ships", "Living", "Worlds", "Industry", "Stars"]);
export const SPACE_LINES = Object.freeze([...FIRST_LINES, ...FURTHER_LINES]);
export const LINES = Object.freeze([...SPACE_LINES, ...EARTH_LINES]);
export { EARTH_LINES } from "./techsMore.js";
// From this level on, the way to a goal goes by the Thinking Star (tree.js).
export const FAR = 9;
// How long one of each level takes at plain pace and standard funding, in days; and what one costs a year at standard funding while it is under way, in thousandths of a credit.
export const DAYS = TREE_DIALS.days, COSTS = TREE_DIALS.costs;
// The 65 there were at first, which the plan holds; and with them all that came after (techsMore.js).
export const FIRST = Object.freeze([
  tech("Engines", 1, "Rocketry", [], "Your own rockets, from your own launch site.", "now"),
  tech("Engines", 2, "Reusable Rockets", ["Rocketry"], "Rockets that land and fly again: a launch costs a quarter, and others pay to ride on yours.", "now"),
  tech("Engines", 2, "Ion Engine", ["Small Satellites"], "Craft with nobody aboard can leave any day, and reach the far planets years sooner.", "now"),
  tech("Engines", 3, "Nuclear Engine", ["Reusable Rockets"], "Journeys take about two thirds of the time.", "now"),
  tech("Engines", 4, "Lift Engine", ["Nuclear Engine"], "Flying ships. They rise off the ground with no rocket, hang in the sky, and cross the Earth in hours.", "speed", true),
  tech("Engines", 4, "Fusion Engine", ["Nuclear Engine"], "Straight to any planet, any day.", "now"),
  tech("Engines", 5, "Torch Engine", ["Fusion Engine", "Lift Engine"], "It pushes the whole way: any planet in days. The first craft can leave for a star.", "speed", true),
  tech("Engines", 6, "Antimatter Engine", ["Torch Engine", "Moon Mines"], "Half the speed of light. People can leave for the nearest stars.", "speed"),
  tech("Engines", 7, "Warp One", ["Antimatter Engine", "Bending Space"], "Ten times the speed of light.", "speed", true),
  tech("Engines", 8, "Warp Two", ["Warp One"], "A hundred times the speed of light.", "speed"),
  tech("Engines", 9, "Warp Three", ["Warp Two", "Star Metal"], "A thousand times the speed of light.", "speed"),
  tech("Ships", 2, "Orbital Dock", ["Reusable Rockets"], "Ships built up there, not carried up in pieces: scouts and freighters, and your first fleet.", "ships"),
  tech("Ships", 3, "Robot Crews", ["Orbital Dock"], "Your robots fly them: a ship needs nobody aboard, and costs half as much to keep.", "keep"),
  tech("Ships", 4, "Builder Ships", ["Robot Crews"], "Ships that put up a colony's districts twice as fast, and carry what makes a world green.", "build"),
  tech("Ships", 4, "Cruisers", ["Lift Engine", "Orbital Dock"], "Warships. One over a battlefield on Earth counts for 500 soldiers, and nothing there can reach it.", "soldiers"),
  tech("Ships", 5, "Ark Ships", ["Long Voyages", "Orbital Dock"], "1,000 settlers at a time.", "settlers", true),
  tech("Ships", 6, "Shields", ["Cruisers", "Torch Engine"], "A cruiser counts for 2,000 soldiers, and can cover a city from anything fired at it.", "soldiers"),
  tech("Ships", 6, "The Flagship", ["Ark Ships", "Torch Engine"], "A ship of your own to live on, as big as a town, with whoever you like aboard.", "home"),
  tech("Ships", 7, "Great Arks", ["Ark Ships", "Antimatter Engine"], "20,000 settlers at a time.", "settlers"),
  tech("Ships", 8, "Fleet Mind", ["Fast Talk", "Robot Crews"], "One order to every fleet at once, and they turn round in no time: a third more trips.", "trips"),
  tech("Ships", 9, "Star Lances", ["Shields", "Star Metal"], "A cruiser counts for 10,000 soldiers.", "soldiers"),
  tech("Ships", 9, "Seed Ships", ["Fleet Mind", "World Factories", "Thinking Star"], "Ships that land, build more of themselves and fly on. Every region fills twice as fast, and sends people on to one more by itself.", "galaxy", true),
  tech("Ships", 10, "Worldships", ["Great Arks", "Warp Three"], "A city that flies: a million settlers at a time, out of a world of yours.", "settlers"),
  tech("Living", 1, "Life Support", [], "People can go: to a station in orbit, and to the Moon.", "now"),
  tech("Living", 2, "Living off the Land", ["Life Support"], "People can live on Mars. A base makes some of what it needs.", "now"),
  tech("Living", 3, "Domes", ["Living off the Land"], "Towns under glass: seven districts become nineteen.", "room"),
  tech("Living", 4, "Long Voyages", ["Living off the Land"], "People can go as far as you can send a ship.", "now"),
  tech("Living", 5, "Turning Cities", ["Domes", "Orbital Works"], "Homes in orbit that turn, so people have their weight. A tenth more people move to your colonies.", "room"),
  tech("Living", 5, "Long Sleep", ["Long Voyages"], "Years aboard pass like a night, with no food to carry. Sending people anywhere costs half.", "voyage"),
  tech("Living", 6, "City Gardens", ["Turning Cities"], "Food grown in vats: every farm makes half as much again, and a colony can grow into a world of ten million.", "keep"),
  tech("Living", 7, "Colony Seeds", ["City Gardens", "Self-Building Machines"], "A new colony begins as a town of 1,000.", "start"),
  tech("Living", 8, "At Home Anywhere", ["Colony Seeds", "First Green"], "People live in the open on a world only half made green.", "room"),
  tech("Living", 9, "City Seeds", ["At Home Anywhere", "World Factories"], "A new colony begins as a city of 100,000.", "start"),
  tech("Worlds", 3, "Sky Mirrors", ["Living off the Land", "Orbital Works"], "Mirrors in orbit that warm a frozen world.", "warmth"),
  tech("Worlds", 4, "Air Makers", ["Sky Mirrors"], "Works that make air you can see from space.", "air"),
  tech("Worlds", 4, "Ice Steering", ["Builder Ships", "Sky Mirrors"], "Fleets push comets down onto a dry world, and seas begin.", "water"),
  tech("Worlds", 5, "First Green", ["Air Makers", "Ice Steering"], "Moss, then grass, then forest.", "life", true),
  tech("Worlds", 6, "Roofed Worlds", ["First Green", "Turning Cities"], "A sky under a roof, for worlds that can't be made green: twice the room for people on the Moon, Mercury and their like.", "worlds"),
  tech("Worlds", 6, "Cool Skies", ["First Green", "Sun Power"], "Shade for worlds that are too hot: Venus.", "worlds"),
  tech("Worlds", 7, "Weather Making", ["First Green", "Antimatter Engine"], "Worlds turn green twice as fast.", "speed of green"),
  tech("Worlds", 8, "Second Earths", ["Weather Making", "Warp One"], "Twice as fast again, round any star.", "speed of green"),
  tech("Worlds", 9, "Moved Worlds", ["Second Earths", "Star Metal"], "Planets put into better orbits: a world you are making green is warm within a year or two, and takes no metal for it.", "worlds"),
  tech("Worlds", 10, "Worldmaker", ["Moved Worlds", "Star Harvest"], "A dead rock to seas and forests in a year.", "speed of green"),
  tech("Industry", 1, "Small Satellites", [], "Each satellite does half as much again.", "now"),
  tech("Industry", 2, "Orbital Works", ["Small Satellites", "Rocketry"], "Things that can only be made without weight. Every works off the Earth makes twice as much.", "money"),
  tech("Industry", 3, "Moon Mines", ["Orbital Works", "Living off the Land"], "Building anything off the Earth costs a third less.", "cost"),
  tech("Industry", 3, "Sun Power", ["Orbital Works"], "Sunlight gathered in orbit and sold to countries, day and night. They come to need it.", "money, grip"),
  tech("Industry", 4, "Asteroid Mines", ["Moon Mines"], "Freighters bring metal home, and your factories and Workshop pay less for it.", "money, parts"),
  tech("Industry", 5, "Self-Building Machines", ["Asteroid Mines", "Robot Crews"], "Districts go up in half the time.", "build"),
  tech("Industry", 6, "Sun Swarm", ["Sun Power", "Self-Building Machines"], "A million mirrors round the Sun: all your ships and yards cost half as much to run.", "keep"),
  tech("Industry", 7, "Star Metal", ["Sun Swarm", "Antimatter Engine"], "Metal made under a star's weight: your robots and soldiers fight a quarter better.", "soldiers"),
  tech("Industry", 8, "World Factories", ["Star Metal"], "Your yards build ten ships in the time of one.", "build"),
  tech("Industry", 9, "Star Harvest", ["World Factories", "Warp Two"], "Fuel and metal taken straight from a star: a colony round it makes twice as much.", "money"),
  tech("Stars", 1, "Great Telescope", [], "You see how good the worlds of the ten nearest stars are for people, building, ships and energy.", "see"),
  tech("Stars", 2, "Deep Probes", ["Great Telescope", "Ion Engine"], "A craft finds everything there is to find at a place in one journey.", "finds"),
  tech("Stars", 3, "Star Map", ["Deep Probes"], "You see how good every star's worlds are for people, building, ships and energy, before any ship goes there.", "map", true),
  tech("Stars", 4, "Far Laboratories", ["Star Map", "Domes"], "A laboratory off the Earth makes this tree go 10% faster, each, up to ten of them.", "research"),
  tech("Stars", 5, "Particle Ring", ["Far Laboratories", "Asteroid Mines"], "A ring round the Moon that breaks matter open: Industry and Engines go a quarter faster.", "research"),
  tech("Stars", 6, "Bending Space", ["Particle Ring", "Sun Power"], "Space itself can be bent. Without it there is no warp and no wormhole.", "opens"),
  tech("Stars", 7, "Fast Talk", ["Bending Space"], "You can ring anybody, anywhere, at once.", "talk"),
  tech("Stars", 7, "Thinking Star", ["Bending Space", "Sun Swarm"], "Machines round the Sun that do nothing but think. Everything on this tree goes three times faster.", "research", true),
  tech("Stars", 8, "First Wormhole", ["Fast Talk", "Sun Swarm"], "A hole the size of a coin between two worlds of yours: news and goods go through at once.", "trips"),
  tech("Stars", 9, "Star Gates", ["First Wormhole", "World Factories", "Warp Two"], "A ring at each end, and whole fleets step through. A ship has to carry the second ring there first.", "gates", true),
  tech("Stars", 10, "The Far Door", ["Star Gates", "Warp Three", "Star Harvest"], "A wormhole to any star in the galaxy, with nothing at the other end. Open a door to any free region.", "gates", true),
  tech("Stars", 10, "A Thousand Doors", ["The Far Door", "Seed Ships"], "Doors that open doors. A door to any region costs you half of what it did.", "galaxy", true),
]);
export const TREE = Object.freeze([...FIRST, ...MORE]);
export const sideOf = (line) => (EARTH_LINES.includes(line) ? "earth" : "space");
const inLine = Object.fromEntries(LINES.map((line) => [line, Object.freeze(TREE.filter((one) => one.line === line))]));
export const techsOf = (line) => inLine[line] || [];

// --- The steps that go on for ever ---------------------------------------------------------------------------------------------------------------
// Once a line has nothing left to find it goes on by steps, "Engines, step 1" and so on: each is a technology like another, but that they are kept as a
// count (knows.js) and that there is no last one.
export const stepName = (line, step) => `${line}, step ${step}`;
const stepsMade = new Map(), STEP = /^(.+), step ([1-9]\d{0,3})$/;
const stepNamed = (said) => {
  const [, start, number] = STEP.exec(said) || [], line = start && LINES.find((one) => one.toLowerCase() === start); if (!line) return null;
  const name = stepName(line, number); if (!stepsMade.has(name)) stepsMade.set(name, Object.freeze({ name, line, step: Number(number), level: Math.max(...techsOf(line).map((one) => one.level)), side: sideOf(line), needs: Object.freeze(techsOf(line).map((one) => one.name)), gives: "", moves: Object.keys(RESEARCH.steps[line]).join(", ") }));
  return stepsMade.get(name);
};
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const BY_NAME = new Map(TREE.map((one) => [fold(one.name), one]));
const lookUp = (name) => { const said = fold(name); return BY_NAME.get(said) || stepNamed(said); };
// (A long skip asks it tens of thousands of times, of the same few names: so each is looked up once.)
const asked = new Map(), ASKED_MOST = 2000;
export const techNamed = (name) => { if (typeof name !== "string") return lookUp(name); let one = asked.get(name); if (one === undefined) { if (asked.size >= ASKED_MOST) asked.clear(); asked.set(name, one = lookUp(name)); } return one; };
// How many days it takes at plain pace with standard money: by its level, on Earth and in space; and a step by how many came before it.
const takes = (tech) => RESEARCH.takes[tech.line] || 1, STEP_IS = RESEARCH.step, longer = ({ step }) => 1 + STEP_IS.more * (step - 1);
// (`world`: with the numbers his scenario has for these, on the Rules & AI page. One he deleted is a day.)
const his = (world, id, usual) => (world?.builtInRules ? Math.max(1, ruleNumber(world, id)) : usual);
export const daysOf = (tech, world = null) => (tech.step ? STEP_IS.days * longer(tech) : tech.side === "earth" ? RESEARCH.earthDays[tech.level - 1] : tech.level > 4 ? his(world, `c-days-${tech.level}`, DAYS[tech.level - 1]) : DAYS[tech.level - 1]) * takes(tech);
// And the fewest days it takes, whoever he is and whatever he spends.
export const leastOf = (tech, world = null) => (tech.step ? STEP_IS.least * longer(tech) : tech.level > 2 ? his(world, `c-least-${tech.level}`, RESEARCH.least[tech.level - 1]) : RESEARCH.least[tech.level - 1]) * takes(tech);
// What it costs a year with standard money, by its level; and whether it is one of the late ones, which cost at least that and more by what space brings him (tree.js).
export const costsOf = (tech) => (tech.step ? RESEARCH.late.least[tech.side] : (tech.side === "earth" ? RESEARCH.earthCosts : COSTS)[tech.level - 1]);
export const isLate = (tech) => Boolean(tech.step) || (tech.side === "space" && tech.level >= RESEARCH.late.from);
// Everything one of them rests on, itself left out.
export const needsOf = (name, seen = new Set()) => { for (const need of techNamed(name)?.needs || []) if (!seen.has(need)) { seen.add(need); needsOf(need, seen); } return seen; };
