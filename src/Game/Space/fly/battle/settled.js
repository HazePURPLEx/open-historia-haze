/*! Open Historia: a battle between any two sides that nobody flies, fought to its end © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same fight as the one he flies in (battle.js), without a picture and all at once. What it gives has the shape of runtime/space/age/battles.js bySum, so either can stand where the other does.
import { battleRules } from "../../../../runtime/space/age/battles.js";
import { createBattle, playOut } from "./battle.js";

const numberOf = (text) => { let sum = 2166136261; for (const letter of String(text)) sum = Math.imul(sum ^ letter.codePointAt(0), 16777619); return (sum ^ (sum >>> 13)) >>> 0; };
/** `sides`: two of { party, name, ships: { kind: many }, lead, mends, guns, shield, age }; `seed`: a text, and the same one gives the same battle. Gives { won: the party, how, seconds, sides: [{ party, name, ships, downed, fled, ran }] }. */
export const settle = (world, sides, seed) => playOut(createBattle({ seed: numberOf(seed), frame: { at: [0, 0, 0], up: [0, 1, 0], ahead: [0, 0, -1] }, balls: [], sides, rules: battleRules(world) }));
