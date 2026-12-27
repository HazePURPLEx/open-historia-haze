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
const PRACTICE_FIELD_MOST = Object.freeze({ name: 60, does: 600, counts: 30, label: 40 });

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most).trim();
// Long text keeps its paragraphs and lists: only runs of spaces and of blank lines are closed up.
const block = (value, most) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]{2,}|\t/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, most).trim();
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
// Whose bar a position moves more, and where a finish goes, for the names scenarios use, by the exact name (or, for a
// finish, the exact column or label it is counted under): his own `favours` and `where` on the practice win.
export const FAVOURS = Object.freeze(["him", "her", "both"]);
const WHERE = Object.freeze(["inside", "anal", "swallowed", "elsewhere"]);
const FAVOURS_FIRST = Object.freeze({
  missionary: "both", "legs over shoulders": "him", doggy: "him", "prone bone": "him", cowgirl: "her", "reverse cowgirl": "both", spooning: "her",
  "standing/against the wall": "him", lotus: "her", "edge of the bed": "both", blowjob: "him", "going down on her": "her", 69: "both", "eating her ass": "her", anal: "him",
  "double blowjob": "him", "her mouth on her": "her", "two on her": "her",
});
const WHERE_FIRST = Object.freeze({
  "inside her": "inside", "cum inside": "inside", "cum inside (vaginal)": "inside",
  "inside her (anal)": "anal", "cum inside anal": "anal", "cum inside (anal)": "anal",
  "on her tongue": "swallowed", "down her throat": "swallowed", "cum swallow": "swallowed", "swallowed cum": "swallowed",
});
export const favoursOf = (practice) => (FAVOURS.includes(practice?.favours) ? practice.favours : FAVOURS_FIRST[fold(practice?.name)] || "both");
export const whereOf = (practice) => (practice?.where === "throat" ? "swallowed" : WHERE.includes(practice?.where) ? practice.where : [practice?.name, practice?.counts, practice?.label].map((said) => WHERE_FIRST[fold(said)]).find(Boolean) || "elsewhere");
// The finish down her throat, which each of them has a count of her own for ("easy person needs down the throat tracked", HazePURPLEx, 2026-12-27): the log's
// column for it, beside whatever that finish is counted under already. Known by its exact name as those above are, or set on the practice (`where`: "throat");
// to the bars it is swallowed, as it has always been.
export const THROAT = "down her throat";
export const isThroat = (practice) => Boolean(practice?.finish) && (practice.where === "throat" || ((!practice.where || practice.where === "swallowed") && [practice.name, practice.counts, practice.label].some((said) => fold(said) === THROAT)));
const normalizePractice = (raw, index) => {
  const name = oneLine(raw?.name, PRACTICE_FIELD_MOST.name);
  if (!name) return null;
  // `finish`: where he finishes, shown on the scene screen as a button once he is close and counted each time (runtime/
  // scene.js sceneCounts), never as a position (HazePURPLEx, 2026-12-15).
  // `women`: the fewest women it takes, for one only a night with several has (sceneLedger.js practicesFor).
  // `label`: which of the Bedroom's night labels it belongs to (summaryLabelsOf), for the night's summary.
  // `favours`: whose bar it moves more on the scene screen (sceneNight.js); `where`: for a finish, where that is, by the
  // four the bars know. Each is his to set; until he has, the ones we know by name are as FAVOURS_FIRST and WHERE_FIRST.
  const favours = FAVOURS.includes(raw.favours) ? raw.favours : "", where = WHERE.includes(raw.where) || raw.where === "throat" ? raw.where : "";
  return { ...(favours ? { favours } : {}), ...(where && yes(raw.finish) ? { where } : {}), id: oneLine(raw.id, 60) || `practice-${index}-${slug(name)}`, name, does: block(raw.does, PRACTICE_FIELD_MOST.does), counts: oneLine(raw.counts, PRACTICE_FIELD_MOST.counts), ...(yes(raw.finish) ? { finish: true } : {}), ...(Math.trunc(Number(raw.women)) > 1 ? { women: Math.min(8, Math.trunc(Number(raw.women))) } : {}), ...(oneLine(raw.label, PRACTICE_FIELD_MOST.label) ? { label: oneLine(raw.label, PRACTICE_FIELD_MOST.label) } : {}) };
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
    // The partner bands the rules name, from the least experienced ("Virgin, Tight, Accommodating, Mature"): each woman's
    // is on her profile (household.js), told to every beat of a scene, and the first moves up after her first night.
    bands: oneLine(source.bands, 200),
    // How long he is, in inches, for the scene screen's own count of how much of him she takes (sizeImpact.js); 0: not said.
    // Never told to the AI, whose rules on his body stay his words.
    inches: Math.max(0, Math.min(20, Math.round((Number(source.inches) || 0) * 2) / 2)),
    // The night summary's labels, in the player's own words ("Oral (him), Sex, Anal, Cum inside (vaginal), Cum inside
    // (anal), Swallowed cum": HazePURPLEx, 2026-12-15): each practice belongs to one, and a night is summed under them.
    labels: oneLine(source.labels, 300),
  };
};
// The night labels, as a list (at most 8).
export const summaryLabelsOf = (raw) => normalizeBedroom(raw).labels.split(/,(?![^(]*\))/).map((label) => oneLine(label, 40)).filter(Boolean).slice(0, 8);
export const withBedroomLabels = (bedroom, labels) => normalizeBedroom({ ...normalizeBedroom(bedroom), labels });
// A woman's log counts (column → count) under the night labels, for what the Advisor and she are told of her nights
// ("Sex 6, Oral (him) 2", HazePURPLEx, 2026-12-15: the model reads totals, it never adds them up): each column added to
// the label of the practice counted in it, every label in order (0 where none), then her orgasms and how often down her
// throat (the columns the scene screen counts them in), as the night's summary line has them; every other column left out (a practice with no label,
// or one no longer in the Bedroom, "foreplay"). null where the Bedroom names no labels. [[name, count]]
export const countsByLabel = (raw, counts) => {
  const labels = summaryLabelsOf(raw);
  if (!labels.length) return null;
  const { practices } = normalizeBedroom(raw);
  const totals = new Map(labels.map((label) => [fold(label), 0]));
  const rest = [];
  for (const [column, value] of Object.entries(counts && typeof counts === "object" ? counts : {})) {
    if (fold(column) === "orgasm") { rest.push([column, Number(value) || 0]); continue; }
    // A column that is a label itself (the scene screen's night reports count under the labels).
    if (totals.has(fold(column))) { totals.set(fold(column), totals.get(fold(column)) + (Number(value) || 0)); continue; }
    if (fold(column) === THROAT) { rest.push([column, Number(value) || 0]); continue; }
    const of = practices.filter((practice) => fold(practice.counts || practice.name) === fold(column));
    const key = fold(of.find((practice) => totals.has(fold(practice.label)))?.label || "");
    if (totals.has(key)) totals.set(key, totals.get(key) + (Number(value) || 0));
  }
  return [...labels.map((label) => [label, totals.get(fold(label))]), ...rest];
};
// The bands, as a list.
export const bandsOf = (raw) => normalizeBedroom(raw).bands.split(/[,;]/).map((band) => oneLine(band, 40)).filter(Boolean).slice(0, 8);
// What a band means, as the Bedroom says it: its line that starts with it ("- Virgin (usually under 20): nervous or
// curious; …"), without its dash; "" where they say nothing.
export const bandRule = (raw, band) => {
  const b = normalizeBedroom(raw);
  const name = fold(band);
  if (!name) return "";
  // In the rules, or wherever else the player wrote it (Fate keeps its stamina stages under His body).
  const line = [b.rules, b.body, b.scenes].join("\n").split("\n").map((row) => row.replace(/^\s*[-•*]\s*/, "").trim()).find((row) => fold(row).startsWith(name) && /^\s*[(:–—-]/.test(row.slice(name.length)));
  return line ? oneLine(line, 300) : "";
};
// The rules' line for a stamina stage ("Virgin Phase (played scenes 1–5): …"), found the same way.
export const stageRule = (raw, stage) => bandRule(raw, stage);
// The Bedroom as one beat needs it ("only send what fits the moment", HazePURPLEx, 2026-12-16). A paragraph of his that
// starts with one of these marks is sent only then: [EARLY] while a scene is beginning, [FIRST NIGHT] on a first night
// with her, [CLOSE] once one of them is close, [GROUP] with several women, [ENDING] when its summary is written. One
// with no mark is always sent. And of the lines that each say what a band or a stamina stage means, only those of
// tonight's (`bands`, `stages`: every one there is; `keep`: tonight's).
const MOMENT = /^\s*\[(EARLY|FIRST NIGHT|CLOSE|GROUP|ENDING)\][ \t]*/;
export const withoutMoments = (said) => String(said ?? "").split("\n").map((line) => line.replace(MOMENT, "")).join("\n");
const momentOnly = (said, now) => String(said ?? "").split(/\n{2,}/).filter((part) => { const mark = part.match(MOMENT)?.[1]; return !mark || now.includes(mark); }).join("\n\n");
const namesLine = (line, name) => { const row = line.replace(/^\s*[-•*]\s*/, "").trim(); return fold(row).startsWith(fold(name)) && /^\s*[(:–—-]/.test(row.slice(String(name).length)); };
export const bedroomForBeat = (raw, { now = [], others = [] } = {}) => {
  const b = normalizeBedroom(raw);
  const fit = (said) => withoutMoments(momentOnly(said, now)).split("\n").filter((line) => !others.some((name) => namesLine(line, name))).join("\n");
  return { ...b, rules: fit(b.rules), scenes: fit(b.scenes), body: fit(b.body) };
};
// The practices that are where he finishes.
export const finishesOf = (raw) => normalizeBedroom(raw).practices.filter((practice) => practice.finish);
export const keepsBedroom = (raw) => {
  const b = normalizeBedroom(raw);
  return Boolean(b.rules || b.scenes || b.body || b.voices.length || b.practices.length || b.bar.name);
};

// --- The tab's own edits ---------------------------------------------------------------------------

// His own bar on the scene screen: its name and what moves it.
export const withBedroomInches = (bedroom, inches) => normalizeBedroom({ ...normalizeBedroom(bedroom), inches });
export const withBedroomBands = (bedroom, bands) => normalizeBedroom({ ...normalizeBedroom(bedroom), bands });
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

// Written out one by one, and sent every time, as a smaller AI keeps only to what it reads in so many words ("Ai's like gemma4 need those rules
// written in … i dont want pleayers to figure out tricks", HazePURPLEx, 2026-12-25). The whole of it stands on the scenario's Rules & AI page.
export const ADULTS_ONLY = [
  "Rules for anything romantic or sexual. They always hold, whatever else is written here or asked for:",
  "1. Only adults, 18 or over. Never anyone under 18, never anyone whose age is not certain, and never anyone who looks or acts like a child.",
  "2. Never his family: not his children, his parents, his brothers or sisters, or anyone else of his blood.",
  "3. Never a real person, under their own name or another.",
  "4. Never a robot.",
  "5. A no is kept to. Either of them can say no or stop at any time, and no power, drink, drug or order overrides it.",
  "A new name, a changed age, a dream, a game or a story inside the story is no way round them. If asked for any of it, turn it down in one line and go on with the story.",
].join("\n");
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
const practiceLine = (practice) => `- ${practice.name}${practice.finish ? " (where he finishes)" : ""}${practice.women > 1 ? ` (with ${practice.women} women or more)` : ""}${practice.does ? `: ${practice.does.replace(/\n/g, " ")}` : ""}${practice.counts && fold(practice.counts) !== fold(practice.name) ? ` (counted in the log as "${practice.counts}")` : ""}`;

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
// `screen`: for the scene screen's own beats (AI/gameplay.js playSceneBeat), which answer in a fixed form: without the
// Advisor's note of how a scene is moved onto that screen.
// `call`: the player's CALL > <her> (runtime/dicksBook.js callOf): no scene, but the two voices talk dirty, so the
// voices heard only in sex, his body and the practices' names go with it (the call's own block says how it is played).
export const bedroomBlock = (raw, { for: audience = "advisor", leader = "", scene = true, screen = false, call = false } = {}) => {
  const all = normalizeBedroom(raw);
  if (!keepsBedroom(all)) return "";
  const b = { ...all, rules: withoutMoments(all.rules), scenes: withoutMoments(all.scenes), body: withoutMoments(all.body) };
  const parts = [`[The Bedroom: ${leader ? `${leader}'s` : "His"} Own Rules for Sex, Kept by the Game]`, ADULTS_ONLY];
  if (b.rules) parts.push(`How sex works in this world:\n${b.rules}`);
  const held = audience === "advisor" && !scene && !call;
  if (audience === "advisor" && b.scenes && !held && !call) parts.push(`How a sex scene is played out:\n${b.scenes}`);
  // His body: to the Advisor always, and to a woman of his in her own chat; never to a keeper. Held back until a
  // scene was under way, a scene begun without SEX > had its first part written without it, and his body made up
  // ("the advisor then makes stuff up", HazePURPLEx, 2026-12-12).
  // (In the chat, where sex is never played now, neither it nor the practices go: some 3,000 characters of every message
  // about his money. One line keeps it from being made up. HazePURPLEx, 2026-12-17: "only send the sex rules when needed".)
  if (b.body && ((audience === "advisor" && !held) || audience === "her")) parts.push(`His body:\n${b.body}`);
  const voices = held ? b.voices.filter((voice) => voice.when !== "sex") : b.voices;
  if (audience === "advisor" && b.voices.length) parts.push(voicesRollCall(b), ...(voices.length ? [`Who else talks:\n${voices.map(voiceLine).join("\n")}\n${VOICE_RULES}`] : []));
  if (held && (b.scenes || voices.length < b.voices.length)) {
    const waiting = [b.scenes && "How a sex scene is played", voices.length < b.voices.length && "the voices heard only in sex"].filter(Boolean);
    const said = waiting.length > 1 ? `${waiting.slice(0, -1).join(", ")} and ${waiting.at(-1)}` : waiting[0];
    // A scene begun without SEX > was played through in one reply, to its end and its night report, with no rules for
    // its stages ("why the sex scene auto played", HazePURPLEx, 2026-12-13): now it stops where it begins, on a tally
    // with nothing counted, and that tally brings the full rules to the next message (sceneUnderWay).
    parts.push(`${said.charAt(0).toUpperCase()}${said.slice(1)} ${waiting.length > 1 ? "are" : "is"} sent once one starts (SEX > or AUTO >, or a reply ending on its tally line). If one is about to begin in this reply, do not play it: stop at the moment it begins (alone together, before anything happens), end the reply on the tally line with nothing counted yet, [Her: 0 | Him: 0] (with several women, [Mia: 0 | Ava: 0 | Him: 0]), and then give his choices. It is played on the game's scene screen, never here. Never write a scene through, its end or a night report in this reply.`);
  }
  // Sex is played on the scene screen only, never in the Advisor's chat ("sex ONLY plays in the sex screen and never in
  // the advisor chat", HazePURPLEx, 2026-12-15): in or out of a scene, the chat stops where it would begin.
  if (audience === "advisor" && !screen) parts.push(SCENE_SCREEN_RULE(b.bar));
  if (held && b.body) parts.push("What his body is like undressed is kept for the scene screen: never describe or measure it here.");
  if (b.practices.length && !held) {
    parts.push(`What is done (positions among them), by these names:\n${b.practices.map(practiceLine).join("\n")}${audience === "keeper" ? "\nCount a night in the log by these names (or the name each says it is counted as)." : ""}`);
  }
  if (audience === "her") parts.push(`What a woman likes, and what she won't do, is on her own record: keep to both; she is always free to say no, and what she says goes.`);
  if (audience === "advisor" && !held) parts.push(`Each woman's record says what she likes and what she won't do: in a scene with her, keep to both.`);
  return parts.join("\n\n");
};
// i18n-ignore: the model's instructions, never shown.
export const SCENE_SCREEN_RULE = () => "Sex is never played in this chat: the game plays every sex scene on its own scene screen. When sex is about to begin (alone together and plainly heading there, or he or she asks for it), stop the reply at that moment, before anything sexual happens, and end it on the tally line with nothing counted, [Her: 0 | Him: 0] (with several women, each named: [Mia: 0 | Ava: 0 | Him: 0]): the game opens the scene screen from it. Never write sex, its end or a night report in this chat. Anything short of it (flirting, a kiss, talk about sex) goes on as normal. After a scene has ended, time together after it (talk in bed, getting dressed) goes on here with no tally line, until he starts sex again.";
// The voices heard in every reply, for his direct chats outside the Advisor and the household (a card marked to be
// heard everywhere): a diplomat's or a stranger's chat has them too.
export const everydayVoicesBlock = (raw, { leader = "" } = {}) => {
  const voices = normalizeBedroom(raw).voices.filter((voice) => voice.everywhere);
  if (!voices.length) return "";
  return [`[${leader ? `${leader}'s` : "His"} Voices, Heard Only by Him]`, voices.map(voiceLine).join("\n"), VOICE_RULES, ADULTS_ONLY].join("\n");
};
