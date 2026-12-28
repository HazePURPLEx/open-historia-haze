/*! Open Historia — Dev mode: everything there to try, at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a quick cheat mode - allows me to use any weapons - so we can test", "should allow me to do anything", "call it dev mode" (the owner, 28 December 2026).
// One switch, under Cheats (Game/GameUI/devMode.jsx), off in a new game and saved with this one: `world.devMode` { on: true, since }, or nothing. While it is on:
//
//   superweapons   any of them at any star, for nothing, ready at once; they arrive, strike and finish the moment he says so (space/age/weapons.js)
//   building       what he begins in Space is finished as he presses (useSpaceSaid.js, space/age/allBuilt.js); a press there finishes the rest (devTools.js)
//   ships          any kind, for nothing and with no metal, and nothing to keep them (space/age/fleets.js)
//   the way        no time to anywhere, for ships and for himself, who needs none (space/age/roads.js, him.js, program.js waysTo)
//   land           on the Atlas for nothing, and what he builds there stands at once (plots.js)
//   great works    need no regions and no works before them, and cost nothing (space/age/works.js)
//
// Money, research, a colony or a region of the galaxy are presses of his own (devTools.js), entered in the history of changes with their Undo. Switched off, all of it goes by its rules again, and what
// was made stays. The scenario's Rules & AI page has a line for it (rules/numbers.js `n-dev`): deleted there, it can't be switched on. The date is the game document's own (devTools.js withDate).
// The AI is told nothing of it. Pure.
import { ruleHolds } from "./rules/numbers.js";

export const devModeAllowed = (world) => ruleHolds(world, "n-dev");
export const devModeOn = (world) => world?.devMode?.on === true && devModeAllowed(world);
export const withDevMode = (world, on, date = "") => {
  const { devMode: _was, ...rest } = world || {};
  return on && devModeAllowed(world) ? { ...rest, devMode: { on: true, since: date } } : rest;
};
