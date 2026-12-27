/*! Open Historia — the women from his past lives: what they do, winning them back, telling the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The records are household.mirrors (mirrorsRecords.js), from the scenario. Here: the Advisor's lines, what each gets on
// with in every time skip, the money one of them puts away, how long one of them has gone without, and what the AI is told
// of it all. No score, no test and no penalty: he finds them when he likes, and each comes back to him in the story.
// Pure.
import { barValue, hasYourStats, levelOf, statsAtWork } from "./yourStats.js";
import { settleHome } from "./homeLife.js";
import { settlePersonalLife } from "./personalLife.js";
import { withPerson, findPerson } from "./circle.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { isSovereign, knowsOf, normalizeMirrors, PICK_STATUSES } from "./mirrorsRecords.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { textThreadWith, withText } from "./phoneTexts.js";
import { sceneGate } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 240) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const first = (name) => fold(name).split(" ")[0];
export const FORM_LABEL = Object.freeze({ warlord: "Warlord", architect: "Architect", paragon: "Paragon" });
export const mirrorsOf = (world) => normalizeMirrors(world?.household?.mirrors);
export const mirrorNamed = (mirrors, name) => mirrors.find((mirror) => same(mirror.name, name)) || mirrors.find((mirror) => first(mirror.name) === fold(name)) || null;
const withMirror = (world, mirror) => ({ ...world, household: normalizeHousehold({ ...normalizeHousehold(world?.household), mirrors: mirrorsOf(world).map((entry) => (entry.name === mirror.name ? mirror : entry)) }) });

// --- Lines ----------------------------------------------------------------------------------------
const TAGGED = taggedLine("LEDGER");
const MIRROR = taggedLine("MIRROR");
const numberOf = (value) => { const match = String(value ?? "").replace(/[£$€,\s]/g, "").match(/([+-]?)(\d+(?:\.\d+)?)(thousand|k|m|bn?)?/i); return match ? { sign: match[1], amount: Number(match[2]) * ({ thousand: 1e3, k: 1e3, m: 1e6, b: 1e9, bn: 1e9 }[String(match[3] || "").toLowerCase()] || 1) } : null; };
const isYes = (value) => /^(y|yes|true|on|done)$/i.test(oneLine(value, 10));
// "[LEDGER] mirror | name: Sophie Sterling | knows: yes | back: yes | left him: yes | hidden: -50000 | fed: today" and
// "[LEDGER] pick | name: <a woman> | about: … | status: agreed": { world, changed, notes, reply }.
export const fileMirrorsReply = (world, reply, { date = "" } = {}) => {
  let now = world;
  const notes = [];
  const kept = [];
  for (const line of String(reply ?? "").split("\n")) {
    const direct = line.match(MIRROR);
    const match = direct || line.match(TAGGED);
    const body = match ? lineBody(match[1]) : "";
    const [head = "", ...parts] = direct && /^\s*(?:\||name\s*:)/i.test(body)
      ? ["mirror", ...body.split("|")] : body.split("|");
    const kind = oneLine(head, 40).toLowerCase().replace(/[*_`]/g, "").match(/\b(mirror|pick)s?\b/)?.[1];
    const mirrors = mirrorsOf(now);
    if (!kind || !mirrors.length) { kept.push(line); continue; }
    const fields = Object.fromEntries(parts.map((part) => { const at = part.indexOf(":"); return at < 0 ? ["", ""] : [oneLine(part.slice(0, at), 30).toLowerCase(), oneLine(part.slice(at + 1)).replace(/^["“”*_]+|["“”*_]+$/g, "")]; }));
    if (kind === "pick") {
      const hers = mirrors.find((mirror) => mirror.picks);
      if (!hers || !fields.name) { kept.push(line); continue; }
      if (!sceneGate(now, [fields.name], { date }).ok) { notes.push(`${fields.name}: not kept (her age is not known to be 18 or over)`); continue; }
      const was = hers.picks.find((pick) => same(pick.name, fields.name));
      const status = PICK_STATUSES.find((entry) => entry === oneLine(fields.status, 12).toLowerCase()) || was?.status || "picked";
      now = withMirror(now, { ...hers, picks: [...hers.picks.filter((pick) => pick !== was), { ...(was || { name: fields.name, date }), about: fields.about || was?.about || "", said: fields.said || was?.said || "", status }] });
      notes.push(`${hers.name}'s pick: ${fields.name} (${status})`);
      continue;
    }
    const mirror = mirrorNamed(mirrors, fields.name);
    if (!mirror) { kept.push(line); continue; }
    const next = { ...mirror };
    if (fields.knows && knowsOf(fields.knows)) next.knows = knowsOf(fields.knows);
    if (fields.back) { next.back = isYes(fields.back); if (next.back) { next.knows = "yes"; if (!mirror.back) next.since = date; } }
    if (fields["left him"] && mirror.husband) next.husband = { ...mirror.husband, left: isYes(fields["left him"]), since: isYes(fields["left him"]) && !mirror.husband.left ? date : mirror.husband.since };
    if (next.knows !== mirror.knows && next.knows === "yes") next.knownSince = date;
    // (What she put at his disposal, used: kept only once she knows him.)
    if (fields.helped && next.knows === "yes" && isGameDate(date) && !list(mirror.helped).some((one) => one.date === date && same(one.what, fields.helped))) next.helped = [...list(mirror.helped), { what: oneLine(fields.helped, 120), date }].slice(-40);
    if (fields.fed && mirror.craves) next.fed = isGameDate(fields.fed) ? fields.fed : date;
    const sum = fields.hidden && mirror.hidden !== undefined ? numberOf(fields.hidden) : null;
    if (sum) next.hidden = Math.max(0, sum.sign === "-" ? mirror.hidden - sum.amount : sum.sign === "+" ? mirror.hidden + sum.amount : sum.amount);
    if (JSON.stringify(next) === JSON.stringify(mirror)) continue;
    const before = isSovereign(mirrors);
    now = withMirror(now, next);
    if (next.knows !== mirror.knows) notes.push(`${mirror.name} ${next.knows === "yes" ? "knows it is him" : next.knows === "suspects" ? "suspects it is him" : "does not know it is him"}`);
    if (next.back !== mirror.back) notes.push(next.back ? `${mirror.name} is his again` : `${mirror.name} is no longer his`);
    if (next.husband?.left && !mirror.husband?.left) notes.push(`${mirror.name} has left ${mirror.husband.name}`);
    if (next.helped !== mirror.helped) notes.push(`${mirror.name} helped: ${next.helped.at(-1).what}`);
    if (next.fed !== mirror.fed) notes.push(`${mirror.name}: date updated to ${next.fed}`);
    if (next.hidden !== mirror.hidden) notes.push(`${mirror.name}'s hidden account: ${next.hidden.toLocaleString("en-GB")}`);
    if (!before && isSovereign(mirrorsOf(now))) notes.push("All three are his again: he is the Emperor in full");
  }
  return now !== world || kept.length !== String(reply ?? "").split("\n").length ? { world: now, changed: now !== world, notes, reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() } : { world, changed: false, notes: [], reply: String(reply ?? "") };
};

// --- Her own chat recognising him ----------------------------------------------------------------------
// The Mirror lines in a reply ([LEDGER] / [MIRROR] mirror or pick lines), and the reply without them: { lines, rest }.
export const mirrorLinesIn = (reply) => {
  const lines = [];
  const rest = [];
  for (const line of String(reply ?? "").split("\n")) {
    const match = line.match(MIRROR) || line.match(TAGGED);
    const head = match ? lineBody(match[1]).split("|")[0] : "";
    if (match && (line.match(MIRROR) || /\b(mirror|pick)s?\b/i.test(head))) lines.push(line);
    else rest.push(line);
  }
  return { lines, rest: rest.join("\n") };
};
// What one of them may file from her own chat (a text, her chat, by `speaker`): that she knows him, or suspects it, and
// nothing else: never that she is his again, a night, money or a pick, and never another's record. { world, changed, notes }.
export const fileHerRecognition = (world, lines, speaker, { date = "" } = {}) => {
  const her = mirrorNamed(mirrorsOf(world), speaker);
  if (!her || !same(her.name, speaker) && first(her.name) !== fold(speaker)) return { world, changed: false, notes: [] };
  let knows = "";
  for (const line of list(lines)) {
    const match = String(line).match(MIRROR) || String(line).match(TAGGED);
    const fields = Object.fromEntries(lineBody(match?.[1] || "").split("|").slice(1).map((part) => { const at = part.indexOf(":"); return at < 0 ? ["", ""] : [oneLine(part.slice(0, at), 30).toLowerCase(), oneLine(part.slice(at + 1))]; }));
    const named = mirrorNamed(mirrorsOf(world), fields.name || "");
    const said = knowsOf(fields.knows);
    if (named && named.name === her.name && (said === "yes" || said === "suspects") && knows !== "yes") knows = said;
  }
  if (!knows || her.knows === "yes" || her.knows === knows) return { world, changed: false, notes: [] };
  const next = { ...her, knows, ...(knows === "yes" ? { knownSince: date || her.knownSince } : {}) };
  return { world: withMirror(world, next), changed: true, notes: [`${her.name} ${knows === "yes" ? "knows it is him" : "suspects it is him"}`] };
};

// Her one sentence (mirrorsRecords.js `recognise`), while she does not know him yet: shown to him, for him to send her. "they need to all have
// 1 key sentance i can see that will "remind them" who i am even if there not sure" (HazePURPLEx, 2026-12-25; BUGS.md B-121). "" else.
export const herSentence = (world, name) => { const her = mirrorsOf(world).find((mirror) => same(mirror.name, name)); return her && her.knows !== "yes" ? her.recognise || "" : ""; };
// A text of his with that sentence whole in it, its capitals and stops apart: she knows him from that moment, every time, before anything is
// asked of the AI. Till then it was the AI's to say, which asked him for proof and turned him away. { world, changed, notes }.
const spoken = (value) => ` ${String(value ?? "").toLowerCase().replace(/[\u2018\u2019']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
export const withHerReminded = (world, name, text, { date = "" } = {}) => {
  const sentence = herSentence(world, name);
  if (!sentence || !spoken(text).includes(spoken(sentence))) return { world, changed: false, notes: [] };
  const her = mirrorsOf(world).find((mirror) => same(mirror.name, name));
  return { world: withMirror(world, { ...her, knows: "yes", ...(date ? { knownSince: date } : {}) }), changed: true, notes: [`${her.name} knows it is him`] };
};

// --- A time skip ------------------------------------------------------------------------------------
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
// What each did over the period where the story did not say: one of her own doings, never the one she was last at; and
// the money put away while she is still married and knows him. { world, notes }.
// What a scene gave one of them, as the ledger's lines: the practice she cannot do without, by its name on the Bedroom.
export const fedTonight = (world, scene, date) => mirrorsOf(world)
  .filter((mirror) => mirror.feeds && mirror.knows === "yes" && list(scene?.with).some((name) => same(name, mirror.name)) && list(scene?.beats).some((beat) => list(beat.acts).some((act) => same(act, mirror.feeds))))
  .map((mirror) => `[LEDGER] mirror | name: ${mirror.name} | fed: ${date}${mirror.back ? "" : " | back: yes"}`);
// Whether her last text stands unanswered from less than five days ago: she does not send another on top of it.
const stillAsking = (phone, mirror, date) => { const last = textThreadWith(phone, mirror.name)?.messages.at(-1); return last?.from === "them" && isGameDate(last.date) && diffGameDays(last.date, date) < 5; };
// Private advice only. Never sign a contract, spend money or resolve a rivalry here.
const briefing = (world, mirror) => {
  const entries = mirror.form === "paragon" ? list(world.character?.gifts)
    : mirror.form === "architect" ? list(world.ventures?.ventures) : list(world.character?.rivals);
  for (const item of entries) {
    if (!item?.name || !item.id) continue;
    const key = mirror.form + "/" + item.id;
    if (mirror.briefed?.includes(key)) continue;
    if (mirror.form === "paragon" && item.status === "released" && item.release === "free" && !item.credit) {
      return { key, text: item.name + " is out. Let a charity host the demonstration. They get the applause, we get the introductions." };
    }
    if (mirror.form === "architect" && item.owed > 0 && item.stage !== "closed") {
      return { key, text: item.name + " has unpaid bills. Assign one person to renegotiate terms before the next payroll." };
    }
    if (mirror.form === "warlord" && item.status === "at war") {
      return { key, text: "We’re at war with " + item.name + ". Secure the routes first. I want an escort on anything you can’t replace." };
    }
  }
  return null;
};

// `round`: the turn the period ended in, for the text she sends him.
export const settleMirrors = (world, from, to, { round = 0 } = {}) => {
  const mirrors = mirrorsOf(world);
  const days = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : 0;
  world = settlePersonalLife(settleHome(world, from, to), from, to);
  if (!mirrors.length || !(days > 0)) return { world, notes: [] };
  let now = world;
  const notes = [];
  for (const mirror of mirrors) {
    const start = mirror.settledThrough && diffGameDays(from, mirror.settledThrough) > 0 ? mirror.settledThrough : from;
    if (diffGameDays(start, to) <= 0) continue;
    const updated = { ...mirror, settledThrough: to };
    const card = findPerson(now?.circle, mirror.name, { loose: false });
    // Use elapsed weeks, never the number of times the player opened a skip.
    // Authored deeds are individual events. Exhaustion leaves a quiet period.
    if (card?.status === "active" && (mirror.doings.length || list(mirror.whileMarried).length)) {
      let date = mirror.nextActivity || addGameDays(start,7);
      if (diffGameDays(date,start)>=0) date=addGameDays(start,7);
      const deeds = list(card.deeds);
      const additions = [];
      const used = new Set(deeds.map(d=>fold(d.text)));
      // What she does while still married (`whileMarried`, the scenario's own list) only while she is: once she has
      // left him, nothing more of him. By the record, never by the words of a line.
      const married = mirror.husband && !mirror.husband.left ? list(mirror.whileMarried) : [];
      const fresh = [...new Set([...mirror.doings, ...married])].filter(line=>!used.has(fold(line)));
      const elapsed=diffGameDays(date,to);
      const weeks=elapsed<0 ? 0 : 1+Math.floor(elapsed/7);
      updated.nextActivity=addGameDays(date,7*weeks);
      for(let i=0; i<weeks && fresh.length; i++,date=addGameDays(date,7)) {
        if(deeds.some(d=>isGameDate(d.date) && diffGameDays(d.date,date)>=0 && diffGameDays(d.date,date)<7)) continue;
        const [line]=fresh.splice(seedOf(mirror.name+date)%fresh.length,1);
        additions.push({date,text:line});
        notes.push(mirror.name+": "+line);
      }
      if (additions.length) {
        const history=[...deeds,...additions].sort((a,b)=>a.date && b.date ? diffGameDays(b.date,a.date) : 0);
        const lastSeen=card.group==="people" ? history.at(-1).date : card.lastSeen;
        now={...now,circle:withPerson(now.circle,{...card,deeds:history,lastSeen})};
      }
    }
    // Too long without, and she asks, in the words only he understands.
    const crave = cravingOf(mirror, to);
    if (now.phone?.settings?.often !== "never" && mirror.knows === "yes" && mirror.asks?.length && isGameDate(mirror.fed) && crave && crave.days >= 7 && now?.phone && !["dead", "missing", "captured"].includes(card?.status) && !stillAsking(now.phone, mirror, to)) {
      // Never the one she sent lately: of everything she might say (and while she is married, what mentions him), those
      // not among her last few texts; the rotation turned the same line out for weeks (the Mirrors check, 2026-12-20).
      const said = list(textThreadWith(now.phone, mirror.name)?.messages).filter((message) => message.from === "them").map((message) => message.text);
      const pool = [...new Set([...mirror.asks, ...(mirror.husband && !mirror.husband.left ? list(mirror.marriedAsks) : [])])];
      const lately = new Set(said.slice(-Math.max(1, pool.length - 1)));
      const fresh = pool.filter((line) => !lately.has(line));
      const choices = fresh.length ? fresh : pool;
      now = { ...now, phone: withText(now.phone, { author: mirror.name, role: "" }, { from: "them", text: choices[seedOf(`${mirror.name}${to}asks`) % choices.length], date: to, round }) };
      notes.push(`${mirror.name} texted him`);
    }
    if (mirror.back && mirror.knows === "yes" && card?.status === "active" && now.phone && now.phone.settings?.often !== "never"
        && (!mirror.since || diffGameDays(mirror.since, to) >= 0) && !stillAsking(now.phone, mirror, to)) {
      const tip = briefing(now, mirror);
      if (tip) {
        now = { ...now, phone: withText(now.phone, { author: mirror.name, role: "" }, { from: "them", text: tip.text, date: to, round }) };
        updated.briefed = [...list(mirror.briefed), tip.key].slice(-32);
        notes.push(mirror.name + " sent a private recommendation");
      }
    }
    if (mirror.monthly && mirror.husband && !mirror.husband.left && mirror.knows === "yes") {
      const since = mirror.knownSince && diffGameDays(start, mirror.knownSince) > 0 ? mirror.knownSince : start;
      const units = Math.round(mirror.monthly * statsAtWork(now).herSavings * Math.max(0, diffGameDays(since, to))) + (mirror.savingCarry || 0);
      const put = Math.round(units / 30);
      updated.savingCarry = units - put * 30;
      updated.hidden = (mirror.hidden || 0) + put;
      if (put) notes.push(mirror.name + " put away " + put.toLocaleString("en-GB"));
    }
    now = withMirror(now, updated);
  }
  return { world: now, notes };
};

// --- How long she has gone without ------------------------------------------------------------------
export const CRAVING_WORDS = Object.freeze([["content", 0], ["thinking about it", 3], ["restless", 7], ["can't concentrate", 14], ["climbing the walls", 30]]);
// { days, word, share } since he last gave it to her; null before she knows him.
export const cravingOf = (mirror, date) => {
  if (!mirror?.craves || mirror.knows !== "yes" || !isGameDate(date)) return null;
  const days = isGameDate(mirror.fed) ? Math.max(0, diffGameDays(mirror.fed, date)) : 60;
  return { days: isGameDate(mirror.fed) ? days : null, word: CRAVING_WORDS.filter(([, from]) => days >= from).at(-1)[0], share: Math.min(100, Math.round((days / 30) * 100)) };
};

// --- What the AI is told ----------------------------------------------------------------------------
const KNOWS_SAID = { no: "has no idea he is here: she believes he is gone for good", suspects: "has begun to suspect who he is", yes: "knows it is him" };
const stateOf = (mirror, date) => [
  `${mirror.name}, his ${FORM_LABEL[mirror.form]}'s Mirror${mirror.job ? ` (${mirror.job})` : ""}: ${KNOWS_SAID[mirror.knows]}; ${mirror.back ? `his again${mirror.since ? ` since ${mirror.since}` : ""}` : "not his again yet"}`,
  mirror.husband ? (mirror.husband.left ? `; has left ${mirror.husband.name}` : `; married to ${mirror.husband.name}${mirror.husband.about ? ` (${mirror.husband.about})` : ""}`) : "",
].join("");
// i18n-ignore: the model's instructions, never shown.
// What the Advisor is told of one of them who knows him and has a craving of her own (any of the three whose record has
// one): the craving and how long, her money and her husband where she has them, what she puts at his disposal, their
// private words, and the women she picks where she is the one who picks.
const herAdvisorLines = (mirror, date) => {
  const crave = cravingOf(mirror, date);
  const picks = list(mirror.picks).slice(-12);
  return [
    `Between him and ${mirror.name} alone: ${mirror.craves}${crave ? `; by now she is ${crave.word}` : ""}. The day he gives it to her: [LEDGER] mirror | name: ${mirror.name} | fed: <date>.`,
    mirror.husband && !mirror.husband.left ? `She is quietly moving ${mirror.husband.name}'s money into an account only the two of them know (${(mirror.hidden || 0).toLocaleString("en-GB")} so far; the game adds to it), and leaves him only when he asks her to: then [LEDGER] mirror | name: ${mirror.name} | left him: yes.` : mirror.hidden ? `The account only the two of them know holds ${mirror.hidden.toLocaleString("en-GB")}.` : "",
    mirror.hidden !== undefined ? "Money she sends him from it: [LEDGER] mirror | name: <her> | hidden: -<amount>, with a [CHARACTER] earn line for him." : "",
    mirror.offers ? `What she puts at his disposal: ${mirror.offers}. She uses it for what he asks, and reports what changed.` : "",
    mirror.code?.length ? `In front of people the two of them talk in their own words, and only they know: ${mirror.code.slice(0, 12).map((line) => `"${line.says}" (${line.means})`).join("; ")}.` : "",
    mirror.picks ? `The women she picks out for the two of them: [LEDGER] pick | name: <a grown woman he or she has met> | about: <who, and why her> | status: picked, asked, agreed, refused or done | said: <her answer>. Every one of them decides for herself, knowing what it is.${picks.length ? ` So far: ${picks.map((pick) => `${pick.name} (${pick.status}${pick.about ? `; ${pick.about}` : ""}${pick.said ? `; said: "${pick.said}"` : ""})`).join(", ")}. One who refused is never asked again.` : ""}` : "",
  ].filter(Boolean).join(" ");
};
export const mirrorsBlock = (world, { date = "", skip = false } = {}) => {
  const mirrors = mirrorsOf(world);
  if (!mirrors.length) return "";
  return [
    "[The Three Mirrors, Kept by the Game]",
    ...mirrors.map((mirror) => {
      const card = findPerson(world?.circle, mirror.name, { loose: false });
      const lately = list(card?.deeds).slice(-2).map((deed) => `${deed.date ? `${deed.date}: ` : ""}${deed.text}`).join("; ");
      return `- ${stateOf(mirror, date)}${lately ? `. Lately: ${lately}` : ""}.`;
    }),
    // (A skip writes for the world, which doesn't know who the Emperor is: it is never told, skipIdentitiesBlock.)
    isSovereign(mirrors) ? `All three are his again: he is ${skip ? "" : "the Emperor in full, "}Warlord, Architect and Paragon at once, and the three voices speak as one when it matters.` : "",
    skip
      ? "Each of them gets on with her own life in every period, whoever she is with: for each, a characterUpdates line circle update | name: <her> | deed: <what she did at her work or after him, one concrete thing, never the last one again>, and where it would make the news an event of its own. One who has no idea he is here never finds him by chance, contacts him or is hinted at to him."
      : [
        "He knows who and where they are. One who has no idea he is here takes him for a stranger until he shows her, privately, in the story; then: [LEDGER] mirror | name: <her> | knows: <suspects or yes>. When what wins her back for good has happened between them and she says so: [LEDGER] mirror | name: <her> | back: yes.",
        ...(hasYourStats(world) && mirrors.some((mirror) => mirror.offers && mirror.knows === "yes") ? ["When he uses what one of them puts at his disposal: [LEDGER] mirror | name: <her> | helped: <what, in a few words>."] : []),
        ...mirrors.filter((mirror) => mirror.craves && mirror.knows === "yes").map((mirror) => herAdvisorLines(mirror, date)),
      ].filter(Boolean).join("\n"),
  ].filter(Boolean).join("\n");
};
// The more he is the man of that life, the more he is like the one she lost: from level 3 of it (yourStats.js), in her own chat or a scene with her, and
// never a reason for her to turn up by herself.
const LIKE = ["", "", "", " He is very like the man she lost.", " He is so like the man she lost that it can't be chance.", " He is so like the man she lost that she all but knows."];
const likeHim = (world, mirror) => (hasYourStats(world) ? LIKE[levelOf(barValue(world, mirror.form))] || "" : "");
// For a scene with her, or her own chat: what she knows of him, and what wins her. "" for anyone else.
// Their private words are hers to know him by, by text and face to face ("I'm awaiting instructions" made Valeria colder: HazePURPLEx
// said yes to both, 2026-12-25). What they mean waits till she knows him, and the AI judges how one was said: "Is that an order?" is anybody's.
export const herMirrorText = (world, name, { date = "" } = {}) => {
  const mirror = mirrorsOf(world).find((entry) => same(entry.name, name));
  if (!mirror) return "";
  // While she does not know him (or only suspects), how she would: by the line only she would know him by, or anything
  // else only the two of them could know (the Mirrors plan, HazePURPLEx, 2026-12-20: "all 3 should recognise by text").
  // She files it herself, her own knowing and nothing else (fileHerRecognition).
  const words = list(mirror.code).slice(0, 12).map((line) => `"${line.says}"`);
  const recognising = [
    `If he says or writes something only the man she lost could know${mirror.recognise ? ` (above all: "${mirror.recognise}")` : ""}, ${mirror.secret ? "what only the two of them know, " : ""}their past life together, words only they used${words.length ? ` (${words.join("; ")}: one of these said to her, not in passing, is him)` : ""}, she knows at once that it is him, whatever his face and age: relief, anger at the wait, tears or wanting him there and then, as she is. No test and no waiting.`,
    `That moment, and only that, gets the record line [LEDGER] mirror | name: ${mirror.name} | knows: yes (in a text, in "records"). Something that only makes her wonder: knows: suspects.`,
    "A riddle, something anyone could have read or guessed, or a public story about her is a stranger's, and she treats it as one.",
  ].join(" ");
  if (mirror.knows === "no") return `She does not know who he is.${likeHim(world, mirror)} She lost a man long ago, believes he is gone for good, and has never stopped wanting him; he is a new man to her, and she says nothing of it. ${recognising}`;
  const crave = cravingOf(mirror, date);
  return [
    mirror.knows === "suspects" ? `Something about him is the man she lost. She has not said it, and watches him for it. ${recognising}` : `She knows he is the man she lost, come back.${mirror.knownSince && mirror.knownSince === date ? " Today is the day she knew: relief, anger at the wait, tears, as she is, and no more proof asked." : ""}`,
    mirror.key ? `What wins her for good: ${mirror.key}.${mirror.back ? " He has given her that, and she is his." : mirror.knows === "yes" ? " When he gives her that she is his again, and says so in her own way: the night's report then has the line [LEDGER] mirror | name: " + mirror.name + " | back: yes." : ""}` : "",
    mirror.craves && mirror.knows === "yes" ? `Only the two of them know: ${mirror.craves}.${crave ? ` She is ${crave.word}.` : ""} Where the night gave it to her, its report has the line [LEDGER] mirror | name: ${mirror.name} | fed: ${date || "<date>"}.` : "",
    // Every one of their private words, once she knows him: her own chat had only the few her rules happened to quote,
    // and the rest meant nothing to her (the Mirrors plan, 2026-12-20). What they mean, never before.
    mirror.knows === "yes" && mirror.code?.length ? `In front of others the two of you talk in your own words, and only you two know what they mean: ${mirror.code.slice(0, 12).map((line) => `"${line.says}" (${line.means})`).join("; ")}. When he uses one, answer it as what it means.` : "",
    mirror.knows === "yes" && mirror.offers ? `What she puts at his disposal: ${mirror.offers}.` : "",
  ].filter(Boolean).join(" ");
};
