/*! Open Historia — what two of a family are to each other © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read off the family tree (family/tree.js) for anybody on it, so that who was the player's sister is his daughter's aunt. Pure.
import { saidSex } from "../expectingRecords.js";

const FAR = 6;
const list = (value) => (Array.isArray(value) ? value : []);
// Everybody somebody comes after, themselves included, and how many steps up each is.
const above = (tree, who) => {
  const steps = new Map([[who, 0]]); let row = [who];
  for (let up = 1; row.length && up <= FAR; up += 1) { row = row.flatMap((one) => list(tree.parents.get(one))).filter((one) => !steps.has(one)); for (const one of row) steps.set(one, up); }
  return steps;
};
// { up, down } from `who` to `other` by the nearest one they both come after, or null.
const stepsTo = (tree, who, other) => {
  const mine = above(tree, who); let best = null;
  for (const [one, down] of above(tree, other)) { const up = mine.get(one); if (up !== undefined && (!best || up + down < best.up + best.down)) best = { up, down }; }
  return best;
};
const great = (many) => "great-".repeat(Math.max(0, many));
// i18n-ignore: as the game writes them on a card.
const bloodWord = ({ up, down }, sex) => {
  const said = (...words) => saidSex(sex, ...words);
  if (!up) return down === 1 ? said("daughter", "son", "child") : `${great(down - 2)}${said("granddaughter", "grandson", "grandchild")}`;
  if (!down) return up === 1 ? said("mother", "father", "parent") : `${great(up - 2)}${said("grandmother", "grandfather", "grandparent")}`;
  if (up === 1 && down === 1) return said("sister", "brother", "sibling");
  if (up === 1) return `${great(down - 2)}${said("niece", "nephew", "nephew")}`;
  if (down === 1) return `${great(up - 2)}${said("aunt", "uncle", "uncle")}`;
  return "cousin";
};
/** What `other` is to `who`: { word: "sister", blood }, or null where they are no family. `blood` false: of the family by marriage. */
export const kinBetween = (tree, who, other) => {
  if (who === other) return null;
  const { sex = "" } = tree.people.get(other) || {}, steps = stepsTo(tree, who, other);
  if (steps) return { word: bloodWord(steps, sex), blood: true };
  for (const two of list(tree.unions.get(other))) {
    if (two.with === who || two.how !== "together") continue;
    const by = stepsTo(tree, who, two.with); if (!by) continue;
    const word = bloodWord(by, sex);
    return { word: by.down === 0 ? `step${word}` : `${word}-in-law`, blood: false };
  }
  return null;
};
