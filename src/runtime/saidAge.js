/*! Open Historia — an age he has said, written down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked for once, where somebody's age is on no record: before a scene (GameUI/advisor.jsx) and as she goes on his web (GameUI/web/AskAge.jsx). It is
// kept on her card, as the year she was born, and with what is known of her.
import { bornFromAge } from "./ages.js";
import { findPerson, withPerson } from "./circle.js";
import { withRecord } from "./household.js";

export const withSaidAge = (world, name, age, date = "") => {
  if (!(Number(age) > 0)) return world;
  const card = findPerson(world.circle, name, { loose: false });
  return { ...world,
    ...(card && !card.born ? { circle: withPerson(world.circle, { ...card, born: bornFromAge(age, date) }) } : {}),
    household: withRecord(world.household, "profiles", { ...(world.household?.profiles || []).find((record) => record?.name === name), name, age: String(Math.trunc(Number(age))) }) };
};
