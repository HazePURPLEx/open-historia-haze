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

// --- Pirates (pirates.js) and surprises (surprises.js) -----------------------------------------------------------------------------------------------------
// Both go by whole months, and everything in them comes about on the first of one.
export const PIRATE_DIALS = Object.freeze({
  // How many months he has had a long road between stars before they are seen on it, and how many more before they first stop a load.
  seen: 6, warned: 6,
  // They stop one load in so many months at the most; and once their base is found, one in so many.
  raids: 3, found: 8,
  // Their base is found after so many loads taken, or after so many months in which every road was guarded.
  taken: 3, guarded: 9,
  // It is round one of so many stars nearest to the end of the road.
  near: 5,
  // What stands in the stores of their base: so many times what they took from him, and never less than so many pounds. And how many months nobody hears of pirates after it.
  back: 2, least: 5e8, quiet: 120,
});
export const SURPRISE_DIALS = Object.freeze({
  // His oldest colony is so many months old before the first; at least so many months lie between two; and from then on one month in so many brings one.
  first: 24, apart: 10, chance: 4,
  // A crop: how many months of what a star eats are lost, and how many are always left in store.
  crop: 4, keeps: 6,
  // A rich find: what it is worth (pounds, times how hard its world is to get to and the size of the colony it lies beside), how many more in a hundred come to live
  // with those it is given to, and with each of the two where they share it.
  find: 1.5e7, given: 20, shared: 8,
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
// The countries that back him (backing.js, backers.js).
export const BACKER_DIALS = Object.freeze({
  // The grip on a country (of 100) from which it backs him if he asks: ministers take his calls there.
  grip: 40,
  // For the first that sends its people: how many a month, and how many more in a hundred come to each colony than would by themselves. For the first that
  // puts its factories to work: how many in a hundred come off the price of what he builds.
  people: 2000, pull: 25, works: 5,
  // What each one after it adds, of what the one before it did.
  less: 0.9,
});
// Governors, and what they do by themselves (governed.js, governors.js).
export const GOVERNOR_DIALS = Object.freeze({
  // How many in a hundred more a person makes of what they are good at. An AI: how many in a hundred more power it takes, and fewer children there are.
  good: 15, aiPower: 5, aiFewer: 5,
  // Pounds a month for a person, by the rank. An AI costs nothing but its power.
  pay: Object.freeze({ world: 2e4, star: 2e5, sector: 2e6 }),
  // Loyalty: a month without a wrong brings `well`, up to `most`; people going hungry there takes `hungry`; and so does
  // each month take `keen` from one who is keen and has held the same post for so many years. `refused`: what a no of his to something they asked takes. What a promotion brings, and where they are unhappy enough to say so.
  well: 0.5, most: 85, hungry: 2, refused: 4, keen: 0.5, years: 8, raised: 25, unhappy: 25,
  // How long somebody has to have governed before they can be given a post over that one, in days; and the age at which one who isn't in his circle stops.
  served: 365, stops: 75,
  // "Help me": what is small, in hundredths of what he holds. "Automatic": the most any one thing may be.
  small: 1, big: 10,
  // Spreading to another land of the same world: how many people there have to be by the first, four times that by the second, nine by the third; how many days between two, how many go, what it costs.
  each: 50000, apart: 180, go: 500, price: 1.5e8,
  // How many days before the same thing is asked again after a no. How many months of store a star may have left before a route is opened, and how many of one line it may have.
  again: 730, soon: 6, routes: 3,
  // A bright idea: about one in so many months, whoever has it, and how much further it brings what is being researched, in hundredths.
  ideas: 14, idea: 3,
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
