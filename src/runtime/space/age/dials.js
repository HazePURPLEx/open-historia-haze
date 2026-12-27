/*! Open Historia — the numbers of space without an end, to be turned © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything he may want slower, quicker, dearer or cheaper is here, a group for each part, a line of plain words for each number. Nothing else is.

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
  lines: 8,              // the most lines of space on "What changed" after a skip of space only
});
