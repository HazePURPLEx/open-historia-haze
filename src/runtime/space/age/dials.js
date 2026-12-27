/*! Open Historia — the space age's numbers, all in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the owner may want to turn, a group for each part, each with a line in plain words of what it does. Turn one here and nowhere else: the pages, the
// Advisor's rules and what each technology says of itself read it from here, or are held to it by a test. What is found, settled or begun in a game stays
// as it is; only what is left goes by a new number. This file asks for no other, so that any part may read it. No sums here. Pure.

// --- The tree (tree.js) ----------------------------------------------------------------------------------------------------------------------------------
export const TREE_DIALS = Object.freeze({
  // How long one technology of each level (1 to 10) takes at plain pace and standard funding, in days. He is about 5 times plain in his first week, 10
  // with a good laboratory, and far more later on: a level takes him its days over that. Half the number: found in half the time.
  days: Object.freeze([300, 900, 2500, 7000, 18000, 45000, 100000, 200000, 350000, 600000]),
  // What one of each level costs a year at standard funding while it is under way, in pounds.
  costs: Object.freeze([1e6, 4e6, 1.6e7, 4e7, 1e8, 2.5e8, 6e8, 1.5e9, 4e9, 1e10]),
});

// --- The galaxy (galaxy.js) ------------------------------------------------------------------------------------------------------------------------------
export const GALAXY_DIALS = Object.freeze({
  // How fast a region fills, by the best he has found: it takes 12 divided by this many years. (0.1: 120 years, and 60 with Seed Ships.)
  fills: Object.freeze([["The Far Door", 0.1], ["Warp Three", 0.06], ["Warp Two", 0.03], ["Warp One", 0.012], ["", 0.005]].map(Object.freeze)),
  // How many times faster every region fills with Seed Ships, and once his people are at the Eagle Nebula.
  seedShips: 2, eagle: 1.25,
  // How many regions each one sends people on to, by itself: before Seed Ships, and with them. It does so once, when it is a tenth full.
  sends: 0, sendsWithSeeds: 1,
  // A door to a region: this much, in pounds, times the square of how many regions he will then hold.
  door: 2e10,
  // What part of that he pays: with A Thousand Doors, with his people in the Perseus Arm, and for a region where a colony of his stands already. (All that are so together.)
  thousandDoors: 0.5, perseus: 0.75, fromColony: 0.5,
  // How many times faster his space research goes for the Carina Nebula, and for the Crab.
  carina: 1.25, crab: 1.25,
  // What a full region brings a month at its full price, in pounds (past market.js's sum the price falls); how many times that where somebody runs it; and what the centre makes of it all.
  brings: 1e10, run: 1.25, centre: 2,
});

// --- What the Earth gives space (space/launchSite.js) ------------------------------------------------------------------------------------------------------
export const EARTH_DIALS = Object.freeze({
  // The part of a launch's price saved from the best place on Earth, the equator, where the ground itself turns fastest. (Nothing ever costs more than from far away.)
  launchSaves: 0.25,
  // How far from the equator, in degrees, nothing is saved any more: as far as northern Norway.
  savesNothingFrom: 69.3,
});

// --- The lines between the worlds (lines.js) -------------------------------------------------------------------------------------------------------------
export const LINE_DIALS = Object.freeze({
  // How much more or less a place makes of a line it is rich in, fair at, or poor in.
  rich: 3, fair: 1, poor: 1 / 3,
  // Energy goes by the light of its star. The brightest a place can count for (the Earth is 1), and how fast it falls with the cold: higher falls faster.
  brightest: 3, fades: 2.4,
});

// --- The economy (economy.js) ----------------------------------------------------------------------------------------------------------------------------
// Everything here is in loads a month. Six sizes of a colony, in this order: camp, outpost, town, city, world, homeworld.
export const ECONOMY_DIALS = Object.freeze({
  // How much one district makes by the size of its colony (on fair ground, at the first stage). What a colony needs is counted in the same districts of its own size.
  sizes: Object.freeze([1, 2, 10, 60, 400, 2500]),
  // How many districts' worth of each line a colony needs. A line that isn't named needs nothing.
  needs: Object.freeze({
    people: Object.freeze([1, 1, 2, 6, 12, 18]), building: Object.freeze([0.5, 1, 1.5, 5, 10, 14]), ships: Object.freeze([0.5, 0.5, 1, 3, 6, 8]), energy: Object.freeze([1, 1, 2, 4, 6, 9]),
  }),
  // How many times more each stage of a line makes than the one before it.
  stage: 1.5,
  // The power a colony brings with it, in districts of its own size: enough for a camp and an outpost.
  ownPower: 1,
  // What a green world makes of a line, times what it did: more food, less metal.
  green: Object.freeze({ people: 2, building: 1 / 3 }),
  // How many months of all it needs a new colony has with it, and so has every colony of a game from before the economy.
  brings: 12,
  // What the Earth asks for a load, in pounds, and how it climbs: times (1 + loads / climbs) squared. And the most of what he holds that goes on it in a
  // month by itself, past the first few loads. `most`: all it can send of a line in a month, for towns and a city or two; a whole world has to feed itself.
  load: 1e6, climbs: 1000, spends: 0.01, always: 5, most: 1000,
  // Metal: how many loads a district takes, times the size of its colony, and how many for each pound of a ship's list price. What isn't in store comes from
  // the Earth on the day, for its price.
  district: 3, shipMetal: 1e-7,
  // Fuel: loads a month for each pound of the list price of a ship that has something to do. And how much of its trade a fleet keeps that has none.
  shipFuel: 1e-9, noFuel: 0.5,
  // The size a colony can't grow to before a line has come to a stage (2 is the second).
  opens: Object.freeze({ city: Object.freeze(["building", 2]), world: Object.freeze(["people", 3]) }),
  // How much of its growth a colony keeps that has no metal at all.
  noMetal: 0.5,
});

// --- People (economy.js) ---------------------------------------------------------------------------------------------------------------------------------
export const GREEN_DIALS = Object.freeze({
  // The sorts of ground (lines.js) that can be made green.
  suited: Object.freeze(["soil", "cloud"]),
  // How many loads of its line each of the hundred points of a bar takes.
  takes: 60,
  // How many times quicker a world warms that is put into a better orbit (it takes no metal then), and the room a roof gives where nothing can be made green.
  moved: 10, roofed: 2,
});
export const NEXT_DIALS = Object.freeze({
  // "What you need next": how many rows, how many months of store left before it warns, and how near a colony must be to a size that is shut.
  rows: 4, soon: 6, near: 0.7,
});
export const PEOPLE_DIALS = Object.freeze({
  // How many times more children are born than the 2.5 to 5 in a thousand a month that farms give, and how many times that again on a world wholly green.
  births: 2, green: 4,
  // How many people the Earth sends a month, and how many in a thousand a month his own cities and worlds do.
  earth: 2000, own: 3,
  // How many people go aboard Arks at once: out of a hundred of those living where they load, and from the Earth as many as have asked to go since
  // that fleet was last there, for no more than so many months.
  aboard: 25, waiting: 12,
  // In a colony without enough food: after how many months people begin to leave, after how many they die, and how many in a hundred go each month where there is none at all.
  leaves: 3, dies: 24, goes: 2,
});

// Stopping the Earth, working up here, and coming home to one catch-up (stopped.js, awayYears.js).
export const AWAY = Object.freeze({
  steps: Object.freeze([{ years: 0, months: 1 }, { years: 1, months: 0 }, { years: 10, months: 0 }]),   // how far one press goes while the Earth stands still
  byTheDay: 10,          // the first years on Earth that are gone through a day at a time, on coming home
  looks: 3,              // after those, how many months pass between two looks at it (a vote, or a leader who comes, is on its own day whatever this says)
  windsUp: 3,            // the last years, in which every country's numbers are followed day by day again; between the two they rest
  oldest: 85,            // nobody abroad stays in office past this age
  taken: 60,             // how old somebody in office is taken to be on the day he left, where the game has no age for them
  named: 24,             // how many offices the story is asked to give a new name, the ones he knows first
  told: 12,              // how many of the last months the story tells of, on coming home; what came before them is told by the game alone
  most: 2000,            // the most characters the story is sent on top of an ordinary skip, on coming home
  lines: 8,              // the most lines of his family on "What changed" after a skip of space only
  reports: 12,           // the most places that send a report after one, those with something wrong first
  warns: 6,              // a skip of space stops when what a colony lives on lasts no more than this many months
});
