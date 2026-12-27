/*! Open Historia — the scene screen's reading of a scene © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Could we create a tab where sex is done with a person without having to do it via advisor" (HazePURPLEx,
// 2026-12-14): the scene screen (GameUI/scene.jsx) is a view of the Advisor's own conversation while a scene is under
// way. Nothing is kept apart: a scene is the run of the chief Advisor's replies that are beats of one (each ends on its
// tracker or tally line, bedroom.js SCENE_TALLY / SCENE_TRACKER), what he picks is sent to the Advisor as his message,
// and "End scene" sends REPORT, whose night report the records file as they always have (AI/householdFiling.js). So a
// save, a load and an Undo keep the scene as they keep the conversation. Here: what the screen reads of a beat, which
// step of the night it is at, and what it shows of her from the records. Pure, and runs in bare node.
//
// The text it reads is the AI's, written by the player's own Bedroom rules; the game writes none of it.

import { normalizeBet } from "./sizeBets.js";
import { openerOf } from "./sceneOpeners.js";
import { MIRROR_FORMS } from "./mirrorsRecords.js";
import { NIGHT_PACES, closenessOf, howOf, paceOf, turnedDown } from "./nightSums.js";
import { practicesFor } from "./sceneLedger.js";
import { SCENE_TALLY, SCENE_TRACKER, THROAT, bandRule, bandsOf, finishesOf, isThroat, normalizeBedroom, stageRule, whereOf } from "./bedroom.js";
import { stageOf, tiersOf } from "./household.js";
import { easeText } from "./sceneEase.js";
import { beginsOf, chanceOn } from "./expectingRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const pct = (value) => Math.max(0, Math.min(100, Math.round(Number(value))));

// The steps of a night, as the screen's track shows them.
export const NIGHT_STEPS = Object.freeze(["mood", "close", "together", "peak", "after"]);
// How fast, as he sets it. What a beat was played with (how far it went, how fast, the position, where he finished: `how`) is kept on it, so everything the
// screen counts is folded from the beats alone (sceneNight.js), and the scene keeps the last of each (nightSums.js has the words).
export const PACES = NIGHT_PACES;

// "Him [######----] 60% | Her [########--] 80% | Heat 40%": each label and its percentage.
const BAR_PART = /([\p{L}][\p{L}\p{N}' .-]{0,38}?)\s*:?\s*(?:\[[^\]\n]{0,40}\]\s*)?(\d{1,3})\s*%/gu;
export const readBars = (line) => [...String(line ?? "").matchAll(BAR_PART)]
  .map((match) => ({ name: clean(match[1]).replace(/^[|•·,;-]+\s*/, ""), pct: pct(match[2]) }))
  .filter((bar) => bar.name);
// "[Her: 2 | Him: 1]": each name and its count.
export const readTally = (line) => {
  const inside = String(line ?? "").match(/\[([^\]\n]*\bHim:\s*\d+[^\]\n]*)\]/)?.[1] || "";
  return inside.split("|").map((part) => part.match(/^\s*([^:]+?)\s*:\s*(\d+)\s*$/)).filter(Boolean)
    .map((match) => ({ name: clean(match[1]), count: Math.max(0, Math.trunc(Number(match[2]))) }));
};
// A reply as the chat shows it: without a count line that counts nothing yet, where a line is that record and nothing else, every part of it a name and a
// nought. One with something in it stays: in a scene played in the chat it is where he sees the count. (What is saved, read and sent keeps both.)
const NO_COUNT = /^\s*\[\s*[^\][|:\n]+:\s*0+\s*(?:\|\s*[^\][|:\n]+:\s*0+\s*)*\]\s*$/;
export const withoutCountLines = (text) => {
  const lines = String(text ?? "").split("\n"), kept = lines.filter((line) => !(SCENE_TALLY.test(line) && NO_COUNT.test(line)));
  return kept.length === lines.length ? String(text ?? "") : kept.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
};

const CHOICE = /^\s*(?:\*\*)?(\d{1,2})[.)](?:\*\*)?\s+(.+?)\s*$/;
// "Her move: …", or with several women "Her move (Ava): …".
const HER_MOVE = /^\s*(?:\*\*)?Her move(?:\s*\(([^)\n]{1,40})\))?:?(?:\*\*)?\s*:?\s*(.+)$/i;
const RECORD_LINE = /^\s*\[[A-Z][A-Z ]+\]/;

// One beat of a scene, from the Advisor's reply. `bar`: the Bedroom's own bar's name (bedroom.js), read off the
// tracker line by it. { beat, text, bars, him, her, herName, own, tally, choices, herMove }; beat false when the reply
// is no beat of a scene.
export const readBeat = (reply, { bar = "" } = {}) => {
  const raw = String(reply ?? "");
  const trackerLine = raw.match(SCENE_TRACKER)?.[0] || "";
  const tallyLine = raw.match(SCENE_TALLY)?.[0] || "";
  const beat = Boolean(trackerLine || tallyLine);
  const bars = readBars(trackerLine);
  const tally = readTally(tallyLine);
  const isHim = (name) => fold(name) === "him";
  const isBar = (name) => Boolean(bar) && fold(name) === fold(bar);
  const herBar = bars.find((entry) => !isHim(entry.name) && !isBar(entry.name));
  const herTally = tally.find((entry) => !isHim(entry.name));
  const lines = raw.split("\n");
  const choices = [];
  let herMove = "";
  let herMoveBy = "";
  const kept = [];
  for (const line of lines) {
    if (line === trackerLine || (tallyLine && line.includes(tallyLine)) || RECORD_LINE.test(line)) continue;
    const move = line.match(HER_MOVE);
    if (move) { herMove = clean(move[2]).slice(0, 200); herMoveBy = clean(move[1]); continue; }
    kept.push(line);
  }
  // His choices: the numbered list at the end of the reply.
  while (kept.length && !clean(kept.at(-1))) kept.pop();
  const tail = [];
  while (kept.length && (CHOICE.test(kept.at(-1)) || (!clean(kept.at(-1)) && tail.length))) tail.unshift(kept.pop());
  for (const line of tail) {
    const match = line.match(CHOICE);
    if (match) choices.push(clean(match[2]).replace(/\*\*/g, "").slice(0, 240));
  }
  // A heading over the choices ("**Your move:**", "What do you do?") goes with them.
  if (choices.length && /^\s*(\*\*)?[^.!\n]{0,40}[:?](\*\*)?\s*$/.test(kept.at(-1) || "")) kept.pop();
  return {
    beat,
    text: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
    bars,
    him: bars.find((entry) => isHim(entry.name))?.pct ?? null,
    her: herBar?.pct ?? null,
    // Every woman in the scene, by the tracker's bars, or the tally's names where it has none ("[Mia: 0 | Ava: 0 |
    // Him: 0]"): a group scene shows each (the owner, 2026-12-14).
    women: (bars.some((entry) => !isHim(entry.name) && !isBar(entry.name))
      ? bars.filter((entry) => !isHim(entry.name) && !isBar(entry.name)).map((entry) => ({ name: entry.name, pct: entry.pct }))
      : tally.filter((entry) => !isHim(entry.name)).map((entry) => ({ name: entry.name, pct: null })))
      .filter((entry, at, all) => all.findIndex((other) => fold(other.name) === fold(entry.name)) === at),
    herName: herBar && fold(herBar.name) !== "her" ? herBar.name : herTally && fold(herTally.name) !== "her" ? herTally.name : "",
    own: bar ? bars.find((entry) => isBar(entry.name))?.pct ?? null : null,
    tally,
    choices: beat ? choices.slice(0, 8) : [],
    herMove: beat ? herMove : "",
    herMoveBy: beat ? herMoveBy : "",
  };
};

// Where a scene starts: a reply on the tally line with nothing counted ("[Her: 0 | Him: 0]", the Bedroom's way of
// opening one), a reply to SEX > or AUTO >, or the reply he opened the screen on himself (`from`). Where one ends:
// REPORT, his "finish the scene" or "end the scene", or the scene's summary. Between them every reply is a beat. A
// tracker alone starts nothing: "Fate" keeps it on every reply, a coffee or a walk too (the Oxford game, 2026-12-14).
const STARTS_SCENE = /^\s*(SEX|AUTO)\s*>/i;
const ENDS_SCENE = /^\s*REPORT\b|\b(finish|end|wrap up|close)\s+(this|the|that)\s+scene\b/i;
const SUMMARY = /\bscene summary\b/i;
const zeroTally = (text) => {
  const tally = readTally(String(text ?? "").match(SCENE_TALLY)?.[0] || "");
  return tally.length > 0 && tally.every((entry) => entry.count === 0);
};

// The scene under way in the chief Advisor's conversation, or null. { beats: [readBeat…], asked: [his messages
// between them], start: the first beat's id, reported, report } — `reported`: his last message ended the scene
// (REPORT, "finish the scene"), and `report` is the reply to it, the night's end.
export const sceneRun = (messages, { bar = "", from = "" } = {}) => {
  const all = list(messages).filter((message) => message && (message.role === "advisor" || message.role === "user"));
  const lastAdvisorAt = all.map((message) => message.role).lastIndexOf("advisor");
  if (lastAdvisorAt < 0) return null;
  const askedBefore = (at) => [...all.slice(0, at)].reverse().find((message) => message.role === "user");
  const reported = ENDS_SCENE.test(String(askedBefore(lastAdvisorAt)?.text ?? "")) || SUMMARY.test(String(all[lastAdvisorAt]?.text ?? ""));
  const lastBeatAt = reported ? all.slice(0, lastAdvisorAt).map((message) => message.role).lastIndexOf("advisor") : lastAdvisorAt;
  // Back from the newest beat to where the scene started: the earliest opening before an ending or a reply that is no
  // beat; none means no scene.
  let startAt = -1;
  for (let i = lastBeatAt; i >= 0; i -= 1) {
    const message = all[i];
    if (message.role === "user") {
      if (i < lastBeatAt && ENDS_SCENE.test(String(message.text ?? ""))) break;
      continue;
    }
    if (!readBeat(message.text, { bar }).beat || SUMMARY.test(String(message.text ?? ""))) break;
    // The earliest opening in the unbroken run: a scene's tally stays at nothing counted for several beats.
    if ((from && String(message.id ?? "") === from) || zeroTally(message.text) || STARTS_SCENE.test(String(askedBefore(i)?.text ?? ""))) startAt = i;
  }
  if (startAt < 0) return null;
  const beats = [];
  const asked = [];
  for (let i = startAt; i <= lastBeatAt; i += 1) {
    const message = all[i];
    if (message.role === "user") asked.push(clean(message.text));
    else beats.push({ ...readBeat(message.text, { bar }), id: String(message.id ?? "") });
  }
  return { beats, asked, start: beats[0].id || `beat-${startAt}`, reported, report: reported ? String(all[lastAdvisorAt]?.text ?? "") : "" };
};
// The newest reply, when it reads as a beat but no scene is open (a scene begun without its opening tally): the screen
// can be opened on it by hand (advisor.jsx "Open the scene screen"). Its id, or "".
export const beatWithoutScene = (messages, { bar = "" } = {}) => {
  const all = list(messages).filter((message) => message && (message.role === "advisor" || message.role === "user"));
  const last = all.at(-1);
  if (!last || last.role !== "advisor" || sceneRun(all, { bar })) return "";
  const read = readBeat(last.text, { bar });
  // Only once the night is warming up: a tracker kept on every reply (a coffee, a walk) offers nothing at its low ebb.
  const warm = (read.him ?? 0) >= 25 || (read.her ?? 0) >= 60;
  return read.beat && read.her !== null && read.choices.length && warm ? String(last.id ?? "") : "";
};

// Which step of the night a scene is at: mood (the opening beat), close (warming up), together, the peak (a bar at
// 90% or more, or one that has just dropped from there: she or he finished), after (the scene ended).
export const nightStep = (run) => {
  if (!run) return "mood";
  if (run.reported) return "after";
  const last = run.beats.at(-1);
  const before = run.beats.at(-2);
  const him = barOf(last, "him");
  // The hottest of the women: in a group scene any of them reaching the top is the peak.
  const herOf = (beat) => Math.max(barOf(beat, "her") ?? -1, ...list(beat?.women).map((woman) => woman.pct ?? -1));
  const her = herOf(last) < 0 ? null : herOf(last);
  if (Math.max(him ?? 0, her ?? 0) >= 90) return "peak";
  const dropped = (key) => (barOf(before, key) ?? 0) >= 85 && (barOf(last, key) ?? 100) <= (barOf(before, key) ?? 0) - 30;
  const womanDropped = list(before?.women).some((woman) => (woman.pct ?? 0) >= 85 && (list(last?.women).find((now) => fold(now.name) === fold(woman.name))?.pct ?? 100) <= woman.pct - 30);
  if (before && (dropped("him") || dropped("her") || womanDropped)) return "peak";
  if (run.beats.length === 1) return "mood";
  if (Math.max(him ?? 0, her ?? 0) < 35) return "close";
  return "together";
};
// A beat's bar: the tracker's, or, where a scene keeps its bars on the tally line ("[Her: 20 | Him: 30]"), the tally's.
export const barOf = (beat, key) => {
  if (!beat) return null;
  if (beat[key] !== null && beat[key] !== undefined) return beat[key];
  const tally = list(beat.tally);
  if (!tally.some((entry) => entry.count > 9)) return null;
  const entry = key === "him" ? tally.find((e) => fold(e.name) === "him") : tally.find((e) => fold(e.name) !== "him");
  return entry ? pct(entry.count) : null;
};

// What the screen sends for his pick: the move, with his pace and protection in brackets, said each time so that a reply never forgets them (the rest of what he
// has set is in the night's own line: sceneNight.js nightAhead).
export const sceneMessage = (move, { pace = "steady", protection = "" } = {}) => {
  const said = clean(move), fast = paceOf(pace) || "steady";
  if (!said) return "";
  const settings = [fast !== "steady" ? `pace: ${fast}` : "", protection ? `protection: ${protection}` : ""].filter(Boolean);
  return settings.length ? `${said} (${settings.join("; ")})` : said;
};
// His move without them, and the pace in them: a beat written again is asked for as it was, whatever the first answer made of it.
const SETTINGS = /\s*\((?:pace|protection):[^)]*\)\s*$/;
export const moveAlone = (asked) => clean(asked).replace(SETTINGS, "");
export const paceAsked = (asked) => paceOf(clean(asked).match(SETTINGS)?.[0].match(/\(pace: (\w+)/)?.[1]) || "steady";
// How many times he held back in this scene.
export const holdBacksIn = (run) => list(run?.asked).filter((text) => /^\s*hold back\b/i.test(text)).length;

// --- What the screen shows of her, from the records (runtime/household.js) ---------------------------------------
const sameName = (a, b) => Boolean(fold(a)) && (fold(a) === fold(b) || fold(a).split(" ")[0] === fold(b) || fold(b).split(" ")[0] === fold(a));
// Her name as the records keep it: the name the beat gives, matched on the records (a first name too).
export const herOnRecord = (household, name) => {
  const h = household && typeof household === "object" ? household : {};
  const names = [...list(h.lovers), ...list(h.brides), ...list(h.girlfriends), ...list(h.contacts), ...list(h.profiles)].map((record) => clean(record?.name)).filter(Boolean);
  return names.find((known) => sameName(known, name)) || clean(name);
};
// Her likes and limits, from her profile: two short texts.
export const herLikes = (household, name) => {
  const profile = list(household?.profiles).find((record) => sameName(record?.name, name));
  return { likes: clean(profile?.likes), limits: clean(profile?.limits) };
};
// Whether a position is one she likes ("liked"), one of her limits ("locked"), or not known yet ("").
export const positionMark = (household, name, position) => {
  const { likes, limits } = herLikes(household, name);
  const p = fold(position);
  if (!p) return "";
  if (fold(limits).includes(p)) return "locked";
  if (fold(likes).includes(p)) return "liked";
  return "";
};
// The chance she falls pregnant tonight, as the screen shows it: "none" (pregnant already), "unlikely" (protection
// used, or her records say she is on birth control), or "possible". The scene's own rules decide; this only says.
const ON_BIRTH_CONTROL = /\b(on the pill|the pill|contracepti\w*|birth control|coil|implant|iud|sterili[sz]ed|can'?t have children|infertile)\b/i;
// `date`: where he lets the game begin one itself (expectingRecords.js beginsOf), it is what the night can come to: her birth
// control as it has been set, and where she is in her month.
export const pregnancyChance = (household, name, { protection = "", date = "" } = {}) => {
  const h = household && typeof household === "object" ? household : {};
  if (list(h.pregnancies).some((record) => sameName(record?.mother, name))) return "none";
  if (protection === "used") return "unlikely";
  const begins = beginsOf(h.settings);
  const trying = list(h.forms).some((form) => form?.kind === "trying" && form.status === "trying" && sameName(form.name, name));
  if (date && (begins === "let" || (begins === "trying" && trying))) {
    return list(h.profiles).some((record) => record?.control === "yes" && sameName(record.name, name)) || !chanceOn(herOnRecord(h, name), date) ? "unlikely" : "possible";
  }
  const said = [...list(h.profiles), ...list(h.contacts), ...list(h.lovers)].filter((record) => sameName(record?.name, name))
    .map((record) => [record.notes, record.life, record.personality, record.status].map(clean).join(" ")).join(" ");
  return ON_BIRTH_CONTROL.test(said) ? "unlikely" : "possible";
};
// How likely someone finds out, for a woman with a partner of her own: "nothing" | "suspects" | "knows", with who it
// is; null when she has none (her lover's record, household.js PARTNER_KNOWS).
export const discretionOf = (household, name) => {
  const lover = list(household?.lovers).find((record) => sameName(record?.name, name));
  if (!lover || !clean(lover.cheatingOn)) return null;
  const knows = ["nothing", "suspects", "knows"].includes(lover.partnerKnows) ? lover.partnerKnows : "nothing";
  return { partner: clean(lover.cheatingOn), role: clean(lover.partnerRole), knows };
};
// The moments of their nights she remembers: the chronicle's entries about her, newest last (at most `most`).
export const herMoments = (household, name, most = 3) => list(household?.chronicle)
  // (Never what the game wrote of the family: expecting.js.)
  .filter((entry) => !entry?.own).filter((entry) => fold(entry?.text).startsWith(`${fold(name)}:`) || (fold(name) && fold(entry?.text).includes(fold(name))))
  .sort((a, b) => String(a?.date ?? "").localeCompare(String(b?.date ?? "")))
  .slice(-most)
  .map((entry) => ({ date: clean(entry.date), text: clean(entry.text).replace(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:\\s*`, "i"), "") }));

// The women of a scene, in the order they first appear, each with her newest bar (null when unknown): the screen's
// chips and bars in a group scene.
export const sceneWomen = (run) => {
  const women = [];
  for (const beat of list(run?.beats)) {
    for (const woman of list(beat.women)) {
      const at = women.findIndex((known) => fold(known.name) === fold(woman.name));
      if (at < 0) women.push({ name: woman.name, pct: woman.pct });
      else if (woman.pct !== null) women[at] = { ...women[at], pct: woman.pct };
    }
  }
  return women.filter((woman) => fold(woman.name) !== "her" || women.length === 1);
};

// --- The scene as its own session (world.scene) ------------------------------------------------------------------
// "Why can't you just start it when you ask, play the scene on the sex screen itself, and once done submit a summary
// to the Advisor?" (HazePURPLEx, 2026-12-14). A scene is kept on the world while it is played: who with, where, from
// when, and each beat as the scene's own AI task answered it (AI/gameplay.js playSceneBeat), in a fixed form, so the
// bars and buttons never depend on reading a reply. Nothing goes to the Advisor's chat until it ends: then one summary,
// and the night's records filed as a reply's are (AI/gameplay.js endScene). A save keeps it mid-way; texts wait.

// Retain completed beats until the scene ends. Provider context is independently bounded by sceneTranscript.
export const SCENE_MOST_BEATS = 80; // legacy history-window constant, not a record limit
// Whether anything passed between them in a scene, so there is a night to file: never from talk alone.
export const sceneHappened = (scene) => list(scene?.beats).some((beat) => list(beat.acts).length > 0 || list(beat.came).length > 0);
// Whether one of several had a part in it: not one the beats have only watching, resting or stopped. Always so of the
// only one, and of a scene from before the beats said it.
export const tookPart = (scene, name) => {
  const hers = list(scene?.beats).filter((beat) => list(beat.acts).length || list(beat.came).length).map((beat) => list(beat.women).find((woman) => fold(woman.name) === fold(name)));
  return list(scene?.with).length < 2 || !hers.length || hers.some((woman) => !woman?.part || !["watching", "out"].includes(woman.part)) || list(scene?.beats).some((beat) => list(beat.came).some((who) => fold(who) === fold(name)));
};
// The scene before its last beat: taken back, or to have that beat written again.
// (With the settings the beat before it was played with.)
export const withoutLastBeat = (scene) => { const s = normalizeScene(scene); return s ? { ...s, ...settingsAfter(s.beats.at(-2)?.how), beats: s.beats.slice(0, -1) } : null; };
// His bar's most in the beat after he finished: his break.
export const AFTER_FINISH_MOST = 20;
export const SCENE_TEXT_MOST = 6000;
const intOrNull = (value) => ((typeof value === "number" || (typeof value === "string" && value.trim() !== "")) && Number.isFinite(Number(value)) ? pct(value) : null);
// What a beat was for each of several women, as its answer says (sceneBars.js, sceneDrive.js groupTurn): he is inside her,
// he is with her another way, she is with another of them, she watches or rests, or she has stopped for tonight.
export const PARTS = Object.freeze(["inside", "with", "other", "watching", "out"]);
const partOf = (value) => (PARTS.includes(clean(value).toLowerCase()) ? clean(value).toLowerCase() : "");
const normalizeWomen = (raw) => list(raw).map((woman) => (typeof woman === "string" ? { name: clean(woman), pct: null } : { name: clean(woman?.name).slice(0, 80), pct: intOrNull(woman?.pct ?? woman?.bar), ...(partOf(woman?.part) ? { part: partOf(woman.part) } : {}) }))
  .filter((woman) => woman.name)
  .filter((woman, at, all) => all.findIndex((other) => fold(other.name) === fold(woman.name)) === at)
  .slice(0, 8);
// A beat's text without the bar lines a scenario's tracker adds to every beat ("Him [######----] 60% | Her …", a tally
// "[Her: 2 | Him: 1]"): the screen draws the bars itself, and Fate London's showed twice, in the text and above it
// (HazePURPLEx, 2026-12-15).
// A line of bars and nothing else: each a name, a drawn bar or a colon, and a percentage.
const BAR_ONLY = /^\s*(?:\**\s*[|•·,;-]?\s*[\p{L}][\p{L}\p{N}' .-]{0,38}?\s*:?\s*(?:\[[^\]\n]{0,40}\]\s*)?\d{1,3}\s*%\s*\**\s*)+$/u;
// A model's own tool-call markup written into the story ("<｜DSML｜calls> <｜DSML｜invoke name="him" ...>", DeepSeek,
// HazePURPLEx's screenshot, 2026-12-15): everything from its first tag on is cut, as it is no part of the beat.
const TOOL_MARKUP = /<\s*[|｜]\s*(?:DSML|tool[ _▁]?calls?|function[ _▁]?calls?)\b[\s\S]*$/i;
export const withoutBarLines = (text) => String(text ?? "").replace(TOOL_MARKUP, "").split("\n")
  .filter((line) => !SCENE_TALLY.test(line) && !BAR_ONLY.test(line))
  .join("\n").replace(/\n{3,}/g, "\n\n").trim();
export const VOICES_MOST = 2;
const normalizeVoices = (raw) => list(raw).map((voice) => ({ by: clean(voice?.by).slice(0, 60), text: clean(voice?.text).slice(0, 160) })).filter((voice) => voice.by && voice.text).slice(0, VOICES_MOST);
const normalizeSessionBeat = (raw) => ({
  asked: clean(raw?.asked).slice(0, 600),
  text: withoutBarLines(raw?.text).slice(0, SCENE_TEXT_MOST),
  him: intOrNull(raw?.him),
  women: normalizeWomen(raw?.women),
  own: intOrNull(raw?.own),
  // What he had set for it, and where he finished in it (nightSums.js howOf).
  ...(howOf(raw?.how) ? { how: howOf(raw.how) } : {}),
  // The voices' two short lines over it, and whose each is (the Bedroom's voices, by name).
  ...(normalizeVoices(raw?.voices).length ? { voices: normalizeVoices(raw.voices) } : {}),
  // How much of his length is inside her right now, 0 to 100 (sceneBars.js), where the beat said.
  ...(intOrNull(raw?.depth) !== null ? { depth: Math.max(0, Math.min(100, intOrNull(raw.depth))) } : {}),
  herMove: clean(raw?.herMove).slice(0, 200),
  herMoveBy: clean(raw?.herMoveBy).slice(0, 80),
  choices: list(raw?.choices).map((choice) => clean(choice).slice(0, 240)).filter(Boolean).slice(0, 6),
  // What happened in it, counted as it is played (the owner, 2026-12-14: the night is counted live, not remembered at
  // the end): the Bedroom's practices done in this beat, and who peaked in it ("Him" or her name).
  acts: list(raw?.acts).map((act) => clean(act).slice(0, 60)).filter(Boolean).slice(0, 6),
  came: list(raw?.came).map((name) => clean(name).slice(0, 80)).filter(Boolean).slice(0, 8),
  liked: clean(raw?.liked).slice(0, 60),
  // What was settled in it for his ledgers, and the thing of hers it was told it might bring up (sceneLedger.js).
  ...(list(raw?.kept).some((line) => clean(line)) ? { kept: list(raw.kept).map((line) => clean(line).slice(0, 300)).filter(Boolean).slice(0, 4) } : {}),
  ...(clean(raw?.detail) ? { detail: clean(raw.detail).slice(0, 60) } : {}),
  // What his size did in it (sizeImpact.js impactOf), so no beat does it again.
  // A step of a bet about his size (sizeBets.js).
  ...(normalizeBet(raw?.bet) ? { bet: normalizeBet(raw.bet) } : {}),
  ...(clean(raw?.impact) ? { impact: clean(raw.impact).slice(0, 30) } : {}),
  // What his powers with a setting were set to as it was written (character.js powersNow), so a change shows in the next.
  ...(list(raw?.powers).length ? { powers: list(raw.powers).map((line) => clean(line).slice(0, 140)).filter(Boolean).slice(0, 20) } : {}),
  // Her turn in it, as the game decided it before it was written (sceneDrive.js partnerTurn): the drive is folded from
  // these, so taking the beat back or writing it again takes or repeats exactly its effects.
  ...(raw?.turn && typeof raw.turn === "object" && clean(raw.turn.response) ? { turn: {
    kind: clean(raw.turn.kind).slice(0, 20), response: clean(raw.turn.response).slice(0, 20), reason: clean(raw.turn.reason).slice(0, 200),
    action: clean(raw.turn.action).slice(0, 200), sexual: raw.turn.sexual !== false, initiative: raw.turn.initiative === true, ...(raw.turn.group === true ? { group: true } : {}),
    ...(clean(raw.turn.plan) ? { plan: clean(raw.turn.plan).slice(0, 80) } : {}), beat: Math.max(0, Math.trunc(Number(raw.turn.beat) || 0)),
  } } : {}),
});
// A scene as kept on the world, or null for none (or one ended).
export const normalizeScene = (raw) => {
  if (!raw || typeof raw !== "object" || raw.ended) return null;
  const women = normalizeWomen(raw.with);
  if (!women.length) return null;
  return {
    id: clean(raw.id).slice(0, 60) || `scene-${clean(raw.started) || "now"}`,
    with: women.map((woman) => woman.name),
    place: clean(raw.place).slice(0, 160),
    // Of them, those nobody knew before he typed them in for it (sceneDrive.js withoutTypedIn).
    ...(list(raw.fresh).length ? { fresh: women.map((woman) => woman.name).filter((name) => list(raw.fresh).includes(name)) } : {}),
    started: clean(raw.started).slice(0, 10),
    before: String(raw.before ?? "").trim().slice(0, SCENE_TEXT_MOST),
    // Set on the screen and kept with the scene, so leaving it and coming back changes neither.
    closeness: closenessOf(raw.closeness) || "tease",
    pace: paceOf(raw.pace) || "steady",
    position: clean(raw.position).slice(0, 60),
    protection: ["used", "none"].includes(raw.protection) ? raw.protection : "",
    // The plan of his Week Planner it was started from (schedule.js, by id), done when the scene is.
    ...(clean(raw.plan) ? { plan: clean(raw.plan).slice(0, 60) } : {}),
    // How he chose for it to begin (sceneOpeners.js).
    ...(openerOf(raw.opener) ? { opener: raw.opener } : {}),
    // Which of his lives he is tonight (lust.js): it goes on the night as it is filed, and no AI is told.
    ...(MIRROR_FORMS.includes(raw.form) ? { form: raw.form } : {}),
    beats: list(raw.beats).map(normalizeSessionBeat).filter((beat) => beat.text),
  };
};
// A delayed response is valid only for the exact persisted session it read.
export const sceneSnapshotMatches = (expected, current) => {
  const before = normalizeScene(expected), after = normalizeScene(current);
  return Boolean(before && after && JSON.stringify(before) === JSON.stringify(after));
};
// A new scene: with whom (names), where, on what day, and the story just before it (the Advisor's last reply).
export const newScene = ({ with: women = [], place = "", date = "", before = "", plan = "", opener = "", form = "", fresh = [] } = {}) => normalizeScene({
  id: `scene-${date || "now"}-${Math.random().toString(36).slice(2, 8)}`,
  with: list(women).map((name) => ({ name })), place, started: date, before, plan, opener, form, fresh, beats: [],
});
// The names in "SEX > Joanne and Clemency, at the cottage": the women, and the place after "at"/"in" when given.
export const readSceneAsk = (text) => {
  const asked = String(text ?? "").match(/^\s*SEX\s*>\s*(.+)$/i)?.[1];
  if (!asked) return null;
  const [who, place = ""] = asked.split(/\s*(?:,\s*)?\b(?:at|in)\b\s+/i);
  const names = who.split(/\s*(?:,|&|\band\b)\s*/i).map(clean).filter(Boolean);
  return names.length ? { with: names, place: clean(place) } : null;
};
// A beat from the scene task's answer (AI/gameplaySchemas.js SCENE_BEAT_SCHEMA): each woman by the scene's names,
// his own bar only when he keeps one. `asked`: his move it answers.
// Where he finishes, as the screen's own button sends it ("Finish: Inside her (pace: slow)"): the practice's name, or "". That exact form and no other.
export const finishAsked = (asked) => clean(moveAlone(asked).match(/^Finish: (.+)$/)?.[1]);
// Who reached their peak, as an answer names them: her by her name (or "her", with one of them there), and anybody who isn't one of the women is him, whatever he is called
// in it ("Zed", "you"): his finish was counted for a stranger and not for him (HazePURPLEx, 2026-12-24: "when you cum, it doesnt seem to update stats correctly").
const cameIn = (payload, names) => [...new Set(list(payload?.came).map(clean).filter(Boolean).flatMap((who) => names.find((name) => sameName(name, who)) || (["her", "she"].includes(fold(who)) ? (names.length === 1 ? names[0] : []) : fold(who) === "both" && names.length === 1 ? ["Him", names[0]] : "Him")))];
export const beatFromAnswer = (scene, payload, { asked = "", bar = "", powers = [], detail = "", impact = "", warm = null, bet = null, turn = null, how = null, household = null } = {}) => {
  const names = list(scene?.with);
  const given = list(payload?.women);
  const before = normalizeScene(scene)?.beats.at(-1);
  const stoppedAlready = new Set(list(normalizeScene(scene)?.beats).flatMap((beat) => list(beat.women).filter((woman) => woman.part === "out").map((woman) => fold(woman.name))));
  // The model may leave the women's list out (the Oxford game, 2026-12-14: her bar stayed empty): "her" is the first's.
  const women = names.map((name, at) => {
    const found = given.find((woman) => sameName(woman?.name, name));
    const bar = intOrNull(found?.bar ?? found?.pct);
    const now = bar ?? (at === 0 ? intOrNull(payload?.her) : null);
    // One of several who has stopped for tonight stays stopped, her bar where it was, whatever the answer says of her.
    if (names.length > 1 && stoppedAlready.has(fold(name))) return { name, pct: list(before?.women).find((woman) => fold(woman.name) === fold(name))?.pct ?? now, part: "out" };
    // `warm`: where their texts had her already, at its start (dirtyTexts.js).
    return { name, pct: warm?.[name] ? Math.max(now ?? 0, warm[name]) : now, ...(names.length > 1 && partOf(found?.part) ? { part: partOf(found.part) } : {}) };
  });
  const by = clean(payload?.herMoveBy);
  // He pressed where he finishes, and she went along: he has, there, whether or not the answer remembered to say so.
  const finish = turn && turn.sexual === false ? "" : finishAsked(asked);
  // The beat after he finished is his break: his bar starts again from near the bottom, whatever the model said.
  const afterHis = list(normalizeScene(scene)?.beats.at(-1)?.came).includes("Him");
  const positions = practicesFor(normalizeBedroom(household?.bedroom), names.length).filter((practice) => !practice.finish), named = (act) => positions.find((practice) => fold(practice.name) === fold(act))?.name;
  const wasIn = normalizeScene(scene)?.position || "", picked = Boolean(how?.position) && fold(how.position) !== fold(wasIn);
  // Where his own words, or hers, have taken them to another of the Bedroom's, his setting goes with them: never away from the one he has just picked.
  const went = !picked && !list(payload?.acts).some((act) => how?.position && fold(act) === fold(how.position)) && list(payload?.acts).map(named).filter(Boolean).at(-1);
  const said = normalizeBedroom(household?.bedroom).voices;
  const beat = normalizeSessionBeat({
    asked,
    text: payload?.text,
    him: finish ? 100 : afterHis && Number.isFinite(Number(payload?.him)) ? Math.min(Number(payload.him), AFTER_FINISH_MOST) : payload?.him,
    women,
    own: bar ? payload?.own : null,
    depth: payload?.depth,
    herMove: payload?.herMove,
    herMoveBy: names.find((name) => sameName(name, by)) || (names.length === 1 ? names[0] : by),
    choices: payload?.choices,
    // Where she chose no sexual contact in this beat (a stop, a pause, a no, time together), nothing is counted from it,
    // whatever the reply says: the game's decision stands over the model's words.
    acts: turn && turn.sexual === false ? [] : finish ? [finish, ...list(payload?.acts).filter((act) => fold(act) !== fold(finish))] : payload?.acts,
    turn,
    came: turn && turn.sexual === false ? [] : [...new Set([...cameIn(payload, names), ...(finish ? ["Him"] : [])])]
      .filter((who) => women.find((woman) => woman.name === who)?.part !== "out"),
    liked: payload?.liked,
    kept: payload?.kept,
    // (Her answer to a bet is hers: taken only where she took it.)
    bet: bet?.step === "offer" ? { ...bet, yes: payload?.betTaken === true } : bet,
    detail,
    impact,
    powers,
    // (Only a voice the Bedroom has, by its name.)
    voices: list(payload?.voices).map((line) => ({ by: said.find((voice) => fold(voice.name) === fold(line?.by))?.name, text: line?.text })),
  });
  return how ? { ...beat, how: howOf({ ...how, position: (turn?.sexual !== false && went) || how.position }) || undefined } : beat;
};
// What was done in a beat, for the log, the bests and her page: by the beat's own `how` once it is settled (sceneNight.js withNight), never by which of the
// Bedroom's practices the answer remembered to name. The position it was in, at Tease as at any other closeness, and in a beat he finishes in, where he did.
// (A night could read "Sex: 0 · Cum inside: 1".) What is none of the Bedroom's (a dance) stays as the answer has it; a beat with no `how`, or no contact, as it was.
export const withActsPlayed = (beat, household) => {
  if (!beat?.how || beat.turn?.sexual === false) return beat;
  const practices = practicesFor(normalizeBedroom(household?.bedroom), list(beat.women).length || 1), find = (act) => practices.find((practice) => fold(practice.name) === fold(act));
  const { where, position } = beat.how, finishes = practices.filter((practice) => practice.finish);
  // (Elsewhere is no one place: only what was named.)
  // (The one he pressed first: of two that go to the same place, the answer names neither or the wrong one.)
  const pressed = finishes.find((practice) => fold(practice.name) === fold(finishAsked(beat.asked)) && whereOf(practice) === where);
  const done = list(beat.came).includes("Him") && where ? pressed || list(beat.acts).map(find).find((practice) => practice?.finish && whereOf(practice) === where) || (where !== "elsewhere" && finishes.find((practice) => whereOf(practice) === where)) : null;
  return { ...beat, acts: [find(position)?.name, done?.name, ...list(beat.acts).filter((act) => !find(act))].filter(Boolean) };
};
// The scene with one more beat, and its settings as that beat left them.
export const withSceneBeat = (scene, beat) => {
  const s = normalizeScene(scene), next = s && normalizeSessionBeat(beat);
  return s ? { ...s, ...settingsAfter(next.how), beats: [...s.beats, next] } : null;
};
const settingsAfter = (how) => (how ? { ...(how.closeness ? { closeness: how.closeness } : {}), ...(how.pace ? { pace: how.pace } : {}), position: how.position || "" } : {});
// The scene as the screen reads it: the same shape as a run of the Advisor's beats (sceneRun), so the screen, the
// track and the women's bars read either.
export const runOfScene = (scene) => {
  const s = normalizeScene(scene);
  if (!s) return null;
  const beats = s.beats.map((beat, at) => ({
    beat: true, text: beat.text, bars: [], tally: [], id: `${s.id}-${at}`,
    him: beat.him, her: beat.women[0]?.pct ?? null, herName: s.with[0], own: beat.own, depth: beat.depth ?? null,
    women: beat.women.length ? beat.women : s.with.map((name) => ({ name, pct: null })),
    choices: beat.choices, herMove: beat.herMove, herMoveBy: beat.herMoveBy, voices: beat.voices || [], ...(beat.how ? { how: beat.how } : {}),
  }));
  const counted = sceneCounts(s);
  // Tonight's tally (each woman and him, by who peaked) on the last beat, as the screen's Tonight chips read it.
  if (beats.length) beats[beats.length - 1].tally = [...s.with.map((name) => ({ name, count: counted.came[name] || 0 })), { name: "Him", count: counted.came.Him || 0 }];
  return { beats, asked: s.beats.map((beat) => beat.asked).filter(Boolean), agreed: s.beats.filter((beat) => !turnedDown(beat)).map((beat) => beat.asked).filter(Boolean), start: s.id, reported: false, report: "", with: s.with, place: s.place, waiting: !beats.length, kept: s.beats.flatMap((beat) => beat.kept || []), bets: s.beats.map((beat) => beat.bet).filter(Boolean), closeness: s.closeness, pace: s.pace, position: s.position, protection: s.protection, happened: sceneHappened(s), acts: counted.acts, liked: s.beats.at(-1)?.liked || "" };
};
// The night so far, counted from its beats: each act by name with how often, and how often each of them peaked. A
// position or act carried on beat after beat was done once that night; only one that is a peak's own (every beat that
// names it has someone peaking in it) counts each time ("if you click cowgirl it says you did it 8 times, it should
// only go up for" the finishes, HazePURPLEx, 2026-12-15).
// `finishes`: the Bedroom's names for where he finishes (bedroom.js finishesOf): each counts every beat that names it.
export const sceneCounts = (scene, { finishes = [] } = {}) => {
  const acts = new Map();
  const came = {};
  const finish = new Set(list(finishes).map(fold).filter(Boolean));
  for (const beat of list(scene?.beats)) {
    const peaked = list(beat.came).length > 0;
    for (const act of new Set(list(beat.acts).map(clean).filter(Boolean))) {
      const key = fold(act);
      if (!key) continue;
      const had = acts.get(key) || { name: act, peaks: 0, alone: false, times: 0 };
      acts.set(key, { ...had, peaks: had.peaks + (peaked ? 1 : 0), alone: had.alone || !peaked, times: had.times + 1 });
    }
    for (const who of list(beat.came)) came[who] = (came[who] || 0) + 1;
  }
  return { acts: [...acts.entries()].map(([key, { name, peaks, alone, times }]) => ({ name, count: finish.has(key) ? times : alone ? 1 : peaks })), came };
};
// How many times tonight he finished down her throat (bedroom.js isThroat): hers alone, by who he was with.
export const throatTonight = (scene, household, name) => {
  const s = normalizeScene(scene), named = new Set(practicesFor(normalizeBedroom(household?.bedroom), list(s?.with).length || 1).filter(isThroat).map((practice) => fold(practice.name)));
  return list(s?.beats).filter((beat) => list(beat.acts).some((act) => named.has(fold(act))) && fold(beat.how?.whom || s.with[0]) === fold(name)).length;
};
// How many times he has finished tonight.
export const hisFinishes = (scene) => list(scene?.beats).filter((beat) => list(beat.came).includes("Him")).length;
// How many times he can finish in a night before he has nothing left, at his stamina stage, by the Bedroom's stages ("Virgin Phase 0 x3": household.js tiersOf),
// or null for no limit. (`over` ended the night there, until 24 December 2026: it goes on now, for as long as they like, and he ends it.)
export const nightLimit = (scene, household) => ({ most: stageOf(household).most ?? null, done: hisFinishes(scene), over: false });
// The night under the Bedroom's labels (bedroom.js summaryLabelsOf): each practice's count added to its label's, in the
// labels' order, every label shown (0 where nothing of it was done); practices with no label are left out. [] where the
// Bedroom names no labels. [{ label, count }]
export const nightByLabel = (scene, household) => {
  const bedroom = normalizeBedroom((household && typeof household === "object" ? household : {}).bedroom);
  const labels = bedroom.labels.split(/,(?![^(]*\))/).map(clean).filter(Boolean);
  if (!labels.length) return [];
  const practices = practicesFor(bedroom, list(scene?.with).length);
  const finishes = practices.filter((practice) => practice.finish).map((practice) => practice.name);
  // A finish counts each time; what was done counts once a night, however many positions it went through ("Sex 1" for
  // Missionary, Doggy and Cowgirl: HazePURPLEx, 2026-12-15, "yes fix it").
  const totals = new Map(labels.map((label) => [fold(label), 0]));
  const done = new Set();
  const counted = sceneCounts(normalizeScene(scene), { finishes }).acts;
  for (const act of counted) {
    const practice = practices.find((entry) => fold(entry.name) === fold(act.name));
    const key = fold(practice?.label || "");
    if (!totals.has(key) || !(act.count > 0)) continue;
    if (practice.finish) totals.set(key, totals.get(key) + act.count);
    else if (!done.has(key)) { done.add(key); totals.set(key, totals.get(key) + 1); }
  }
  // Finishing inside her is sex, whatever position was or wasn't picked for it: under the label of the Bedroom's first position (as herSpot.js spotPositions has
  // it), or its Anal where that is what it was and nothing else of theirs is counted.
  const sex = fold(practices.find((practice) => !practice.finish && !(practice.women > 1) && practice.label)?.label), anal = fold(practices.find((practice) => !practice.finish && fold(practice.name) === "anal")?.label);
  const finished = (where) => practices.some((practice) => practice.finish && whereOf(practice) === where && counted.some((act) => act.count > 0 && fold(act.name) === fold(practice.name)));
  if (finished("inside") && totals.get(sex) === 0) totals.set(sex, 1);
  if (finished("anal") && !totals.get(sex) && !totals.get(anal)) { const key = totals.has(anal) ? anal : sex; if (totals.has(key)) totals.set(key, 1); }
  return labels.map((label) => ({ label, count: totals.get(fold(label)) || 0 }));
};

// Which of the Bedroom's marked paragraphs and band and stage lines a beat needs (bedroom.js bedroomForBeat): { now,
// others }. A woman with no band yet keeps every band's line, so the rules can still place her.
const EARLY_BEATS = 4;
export const CLOSE_FROM = 70;
export const momentOfBeat = (scene, household, { ending = false } = {}) => {
  const s = normalizeScene(scene);
  const h = household && typeof household === "object" ? household : {};
  const last = s?.beats.at(-1);
  const bands = list(s?.with).map((name) => clean(list(h.profiles).find((record) => sameName(record?.name, name))?.band));
  const tier = stageOf(h).tier;
  return {
    now: [
      s && s.beats.length < EARLY_BEATS && "EARLY",
      s && s.with.some((name) => !nightsHad(h, name)) && "FIRST NIGHT",
      Math.max(last?.him ?? 0, ...list(last?.women).map((woman) => woman.pct ?? 0)) >= CLOSE_FROM && "CLOSE",
      s && s.with.length > 1 && "GROUP",
      ending && "ENDING",
    ].filter(Boolean),
    others: [
      ...(bands.every(Boolean) ? bandsOf(h.bedroom).filter((band) => !bands.some((hers) => fold(hers) === fold(band))) : []),
      ...(tier ? tiersOf(h.settings).map((entry) => entry.name).filter((name) => fold(name) !== fold(tier)) : []),
    ],
  };
};
// How many nights she has had with him, by the log.
const nightsHad = (household, name) => Number(list(household?.log?.rows).find((row) => sameName(row?.name, name))?.times) || 0;
// What every beat is told of tonight (AI/gameplay.js sceneVariables): his stamina stage and what the Bedroom's rules say
// of it, how many times he has finished of the most he can, his break after one, each woman's band and how attractive he
// finds her with what each does, and where he can finish ("the sex weakness doesn't seem to fully work", "partner bands
// do not seem to impact at all", HazePURPLEx, 2026-12-15). Plain lines; "" for nothing.
const attractionEffect = (score) => (score >= 9 ? "he finds her stunning, and holding back is much harder"
  : score >= 7 ? "he finds her attractive, and holding back is harder" : "");
export const sceneTonight = (scene, household) => {
  const s = normalizeScene(scene);
  if (!s) return "";
  const h = household && typeof household === "object" ? household : {};
  const bedroom = normalizeBedroom(h.bedroom);
  const stage = stageOf(h);
  const lines = [];
  if (stage.tier) {
    const unit = { nights: "night", scenes: "played scene", times: "time" }[stage.by] || "time";
    const rule = stageRule(bedroom, stage.tier);
    lines.push(`His stamina stage: ${stage.tier} (${stage.count} ${unit}${stage.count === 1 ? "" : "s"} so far).${rule ? ` The Bedroom's rules for it: ${rule}` : ""}`);
  }
  const limit = nightLimit(s, h);
  if (limit.done) lines.push(`Tonight he has finished ${limit.done === 1 ? "once" : `${limit.done} times`}${limit.most !== null && limit.done >= limit.most ? " and has nothing left to give, though he can go on" : ""}.`);
  if (list(s.beats.at(-1)?.came).includes("Him")) lines.push("He has just finished: this beat is his break. She stays with him, and going again is among his choices.");
  for (const name of s.with) {
    const profile = list(h.profiles).find((record) => sameName(record?.name, name));
    const band = clean(profile?.band);
    const score = Number(profile?.attraction);
    const nights = nightsHad(h, name);
    const parts = [
      band ? `band ${band}${bandRule(bedroom, band) ? ` (${bandRule(bedroom, band)})` : ""}. It decides, in this beat too, how sure of herself she is, who leads, the pace she needs and what surprises her; how she shows it is her own, never how another woman in that band would` : "",
      nights ? `${nights} night${nights === 1 ? "" : "s"} with him so far, so she is past what the first was like by that much: what she knows of him, asks for and no longer needs to be shown` : "her first night with him",
      score >= 1 ? `attraction ${score}/10${attractionEffect(score) ? `: ${attractionEffect(score)}` : ""}` : "",
    ].filter(Boolean);
    if (parts.length) lines.push(`${name}: ${parts.join("; ")}.`);
    // (His size is the Bedroom's His body, in his words: with none written, there is nothing for her to be used to.)
    if (bedroom.body) lines.push(easeText(name, profile));
  }
  const finishes = finishesOf(bedroom).map((practice) => practice.name);
  if (finishes.length) lines.push(`Where he can finish, by the Bedroom's names: ${finishes.join(", ")}. He finishes only where his move says so; she may ask for one or refuse one. In that beat, put where in acts and "Him" in came.`);
  return lines.join("\n");
};

// The night's report, from what was counted (household.js reads it as it reads the Advisor's): the date and place,
// then for each woman her line (what she is to him, her partner if she has one, a first night), her acts, her peaks and
// the chronicle's sentence. "" for a scene with no beat.
export const sceneNightReport = (scene, household, { date = "", place = "", chronicle = "", partnerOf = () => null } = {}) => {
  const s = normalizeScene(scene);
  // (No night where nothing happened: one opening beat and an end was filed as a night with her and counted.)
  if (!s?.beats.length || !sceneHappened(s)) return "";
  const h = household && typeof household === "object" ? household : {};
  // Each act under the log's column its practice says it is counted in ("On her tongue" in "cum swallow"), those sharing a
  // column added together.
  const practices = practicesFor(normalizeBedroom(h.bedroom), s.with.length);
  const { came, acts: counted } = sceneCounts(s, { finishes: practices.filter((practice) => practice.finish).map((practice) => practice.name) });
  const columns = new Map();
  for (const act of counted) {
    const practice = practices.find((entry) => fold(entry.name) === fold(act.name));
    const label = practice?.counts || practice?.name || act.name;
    columns.set(fold(label), { name: columns.get(fold(label))?.name || label, count: (columns.get(fold(label))?.count || 0) + act.count });
  }
  // With the Bedroom's night labels, the log counts the night under them ("Sex 3, Oral (him) 1", every label, 0 where
  // none), so its columns are the labels (HazePURPLEx, 2026-12-15: "I thought we said the log defaults were gonna be
  // those"); a practice with no label keeps its own column, as agreed.
  const labelled = nightByLabel(s, h);
  const acts = labelled.length
    ? [...labelled.map((entry) => ({ name: entry.label, count: entry.count })),
      ...[...columns.values()].filter((column) => !practices.some((practice) => fold(practice.counts || practice.name) === fold(column.name) && practice.label))]
    : [...columns.values()];
  // (No place given: nothing is said of one. "Where the story was" became how they met on her page.)
  const lines = [`[NIGHT REPORT] ${[date || s.started, place || s.place].filter(Boolean).join(" | ")}`];
  // (Of several, one who only watched or stopped before anything passed had no such night.)
  for (const name of s.with.filter((who) => tookPart(s, who))) {
    const bride = list(h.brides).some((record) => sameName(record?.name, name));
    const girlfriend = list(h.girlfriends).some((record) => sameName(record?.name, name));
    const lover = list(h.lovers).find((record) => sameName(record?.name, name));
    const before = list(h.log?.rows).some((row) => sameName(row?.name, name)) || Boolean(lover?.firstNight);
    // (With no affair on record yet, whoever her card says she is with: it was filed as single. `partnerOf`: onBoard.js partnerOnCard.)
    const with_ = lover || bride || girlfriend ? lover : partnerOf(name);
    const partner = clean(with_?.cheatingOn);
    const role = clean(with_?.partnerRole).split(",")[0];
    lines.push(`${name}: ${bride ? "wife" : girlfriend ? "girlfriend" : "lover"} | ${partner ? `cheating on ${partner}${role ? `, ${role}` : ""}` : "single"}${before ? "" : " | first night"}`);
    // The acts are the night's: with several women each is filed with all of them, as the Advisor's report does. Her own
    // peaks are hers alone, in her log's "orgasm" column (HazePURPLEx's own column, 2026-12-15), and so is him down her throat.
    const throat = throatTonight(s, h, name);
    const hers = [...acts.filter((act) => fold(act.name) !== THROAT).map((act) => `${act.name} ${act.count}`), ...(came[name] ? [`orgasm ${came[name]}`] : []), ...(throat ? [`${THROAT} ${throat}`] : [])];
    if (hers.length) lines.push(`Acts: ${hers.join(", ")}`);
    if (chronicle) lines.push(`Chronicle: ${chronicle}`);
  }
  return lines.join("\n");
};
// The evening that led to the scene, for its prompt: the last few exchanges of the Advisor's chat, his words and the
// story's, oldest first (`most` messages, `chars` at most).
export const sceneBuildUp = (messages, { most = 6, chars = 6000, him = "He" } = {}) => {
  const shown = list(messages).filter((message) => message && (message.role === "user" || message.role === "advisor") && clean(message.text) && !message.scene).slice(-most);
  const text = shown.map((message) => (message.role === "user" ? `${him}: ${clean(message.text)}` : String(message.text).trim())).join("\n\n");
  return text.length > chars ? `…${text.slice(-chars)}` : text;
};
// His message asking for sex there and then, the whole of it ("sex", "let's have sex", "sleep with Clem", "take her to
// bed", "SEX > Joanne"): who with (names he gave, else []) and where. null for anything else, so ordinary talk of sex
// ("sex education", "she asked about sex") is never one.
const LEAD = String.raw`^\s*(?:(?:ok(?:ay)?|right|then|yes|yeah)[,.!]?\s+)?(?:let'?s\s+|i\s+(?:want\s+to|wanna)\s+|we\s+)?`;
const TAIL = String.raw`\s*[.!]*\s*$`;
const ASKS = [
  new RegExp(String.raw`${LEAD}(?:have\s+)?sex(?:\s+with\s+(.+?))?(?:\s+(?:now|tonight|again))?${TAIL}`, "i"),
  new RegExp(String.raw`${LEAD}(?:sleep\s+with|make\s+love\s+to|fuck|shag)\s+(.+?)${TAIL}`, "i"),
  new RegExp(String.raw`${LEAD}make\s+love(?:\s+(?:now|tonight|again))?${TAIL}`, "i"),
  // Alone, "fuck" is an oath: only "let's fuck", "I want to shag" and the like ask for it.
  new RegExp(String.raw`^\s*(?:(?:ok(?:ay)?|right|then|yes|yeah)[,.!]?\s+)?(?:let'?s|i\s+(?:want\s+to|wanna)|we)\s+(?:fuck|shag)(?:\s+(?:now|tonight|again))?${TAIL}`, "i"),
  new RegExp(String.raw`${LEAD}take\s+(.+?)\s+to\s+bed${TAIL}`, "i"),
];
// (Words that only might be heading there are not guessed at any more: in his own saves every guess was wrong, "fuck" said
// in anger among them, and each held his message back to ask. The Advisor says where one begins, by the line it ends on:
// sceneFromAdvisorReply. The review, 2026-12-16.)
//
// `women`: everyone he knows. A name that is none of theirs is no ask ("fuck this", "sleep with the enemy"); after SEX >
// any name is, as he wrote it there.
export const readSceneIntent = (text, women = null) => {
  const asked = readSceneAsk(text);
  if (asked) return asked;
  const said = String(text ?? "").trim();
  if (/^SEX\s*>$/i.test(said)) return { with: [], place: "" };
  if (said.length > 80) return null;
  const match = ASKS.map((pattern) => said.match(pattern)).find(Boolean);
  if (!match) return null;
  // "her tonight", "Clem again, please": the words for when are not part of her name.
  const said2 = clean(match[1] || "").replace(/(?:[\s,]+(?:now|tonight|again|please|today|this\s+(?:evening|morning|afternoon)|right\s+now))+$/i, "");
  const [who, place = ""] = said2.split(/\s+(?:at|in)\s+/i);
  const names = clean(who).split(/\s*(?:,|&|\band\b)\s*/i).map(clean).filter((name) => name && !/^(her|him|them|you|me|again|now|tonight)$/i.test(name));
  const known = women ? names.map((name) => knownAs(name, women)) : names;
  if (known.some((name) => !name)) return null;
  return { with: known, place: clean(place) };
};
// A name as he says it, as his records know her: her whole name, one word of it, or the start of her first name ("Clem").
// "" for none, or for more than one.
export const knownAs = (name, women = []) => {
  const said = fold(name);
  if (!said) return "";
  const exact = list(women).find((woman) => fold(woman) === said);
  if (exact) return exact;
  const hits = list(women).filter((woman) => fold(woman).split(" ").includes(said) || (said.length >= 3 && fold(woman).startsWith(said)));
  return hits.length === 1 ? hits[0] : "";
};
// The woman the story is with: the known woman named last in the Advisor's latest reply (a first name too), else "".
export const womanInStory = (reply, women = []) => {
  const text = String(reply ?? "");
  let best = "";
  let at = -1;
  for (const name of list(women)) {
    const words = clean(name).split(" ");
    // Her full name, her first name, her surname, or a short form of her first name ("Clem" for Clemency).
    const shortForm = words[0]?.length > 5 ? words[0].slice(0, 4) : "";
    for (const part of [clean(name), words[0], words.length > 1 ? words.at(-1) : "", shortForm]) {
      if (!part) continue;
      // As a word of its own: "rosary" was Rosalind.
      const word = new RegExp(`(?<![\\p{L}\\p{N}])${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "giu");
      const found = [...text.matchAll(word)].at(-1)?.index ?? -1;
      if (found > at) { at = found; best = name; }
    }
  }
  return best;
};
// Her likes, with one more (the scene screen's "Add to what she likes"): the household's profiles, hers updated or
// made. Raw records: the household's normalizing reads them.
export const withHerLike = (household, name, like) => {
  const h = household && typeof household === "object" ? household : {};
  const add = clean(like);
  if (!clean(name) || !add) return h;
  const profiles = list(h.profiles);
  const at = profiles.findIndex((record) => sameName(record?.name, name));
  const now = at >= 0 ? clean(profiles[at].likes) : "";
  if (fold(now).includes(fold(add))) return h;
  const likes = now ? `${now}, ${add}` : add;
  return { ...h, profiles: at >= 0 ? profiles.map((record, i) => (i === at ? { ...record, likes } : record)) : [...profiles, { name: clean(name), likes }] };
};
// The scene so far, for the scene task's prompt: his move, then the beat, in order (the last `most`).
export const sceneTranscript = (scene, { him = "He", most = 12 } = {}) => {
  const s = normalizeScene(scene);
  if (!s?.beats.length) return "";
  const shown = s.beats.slice(-most);
  return [
    s.beats.length > shown.length ? `[${s.beats.length - shown.length} earlier beats not shown.]` : "",
    ...shown.map((beat) => [beat.asked ? `${him}: ${moveAlone(beat.asked)}` : "", beat.text].filter(Boolean).join("\n")),
  ].filter(Boolean).join("\n\n");
};

// A text field of a tool answer still being written (AI/gameplay.js runJsonTask onToolProgress): from its assembled
// arguments, or read off the partial JSON ({"text":"He strips in fo). "" while it has not begun.
export const partialField = (progress, key) => {
  const args = progress?.args;
  if (args && typeof args[key] === "string") return args[key];
  const json = typeof progress?.json === "string" ? progress.json : "";
  const found = json.match(new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`));
  if (!found) return "";
  // A half-written escape at the end waits for its next character.
  let body = found[1].replace(/\\u[0-9a-fA-F]{0,3}$/, "");
  const tail = body.match(/\\+$/)?.[0].length || 0;
  if (tail % 2) body = body.slice(0, -1);
  try { return JSON.parse(`"${body}"`); } catch { return ""; }
};
// A reply that played sex in the chat after all (its tally has counted something), for the offer to carry it on where it
// belongs (advisor.jsx). By its tally line, never by its words.
// Whether a scene of his ended in the chief's chat on this game date (its card, `scene.status` "ended", kept with the
// date it was written on): then a reply's tally with nothing counted does not open the screen by itself but offers it.
// "damn scenes dnt seem to end correctly" (HazePURPLEx, 2026-12-18): after End scene, still in bed with her, every
// reply in the chat ended on "[Isabella: 0 | Him: 0]" and a new scene opened from each.
export const sceneEndedOn = (messages, date) => Boolean(clean(date)) && list(messages).some((message) => message?.scene?.status === "ended" && clean(message.time) === clean(date));
export const playedInChat = (reply) => {
  const tally = readTally(String(reply ?? "").match(SCENE_TALLY)?.[0] || "");
  return tally.length > 1 && tally.some((entry) => entry.count > 0) && !SUMMARY.test(String(reply ?? ""));
};
// Whom a scene the Advisor opened is with, when its tally only says "Her": his current partner, the woman of his
// most recent night (runtime/household.js log), else his latest lover. "" for none.
export const currentPartner = (household) => {
  const rows = list(household?.log?.rows).filter((row) => clean(row?.name)).sort((a, b) => String(b?.lastNight ?? "").localeCompare(String(a?.lastNight ?? "")));
  if (rows.length) return clean(rows[0].name);
  const lovers = list(household?.lovers).filter((lover) => clean(lover?.name)).sort((a, b) => String(b?.firstNight ?? "").localeCompare(String(a?.firstNight ?? "")));
  return clean(lovers[0]?.name);
};
// A scene the Advisor opened in its chat (its reply ends on the tally with nothing counted, bedroom.js
// SCENE_SCREEN_RULE): the scene to start on the screen, its first beat that reply, so the screen opens at once with no
// second wait (the owner, 2026-12-14: "any mention of starting sex to trigger the scene automatically"). null when the
// reply opens none. `id`: the reply's, so one reply never opens it twice.
export const sceneFromAdvisorReply = (reply, { household = null, date = "", id = "", inStory = "" } = {}) => {
  const read = readBeat(reply);
  const tally = read.tally.filter((entry) => fold(entry.name) !== "him");
  if (!tally.length || !tally.every((entry) => entry.count === 0)) return null;
  const named = tally.map((entry) => entry.name).filter((name) => fold(name) !== "her");
  // A tally of "Her" alone: the woman the story is with (`inStory`, by her name in it), before the last he slept with.
  const names = named.length ? named : [read.herName || clean(inStory) || currentPartner(household)].filter(Boolean);
  if (!names.length) return null;
  const scene = newScene({ with: names, date, before: "" });
  if (!scene) return null;
  return withSceneBeat({ ...scene, id: `advisor-${clean(id) || scene.id}` }, {
    asked: "", text: read.text, him: read.him,
    women: names.map((name, at) => ({ name, pct: at === 0 ? read.her : null })),
    own: null, herMove: read.herMove, herMoveBy: read.herMoveBy, choices: read.choices,
  });
};
