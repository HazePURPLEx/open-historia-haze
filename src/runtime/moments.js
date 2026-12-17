/*! Open Historia — the big moments he is asked to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "5 6 AND 2" (HazePURPLEx, 2026-12-17), of: awards, rich lists, covers and talks he is invited to when his numbers reach
// them, whose night he can play out himself. Each comes once. Kept and settled with his press (press.js). Pure.

import { inBritain } from "./countryLife.js";

// `sort`: award (won or not), list (he is simply on it), cover, talk, show. `when(facts)`: { fame, worth, users, quality,
// mark, size, built } of him as he stands. The rest as press.js PRESS_SIZES.
export const MOMENTS = Object.freeze({
  inventor: { title: "London Young Inventor of the Year", sort: "award", about: "build", days: 10, users: 200, fame: 3, buzz: 0.4, to: 45, when: (f) => f.fame >= 20 && f.built },
  talk: { title: "The Future Stage at Olympia", sort: "talk", about: "build", days: 14, users: 800, fame: 4, buzz: 0.6, to: 60, when: (f) => f.fame >= 30 },
  product: { title: "Digital Product of the Year", sort: "award", about: "venture", days: 14, users: 1500, fame: 3, buzz: 0.8, to: 60, when: (f) => f.users >= 50000 && f.quality >= 80 },
  young: { title: "Thirty Under Thirty", sort: "list", about: "venture", days: 7, users: 500, fame: 4, buzz: 0.4, to: 60, when: (f) => f.fame >= 35 && f.worth >= 1e6 },
  cover: { title: "A national magazine's cover", sort: "cover", about: "build", days: 10, users: 1500, fame: 5, buzz: 0.8, to: 75, when: (f) => f.fame >= 45 },
  chatshow: { title: "The Saturday-night chat show", sort: "show", about: "build", days: 10, users: 3000, fame: 6, buzz: 1, to: 80, when: (f) => f.fame >= 55 },
  robotics: { title: "The World Robotics Prize in Geneva", sort: "award", about: "build", days: 21, users: 2000, fame: 6, buzz: 1, to: 85, when: (f) => f.mark >= 4 || ["giant", "colossus"].includes(f.size) },
  richlist: { title: "The Rich List", sort: "list", about: "", days: 7, users: 1000, fame: 6, buzz: 0.6, to: 80, when: (f) => f.worth >= 5e7 },
  person: { title: "Person of the Year", sort: "cover", about: "build", days: 21, users: 10000, fame: 10, buzz: 1.5, to: 100, when: (f) => f.fame >= 80 },
  billionaire: { title: "The World's Billionaires", sort: "list", about: "", days: 7, users: 8000, fame: 10, buzz: 1, to: 100, when: (f) => f.worth >= 1e9 },
});
// What it is called where he lives: London's and Olympia's own names in Britain, his own city's or country's elsewhere.
export const momentTitle = (key, { country = "", city = "" } = {}) => (inBritain(country) ? MOMENTS[key].title
  : key === "inventor" ? `${city || country} Young Inventor of the Year` : key === "talk" ? `The Future Stage in ${city || country}` : MOMENTS[key].title);
export const momentNamed = (title) => Object.keys(MOMENTS).find((key) => key === title || MOMENTS[key].title.toLowerCase() === String(title ?? "").trim().toLowerCase()) || "";
// The next he is asked to as he stands, leaving out those that have come: its key, or "".
export const momentDue = (facts, had = []) => Object.keys(MOMENTS).find((key) => !had.includes(key) && MOMENTS[key].when(facts)) || "";
// How each went, said to him.
const WON = { bad: "Lost, and it showed", fine: "Didn't win", good: "Won", great: "Won, and stole the night" };
const ON_IT = { bad: "On the list", fine: "On the list", good: "On the list", great: "Top of the list" };
export const momentWent = (key, verdict) => ({ award: WON, list: ON_IT }[MOMENTS[key]?.sort] || { bad: "Went badly", fine: "Went fine", good: "Went well", great: "Unforgettable" })[verdict] || "";
// i18n-ignore: the model's instructions, never shown.
export const momentTold = (key, verdict) => ({
  award: { bad: "he does not win, and it goes badly for him", fine: "he does not win, but people notice him", good: "he wins", great: "he wins, and steals the night" },
  list: { bad: "he is on it", fine: "he is on it", good: "he is on it, and talked about", great: "he is the name on it everyone talks about" },
}[MOMENTS[key]?.sort] || { bad: "it goes badly", fine: "it goes fine", good: "it goes well", great: "nobody talks about anything else" })[verdict];
