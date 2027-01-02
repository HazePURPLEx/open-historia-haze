/*! Open Historia — who else has a book of their own in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The nations that really spend on space, and a few companies that are made up. Each wants one thing, and goes about it in its own way: that is its `aim`, and everything else in its row
// follows from it (decide.js). Nothing here is about a real leader: how hard or soft a nation is belongs to its programme and not to anybody's character.
//
//   ready    the day from which it means to send people to live somewhere: America and China as they say themselves (programmeRows.js PLANS), the rest after them, by what they spend
//   tag      at the end of the ids of all it has          share    of its economy that goes to space, as it really was in 2016          year   what that comes to, in pounds, where a game doesn't know its economy
//   goes     where it settles, in this order               puts     how much of what it has it spends at once, of a hundred               seeks  what it finds out first
//   calls    what its colonies are for, once they are towns                                                                                              rows   how many bases of its own it wants on one world before it goes on
//   covets   the kind of ground it wants most (age/spots.js GOODS): with none of it left that is free, it wants somebody else's (quarrels.js)          temper   what it is like, in a word          peaceful   it never sends warships for land, whatever it thinks of him: it asks
//   mood     what a company thinks of the player, of a hundred: a nation's opinion is the one it has of him on the Earth (groupParties.js relationBetween), and there is no second one
// EVERY SIZE HERE IS A FIRST GUESS. Pure.
const country = (name, tag, colour, ready, share, year, goes, puts, rows, calls, seeks, aim, covets, temper, peaceful = false) => Object.freeze({ ref: `country:${name}`, kind: "country", name, tag, colour, ready, share, year, goes, puts, rows, calls, seeks, aim, covets, temper, peaceful });
const firm = (n, name, colour, ready, year, goes, puts, rows, calls, seeks, aim, covets, temper, peaceful, home, mood) => Object.freeze({ ref: `other:${n}`, kind: "firm", name, tag: `f${n}`, colour, ready, year, goes, puts, rows, calls, seeks, aim, covets, temper, peaceful, home, mood });
const FIRST = Object.freeze(["Reusable Rockets", "Orbital Dock", "Living off the Land", "Domes"]), METAL = Object.freeze(["Reusable Rockets", "Living off the Land", "Orbital Works", "Orbital Dock", "Domes", "Asteroid Mines"]), SHIPS = Object.freeze(["Reusable Rockets", "Orbital Dock", "Living off the Land", "Torch Engine", "Domes"]), GREEN = Object.freeze(["Reusable Rockets", "Living off the Land", "Domes", "Orbital Dock", "First Green", "City Gardens"]);

export const OWNER_ROWS = Object.freeze([
  country("United States", "us", "#3f6fb5", "2028-03-31", 0.00073, 20e9, ["moon", "mars", "ceres", "jupiter"], 35, 2, "science", FIRST, "To be the first on every world", "metal", "proud"),
  country("China", "cn", "#c8452f", "2030-01-01", 0.00038, 6.4e9, ["moon", "mars", "ceres"], 40, 4, "factory", FIRST, "To hold the best ground on the Moon before it goes on", "ice", "patient"),
  country("Russia", "ru", "#7d8a93", "2033-06-01", 0.001, 1.9e9, ["moon", "ceres", "mars"], 25, 2, "fortress", SHIPS, "To have ships of war before it has towns", "view", "hard"),
  country("Japan", "jp", "#d8d2c4", "2031-04-01", 0.00022, 1.7e9, ["moon", "ceres", "mars"], 30, 2, "factory", METAL, "To bring metal home from the asteroids", "metal", "careful"),
  country("France", "fr", "#4f8f9a", "2032-07-01", 0.0006, 2.3e9, ["moon", "mars"], 30, 2, "science", FIRST, "To find out more than anybody else", "view", "curious", true),
  country("Germany", "de", "#b99a3a", "2034-10-01", 0.0003, 1.6e9, ["moon", "mars", "ceres"], 30, 2, "factory", METAL, "To make up there what the others buy", "metal", "orderly"),
  country("India", "in", "#d98032", "2034-01-01", 0.00037, 1.3e9, ["moon", "mars"], 45, 3, "farm", GREEN, "To feed everybody it sends from ground of its own", "flat", "hopeful"),
  country("United Kingdom", "gb", "#5b6c8f", "2036-05-01", 0.00013, 0.53e9, ["moon", "mars"], 30, 1, "trade", SHIPS, "To carry what the others need", "sun", "sly", true),
  country("South Korea", "kr", "#6f9bc0", "2035-08-01", 0.00025, 0.56e9, ["moon", "ceres"], 35, 2, "factory", SHIPS, "To build ships for all the rest", "metal", "quick"),
  country("Canada", "ca", "#b5544a", "2037-07-01", 0.0002, 0.45e9, ["moon", "mars"], 25, 1, "paradise", GREEN, "To make one place up there worth living in", "ice", "friendly", true),
  country("Italy", "it", "#5d8f5a", "2036-06-01", 0.0004, 1.1e9, ["moon", "mars"], 30, 1, "paradise", FIRST, "To build the finest town on the Moon", "view", "warm", true),
  country("Brazil", "br", "#3f8f6f", "2039-09-01", 0.0001, 0.27e9, ["moon"], 40, 2, "farm", GREEN, "To be on the Moon at all, whatever it takes", "flat", "stubborn"),
  firm(1, "Orrery Works", "#e08a3c", "2029-06-01", 3e9, ["ceres", "moon", "mars"], 50, 3, "factory", METAL, "To own every rock with metal in it", "metal", "greedy", false, "United States", 40),
  firm(2, "Castellane Lines", "#8fb8a8", "2033-03-01", 1.5e9, ["moon", "ceres", "mars"], 45, 1, "trade", SHIPS, "To have a harbour on every world, so that everybody has to come through it", "sun", "smooth", true, "France", 60),
]);
export const ownerRow = (ref) => OWNER_ROWS.find((one) => one.ref === ref) || null;
