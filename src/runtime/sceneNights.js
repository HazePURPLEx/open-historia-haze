/*! Open Historia — the nights a scene remembers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Problems with the rules are they make it very samey" (HazePURPLEx, 2026-12-16): every scene was sent the same rules
// and nothing of the nights before it, so each was the same night with another name. Here: what is kept of a scene once
// it ends (world.sceneNights: who, where, its summary, how it felt, the lines said in it), what the next one with her is
// told of it, how tonight feels and what each beat looks at first, both unlike the last ones, and what has been said
// already. Counted from the scenes' own words, never guessed at from what they mean. Pure, and runs in bare node.

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();

const MARK_SAID = Object.freeze({ both: "they finished together", lasted: "the first time he lasted with her" });
export const NIGHTS_KEPT = 40;
const NIGHTS_TOLD = 4;
const normalizeNight = (raw) => {
  const names = list(raw?.with).map((name) => clean(name).slice(0, 80)).filter(Boolean).slice(0, 8);
  return names.length ? {
    id: clean(raw.id).slice(0, 60), with: names, date: clean(raw.date).slice(0, 10), place: clean(raw.place).slice(0, 160),
    summary: clean(raw.summary).slice(0, 700), feel: clean(raw.feel).slice(0, 40),
    said: list(raw.said).map((line) => clean(line).slice(0, 140)).filter(Boolean).slice(0, 10),
    // What each of them texts him the day after (sceneHer.js withNextDayTexts), until it is sent.
    next: list(raw.next).map((entry) => ({ name: clean(entry?.name).slice(0, 80), text: clean(entry?.text).slice(0, 600) })).filter((entry) => entry.name && entry.text).slice(0, 8),
    used: list(raw.used).map((line) => clean(line).slice(0, 80)).filter(Boolean).slice(0, 10),
    // What went well, by the game's own record of her turns (sceneDrive.js encounterOf), or that they stopped early.
    ...(clean(raw.went) ? { went: clean(raw.went).slice(0, 120) } : {}),
    ...(raw.stopped === true ? { stopped: true } : {}),
    // The moments of it (marksOf): they finished in the same beat, or the first time he lasted with a ten out of ten.
    ...(list(raw.marks).some((mark) => MARK_SAID[mark]) ? { marks: list(raw.marks).filter((mark) => MARK_SAID[mark]).slice(0, 4) } : {}),
  } : null;
};
export const normalizeNights = (raw) => list(raw).map(normalizeNight).filter(Boolean).slice(-NIGHTS_KEPT);
export const withNightKept = (nights, night) => {
  const next = normalizeNight(night);
  return next ? [...normalizeNights(nights).filter((entry) => !next.id || entry.id !== next.id), next].slice(-NIGHTS_KEPT) : normalizeNights(nights);
};
export const nightsWith = (nights, name) => normalizeNights(nights).filter((night) => night.with.some((who) => fold(who) === fold(name)));

// How a night feels. Not a mood put on her: what has just passed between them comes first, and this is for a night
// nothing has decided yet. `first`: for a first night with her; `again`: for one after it.
export const NIGHT_FEELS = Object.freeze([
  { id: "giddy", first: true, says: "giddy: nerves and laughing, neither quite believing it" },
  { id: "curious", first: true, says: "curious: finding each other out, in no hurry, a lot of looking" },
  { id: "sudden", first: true, again: true, says: "sudden: neither planned it, and they are past waiting" },
  { id: "careful", first: true, says: "careful at first, until something small breaks the ice" },
  { id: "playful", again: true, says: "playful: teasing, dares, trying to make the other laugh or lose" },
  { id: "lazy", again: true, says: "lazy: warm, slow and half talking, nowhere to be" },
  { id: "hungry", first: true, again: true, says: "hungry: they have thought about this all day" },
  { id: "tender", again: true, says: "tender: close and quiet, more said with hands than words" },
  { id: "contest", again: true, says: "a contest: who holds out, who asks first" },
  { id: "stolen", again: true, says: "stolen: not much time, and having to keep it down" },
  { id: "talkative", first: true, again: true, says: "talkative: they keep stopping to talk, and it makes it better" },
  { id: "intense", again: true, says: "intense: hardly a word, eyes on each other" },
  { id: "clumsy", first: true, again: true, says: "a bit clumsy: something goes wrong, and it is funnier and closer for it" },
]);
// What a beat looks at first.
export const BEAT_FOCUS = Object.freeze([
  "her face: what shows on it before she says anything",
  "what she says, and how she says it",
  "something she does without being asked",
  "breath and stillness: a moment that slows right down",
  "touch: one place, told closely",
  "what she is thinking about and lets slip",
  "the room around them: light, cold, noise, what is in the way",
  "sound",
  "something unexpected, small and true to her",
]);
// A number from a text, the same every time (the scene's id), so a beat written again keeps its night.
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);

// Tonight's feel: none of the last three nights' with any of them.
export const feelOfNight = (scene, nights) => {
  const names = list(scene?.with);
  const before = normalizeNights(nights).filter((night) => night.id !== scene?.id && night.with.some((who) => names.some((name) => fold(name) === fold(who))));
  const lately = before.slice(-3).map((night) => night.feel);
  const fits = NIGHT_FEELS.filter((feel) => (before.length ? feel.again : feel.first) && !lately.includes(feel.id));
  return fits[seedOf(scene?.id) % fits.length];
};
// This beat's: each in turn from a place of the night's own, so no two beats running look at the same thing.
export const focusOfBeat = (scene) => BEAT_FOCUS[(seedOf(`${scene?.id}-focus`) + list(scene?.beats).length * 4) % BEAT_FOCUS.length];

// What was said out loud in these texts: the lines in quotes, newest last, each once.
const SAID = /[“"]([^“”"\n]{10,140})[”"]/gu;
export const linesSaid = (texts, most = 12) => {
  const lines = list(texts).flatMap((text) => [...String(text ?? "").matchAll(SAID)].map((match) => clean(match[1])));
  return [...new Map(lines.map((line) => [fold(line), line])).values()].slice(-most);
};
// The runs of four words that came in more than one of them, the most often first: the phrases a model falls back on.
export const wordsReused = (texts, most = 10) => {
  const seen = new Map();
  list(texts).forEach((text, at) => {
    const words = fold(text).match(/[\p{L}\p{N}'’]+/gu) || [];
    for (let i = 0; i + 4 <= words.length; i += 1) {
      const run = words.slice(i, i + 4).join(" ");
      if (run.length >= 15) seen.set(run, (seen.get(run) || new Set()).add(at));
    }
  });
  const often = [...seen].filter(([, where]) => where.size > 1).sort((a, b) => b[1].size - a[1].size || b[0].length - a[0].length).map(([run]) => run);
  // One of each: "down the back of" and "the back of her" are the same phrase.
  const kept = [];
  for (const run of often) {
    const words = run.split(" ");
    if (!kept.some((other) => [words.slice(0, 3), words.slice(1)].some((three) => other.includes(three.join(" "))))) kept.push(run);
    if (kept.length === most) break;
  }
  return kept;
};
// What has been used, for a beat not to use again: in this scene, and on the last nights with any of them.
export const usedAlready = (scene, nights) => {
  const beats = list(scene?.beats);
  const before = normalizeNights(nights).filter((night) => night.with.some((who) => list(scene?.with).some((name) => fold(name) === fold(who)))).slice(-3);
  const said = [...before.flatMap((night) => night.said.slice(-4)), ...linesSaid(beats.map((beat) => beat.text))].slice(-18);
  const used = [...new Set([...wordsReused(beats.map((beat) => beat.text)), ...before.flatMap((night) => night.used.slice(0, 4))])].slice(0, 16);
  const offered = [...new Set(beats.slice(-3).flatMap((beat) => list(beat.choices)))].slice(-12);
  return [
    said.length ? `Said already, so nobody says it again in these or nearly these words: ${said.map((line) => `"${line}"`).join(" ")}` : "",
    used.length ? `Phrases used too often already; find others: ${used.join("; ")}.` : "",
    offered.length ? `Choices he was just offered; offer others, unless one is still the natural next thing: ${offered.join("; ")}.` : "",
  ].filter(Boolean).join("\n");
};
// What she remembers of their nights, for a scene with her.
export const nightsRemembered = (nights, name) => nightsWith(nights, name).slice(-NIGHTS_TOLD)
  .map((night) => `- ${[night.date, night.place].filter(Boolean).join(", ") || "Before"}: ${night.summary || "they were together"}${night.stopped ? " (they stopped early, when one of them asked; nothing more happened)" : night.went ? ` (what went well: "${night.went}")` : ""}${night.marks ? ` (${night.marks.map((mark) => MARK_SAID[mark]).join("; ")})` : ""}`).join("\n");
// The moments of a night, from its beats and how it ended for each of them (sceneNight.js nightEnds).
export const marksOf = (scene, ends) => [
  ...(list(scene?.beats).some((beat) => list(beat.came).includes("Him") && list(beat.came).some((who) => who !== "Him")) ? ["both"] : []),
  ...(Object.values(ends?.women || {}).some((woman) => woman.lasted) ? ["lasted"] : []),
];
// For its write-up, which writes the text she sends him after it. i18n-ignore: the model's instructions, never shown.
const LEAVES = Object.freeze({ hooked: "is hooked on him, and would text him first", glowing: "goes home glowing", guilty: "goes home guilty, and will want to talk about it" });
export const leavesText = (ends) => { const said = Object.entries(ends?.women || {}).filter(([, end]) => LEAVES[end.after]).map(([name, end]) => `${name} ${LEAVES[end.after]}`); return said.length ? `How the night leaves them, by the game: ${said.join("; ")}.` : ""; };
// The words of a night that is kept already: written up after it was filed (AI/gameplay.js endScene). A night that is not there any more gets none.
export const withNightWords = (nights, id, { summary = "", next = [] } = {}) => normalizeNights(nights).map((night) => (id && night.id === id ? normalizeNight({ ...night, summary: summary || night.summary, next: list(next).length ? next : night.next }) : night));
// What is kept of a scene that has ended.
export const nightToKeep = (scene, { summary = "", nights = [], next = [], encounter = null, marks = [] } = {}) => {
  const texts = list(scene?.beats).map((beat) => beat.text);
  const went = encounter ? Object.values(encounter.people || {}).map((person) => person?.highlight).find(Boolean) : "";
  return { id: scene?.id, with: scene?.with, date: scene?.started, place: scene?.place, summary, next, feel: feelOfNight(scene, nights)?.id, said: linesSaid(texts, 10), used: wordsReused(texts), marks, ...(encounter?.stopped ? { stopped: true } : went ? { went } : {}) };
};
