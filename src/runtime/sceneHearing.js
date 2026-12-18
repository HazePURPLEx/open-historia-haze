/*! Open Historia — who hears the Bedroom's voices in a scene © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "right during sex women seems to be able to hear there pussy" (HazePURPLEx, 2026-12-18): the Bedroom's voices are his
// alone unless he switches Open Ears on, and every scene beat was told so only in the voices' own words and as a power
// "switched off: leave it out". Each beat is now told it plainly, by the power's own setting: off, no woman hears,
// answers, reacts to or mentions a word of them; on, the women in the scene do. Pure.
import { normalizeBedroom } from "./bedroom.js";
import { normalizeCharacter } from "./character.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const OPEN_EARS = "open ears";
const joined = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");

// i18n-ignore: the model's instructions, never shown.
export const sceneHearingText = (world, women = []) => {
  const voices = normalizeBedroom(world?.household?.bedroom).voices.filter((voice) => voice.name);
  if (!voices.length) return "";
  const said = joined(voices.map((voice) => voice.name));
  const power = normalizeCharacter(world?.character).powers.find((one) => fold(one.name) === OPEN_EARS) || null;
  const on = Boolean(power) && /^on\b/i.test(String(power.setting || "").trim());
  const them = joined((women || []).filter(Boolean));
  if (on) return `Open Ears is on: ${them || "the women in the scene"} ${women.length > 1 ? "hear" : "hears"} ${said} now, and react${women.length > 1 ? "" : "s"} as ${women.length > 1 ? "each is" : "she is"}. Nobody outside the scene does.`;
  return `Only he hears ${said}. No woman in the scene hears, answers, reacts to or mentions a word they say, or knows they speak${power ? ": Open Ears is off" : ""}. What they say is told for him and the player alone, and she goes on with what she is doing.`;
};
