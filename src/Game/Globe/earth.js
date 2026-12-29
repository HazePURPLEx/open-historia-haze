/*! Open Historia — what the Earth looks like on the Globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pictures the ball wears (ball.js), made by scripts/globe/earth.py from the Sentinel-2 satellites' and laid out by degrees: the whole world at 5 km a point,
// its clouds, water and towns' lights in one more, one above the other, and the land again at 1.2 km in pieces of 11.25°, each fetched only when it is looked at.
// Another world with pictures laid out the same way can have a Globe by a list like this one.
const FROM = `${import.meta.env?.BASE_URL || "/"}earth/globe/`;
export const EARTH_LOOK = Object.freeze({
  world: `${FROM}world.webp`, sky: `${FROM}sky-water-lights.webp`,
  // Which pieces there are, a row of 32 from the west for each 11.25° from the north down: the rest is sea.
  pieces: Object.freeze([
    "......111111111.111.11..11......",
    "111111111111111..111111111111111",
    "11111111111111111111111111111111",
    "11..11111111...11111111111111111",
    "....1111111..1.11111111111111...",
    ".....11111....11111111111111....",
    ".11...11111..111111111111111....",
    "........1111..1111111.111111....",
    ".......111111...1111....1111111.",
    "1........1111....1111.....111111",
    ".........1111....1111.....1111..",
    ".........111.....11.......1.1111",
    ".........11.1.........1.......11",
    ".........111........11.111111...",
    "................................",
    "................................",
  ]),
  piece: (x, y) => `${FROM}ground/${x}-${y}.webp`,
  // How its air scatters red, green and blue.
  air: Object.freeze([0.17, 0.4, 1]),
});
