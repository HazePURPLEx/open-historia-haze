/*! Open Historia — what he leaves behind him: the day after, the spoilt, and the talk © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More of the sex features he asked for, all of them good news (HazePURPLEx, 2026-12-17):
//
//   still feels him   for one to three days after a night she still feels the size of him: in how she sits, what she texts
//                     and where her mind goes
//   spoilt            one who has had him often and is used to him has been spoilt for anyone else, and knows it
//   word of him       women talk: the more have had him, the further the word of him has gone, and some are curious
//
// All of it is worked out from the records. It changes how she feels and what she says, never what she decides. Nothing is
// said where the Bedroom does not say what his body is. Pure.
import { diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeHousehold, togetherWith } from "./household.js";
import { easeOf } from "./sceneEase.js";
import { hasSize, profileOf, takesOf } from "./sizeImpact.js";

const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

// --- The day after ----------------------------------------------------------------------------------
// How many days she still feels him for: one, one more where she takes nearly all of him, one more where she loves his
// size.
export const feelsFor = (profile) => 1 + (takesOf(profile) >= 85 ? 1 : 0) + (profile?.size === "loves" ? 1 : 0);
// The days since the night, while she still feels it; -1 once she does not. The night itself is 0.
export const stillFeels = (household, name, date) => {
  if (!hasSize(household) || !isGameDate(date)) return -1;
  const last = list(household?.log?.rows).find((row) => same(row?.name, name))?.lastNight;
  if (!isGameDate(last)) return -1;
  const days = diffGameDays(last, date);
  return days >= 0 && days <= feelsFor(profileOf(household, name)) ? days : -1;
};

// --- Spoilt for anyone else --------------------------------------------------------------------------
export const SPOILT_NIGHTS = 4;
export const isSpoilt = (household, name) => hasSize(household) && easeOf(profileOf(household, name)) >= 70 && (togetherWith(household, name)?.nights || 0) >= SPOILT_NIGHTS;
export const spoiltWomen = (household) => list(household?.log?.rows).map((row) => row.name).filter((name) => isSpoilt(household, name));

// --- How the last night left one who has somebody ---------------------------------------------------------
// Guilty, glowing or hooked, as the night ended (sceneNight.js nightKeeps): { after, days since }, or null. It is of their last night: one with him since
// that the story told and nobody played (skipNights.js) has taken its place.
export const AFTERS = Object.freeze({
  guilty: "you feel guilty about it, and want to talk about it before anything else happens between you",
  glowing: "you are glowing from it, lighter than you have been in a long while, and careful who sees it",
  hooked: "you can't stop thinking about him, want him again sooner than is wise, and may be the one who writes first",
});
export const leftWith = (world, name, date) => {
  const kept = Object.entries(world?.sceneKeeps?.women || {}).find(([key]) => same(key, name))?.[1];
  if (!kept || !Object.hasOwn(AFTERS, kept.after || "") || !isGameDate(kept.date) || !isGameDate(date)) return null;
  const last = list(world?.household?.log?.rows).find((row) => same(row?.name, name))?.lastNight, days = diffGameDays(kept.date, date);
  return days < 0 || (isGameDate(last) && diffGameDays(kept.date, last) > 0) ? null : { after: kept.after, days };
};
// For her texts and calls (a scene is told it by its own bars). i18n-ignore: the model's instructions, never shown.
export const leftWithText = (world, name, date) => {
  const left = leftWith(world, name, date);
  return left ? `How your last night with him, ${left.days === 0 ? "today" : left.days === 1 ? "yesterday" : `${left.days} days ago`}, left you: ${AFTERS[left.after]}. How you say it, if you do, is yours.` : "";
};

// --- Word of him --------------------------------------------------------------------------------------
export const WORDS_OF_HIM = Object.freeze([[0, "Nobody knows yet"], [1, "One woman's secret"], [3, "A whisper among friends"], [7, "Girls' night material"], [15, "Known for it"], [30, "A London legend"], [60, "A legend everywhere"]]);
export const wordOfHim = (household) => {
  const women = list(household?.log?.rows).filter((row) => row.times > 0);
  const level = WORDS_OF_HIM.filter(([from]) => women.length >= from).length - 1;
  const next = WORDS_OF_HIM[level + 1];
  return { level, said: WORDS_OF_HIM[level][1], women: women.length, next: next ? { said: next[1], at: next[0] } : null };
};

// --- What the AI is told -----------------------------------------------------------------------------
// One woman's side, for a scene with her, her texts and her own chat. i18n-ignore: the model's instructions, never shown.
export const herAfterText = (household, name, date) => {
  const h = normalizeHousehold(household);
  const days = stillFeels(h, name, date);
  return [
    days >= 0 ? `${days === 0 ? "She was with him today" : days === 1 ? "She was with him last night" : `She was with him ${days} days ago`} and still feels the size of him: when she sits down, when she stops for a second. It makes her smile, loses her the thread of what she was saying, and may come out in what she tells him, in her own way; nobody else is told why.` : "",
    isSpoilt(h, name) ? "He has spoilt her for anyone else: nobody before him comes near it, she knows it, and has stopped pretending otherwise, to herself at least." : "",
  ].filter(Boolean).join(" ");
};
// For the Advisor: who still feels him, whom he has spoilt, and how far the word has gone.
export const afterBlock = (household, date) => {
  const h = normalizeHousehold(household);
  if (!hasSize(h)) return "";
  const feeling = h.log.rows.map((row) => row.name).filter((name) => stillFeels(h, name, date) >= 0);
  const spoilt = spoiltWomen(h);
  const word = wordOfHim(h);
  const lines = [
    feeling.length ? `Still feeling him from the last night or so, and showing it in their own ways: ${feeling.slice(0, 8).join(", ")}.` : "",
    spoilt.length ? `Spoilt for anyone else by him, and they know it: ${spoilt.slice(0, 12).join(", ")}.` : "",
    word.level >= 2 ? `Women talk about his size and what he does with it: ${word.said.toLowerCase()} (${word.women} have had him). Now and then a grown woman he meets has heard, from one of them or a friend of one, and is curious, amused or bold about it, each as herself; most have not, and it decides nothing for anyone.` : "",
  ].filter(Boolean);
  return lines.length ? `[What He Leaves Behind Him]\n${lines.join("\n")}` : "";
};
