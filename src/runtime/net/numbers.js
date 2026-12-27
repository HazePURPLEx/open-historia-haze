/*! Open Historia — every number the Net goes by © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// HazePURPLEx has the Net's numbers in one place to change (docs/integration/the-net/plan.md, 2026-12-26). ALL OF THEM ARE FIRST GUESSES.
// Nothing else in runtime/net/ has a number of the rules in it. Pure.

// The six systems of a country, in the order the map and the card show them, and what one that is his can be put to.
export const SYSTEMS = Object.freeze(["cameras", "phones", "banks", "power", "news", "military"]);
export const USES = Object.freeze(["control", "siphon", "chaos"]);

// A month, for what is said by the month (as Space and his money have it).
export const MONTH = 365 / 12;

// Servers: a data centre's price, how many it runs, and what each thing keeps busy.
export const DATA_CENTRE = Object.freeze({ price: 20e6, runs: 50 });
// His AIs run this many by themselves, with no data centre: the Net is his from the first day, small ("yes", HazePURPLEx, 2026-12-27: "JAX would run
// two or three systems from the start"). A data centre's come on top.
export const BY_THEMSELVES = 3;
export const BUSY = Object.freeze({ held: 1, coming: 1, holding: 10 });

// How good a country's defence is, 0 to 100, against an ordinary one's: everything it makes harder is times defence ÷ ORDINARY.
export const ORDINARY = 40;
// The big spy countries are better guarded from the start ("yes", HazePURPLEx, 2026-12-26 20:08), until the story rates their service itself
// (spycraft.js). The game's own figures say nothing of anybody's spies, so these are ours, set by how good each one's army is in it
// (data/, warForces.js): the United States' is the best at 85. 55 and up is "Strong defences", 75 and up "Formidable" (standingContext.js).
export const GUARDED = Object.freeze({ "United States": 85, Russia: 80, China: 80, "United Kingdom": 80, Israel: 80 });
// What his AIs on the Net add up to (`AI_POWER`, ais.js), and with that much at least: the days to break into one system of an ordinary
// country, and how many times the Notice what he does there adds. The highest step he has reached is the one that counts.
export const STRENGTH = Object.freeze([
  Object.freeze({ from: 10000, days: 1, notice: 1 }),
  Object.freeze({ from: 1000, days: 3, notice: 1 }),
  Object.freeze({ from: 100, days: 10, notice: 1.5 }),
  Object.freeze({ from: 10, days: 30, notice: 2 }),
  Object.freeze({ from: 1, days: 60, notice: 3 }),
]);
// Beside a country that is all his, the days are this much of what they were.
export const BESIDE = 0.5;
// And this much of what they were with a satellite of his up, whatever it is for: his AIs reach every country from above.
export const FROM_ABOVE = 0.5;

// Notice, 0 to 100 in each country: what each thing adds the day he does it, what a siphon adds a month while it runs, and what goes a month.
// `chaosMore`: chaos where there is chaos already adds this much of the first one's. All six of an ordinary country come to 60 and not 240,
// which had him caught at once whatever he did ("softer", HazePURPLEx, 2026-12-26).
export const NOTICE = Object.freeze({ most: 100, breakIn: 5, control: 10, chaos: 40, siphonAMonth: 10, fallsAMonth: 30, chaosMore: 0.1 });

// Caught at `at`: that many days until they take one system back, which goes by what it was put to, in this order ("" is held and not used).
// They lose him below `lost`; and where they have had their system, by taking it or by his letting it go, Notice is `after` at most.
export const CAUGHT = Object.freeze({ at: 100, days: 14, takes: Object.freeze(["chaos", "siphon", "control", ""]), lost: 50, after: 49 });

// --- What his systems do for him, and to a country ---------------------------------------------------------------------------------------
// What a use takes off a country's numbers for as long as it runs (countryParts.js: points of a hundred on each part). They go down by the day, as
// everything else there does, and come back the same way from the day he stops.
export const LOWERS = Object.freeze({
  cameras: Object.freeze({ chaos: Object.freeze({ safety: 20, order: 15, trust: 5 }) }),
  phones: Object.freeze({ chaos: Object.freeze({ growth: 15, services: 20, safety: 10, order: 15, trade: 10 }) }),
  news: Object.freeze({ chaos: Object.freeze({ leader: 10, trust: 25, unity: 15, order: 10 }) }),
  banks: Object.freeze({ siphon: Object.freeze({ money: 6, pay: 4, order: 3 }), chaos: Object.freeze({ growth: 20, prices: 20, money: 25, pay: 25, order: 25 }) }),
  // (All of it dark. A city he leaves dark does its people's part of this: power.js.)
  power: Object.freeze({ chaos: Object.freeze({ growth: 25, jobs: 15, services: 30, safety: 20, order: 25 }) }),
  military: Object.freeze({ chaos: Object.freeze({ growth: 10, safety: 20, order: 20, unity: 10 }) }),
});
// A siphoned bank pays by the size of the country: this many pounds a month for each dollar all of it makes in a year. Spain, 4m; the United States,
// 60m; Iceland, 65,000. One nobody has counted makes `each` dollars a person.
// The more a siphon there pays, the more it is noticed, over the 10 a month of any siphon ("Same money, but big ones notice": HazePURPLEx, 2026-12-26 20:18):
// `noticed` a month where it pays `big` pounds a month or more, and that much less where it pays less. Small ones stay easy, and in the biggest,
// never stopped, it has him caught in a few months.
export const BANKS = Object.freeze({ aMonth: 3.22e-6, each: 1000, noticed: 40, big: 10e6 });
// A country's news. `support`: what its headlines do to its government, for or against, by the same parts as LOWERS. `vote`: the points of a hundred a side
// gains a month. `readers`: how many more people find each company of his while he siphons it, of a country the size of Britain (countryLife.js marketOf).
export const NEWS = Object.freeze({ support: Object.freeze({ leader: 20, trust: 8 }), vote: 3, readers: 0.25 });
// What he hears on a country's phones: what is `ahead` in days (its votes however far off), and how many of each at most.
export const PHONES = Object.freeze({ ahead: 60, votes: 3, sides: 3, wants: 3, fears: 2 });
// Secrets: how many each of these brings a month from a country he siphons it in, and what one is sold for, in pounds.
export const SECRETS = Object.freeze({ from: Object.freeze(["cameras", "phones"]), aMonth: 1, price: 1e6 });
// Free power: what each of his companies there costs to run is this part less, the same as one of his own that supplies it saves it.
export const POWER = Object.freeze({ spares: 0.1 });
// How much of its army counts in a war, controlled and in chaos. Its designs: for each point of how good its army is (0 to 100), his research goes
// this much faster (Spain's 60, 12%), and each further country's adds this much of what the last one did.
export const MILITARY = Object.freeze({ counts: Object.freeze({ control: 0.5, chaos: 0.25 }), designs: 0.002, eachAfter: 0.5 });
