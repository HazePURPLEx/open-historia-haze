/*! Open Historia — why a game of one person would show as the old country game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { keepsPerson } from "../../../runtime/person.js";

// "person": the record that he is one is gone (`world.groups`); "country": he switched to a country himself; "map": its areas aren't those of the flat map; "" where nothing is amiss, or the game never was one person's.
export const oldGame = (world, player, { can, person }) => {
  if (!keepsPerson(world) || can) return "";
  if (person) return "map";
  return Object.values(world.regionOwnershipOverrides || {}).includes(player) ? "country" : "person";
};
// The record as a new game writes it (runtime/newGameWorld.js).
export const withPerson = (world, player) => ({ ...world, groups: { ...world.groups, [player]: { name: player, description: "", color: "#a1a1aa", ...world.groups?.[player], kind: "person" } } });
