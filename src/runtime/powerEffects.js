// What a power of his does to the game's own sums ("make two Gemini effects real", HazePURPLEx, 2026-12-13): a power's
// `effects` (runtime/character.js), in the player's words, read here and applied by the game, never by a model.
//
//   stress rises ×0.5     every rise of his Stress stat, from a line or the game, is halved
//   fitness rises ×2      every rise of Fitness doubled
//   suspicion falls ×2    every fall doubled
//   healing ×20           his injuries are gone that many times sooner
//   learning ×2           what he studies on the Science tab moves twice as fast
//
// In a game with the new bars (yourStats.js) an effect is so much the stronger for how well he controls his powers (`stronger`, up to 1.5: ×2
// becomes ×2.5, and half becomes two fifths), one that eased his Stress puts him on form sooner, and each bar answers to its old name too.
//
// Several are parted by ";" or ",". "x", "*" and "×" all read as times; a plain "half" or "twice" reads too
// ("stress rises half as fast", "learning twice as fast"). Every power on his sheet counts, secret or not; several
// that touch the same thing multiply.
// Kept apart from character.js, which imports person.js: person.js and science.js read these.

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const WORDS = { half: 0.5, halved: 0.5, third: 1 / 3, quarter: 0.25, twice: 2, double: 2, doubled: 2, thrice: 3, triple: 3 };
const factorOf = (said) => {
  const text = String(said ?? "").toLowerCase();
  const number = text.match(/[×x*]\s*(\d+(?:\.\d+)?)/) || text.match(/(\d+(?:\.\d+)?)\s*[×x*]/);
  if (number) return Number(number[1]);
  const word = Object.keys(WORDS).find((key) => new RegExp(`\\b${key}\\b`).test(text));
  return word ? WORDS[word] : null;
};
// The most an effect may multiply by, either way: a typo of "×50" is not a game-breaker.
const FACTOR_RANGE = [0.1, 10];
// (Healing may run to a hundred: hours for what takes weeks.)
const clampFactor = (value, most = FACTOR_RANGE[1]) => Math.min(most, Math.max(FACTOR_RANGE[0], value));

// One power's effects: [{ kind: "rises" | "falls", stat, factor } | { kind: "learning", factor }].
export const readPowerEffects = (text) => String(text ?? "").split(/[;,\n]/).map((part) => part.trim()).filter(Boolean).flatMap((part) => {
  const factor = factorOf(part);
  if (!(factor > 0)) return [];
  if (/\b(healing|heals?|recovery)\b/i.test(part)) return [{ kind: "healing", factor: clampFactor(factor, 100) }];
  const learning = /\b(learning|learns|studies|study|research)\b/i.test(part);
  if (learning) return [{ kind: "learning", factor: clampFactor(factor) }];
  const move = part.match(/^(.*?)\b(rises?|gains?|grows?|builds?|falls?|drops?|eases?)\b/i);
  if (!move || !fold(move[1])) return [];
  return [{ kind: /^(fall|drop|ease)/i.test(move[2]) ? "falls" : "rises", stat: fold(move[1]), factor: clampFactor(factor) }];
});

const strongerBy = (factor, by) => (by === 1 ? factor : factor >= 1 ? 1 + (factor - 1) * by : 1 / (1 + (1 / factor - 1) * by));
// i18n-ignore: words an effect is read by, never shown.
const OLD_NAMES = { publicprofile: ["public profile"], reputation: ["reputation", "financial reputation", "scientific reputation"], politicalinfluence: ["political influence"], underworld: ["underworld standing"], ringcontrol: ["ring mastery", "ring control"] };
// Everything his powers do to the game's sums: { rises: { stat: factor }, falls: { stat: factor }, learning }.
export const powerEffectsOf = (character, { stronger = 1 } = {}) => {
  const rises = {};
  const falls = {};
  let learning = 1;
  let healing = 1;
  for (const power of list(character?.powers)) {
    // Explicitly disabled powers must not change the engine's native sums.
    if (String(power?.settings ?? "").trim() && fold(power?.setting) === "off") continue;
    for (const read of readPowerEffects(power?.effects)) {
      const effect = { ...read, factor: strongerBy(read.factor, stronger) };
      if (effect.kind === "learning") learning *= effect.factor;
      else if (effect.kind === "healing") healing *= effect.factor;
      else {
        const book = effect.kind === "rises" ? rises : falls;
        book[effect.stat] = (book[effect.stat] ?? 1) * effect.factor;
      }
    }
  }
  return { rises, falls, learning: clampFactor(learning), healing: clampFactor(healing, 100) };
};

// A change of `delta` to his stat (by its key and label) as his powers have it: a rise or a fall multiplied.
export const withPowerEffects = (character, stat, delta, { stronger = 1 } = {}) => {
  if (!Number.isFinite(delta) || !delta) return delta;
  const effects = powerEffectsOf(character, { stronger });
  if (stat?.key === "form") return Math.round(delta * (effects.rises.form ?? 1) * (effects.falls.stress ?? 1) * Math.max(1, 1 / (effects.rises.stress ?? 1)) * 100) / 100;
  const book = delta > 0 ? effects.rises : effects.falls;
  const factor = [stat?.key, stat?.label, ...(OLD_NAMES[fold(stat?.key)] || [])].map(fold).filter(Boolean).map((name) => book[name]).find((value) => value !== undefined);
  return factor === undefined ? delta : Math.round(delta * factor * 100) / 100;
};
