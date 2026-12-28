/*! Open Historia — the space age's numbers, all in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the owner may want to turn, a group for each part, each with a line in plain words of what it does. Turn one here and nowhere else: the pages, the
// Advisor's rules and what each technology says of itself read it from here, or are held to it by a test. What is found, settled or begun in a game stays
// as it is; only what is left goes by a new number. This file asks for no other, so that any part may read it. No sums here. Pure.

// --- The tree (tree.js) ----------------------------------------------------------------------------------------------------------------------------------
export const TREE_DIALS = Object.freeze({
  // How long one technology of each level (1 to 10) takes at plain pace and standard funding, in days. He is about 5 times plain in his first week, 10
  // with a good laboratory, and far more later on: a level takes him its days over that. Half the number: found in half the time.
  days: Object.freeze([300, 900, 2300, 4300, 7500, 14000, 30000, 90000, 300000, 700000]),
  // What one of each level costs a year at standard funding while it is under way, in pounds.
  costs: Object.freeze([1e6, 4e6, 1.4e7, 3e7, 6e7, 1.5e8, 4e8, 1.2e9, 4e9, 1e10]),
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

// --- The regions of a world (lands.js) ----------------------------------------------------------------------------------------------------------------------
// How many a world has: [the fewest, the most]. On a world round another star it goes by its size. The Sun's own have names, so theirs are lists (spots.js, and
// scripts/space-age/make-lands.mjs for Mars and the Moon), which a test holds to these.
export const LAND_DIALS = Object.freeze({
  mars: Object.freeze([32, 32]),
  // The Moon, Venus and Mercury; and the small moons and dwarf planets.
  near: Object.freeze([12, 16]), small: Object.freeze([4, 6]),
  // Round another star; and a rare one there that was green before he came, as Nova Prime is.
  star: Object.freeze([6, 10]), rare: Object.freeze([20, 30]),
});

// --- What the Earth gives space (space/launchSite.js) ------------------------------------------------------------------------------------------------------
export const EARTH_DIALS = Object.freeze({
  // The part of a launch's price saved from the best place on Earth, the equator, where the ground itself turns fastest. (Nothing ever costs more than from far away.)
  launchSaves: 0.5,
  // How far from the equator, in degrees, nothing is saved any more: as far as northern Norway.
  savesNothingFrom: 69.3,
  // His port, where Freighters land what they bring. What it costs him, wherever he puts it, and each time he moves it; and how many days a fleet
  // stands there between two journeys (four at the Earth without one).
  port: 1e8, portDays: 2,
  // What the country it is in gets out of it, at most: how much it comes to need him (of a grip of 100), and how much better its trade is. And how
  // many Freighters bring half of that.
  portNeed: 14, portTrade: 12, portHalf: 5,
});

// --- What comes down to the Earth again (aloft.js) --------------------------------------------------------------------------------------------------------
export const HOME_DIALS = Object.freeze({
  // How many loads of metal a month, over from what his colonies round the Sun need, are as much as one Freighter brings from the asteroids.
  loads: 100,
  // The districts that dig it, and how much of one each counts for (the same as the Building line, lines.js).
  digs: Object.freeze({ mine: 1, works: 0.2 }),
  // How much lower prices get at most in a country with his power, and with his metal (of 100); and how much better its hospitals with his medicine.
  power: Object.freeze({ prices: 8 }), metal: Object.freeze({ prices: 6 }), medicine: Object.freeze({ services: 14 }),
  // How many laboratories bring half of what medicine can, one of a camp as 1, of a town as 10 (ECONOMY_DIALS.sizes); and how much a country comes to need him for it, at most.
  half: 10, need: 12,
});

// --- The lines between the worlds (lines.js) -------------------------------------------------------------------------------------------------------------
export const LINE_DIALS = Object.freeze({
  // How much more or less a place makes of a line it is rich in, fair at, or poor in.
  rich: 3, fair: 1, poor: 1 / 3,
  // Energy goes by the light of its star. The brightest a place can count for (the Earth is 1), and how fast it falls with the cold: higher falls faster.
  brightest: 3, fades: 2.4,
});

// --- A colony's ground (colony.js) ------------------------------------------------------------------------------------------------------------------------
export const PLOT_DIALS = Object.freeze({
  // How many plots a colony starts with, and how many it has by the time so many people live there. Between two of them they open one by one, each at so many times more people than the one before.
  first: 7, opens: Object.freeze([[1e3, 10], [5e4, 28], [1e7, 48], [1e9, 61]].map(Object.freeze)),
});

// --- The economy (economy.js) ----------------------------------------------------------------------------------------------------------------------------
// Everything here is in loads a month. Six sizes of a colony, in this order: camp, outpost, town, city, world, homeworld.
export const ECONOMY_DIALS = Object.freeze({
  // How much one district makes by the size of its colony (on fair ground, at the first stage). What a colony needs is counted in the same districts of its own size.
  sizes: Object.freeze([1, 2, 10, 60, 400, 2500]),
  // How many districts' worth of each line a colony needs. A line that isn't named needs nothing.
  needs: Object.freeze({
    people: Object.freeze([1, 1, 2, 9, 27, 55]), building: Object.freeze([0.5, 1, 2, 8, 25, 43]), ships: Object.freeze([0.5, 0.5, 1, 4, 8, 13]), energy: Object.freeze([1, 1, 2, 5, 10.5, 17]),
  }),
  // How much more than is needed governors see to, and how much more is plenty: then they build something else.
  spare: 1.05, plenty: 1.2,
  // With every plot built on they give up something for what runs short: how much more than is needed must be left of what goes, and what part of a colony's plots what it is for always keeps.
  leaves: 1.05, keeps: 0.2,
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
  district: 6, shipMetal: 1e-7,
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
  back: 2, least: 5e8, quiet: 60,
  // And in the regions of the galaxy (farPirates.js), once no road near home takes any time: from so many regions of his on; one raid in so many months, and up to so
  // many more; a load is what the region brings him in so many months; their base is found after so many loads taken; and it is one of so many that are fullest.
  far: Object.freeze({ regions: 3, every: 36, more: 24, months: 1, taken: 1, of: 5 }),
});
// The great works (works.js).
export const WORK_DIALS = Object.freeze({
  // What each step of them takes: so many regions of his and so many works finished before it opens; so many years of what space brings him, as it stands on
  // the day he begins one; and so many months to build.
  steps: Object.freeze([
    { regions: 7, works: 0, years: 1, months: 48 }, { regions: 10, works: 2, years: 2, months: 60 }, { regions: 16, works: 5, years: 3, months: 72 },
    { regions: 28, works: 8, years: 3, months: 96 }, { regions: 40, works: 10, years: 3, months: 144 },
  ].map(Object.freeze)),
  // What a year of space counts for at the least, in pounds.
  least: 1e11,
  // What each does, where that is a number. How many times the room, what it makes and what it needs a colony has with the Ring round its star.
  ring: 10,
  // The Library finishes one thing each New Year; one of the steps past the end of a line no more than once in so many years.
  stepsEvery: 3,
  // The Mother Yard begins a colony every so many years, with so many people.
  yard: Object.freeze({ every: 2, people: 20000 }),
  // How much more of each word of gains.js: how fast regions fill (the Cradle), what the galaxy brings and how much countries need him (the House).
  gains: Object.freeze({ cradle: Object.freeze({ fills: 0.25 }), house: Object.freeze({ galaxy: 0.25, needed: 0.25 }) }),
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

// --- Who else is out there (others.js, meetings.js) ------------------------------------------------------------------------------------------------------------
export const OTHER_DIALS = Object.freeze({
  // What each people thinks of him, of 100, on the day they first speak, before anything he has done.
  starts: Object.freeze({ liss: 55, other: 50 }),
});
export const MEETING_DIALS = Object.freeze({
  // What brings each sign: how many people live in one of his places off the Earth, for the relic and for the white ship; and what he has found, for the signal.
  relic: 1000, ship: 50000, signal: "Antimatter Engine",
  // At least so many months lie between one and the next, however quick he is.
  apart: 6,
  // The white ship: what the Liss think of him for letting it watch, and for raising his guns; and how many months they remember either.
  waited: 5, guns: -15, remembered: 240,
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
// What he is asked up there (programmes.js, waits.js). Of the two things a month that may come to him, one he leaves unanswered counts for so many days: it
// still waits after that, and no longer keeps anything else from him. `mind`: how much further a find worth studying brings all that is being researched, in
// hundredths. (At 10, twice in three years, the last technologies came in forty years and not in a lifetime.)
export const ASK_DIALS = Object.freeze({ counts: 90, mind: 2 });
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
  people: 3000, pull: 60, works: 20,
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
  // How many others have to be on Automatic, all of them, for a new one to start so.
  usual: 3,
  // A bright idea: about one in so many months, whoever has it, and how much further it brings what is being researched, in hundredths.
  ideas: 14, idea: 3,
});
export const PEOPLE_DIALS = Object.freeze({
  // How many times more children are born than the 2.5 to 5 in a thousand a month that farms give, and how many times that again on a world wholly green.
  births: 2, green: 4,
  // What part of that a colony keeps by its size, camp to homeworld: the more live there, the slower it grows.
  slower: Object.freeze([1, 1, 1, 0.55, 0.42, 0.32]),
  // How many people the Earth sends a month, and how many in a thousand a month his own cities and worlds do.
  earth: 2000, own: 3,
  // How many people go aboard Arks at once: out of a hundred of those living where they load, and from the Earth as many as have asked to go since
  // that fleet was last there, for no more than so many months.
  aboard: 25, waiting: 12,
  // In a colony without enough food: after how many months people begin to leave, after how many they die, and how many in a hundred go each month where there is none at all.
  leaves: 3, dies: 24, goes: 2,
});

// --- Factions (factions.js) ------------------------------------------------------------------------------------------------------------------------------
// People who come to want something of their own up there (factions.js). A mood goes from 0 to 100.
export const FACTION_DIALS = Object.freeze({
  // How many there are.
  most: 12, // at once, those who have left him among them
  mostOf: Object.freeze({ company: 3, countries: 3, city: 4, stars: 4, governor: 2 }), // of each kind
  apart: 730, // days at least from one to the next, so that they come one after another
  // What brings each about.
  company: Object.freeze({ after: 365, settled: 1095 }), // days his rockets have carried for others; and, for a second and a third, days he has had somebody living at another place
  countries: Object.freeze({ step: 5, together: 4 }), // how far a country's own programme has come (5: a base on the Moon), and how many countries go together in one
  city: Object.freeze({ hungry: 12 }), // months a town has gone hungry till it speaks for itself; a city does so anyway
  stars: Object.freeze({ after: 21915, together: 8, near: 12000 }), // days since the first people came there (sixty years); how many regions go together in one; and how near they are for that, in light years
  // A governor of a sector who hears nothing from him: after so many days they lose `loses` of their loyalty a month. Below `below` those they govern stand behind them, at `start`,
  // think of him by `leads` for each point of loyalty over 50 or under it, and can say they will go after `never` days. With loyalty and mood at `ends` again they are a faction no more.
  // `thanks`: loyalty for anything they have of him; `pay` and `every`: a present costs so many months of their pay, and he can give one again after so many days.
  governor: Object.freeze({ quiet: 2922, loses: 1, below: 25, start: 40, leads: 0.6, never: 730, ends: 55, thanks: 15, pay: 12, every: 365 }),
  // How the mood moves.
  start: 60, step: 1, // what it is at first; how far it goes in a month towards what they think of him
  thinks: 55, // what they think of him with nothing for him or against him
  had: 5, hadMost: 20, // for each thing they have had of him, and at the most for all
  refused: 12, forgets: 3650, // against him for each thing refused, and the days till that is forgotten
  living: 3, livingMost: 15, // for each technology of Living together, and at the most for all
  leader: 8, // where somebody he knows runs what is theirs
  visit: 10, visitLasts: 1825, // since he was last there himself, for so many days
  far: Object.freeze({ near: 0, planets: 3, stars: 6, regions: 10 }), // against him, for how far away they are: half of it once The Far Door is found
  many: 1, manyFrom: 3, manyMost: 8, // against him for each faction past the third, and at the most
  short: 15, // against him where a colony of theirs gets none of what it needs, and less for less
  fed: 8, fedLasts: 1825, // for goods they had of him, for so many days
  gives: 15, trades: 5, refuses: 12, // at once: for a thing given, for one traded, and against him for one refused
  argued: Object.freeze({ given: 6, shared: 2, lost: -6 }), // at once, where two of his colonies wanted the same find (surprises.js), for what he said
  gift: 8, giftMonths: 3, giftEvery: 365, // for a present; what it costs, in months of what they bring him; and the days till he can give another
  // What it does.
  happy: 70, more: 0.25, // from here on they bring so much more, and a colony of theirs grows so much faster
  strikes: 30, strikeDays: 90, strikeEvery: 730, // below this they stop work: for so many days, and never again before so many
  warns: 20, stays: 35, // below this, and only after they have stopped work once, they say they will go; at this again by the day they said, they stay
  notice: 366, never: 1461, // the days from saying it to going; and the days from their beginning before they can even say it (they go after five years at the soonest)
  left: 0.2, // the part of what they brought him that goes on as trade once they have gone
  back: Object.freeze({ after: 365, months: 36, mood: 60, free: 55 }), // to win them back: from so many days after; for so many months of what they brought; how they feel then; and the mood at which they come for nothing
  // What they ask for.
  // Loads of goods: so many months of all a colony of theirs needs of that line; for a company, at first, and for each country of a group; for regions, by each pound a month
  // they bring him; at the least; days till they may want goods again; and what they pay for a load, in pounds, where he sells it to them.
  goods: Object.freeze({ months: 1, company: 6, country: 8, region: 2.5e-7, least: 5, again: 1825, pays: 1.2e6 }),
  asks: 912, first: 365, open: 2, // days from one wish of theirs to the next; to their first; and how many of all of them may wait for him at once
  tradeMonths: 12, sayMonths: 6, // a wish that costs him a share is traded for so many months of what they bring; one that costs him nothing for so many
  stayMonths: 24, stayMood: 45, ruleMood: 70, // to keep those who want to go: what it costs, in months, and how they feel then; and how they feel once they rule themselves
  // What they bring.
  companyMonth: 3e6, companyGrows: 0.2, companyMost: 10, // pounds a month of a new company; how much more each year; and at the most so many times as much
  countryMonth: 9e6, // pounds a month of each country in a group
  leastMonth: 2e6, // what a present, a dock or their staying is priced by at the least, for people whose home brings him nothing yet
});

// --- Life on other worlds (life.js, lifeFound.js) ----------------------------------------------------------------------------------------------------------
export const LIFE_DIALS = Object.freeze({
  // Of a hundred worlds of a kind (stars.js KINDS): how many have anything living, and how many have animals. `mild` is rock from `from` to `to` degrees
  // (kelvin, with no air), `harsh` rock that is hotter or colder.
  green: Object.freeze({ lives: 100, animals: 100 }), sea: Object.freeze({ lives: 90, animals: 70 }), ice: Object.freeze({ lives: 50, animals: 30 }), giant: Object.freeze({ lives: 40, animals: 20 }), lava: Object.freeze({ lives: 5, animals: 0 }),
  mild: Object.freeze({ lives: 55, animals: 25 }), harsh: Object.freeze({ lives: 12, animals: 2 }), from: 200, to: 330,
  // How many kinds are worth finding on one: from, to.
  kinds: Object.freeze({ green: [8, 12], sea: [6, 10], ice: [2, 5], giant: [2, 4], lava: [1, 2], mild: [2, 5], harsh: [1, 2] }),
  // Of a hundred kinds: how many have something of use in them.
  useful: 18,
  // How many of them a ship sees from orbit, the largest ones (none under ice); and how many months people of his who live there take to find another.
  orbit: 2, months: 3,
  // How many days of all his research one more brings, and one that is of use.
  days: 1, usefulDays: 10,
});

// --- The young peoples (peoples.js, young.js) ----------------------------------------------------------------------------------------------------------------
export const YOUNG_DIALS = Object.freeze({
  // Who they are: another number here gives thirty others. And the regions of the galaxy where none of them lives (but for the first, who lives beside the Sun's own whatever stands here).
  deal: 0,
  without: Object.freeze([2, 4, 6, 8, 9, 11, 13, 14, 16, 18, 20, 25, 27, 38, 42, 44, 56, 57, 62, 64, 74, 76, 92, 93, 96, 98, 99, 110, 126, 128, 143, 165, 168, 170, 191, 223, 342, 371, 416, 417, 443]),
  // The first of them is met with so many regions of the galaxy (the Sun's own is one), wherever they are; any of them once his people come to their region, or a ship of his to their star.
  first: 2,
  // Years from each step to the next (tools, cities, machines, first flight, the stars) for a people of middling pace whom nobody helps; how many of the
  // thirty stand at each on 1 January 2016; and how fast the slowest and the quickest of them go, in hundredths of that.
  years: Object.freeze([500, 220, 90, 70]), begin: Object.freeze([11, 9, 7, 3, 0]), pace: Object.freeze([70, 140]),
  // How fast they go by what he does, in hundredths.
  goes: Object.freeze({ alone: 100, watch: 100, trade: 150, help: 300 }),
  // Set back by themselves: one year in so many, and how many of their years are lost, from and to. Never below the step they are at.
  bad: 120, loses: Object.freeze([10, 40]),
  // Unrest, 0 to 100: what a year of help brings, and what a year without takes. The card warns from `warns` on. At 100 they fight each other: they lose so
  // much of the step they are at (hundredths), what he does with them ends, and for so many years nothing can be begun.
  unrest: Object.freeze({ help: 4, rest: 2, warns: 60, war: 33, shut: 5 }),
  // Pounds a month: what watching and helping cost, and what trade brings by their step (0 is tools: none before cities).
  watch: 5e6, help: 5e7, trade: Object.freeze([0, 1e7, 4e7, 1.5e8, 6e8]),
  // How many days of all his research a month of watching brings.
  days: 1,
  // How many warships of his in port at their star guard them.
  guards: 4,
  // What each thing adds to what they think of him, 0 to 100 (OTHER_DIALS.starts says where it begins). `visit`: since he was first there himself. `leave`
  // and `watch` count only with those who prize them. What a people prizes counts so many times. `war`: against him for a war that came of his help, for so many years.
  mood: Object.freeze({ trade: 15, help: 25, guard: 10, visit: 5, leave: 5, watch: 5, prized: 2, war: -30, warYears: 10 }),
});

// --- More research: Earth's five lines, Places, Living together, and the steps that go on for ever (techsMore.js, gains.js, ageless.js) ----------
export const RESEARCH = Object.freeze({
  // How many days one of each level takes on Earth, at plain pace with standard money. (Space's lines go by the tree's own.)
  earthDays: Object.freeze([300, 1000, 2400, 5000, 9000, 15000]),
  // How much longer (or shorter) a line takes over each of its finds than its level says, so that the lines don't all find something on one day and then
  // nothing for a year. On Earth and in space.
  takes: Object.freeze({
    "Food and land": 0.7, Medicine: 0.85, Machines: 1, Materials: 1.2, Energy: 1.45,
    Living: 0.7, Industry: 0.8, Engines: 0.9, Stars: 1, "Living together": 1.1, Places: 1.2, Ships: 1.3, Worlds: 1.4,
  }),
  // No find comes sooner than this many days after it is begun, by its level (1 to 10) and with `takes`, however fast he is and whatever he spends.
  least: Object.freeze([60, 90, 170, 270, 390, 540, 700, 900, 1150, 1500]),
  // What one of each level costs a year on Earth while it is under way, in pounds.
  earthCosts: Object.freeze([2.5e5, 1e6, 3e6, 8e6, 2.5e7, 1e8]),
  // What each technology does: 0.1 is a tenth more (or less, for what a thing costs). What each word means is in gains.js.
  does: Object.freeze({
    "Gene Reading": { healing: 0.1 }, "Grown Organs": { healing: 0.15 }, "Quick Mending": { recovery: 0.2 }, "No More Ageing": {}, "Stronger Bodies": { training: 0.2, hospitals: 0.25 }, "Perfect Health": { healing: 0.25, lasting: 0.1 },
    "Better Batteries": { costs: 0.02 }, "Power Roofs": { rent: 0.08 }, "Small Reactors": { power: 0.25 }, "Star in a Bottle": { making: 0.05, costs: 0.02 }, "Power Through the Air": { sunPower: 0.15 }, "Endless Power": { costs: 0.03, power: 0.25 },
    "Helping Hands": { making: 0.04 }, "Thinking Machines": { learning: 0.04 }, "Robot Builders": { workshop: 0.15 }, "Dark Factories": { making: 0.08 }, "Machines That Learn": { robots: 0.15 }, "Machines That Mend Themselves": { costs: 0.03, parts: 0.1 },
    "Better Seeds": { food: 0.25 }, "Tower Farms": { growth: 0.02 }, "Green Deserts": { rent: 0.05 }, "Clean Water Everywhere": { hospitals: 0.15, food: 0.15 }, "New Islands": { rent: 0.08 }, "Food From Air": { food: 0.5, colonyKeep: 0.05 },
    "Strong Glass": { homes: 0.25 }, "Light Steel": { parts: 0.05 }, "Soft Armour": { guardsHold: 0.1, holding: 0.05 }, "Printed Houses": { rent: 0.05, roads: 0.25 }, "Living Metal": { workshop: 0.1, robots: 0.05 }, "Sky Cable": { aloft: 0.05 },
    "Moon Bricks": { aloft: 0.05 }, "Old Martian Water": { colonyKeep: 0.05 }, "Cloud Ships of Venus": { green: 0.05 }, "The Heart of Mercury": { colonyMoney: 0.03 }, "The Salt of Ceres": { parts: 0.05, making: 0.03 }, "Life Under the Ice": { healing: 0.15 }, "Titan's Seas": { shipKeep: 0.05 }, "Cold Thinking": { learning: 0.05 }, "The Dead Star": { soldiers: 0.05, holding: 0.05 }, "The Middle of Everything": { tree: 0.1 },
    "Town Charters": { come: 0.05 }, "Shared Money": { trade: 0.05 }, "Open Courts": { colonyKeep: 0.03 }, "Free Harbours": { trade: 0.05 }, "Far Schools": { learning: 0.03 }, "Common Guard": { holding: 0.05 }, "Citizens of Space": { come: 0.1 }, "One Law": { colonyMoney: 0.05 }, "The Great Council": { needed: 0.25 }, "A Thousand Peoples": { galaxy: 0.05 },
  }),
  // The same for those of space's first technologies that do it beside what their own words say, or instead (techs.js has the words).
  alsoDoes: Object.freeze({ "Turning Cities": Object.freeze({ come: 0.1 }) }),
  // The steps after a line's last technology, which never end. How many days the first takes at plain pace with standard money, how few it can take; and how
  // much longer each one after it takes, of what the first did (0.1: the eleventh twice as long). What they cost is in `late`.
  step: Object.freeze({ days: 20000, least: 400, more: 0.1 }),
  // What late research costs: space's technologies from level `from` on, and every step. It goes by what space brings him in a year, on the day it is
  // begun: `space` or `earth` of that for one line at standard money, once space brings far more than `half`; half as large a part at `half` pounds a year,
  // and less below. With all thirteen lines at it that is 30% at the very most, and `full` times it (33%) with all the money it can use. One of the tree
  // never costs less than its level says, and a step never less than `least`.
  late: Object.freeze({ from: 9, space: 0.034, earth: 0.0055, half: 3e11, full: 1.1, least: Object.freeze({ space: 4e9, earth: 2e8 }) }),
  // The two things a step of each line can bring, and how much: he chooses which, or has them in turn. Each step brings as much as the last, and there is no
  // end to it. Only what is more of something stands here, for what costs less can't cost less for ever; and nothing that only makes research quicker,
  // which does nothing for steps that come as soon as they ever can.
  steps: Object.freeze({
    Engines: { trade: 0.05, come: 0.05 }, Ships: { trade: 0.05, soldiers: 0.03 }, Living: { come: 0.05, food: 0.05 }, Worlds: { colonyMoney: 0.04, fills: 0.05 }, Industry: { colonyMoney: 0.04, sunPower: 0.03 }, Stars: { fills: 0.05, galaxy: 0.05 },
    Places: { galaxy: 0.05, healing: 0.03 }, "Living together": { needed: 0.05, holding: 0.03 },
    Medicine: { healing: 0.04, training: 0.04 }, Energy: { sunPower: 0.03, power: 0.05 }, Machines: { making: 0.03, robots: 0.04 }, "Food and land": { rent: 0.05, food: 0.05 }, Materials: { workshop: 0.04, guardsHold: 0.04 },
  }),
});
// Stopping the Earth, working up here, and coming home to one catch-up (stopped.js, awayYears.js).
export const AWAY = Object.freeze({
  steps: Object.freeze([{ years: 0, months: 1 }, { years: 1, months: 0 }, { years: 10, months: 0 }]),   // how far one press goes while the Earth stands still
  byTheDay: 10,          // the first years on Earth that are gone through a day at a time, on coming home
  looks: 3,              // after those, how many months pass between two looks at it (a vote, or a leader who comes, is on its own day whatever this says)
  windsUp: 3,            // the last years, in which every country's numbers are followed day by day again; between the two they rest
  oldest: 85,            // nobody abroad stays in office past this age
  handsOver: 90,         // how many days after its last vote a President with no term left is out of office for certain (`TOLD.offices`)
  taken: 60,             // how old somebody in office is taken to be on the day he left, where the game has no age for them
  named: 24,             // how many offices the story is asked to give a new name, the ones he knows first
  votes: 6,              // how many votes abroad that nobody has told of it is asked to settle at once, the oldest first (`TOLD.offices`)
  told: 12,              // how many of the last months the story tells of, on coming home; what came before them is told by the game alone
  most: 2000,            // the most characters the story is sent on top of an ordinary skip, on coming home
  lines: 8,              // the most lines of his family on "What changed" after a skip of space only
  reports: 12,           // the most places that send a report after one, those with something wrong first
  warns: 6,              // a skip of space stops when what a colony lives on lasts no more than this many months
});

// What the AI is told of the new things up there. Each stays off until the owner has seen its words and how long it is; off, nothing the AI gets is changed.
// The factions: seen and switched on by HazePURPLEx, 2026-12-27.
export const TOLD = Object.freeze({
  factions: true, // the factions: up to 440 characters more in the line of facts, and up to 480 and one order more in the galaxy Advisor's chat
  offices: true, // coming home after a year or more: whose terms ran out, and the votes abroad nobody has told of (homecoming.js; the words and sizes: everything-at-once.md)
  waits: true, // coming home with Actions still queued: that they are for the next skip, 88 characters more, and only then (homecoming.js)
  together: true, // that whoever he texts or calls is up there with him: 28 characters more, and only then (together.js)
});
