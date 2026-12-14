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

import { SCENE_TALLY, SCENE_TRACKER } from "./bedroom.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const pct = (value) => Math.max(0, Math.min(100, Math.round(Number(value))));

// The steps of a night, as the screen's track shows them.
export const NIGHT_STEPS = Object.freeze(["mood", "close", "together", "peak", "after"]);
export const PACES = Object.freeze(["slow", "steady", "intense"]);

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

const CHOICE = /^\s*(?:\*\*)?(\d{1,2})[.)](?:\*\*)?\s+(.+?)\s*$/;
const HER_MOVE = /^\s*(?:\*\*)?Her move:?(?:\*\*)?\s*:?\s*(.+)$/i;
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
  const kept = [];
  for (const line of lines) {
    if (line === trackerLine || (tallyLine && line.includes(tallyLine)) || RECORD_LINE.test(line)) continue;
    const move = line.match(HER_MOVE);
    if (move) { herMove = clean(move[1]).slice(0, 200); continue; }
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
    herName: herBar && fold(herBar.name) !== "her" ? herBar.name : herTally && fold(herTally.name) !== "her" ? herTally.name : "",
    own: bar ? bars.find((entry) => isBar(entry.name))?.pct ?? null : null,
    tally,
    choices: beat ? choices.slice(0, 8) : [],
    herMove: beat ? herMove : "",
  };
};

// The scene under way in the chief Advisor's conversation: the run of its newest replies that are beats, and the
// player's messages among them; null when its newest reply is no beat (and no REPORT is awaiting its answer).
// { beats: [readBeat…], asked: [his messages], start: the first beat's id, reported } — `reported`: his last message
// was REPORT, and the reply to it is the night's end.
export const sceneRun = (messages, { bar = "" } = {}) => {
  const all = list(messages).filter((message) => message && (message.role === "advisor" || message.role === "user"));
  const lastAdvisorAt = all.map((message) => message.role).lastIndexOf("advisor");
  if (lastAdvisorAt < 0) return null;
  const lastAsked = [...all.slice(0, lastAdvisorAt)].reverse().find((message) => message.role === "user");
  const reported = /^\s*REPORT\b/i.test(String(lastAsked?.text ?? ""));
  const beats = [];
  const asked = [];
  let start = "";
  let i = reported ? all.slice(0, lastAdvisorAt).map((message) => message.role).lastIndexOf("advisor") : lastAdvisorAt;
  for (; i >= 0; i -= 1) {
    const message = all[i];
    if (message.role === "user") { asked.unshift(clean(message.text)); continue; }
    const read = readBeat(message.text, { bar });
    if (!read.beat) break;
    beats.unshift({ ...read, id: String(message.id ?? "") });
    start = String(message.id ?? "") || start;
  }
  if (!beats.length) return null;
  // The message that opened the scene belongs to the chat before it.
  if (asked.length >= beats.length) asked.shift();
  return { beats, asked, start: start || `beat-${beats.length}`, reported, report: reported ? String(all[lastAdvisorAt]?.text ?? "") : "" };
};

// Which step of the night a scene is at: mood (nothing counted, no heat yet), close (warming up), together, the peak
// (a bar at the top, or a count gone up this beat), after (REPORT sent).
export const nightStep = (run) => {
  if (!run) return "mood";
  if (run.reported) return "after";
  const last = run.beats.at(-1);
  const before = run.beats.at(-2);
  const total = (beat) => list(beat?.tally).reduce((sum, entry) => sum + entry.count, 0);
  if (before && total(last) > total(before)) return "peak";
  const heat = Math.max(last?.him ?? 0, last?.her ?? 0);
  if ((last?.him ?? 0) >= 95 || (last?.her ?? 0) >= 95) return "peak";
  if (last?.him === null && last?.her === null && !total(last)) return run.beats.length > 1 ? "together" : "mood";
  if (heat < 35 && !total(last)) return "close";
  return "together";
};

// What the screen sends for his pick: the move, with his settings in brackets for the Advisor (bedroom.js
// SCENE_SCREEN_RULE). Pace and protection are said each time, so a reply never forgets them.
export const sceneMessage = (move, { pace = "steady", protection = "" } = {}) => {
  const said = clean(move);
  if (!said) return "";
  const settings = [PACES.includes(pace) && pace !== "steady" ? `pace: ${pace}` : "", protection ? `protection: ${protection}` : ""].filter(Boolean);
  return settings.length ? `${said} (${settings.join("; ")})` : said;
};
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
export const pregnancyChance = (household, name, { protection = "" } = {}) => {
  const h = household && typeof household === "object" ? household : {};
  if (list(h.pregnancies).some((record) => sameName(record?.mother, name))) return "none";
  if (protection === "used") return "unlikely";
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
  .filter((entry) => fold(entry?.text).startsWith(`${fold(name)}:`) || (fold(name) && fold(entry?.text).includes(fold(name))))
  .sort((a, b) => String(a?.date ?? "").localeCompare(String(b?.date ?? "")))
  .slice(-most)
  .map((entry) => ({ date: clean(entry.date), text: clean(entry.text).replace(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:\\s*`, "i"), "") }));
