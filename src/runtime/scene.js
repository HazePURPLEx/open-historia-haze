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
