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
  costs: Object.freeze([4e6, 8e6, 1.6e7, 4e7, 1e8, 2.5e8, 6e8, 1.5e9, 4e9, 1e10]),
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
