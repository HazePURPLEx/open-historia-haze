/*! Open Historia — every number of the space age that he may want turned © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One group for each thing, and in each a line of plain words for every number. Nothing is worked out here. Pure data.

// People who come to want something of their own up there (factions.js). A mood goes from 0 to 100.
export const FACTIONS = Object.freeze({
  // How many there are.
  most: 12, // at once, those who have left him among them
  mostOf: Object.freeze({ company: 3, countries: 3, city: 4, stars: 4 }), // of each kind
  apart: 730, // days at least from one to the next, so that they come one after another
  // What brings each about.
  company: Object.freeze({ after: 365, settled: 1095 }), // days his rockets have carried for others; and, for a second and a third, days he has had somebody living at another place
  countries: Object.freeze({ step: 5, together: 4 }), // how far a country's own programme has come (5: a base on the Moon), and how many countries go together in one
  stars: Object.freeze({ after: 21915, together: 8, near: 12000 }), // days since the first people came there (sixty years); how many regions go together in one; and how near they are for that, in light years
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
  gives: 15, trades: 5, refuses: 12, // at once: for a thing given, for one traded, and against him for one refused
  gift: 8, giftMonths: 3, giftEvery: 365, // for a present; what it costs, in months of what they bring him; and the days till he can give another
  // What it does.
  happy: 70, more: 0.25, // from here on they bring so much more, and a colony of theirs grows so much faster
  strikes: 30, strikeDays: 90, strikeEvery: 730, // below this they stop work: for so many days, and never again before so many
  warns: 20, stays: 35, // below this, and only after they have stopped work once, they say they will go; at this again by the day they said, they stay
  notice: 366, never: 1461, // the days from saying it to going; and the days from their beginning before they can even say it (they go after five years at the soonest)
  left: 0.2, // the part of what they brought him that goes on as trade once they have gone
  back: Object.freeze({ after: 365, months: 36, mood: 60, free: 55 }), // to win them back: from so many days after; for so many months of what they brought; how they feel then; and the mood at which they come for nothing
  // What they ask for.
  asks: 912, first: 365, open: 2, // days from one wish of theirs to the next; to their first; and how many of all of them may wait for him at once
  tradeMonths: 12, sayMonths: 6, // a wish that costs him a share is traded for so many months of what they bring; one that costs him nothing for so many
  stayMonths: 24, stayMood: 45, ruleMood: 70, // to keep those who want to go: what it costs, in months, and how they feel then; and how they feel once they rule themselves
  // What they bring.
  companyMonth: 3e6, companyGrows: 0.2, companyMost: 10, // pounds a month of a new company; how much more each year; and at the most so many times as much
  countryMonth: 9e6, // pounds a month of each country in a group
  leastMonth: 2e6, // what a present, a dock or their staying is priced by at the least, for people whose home brings him nothing yet
});

// What the AI is told of the new things up there. Off until the owner has seen how long each is: then nothing it gets is changed.
export const TOLD = Object.freeze({
  factions: false, // the factions: up to 440 characters more in the line of facts, and up to 480 and one order more in the galaxy Advisor's chat
});
