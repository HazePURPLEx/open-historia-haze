/*! Open Historia — how what a people thinks of him reads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The words of every reason there is (runtime/space/age/others.js `marks`), for all pages that show them.
export const WHY = Object.freeze({
  start: "As they came", wait: "You let their ship watch", guns: "You raised your guns at their ship",
  trade: "You traded with them", gift: "Presents you sent", treaty: "The treaty between you", ended: "You ended a treaty with them",
});
export const pointsSaid = ({ kind, worth }) => (kind === "start" || worth < 0 ? String(worth).replace("-", "−") : `+${worth}`);
export const MOODS = Object.freeze([[70, "Warm"], [60, "Friendly"], [40, "Polite"], [25, "Cool"], [0, "Cold"]].map(Object.freeze));
export const moodWord = (mood) => MOODS.find(([from]) => mood >= from)[1];
