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

// --- More research: Earth's five lines, Places, Living together, and the steps that go on for ever (techsMore.js, gains.js, ageless.js) ----------
export const RESEARCH = Object.freeze({
  // How many days one of each level takes on Earth, at plain pace with standard money. (Space's lines go by the tree's own.)
  earthDays: Object.freeze([300, 900, 2200, 5000, 10000, 20000]),
  // What one of each level costs a year on Earth while it is under way, in pounds.
  earthCosts: Object.freeze([2.5e5, 1e6, 4e6, 1.5e7, 6e7, 2.5e8]),
  // What each technology does: 0.1 is a tenth more (or less, for what a thing costs). What each word means is in gains.js.
  does: Object.freeze({
    "Gene Reading": { healing: 0.1 }, "Grown Organs": { healing: 0.15 }, "Quick Mending": { recovery: 0.2 }, "No More Ageing": {}, "Stronger Bodies": { training: 0.2, hospitals: 0.25 }, "Perfect Health": { healing: 0.25, lasting: 0.1 },
    "Better Batteries": { costs: 0.01 }, "Power Roofs": { rent: 0.05 }, "Small Reactors": { power: 0.25 }, "Star in a Bottle": { making: 0.05, costs: 0.02 }, "Power Through the Air": { sunPower: 0.15 }, "Endless Power": { costs: 0.03, power: 0.25 },
    "Helping Hands": { making: 0.04 }, "Thinking Machines": { learning: 0.04 }, "Robot Builders": { workshop: 0.15 }, "Dark Factories": { making: 0.08 }, "Machines That Learn": { robots: 0.15 }, "Machines That Mend Themselves": { costs: 0.03, parts: 0.1 },
    "Better Seeds": { food: 0.25 }, "Tower Farms": { growth: 0.02 }, "Green Deserts": { rent: 0.05 }, "Clean Water Everywhere": { hospitals: 0.15, food: 0.15 }, "New Islands": { rent: 0.08 }, "Food From Air": { food: 0.5, colonyKeep: 0.05 },
    "Strong Glass": { homes: 0.25 }, "Light Steel": { parts: 0.05 }, "Soft Armour": { guardsHold: 0.1, holding: 0.05 }, "Printed Houses": { rent: 0.05, roads: 0.25 }, "Living Metal": { workshop: 0.1, robots: 0.05 }, "Sky Cable": { aloft: 0.05 },
    "Moon Bricks": { aloft: 0.03 }, "Old Martian Water": { colonyKeep: 0.03 }, "Cloud Ships of Venus": { green: 0.05 }, "The Heart of Mercury": { colonyMoney: 0.03 }, "The Salt of Ceres": { parts: 0.05, making: 0.03 }, "The Sea Under the Ice": { healing: 0.15 }, "Titan's Seas": { shipKeep: 0.05 }, "Cold Thinking": { learning: 0.05 }, "The Dead Star": { soldiers: 0.05, holding: 0.05 }, "The Middle of Everything": { tree: 0.1 },
    "Town Charters": { come: 0.05 }, "Shared Money": { trade: 0.05 }, "Open Courts": { colonyKeep: 0.03 }, "Free Harbours": { trade: 0.05 }, "Far Schools": { learning: 0.03 }, "Common Guard": { holding: 0.05 }, "Citizens of Space": { come: 0.1 }, "One Law": { colonyMoney: 0.05 }, "The Great Council": { needed: 0.25 }, "A Thousand Peoples": { galaxy: 0.05 },
  }),
  // The steps after a line's last technology. How much longer each takes than the one before it (1.25: a quarter longer).
  stepLonger: 1.25,
  // What a step of each line does, how much the first brings, and what all of them together can never pass.
  steps: Object.freeze({
    Engines: { does: "trade", first: 0.02, most: 0.4 }, Ships: { does: "shipKeep", first: 0.02, most: 0.3 }, Living: { does: "come", first: 0.02, most: 0.5 }, Worlds: { does: "green", first: 0.02, most: 0.5 }, Industry: { does: "colonyMoney", first: 0.02, most: 0.5 }, Stars: { does: "tree", first: 0.02, most: 0.5 },
    Places: { does: "learning", first: 0.01, most: 0.15 }, "Living together": { does: "colonyKeep", first: 0.02, most: 0.3 },
    Medicine: { does: "healing", first: 0.02, most: 0.5 }, Energy: { does: "costs", first: 0.01, most: 0.1 }, Machines: { does: "making", first: 0.02, most: 0.4 }, "Food and land": { does: "rent", first: 0.02, most: 0.3 }, Materials: { does: "workshop", first: 0.02, most: 0.4 },
  }),
});
