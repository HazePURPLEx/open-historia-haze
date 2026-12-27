/*! Open Historia — the numbers of the space age that can be turned © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every number the owner may want to turn, in one place: a group for each part, each number with a line that says what it does. Nothing here works
// anything out. Change a number and the game goes by it from the next skip; nothing kept in a save has to change with it.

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
    "Moon Bricks": { aloft: 0.03 }, "Old Martian Water": { colonyKeep: 0.03 }, "Cloud Ships of Venus": { green: 0.05 }, "The Heart of Mercury": { colonyMoney: 0.03 }, "The Salt of Ceres": { parts: 0.05, making: 0.03 }, "Life Under the Ice": { healing: 0.15 }, "Titan's Seas": { shipKeep: 0.05 }, "Cold Thinking": { learning: 0.05 }, "The Dead Star": { soldiers: 0.05, holding: 0.05 }, "The Middle of Everything": { tree: 0.1 },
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
