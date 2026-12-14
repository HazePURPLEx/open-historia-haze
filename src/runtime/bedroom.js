/*! Open Historia — the bedroom: the player's own rules for sex, scenes, voices and practices © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a sex tab where we can put sex rules and how sex works including how we have sex and positions", "how sex scenes
// are played out", "where u can remind advisor who talks with you" (HazePURPLEx, 2026-12-10). The household's
// Bedroom tab (Game/GameUI/household.jsx), kept as world.household.bedroom:
//   rules      how intimacy works in this world, in the player's words
//   scenes     how a sex scene is played out: its stages, length, menus, style
//   body       his body as it matters in bed, sent to the Advisor always ("His body" as its own section, HazePURPLEx,
//              2026-12-11): what everyone may see of him stays on the Character sheet's Body, told to all he meets
//   voices     who talks besides the people in the scene, one card each:
//              { id, name, is, hears, when: "always" | "woman" | "sex", everywhere, lines, sounds, examples }
//              when: in every reply, whenever a woman is in the scene, or only in sex; `everywhere`: also in every
//              direct chat he has, not only the Advisor's and the women's
//   practices  what is done, positions among them: { id, name, does, counts } (`counts`: the bedroom log's column it
//              is counted under, its name by default)
// Everything in it is the player's own text: the game writes none of it. What the AI is told of it is
// bedroomBlock's, for the Advisor, the keepers and the women's own chats, and everydayVoicesBlock's (the voices heard
// in every reply) for his other direct chats. Everyone in it is an adult: the game says so wherever it is sent, and
// a woman whose record gives an age under 18 is never sent it (household.js herRecordBlock).
//
// Pure, and runs in bare node. Imports nothing, so household.js can read it.

export const BEDROOM_MOST = Object.freeze({ rules: 20000, scenes: 15000, body: 12000, voices: 20, practices: 80 });
export const VOICE_WHEN = Object.freeze(["always", "woman", "sex"]);
const VOICE_FIELD_MOST = Object.freeze({ name: 60, is: 300, hears: 200, lines: 200, sounds: 8000, examples: 3000 });
const PRACTICE_FIELD_MOST = Object.freeze({ name: 60, does: 600, counts: 30 });

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
// Long text keeps its paragraphs and lists: only runs of spaces and of blank lines are closed up.
const block = (value, most) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const yes = (value) => value === true || /^(y|yes|true|1|on)$/i.test(oneLine(value, 10));
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40);
const unique = (records) => {
  const seen = new Set();
  return records.filter((record) => record && !seen.has(fold(record.name)) && seen.add(fold(record.name)));
};

const WHEN_WORDS = { always: "always", every: "always", everyreply: "always", woman: "woman", women: "woman", withawoman: "woman", sex: "sex", inbed: "sex", bed: "sex", scenes: "sex" };
// As written too: "in every reply", "all the time" are always; "with a woman" whenever one is in the scene (review,
// 2026-12-10: "in every reply" was read as sex only).
const whenOf = (value) => {
  if (VOICE_WHEN.includes(value)) return value;
  const flat = String(value ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (WHEN_WORDS[flat]) return WHEN_WORDS[flat];
  if (/wom[ae]n|girl|lady|ladies/.test(flat)) return "woman";
  if (/always|every|eachreply|allthetime|constantly/.test(flat)) return "always";
  return "sex";
};

const normalizeVoice = (raw, index) => {
  const name = oneLine(raw?.name, VOICE_FIELD_MOST.name);
  if (!name) return null;
  const voice = { id: oneLine(raw.id, 60) || `voice-${index}-${slug(name)}`, name };
  for (const key of ["is", "hears", "lines"]) voice[key] = oneLine(raw[key], VOICE_FIELD_MOST[key]);
  for (const key of ["sounds", "examples"]) voice[key] = block(raw[key], VOICE_FIELD_MOST[key]);
  voice.when = whenOf(raw.when);
  voice.everywhere = yes(raw.everywhere);
  return voice;
};
const normalizePractice = (raw, index) => {
  const name = oneLine(raw?.name, PRACTICE_FIELD_MOST.name);
  if (!name) return null;
  return { id: oneLine(raw.id, 60) || `practice-${index}-${slug(name)}`, name, does: block(raw.does, PRACTICE_FIELD_MOST.does), counts: oneLine(raw.counts, PRACTICE_FIELD_MOST.counts) };
};

export const normalizeBedroom = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    rules: block(source.rules, BEDROOM_MOST.rules),
    scenes: block(source.scenes, BEDROOM_MOST.scenes),
    body: block(source.body, BEDROOM_MOST.body),
    voices: unique(list(source.voices).map(normalizeVoice)).slice(0, BEDROOM_MOST.voices),
    practices: unique(list(source.practices).map(normalizePractice)).slice(0, BEDROOM_MOST.practices),
    // His own bar on the scene screen (GameUI/scene.jsx, "a bar that moves that I can edit what it means", HazePURPLEx,
    // 2026-12-14): its name and what moves it, in his words. The Advisor reports it on each beat's tracker line.
    bar: { name: oneLine(source.bar?.name, 40), moves: block(source.bar?.moves, 2000) },
  };
};
export const keepsBedroom = (raw) => {
  const b = normalizeBedroom(raw);
  return Boolean(b.rules || b.scenes || b.body || b.voices.length || b.practices.length || b.bar.name);
};

// --- The tab's own edits ---------------------------------------------------------------------------

// His own bar on the scene screen: its name and what moves it.
export const withBedroomBar = (bedroom, bar) => normalizeBedroom({ ...normalizeBedroom(bedroom), bar: { name: bar?.name, moves: bar?.moves } });
export const withBedroomText = (bedroom, key, value) => {
  const b = normalizeBedroom(bedroom);
  return ["rules", "scenes", "body"].includes(key) ? normalizeBedroom({ ...b, [key]: value }) : b;
};
// The other card of `collection` that a card saved from its form would take the name of ("" when none): a card
// renamed onto another's name is refused (review, 2026-12-10: renaming Lefty to Dick wrote over Dick).
export const bedroomCardClash = (bedroom, collection, card) => {
  const b = normalizeBedroom(bedroom);
  if (!["voices", "practices"].includes(collection) || !card?.id) return "";
  const own = b[collection].find((entry) => entry.id === card.id);
  if (!own) return "";
  return b[collection].find((entry) => entry.id !== card.id && fold(entry.name) === fold(card.name))?.name || "";
};
// A voice or a practice saved from its form: the one of its id replaced (by its id first), else one of its name (a
// card without an id), else added. A rename onto another card's name changes nothing (bedroomCardClash).
export const withBedroomCard = (bedroom, collection, card) => {
  const b = normalizeBedroom(bedroom);
  if (!["voices", "practices"].includes(collection) || !card) return b;
  if (bedroomCardClash(b, collection, card)) return b;
  const cards = b[collection];
  const byId = card.id ? cards.findIndex((entry) => entry.id === card.id) : -1;
  const at = byId >= 0 ? byId : cards.findIndex((entry) => fold(entry.name) === fold(card.name));
  const next = at < 0 ? [...cards, { ...card, id: card.id || "" }] : cards.map((entry, index) => (index === at ? { ...entry, ...card, id: entry.id } : entry));
  // A new card is given an id of its own, so a later card of another name at the same place is not taken for it.
  const made = next.map((entry, index) => (entry.id ? entry : { ...entry, id: `${collection === "voices" ? "voice" : "practice"}-${Date.now().toString(36)}-${index}` }));
  return normalizeBedroom({ ...b, [collection]: made });
};
export const withoutBedroomCard = (bedroom, collection, id) => {
  const b = normalizeBedroom(bedroom);
  return ["voices", "practices"].includes(collection) ? { ...b, [collection]: b[collection].filter((entry) => entry.id !== id) } : b;
};

// --- What the AI is told ---------------------------------------------------------------------------

export const ADULTS_ONLY = "Everyone in any of this is an adult, 18 or over: never anyone under 18, never his children, never anyone whose age is not certain. Nothing here ever applies to them.";
const WHEN_TEXT = { always: "in every reply", woman: "whenever a woman is in the scene", sex: "only in sex scenes" };
const voiceLine = (voice) => {
  const bits = [
    voice.is,
    voice.hears ? `heard by: ${voice.hears}` : "",
    `speaks ${WHEN_TEXT[voice.when]}`,
    voice.lines ? `how much: ${voice.lines}` : "",
  ].filter(Boolean);
  return [
    `- ${voice.name}: ${bits.join("; ")}.`,
    voice.sounds ? `  How it sounds: ${voice.sounds.replace(/\n/g, "\n  ")}` : "",
    voice.examples ? `  For example: ${voice.examples.replace(/\n/g, "\n  ")}` : "",
  ].filter(Boolean).join("\n");
};
const practiceLine = (practice) => `- ${practice.name}${practice.does ? `: ${practice.does.replace(/\n/g, " ")}` : ""}${practice.counts && fold(practice.counts) !== fold(practice.name) ? ` (counted in the log as "${practice.counts}")` : ""}`;

// The voices by when they speak, as one roll call: a card added in play ("A clown", in every reply) went unheard
// beside a scenario's own rule that "Dick is the only regular voice" (HazePURPLEx, 2026-12-10). The cards are the
// whole list, and the roll call says so, at the top of the Bedroom and again at the very end of the Advisor's prompt.
export const voicesRollCall = (raw) => {
  const b = normalizeBedroom(raw);
  if (!b.voices.length) return "";
  const named = (when) => b.voices.filter((voice) => voice.when === when).map((voice) => voice.name);
  const said = [
    named("always").length ? `In EVERY reply, each of these speaks at least once, on its own line labelled with its name: ${named("always").join(", ")}.` : "",
    named("woman").length ? `Whenever a woman is in the scene, also: ${named("woman").join(", ")}.` : "",
    named("sex").length ? `In sex scenes, also: ${named("sex").join(", ")}.` : "",
  ].filter(Boolean);
  return `[His Voices] ${said.join(" ")} These cards are the whole list of his voices and when each speaks: where any other rule names fewer regular voices, the cards win.`;
};

const VOICE_RULES = "Each voice is written on its own line, labelled with its name (\"Name:\"), exactly when its card says and as often as it says; only those its card names hear it, and none of them ever decides for him or speaks his words.";

// Whether a sex scene is under way for the Advisor's next reply: the player's message starts one (SEX >, AUTO >) or asks
// for its report (REPORT), or the last reply was a stage of one (it ended on a tally line, "[Her: 2 | Him: 1]"). By the
// scenes' own commands and lines, never by guessing from words. Outside one, the Advisor is sent the Bedroom without
// how scenes are played and the voices heard only in sex (HazePURPLEx, 2026-12-10: "its way to much").
export const SCENE_TALLY = /\[[^\]\n]*\bHim:\s*\d+\s*\]/;
// A scenario's own arousal tracker, as Fate's scenes end each beat on ("Him [######----] 60% | Her [########--] 80%"):
// his name, a bar or a colon, and a percentage, on a line that names a woman's too ("Her" or a name). Its second beat
// was not taken for a scene, so the scene's rules and his body went missing from it (review, 2026-12-11).
export const SCENE_TRACKER = /^[^\n]*\bHim\b\s*:?\s*(?:\[[^\]\n]{1,30}\]\s*)?\d{1,3}\s*%[^\n]*$/m;
const trackerLine = (text) => {
  const line = String(text ?? "").match(SCENE_TRACKER)?.[0] || "";
  return Boolean(line) && /\b(Her|She)\b|\b\p{Lu}\p{Ll}+\s*:?\s*(?:\[[^\]\n]{1,30}\]\s*)?\d{1,3}\s*%/u.test(line.replace(/\bHim\b/g, ""));
};
export const sceneUnderWay = ({ question = "", lastReply = "" } = {}) =>
  /^\s*(SEX|AUTO)\s*>|^\s*REPORT\b/i.test(String(question ?? "")) || SCENE_TALLY.test(String(lastReply ?? "")) || trackerLine(lastReply);

// `for`: "advisor" (everything: the Advisor plays the scenes), "her" (a woman of the household in her own chat: the
// rules and the practices; the scenes are the Advisor's to play, and the voices only he hears), "keeper" (a keeper or
// the order's channel: the rules and the practices, to count the nights by).
// `scene`: for the Advisor, whether a scene is under way (sceneUnderWay); outside one its scenes and sex-only voices stay
// back, a line saying how one starts.
export const bedroomBlock = (raw, { for: audience = "advisor", leader = "", scene = true } = {}) => {
  const b = normalizeBedroom(raw);
  if (!keepsBedroom(b)) return "";
  const parts = [`[The Bedroom: ${leader ? `${leader}'s` : "His"} Own Rules for Sex, Kept by the Game]`, ADULTS_ONLY];
  if (b.rules) parts.push(`How sex works in this world:\n${b.rules}`);
  const held = audience === "advisor" && !scene;
  if (audience === "advisor" && b.scenes && !held) parts.push(`How a sex scene is played out:\n${b.scenes}`);
  // His body: to the Advisor always, and to a woman of his in her own chat; never to a keeper. Held back until a
  // scene was under way, a scene begun without SEX > had its first part written without it, and his body made up
  // ("the advisor then makes stuff up", HazePURPLEx, 2026-12-12).
  if (b.body && (audience === "advisor" || audience === "her")) parts.push(`His body:\n${b.body}`);
  const voices = held ? b.voices.filter((voice) => voice.when !== "sex") : b.voices;
  if (audience === "advisor" && b.voices.length) parts.push(voicesRollCall(b), ...(voices.length ? [`Who else talks:\n${voices.map(voiceLine).join("\n")}\n${VOICE_RULES}`] : []));
  if (held && (b.scenes || voices.length < b.voices.length)) {
    const waiting = [b.scenes && "How a sex scene is played", voices.length < b.voices.length && "the voices heard only in sex"].filter(Boolean);
    const said = waiting.length > 1 ? `${waiting.slice(0, -1).join(", ")} and ${waiting.at(-1)}` : waiting[0];
    // A scene begun without SEX > was played through in one reply, to its end and its night report, with no rules for
    // its stages ("why the sex scene auto played", HazePURPLEx, 2026-12-13): now it stops where it begins, on a tally
    // with nothing counted, and that tally brings the full rules to the next message (sceneUnderWay).
    parts.push(`${said.charAt(0).toUpperCase()}${said.slice(1)} ${waiting.length > 1 ? "are" : "is"} sent once one starts (SEX > or AUTO >, or a reply ending on its tally line). If one is about to begin in this reply, do not play it: stop at the moment it begins (alone together, before anything happens), end the reply on the tally line with nothing counted yet, [Her: 0 | Him: 0] (with several women, [Mia: 0 | Ava: 0 | Him: 0]), and then give his choices. It is played from his next message, by its full rules, which come with that message. Never write a scene through, its end or a night report in this reply.`);
  }
  // The scene screen reads each beat's tracker line (runtime/scene.js readBeat): his own bar on it, and her moves.
  if (audience === "advisor" && !held) parts.push(SCENE_SCREEN_RULE(b.bar));
  if (b.practices.length) {
    parts.push(`What is done (positions among them), by these names:\n${b.practices.map(practiceLine).join("\n")}${audience === "keeper" ? "\nCount a night in the log by these names (or the name each says it is counted as)." : ""}`);
  }
  if (audience === "her") parts.push(`What a woman likes, and what she won't do, is on her own record: keep to both; she is always free to say no, and what she says goes.`);
  if (audience === "advisor") parts.push(`Each woman's record says what she likes and what she won't do: in a scene with her, keep to both.`);
  return parts.join("\n\n");
};
// i18n-ignore: the model's instructions, never shown.
export const SCENE_SCREEN_RULE = (bar = {}) => [
  "The first beat of a sex scene, and only that one, ends on the tally line with nothing counted ([Her: 0 | Him: 0]; with several women, each named): that opens the game's scene screen. In a scene, end every beat on its tracker line, then his choices as a numbered list. Messages may carry the player's settings in brackets: (pace: slow, steady or intense) sets how fast the next beat moves; (protection: used or none) is whether protection is used; \"Hold back\" means he holds back this beat. When she takes the lead or asks for something, put it on its own line starting \"Her move:\" (with several women, name her: \"Her move (Ava):\"). With several women, give each her own bar on the tracker line, by name. \"Focus on\" a woman means his attention turns to her.",
  bar?.name ? `On the tracker line, also give "${bar.name} N%" (0 to 100).${bar.moves ? ` What moves it, in his words: ${bar.moves}` : ""}` : "",
].filter(Boolean).join(" ");
// The voices heard in every reply, for his direct chats outside the Advisor and the household (a card marked to be
// heard everywhere): a diplomat's or a stranger's chat has them too.
export const everydayVoicesBlock = (raw, { leader = "" } = {}) => {
  const voices = normalizeBedroom(raw).voices.filter((voice) => voice.everywhere);
  if (!voices.length) return "";
  return [`[${leader ? `${leader}'s` : "His"} Voices, Heard Only by Him]`, voices.map(voiceLine).join("\n"), VOICE_RULES, ADULTS_ONLY].join("\n");
};
