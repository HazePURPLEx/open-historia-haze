/*! Open Historia — how ages and family are checked, in plain words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the Rules & AI page, under Fate scenes: what the code itself does, to read. Never sent to the AI. Whoever changes one of these checks changes its words
// here: runtime/sceneGate.js (1, 2, 3, 8), ages.js (3), ageRight.js and circle.js (4, 5), household.js and character.js (6), GameUI/phoneDating.jsx (7).
// i18n-ignore: shown as it is, with the rest of the built-in rules.
export const CHECKS_HEADING = "How ages and family are checked";
export const CHECKS = Object.freeze([
  "A Fate scene, a date or a night starts only when everybody in it, your own character too, is 18 or over by their birth date or their Adult mark. If an age isn't known, the game asks for it.",
  "It never starts with your child or anyone of your family by blood, or whose card says family unless your records have them as a partner. It doesn't start with somebody who has declined.",
  "An age under 18 on any record of a person counts first, also one written in words on their card, such as \"aged 17\". Words about a relative (\"her 15-year-old son\") don't count.",
  "Somebody who has been under 18 since their record began becomes an adult on their 18th birthday, not by hand and not by the Advisor. If they were an adult by a written age before, the Advisor can put a slip right.",
  "The Advisor can't take off a card or record that says under 18. You can, on their page.",
  "Nobody under 18 is rated for looks or given your black card, and drinks or drugs are shared only with people known to be 18 or over.",
  "The dating app opens only if your birth date says 18 or over.",
  "A robot needs a card that says Adult first.",
]);
