/*! Open Historia — how the four rules that are always on are sent © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The words are in alwaysTold.js. bedroom.js (ADULTS_ONLY) has the first two as well: as a request goes out, these four take their place (builtIn.js
// rulesOfWorld). The list of built-in rules has them under Fate scenes, marked "Always on". Pure.
import { ADULTS_ONLY } from "../bedroom.js";
import { ALWAYS_TOLD } from "./alwaysTold.js";

let number = 0;
const LINES = [ADULTS_ONLY.split("\n")[0], ...ALWAYS_TOLD.map((rule) => (rule.trim() ? `${number += 1}. ${rule.trim()}` : ""))];
export const ALWAYS_ON = LINES.filter(Boolean).join("\n");
// One of the four as the list of built-in rules has it ("3. …"), in the words the AI is told; "" for one that is empty.
export const alwaysAsTold = (text) => LINES[/^([1-4])\. /.exec(text)?.[1]] ?? text;
// A time skip's line for a night together (skipNights.js) has the first two in it already, so the other two are put under it.
export const withLastTwo = (text) => (text ? [text, ...ALWAYS_TOLD.slice(2).map((rule) => rule.trim()).filter(Boolean)].join("\n") : text);
