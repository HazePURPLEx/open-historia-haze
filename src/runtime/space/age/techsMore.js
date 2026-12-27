/*! Open Historia — more to find, on Earth and in space, and the steps after it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 2026-12-27: more kinds of research on Earth and in space, and no end to it. Five lines on the Earth, for anybody, whatever he has up
// there; and two more in space. Kept, paid for and worked out as the rest of the tree is (tree.js); what each does, and how much, is in dials.js, and
// gains.js adds it up. Here is what they are called, what they need and what he reads of them.
//   place   where somebody of his, or a laboratory, has to be before it can be begun (there.js)          ageing   it opens ageless.js
import { RESEARCH } from "./dials.js";

export const pct = (value) => `${Math.round(value * 1000) / 10}%`;
// What each kind of thing it can do is: as he reads it, and the sum it moves (gains.js says who asks for it). `off`: it is so much less, not more.
const word = (sum, says) => Object.freeze({ sum, says });
export const GAINS = Object.freeze({
  healing: word("how fast he heals", (v) => `You heal ${v} faster`), training: word("what training does for him", (v) => `Training does ${v} more for you`), recovery: word("how fast his soldiers recover in a war", (v) => `Your soldiers recover ${v} faster in a war`), lasting: word("how fast his soldiers wear down", (v) => `Your soldiers wear down ${v} more slowly`),
  costs: word("what his companies cost to run", (v) => `Your companies cost ${v} less to run`), growth: word("how fast his companies grow", (v) => `Your companies grow ${v} faster`), rent: word("the rent his homes pay him", (v) => `Your homes pay ${v} more rent`),
  making: word("how much his factories make", (v) => `Your factories make ${v} more`), workshop: word("how fast the Workshop builds", (v) => `The Workshop builds ${v} faster`), parts: word("what parts cost in the Workshop", (v) => `Parts in the Workshop cost ${v} less`), robots: word("how well his robots fight", (v) => `Your robots fight ${v} better`),
  soldiers: word("how well his soldiers fight", (v) => `Your soldiers fight ${v} better`), holding: word("how well his soldiers hold ground", (v) => `Your soldiers hold ground ${v} better`), guardsHold: word("how well his guards hold", (v) => `Your guards hold ${v} better`), learning: word("how fast all his research goes", (v) => `All your research goes ${v} faster`),
  food: word("contracts to feed a country: how much better off it is, and how much it needs him", (v) => `A country you feed under a contract gets ${v} more from it, and needs you ${v} more`), power: word("contracts for a country's power and water: the same", (v) => `A country you power under a contract gets ${v} more from it, and needs you ${v} more`), hospitals: word("contracts for a country's hospitals: the same", (v) => `A country whose hospitals you run gets ${v} more from it, and needs you ${v} more`), homes: word("contracts for a country's homes: the same", (v) => `A country you build homes for gets ${v} more from it, and needs you ${v} more`), roads: word("contracts for a country's roads and building: the same", (v) => `A country you build roads for gets ${v} more from it, and needs you ${v} more`),
  sunPower: word("what countries pay for power from space", (v) => `Countries pay ${v} more for your power from space`), needed: word("how much countries need him for what comes from space", (v) => `Countries need you ${v} more for what you sell them from space`), aloft: word("what building off the Earth costs", (v) => `Building anything off the Earth costs ${v} less`),
  trade: word("what his Freighters earn", (v) => `Your Freighters earn ${v} more`), shipKeep: word("what his ships cost to run", (v) => `Your ships cost ${v} less to run`), come: word("how many people move to a colony", (v) => `${v} more people move to your colonies`), colonyMoney: word("what his colonies make", (v) => `Your colonies make ${v} more`), colonyKeep: word("what his colonies need", (v) => `Your colonies need ${v} less of everything`),
  fills: word("how fast the regions of the galaxy fill", (v) => `The regions of the galaxy fill ${v} faster`),
  green: word("how fast worlds turn green", (v) => `Worlds turn green ${v} faster`), galaxy: word("what the regions of the galaxy bring", (v) => `The galaxy brings you ${v} more`), tree: word("how fast everything on this tree goes", (v) => `Everything on this tree goes ${v} faster`),
});
export const gainSaid = (key, by) => GAINS[key].says(pct(by));
const sentence = (does) => Object.entries(does).map(([key, by]) => `${gainSaid(key, by)}.`).join(" ");

const more = (side) => (line, level, name, needs, says, extra = {}) => { const does = RESEARCH.does[name]; return Object.freeze({ name, line, level, side, needs: Object.freeze(needs), gives: [says, sentence(does)].filter(Boolean).join(" "), moves: Object.keys(does).join(", ") || "age", does, ...extra }); };
const earth = more("earth"), space = more("space");
export const EARTH_LINES = Object.freeze(["Medicine", "Energy", "Machines", "Food and land", "Materials"]);
export const FURTHER_LINES = Object.freeze(["Places", "Living together"]);
// The places of the line that goes to them: { key: { said, in: which places count } }. A key of places.js, a star with any world round it, or a great place.
export const NAMED_PLACES = Object.freeze({
  moon: "the Moon", mars: "Mars", venus: "Venus", mercury: "Mercury", ceres: "Ceres", jupiter: "Jupiter's moons", saturn: "Titan", pluto: "Pluto", "star:van-maanens-star": "Van Maanen's Star, which is dead", "great:centre": "the middle of the galaxy",
});
export const MORE = Object.freeze([
  earth("Medicine", 1, "Gene Reading", [], "Your own body, read like a book, and mended where it is weak."),
  earth("Medicine", 2, "Grown Organs", ["Gene Reading"], "A new heart, grown from your own skin in a month."),
  earth("Medicine", 3, "Quick Mending", ["Grown Organs"], "A dressing that closes a wound in an hour."),
  earth("Medicine", 4, "No More Ageing", ["Quick Mending", "Thinking Machines"], "One treatment, and a grown-up stays the age they are. For you, and for any grown-up you give it to.", { opens: true, ageing: true }),
  earth("Medicine", 5, "Stronger Bodies", ["No More Ageing"], "Bones that don't break, and lungs that don't tire."),
  earth("Medicine", 6, "Perfect Health", ["Stronger Bodies", "Machines That Learn"], "There is no illness left that anybody has to die of."),
  earth("Energy", 1, "Better Batteries", [], "A battery that lasts a month."),
  earth("Energy", 2, "Power Roofs", ["Better Batteries"], "Every roof you own makes more power than the house under it needs."),
  earth("Energy", 3, "Small Reactors", ["Power Roofs"], "A power station that comes on a lorry, and lights a city."),
  earth("Energy", 4, "Star in a Bottle", ["Small Reactors", "Light Steel"], "The fire of the Sun, held in a room."),
  earth("Energy", 5, "Power Through the Air", ["Star in a Bottle"], "No wires, anywhere."),
  earth("Energy", 6, "Endless Power", ["Power Through the Air", "Living Metal"], "Nobody counts it any more."),
  earth("Machines", 1, "Helping Hands", [], "Arms that do the heavy work beside your people."),
  earth("Machines", 2, "Thinking Machines", ["Helping Hands"], "Machines that try a million answers while you sleep."),
  earth("Machines", 3, "Robot Builders", ["Thinking Machines"], "Robots that build other robots."),
  earth("Machines", 4, "Dark Factories", ["Robot Builders"], "Factories with no lights on, because nobody is there to need them."),
  earth("Machines", 5, "Machines That Learn", ["Dark Factories"], "Show one something once, and they can all do it."),
  earth("Machines", 6, "Machines That Mend Themselves", ["Machines That Learn", "Living Metal"], "Nothing you own breaks down for long."),
  earth("Food and land", 1, "Better Seeds", [], "Wheat that grows in salt, sand and frost."),
  earth("Food and land", 2, "Tower Farms", ["Better Seeds"], "A field on each floor, in the middle of a city."),
  earth("Food and land", 3, "Green Deserts", ["Tower Farms"], "Trees where there was sand, and people who want to live there."),
  earth("Food and land", 4, "Clean Water Everywhere", ["Green Deserts", "Small Reactors"], "Sea water, made fit to drink for next to nothing."),
  earth("Food and land", 5, "New Islands", ["Clean Water Everywhere", "Printed Houses"], "Land where there was sea, with your name on it."),
  earth("Food and land", 6, "Food From Air", ["New Islands"], "Bread out of air and power, and no field at all."),
  earth("Materials", 1, "Strong Glass", [], "Glass you can build a tower of."),
  earth("Materials", 2, "Light Steel", ["Strong Glass"], "As strong as steel, and it floats."),
  earth("Materials", 3, "Soft Armour", ["Light Steel"], "A shirt that stops a rifle."),
  earth("Materials", 4, "Printed Houses", ["Soft Armour"], "A house in a day, and a road in a week."),
  earth("Materials", 5, "Living Metal", ["Printed Houses", "Robot Builders"], "Metal that closes its own cracks."),
  earth("Materials", 6, "Sky Cable", ["Living Metal"], "A cable from the ground to orbit, and a lift that runs up it."),
  space("Places", 2, "Moon Bricks", ["Life Support"], "Bricks out of Moon dust, baked by the Sun.", { place: "moon" }),
  space("Places", 3, "Old Martian Water", ["Living off the Land"], "Water that has lain under Mars since there were seas there.", { place: "mars" }),
  space("Places", 4, "Cloud Ships of Venus", ["Long Voyages"], "How to live in a sky, and how to change one.", { place: "venus" }),
  space("Places", 4, "The Heart of Mercury", ["Long Voyages"], "Metal from the planet that is nearly all metal.", { place: "mercury" }),
  space("Places", 5, "The Salt of Ceres", ["Asteroid Mines", "Long Voyages"], "What the bright spots are made of, and what can be made of them.", { place: "ceres" }),
  space("Places", 6, "Life Under the Ice", ["The Salt of Ceres"], "Something swims in the dark there, and never falls ill.", { place: "jupiter" }),
  space("Places", 6, "Titan's Seas", ["The Salt of Ceres"], "Seas of fuel, and your ships drink from them.", { place: "saturn" }),
  space("Places", 7, "Cold Thinking", ["Titan's Seas"], "Machines think best where it is coldest.", { place: "pluto" }),
  space("Places", 8, "The Dead Star", ["Cold Thinking", "Antimatter Engine"], "Matter so heavy that a spoonful weighs what a ship does.", { place: "star:van-maanens-star" }),
  space("Places", 10, "The Middle of Everything", ["The Dead Star"], "What the whole galaxy turns round, seen from close by.", { place: "great:centre" }),
  space("Living together", 3, "Town Charters", ["Living off the Land"], "Each colony writes down what its people may do, and that you gave it to them."),
  space("Living together", 3, "Shared Money", ["Orbital Works"], "The same money on every world."),
  space("Living together", 4, "Open Courts", ["Town Charters", "Domes"], "Anybody may be heard, whoever they quarrel with."),
  space("Living together", 5, "Free Harbours", ["Shared Money", "Open Courts"], "A ship may land anywhere of yours, and nobody asks why."),
  space("Living together", 5, "Far Schools", ["Open Courts"], "Children born on Mars learn what children in London learn, and the other way round."),
  space("Living together", 6, "Common Guard", ["Free Harbours", "Far Schools"], "One guard for all your worlds, with people from each in it."),
  space("Living together", 7, "Citizens of Space", ["Common Guard"], "One passport, good on every world."),
  space("Living together", 8, "One Law", ["Citizens of Space", "Fast Talk"], "The same law on every world, and it is a short one."),
  space("Living together", 9, "The Great Council", ["One Law"], "Every world sends somebody. You sit at the head."),
  space("Living together", 10, "A Thousand Peoples", ["The Great Council"], "They have nothing in common any more but you, and that is enough."),
]);
