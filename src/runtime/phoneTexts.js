/*! Open Historia — texts on his phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "sometimes for people to msg like parents / girlfriends / friends / work" (HazePURPLEx, 2026-12-12): in a game where
// the player is one person, the people in his life text him on his phone (GameUI/phone.jsx), and he texts them. A
// conversation is kept as Rostra keeps its private messages (rostraPeople.js: one thread a person, "player" or
// "them", the day and the round of each message, how far he has read), in world.phone, apart from Rostra and from
// Diplomacy. He writes, and the person answers in ONE request (AI/gameplay.js answerPhoneText); someone texts him first
// while he plays, now and then (sendPhoneTextFirst, as often as `settings.often` says), or during a time skip, which
// writes its texts as lines with its record lines (readTextLines).
//
// Import-light: the thread rules are Rostra's.

import { normalizeRostra, threadPromptLines, threadWith, withDirectMessage, withLeftOnRead, withThreadRead } from "./rostraPeople.js";
import { CHIEF_ADVISOR_THREAD, advisorMessagesFor } from "./advisorThreads.js";
import { cardRoleOf, kinCardIndex } from "./people.js";
import { neverMet } from "./circle.js";
import { ageNow } from "./ages.js";
import { normalizeMirrors } from "./mirrorsRecords.js";
import { robotNamed, robotTexting, SHIP_COMPUTER } from "./robotPeople.js";
import { datingMatch, groupsThisRound, normalizeDating, normalizeGroups } from "./phoneGroups.js";
import { beatWithoutScene, sceneRun } from "./scene.js";
import { diffGameDays } from "./gameDates.js";
import { appearanceText } from "./appearance.js";
import { knownToHerAs } from "./identityWomen.js";
import { ageSaid } from "./sceneGate.js";
import { statsAtWork } from "./yourStats.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const clip = (value, most) => clean(value).slice(0, most);
const fold = (value) => clean(value).toLocaleLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);

// How often someone texts him first while he plays: the average minutes between texts, 0 for never.
export const TEXT_OFTEN = Object.freeze({ often: 8, sometimes: 15, rarely: 40, never: 0 });
export const TEXT_OFTEN_LEVELS = Object.freeze(Object.keys(TEXT_OFTEN));
// How many texts a conversation keeps ("nothing gets deleted at 80 texts", the phone plan, 2026-12-16).
export const PHONE_MESSAGES_MOST = 3000;
const KEEP = Object.freeze({ most: PHONE_MESSAGES_MOST });
const oftenOf = (value) => (TEXT_OFTEN_LEVELS.includes(fold(value)) ? fold(value) : "sometimes");
// The chance, each minute he plays, that someone texts him.
export const textChancePerMinute = (phone) => {
  const minutes = TEXT_OFTEN[normalizePhone(phone).settings.often];
  return minutes > 0 ? 1 / minutes : 0;
};

// { threads: [{ id, author, role, country, messages: [{ from, text, date, round }], readTo }], settings: { often } }
// `seen`: what he has already seen on the phone, by key (phone.jsx: a conversation's last message seen, the money
// lines, the news), and `wallpaper`: kept with the game, so every device and the desktop app show the same ("Save
// what you've read on the phone with the game", the review, 2026-12-12). Values: a count, { n, last }, or a list of
// marks (the news, at most 400).
export const PHONE_SEEN_MOST = 200;
const seenValue = (value) => {
  if (Number.isFinite(Number(value)) && typeof value !== "object") return Math.max(0, Math.trunc(Number(value)));
  if (Array.isArray(value)) return value.map((mark) => String(mark ?? "").slice(0, 120)).filter(Boolean).slice(-400);
  if (value && typeof value === "object") return { n: Math.max(0, Math.trunc(Number(value.n)) || 0), last: String(value.last ?? "").slice(0, 120) };
  return null;
};
const normalizeSeen = (raw) => Object.fromEntries(Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {})
  .map(([key, value]) => [String(key).slice(0, 160), seenValue(value)])
  .filter(([key, value]) => key && value !== null)
  .slice(-PHONE_SEEN_MOST));
export const normalizePhone = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    threads: normalizeRostra({ threads: source.threads }, KEEP).threads,
    settings: { often: oftenOf(source.settings?.often) },
    seen: normalizeSeen(source.seen),
    wallpaper: clip(source.wallpaper, 30),
    // His group chats and his dating app (phoneGroups.js), where he has any.
    ...(list(source.groups).length ? { groups: normalizeGroups(source.groups) } : {}),
    ...(source.dating && typeof source.dating === "object" ? { dating: normalizeDating(source.dating) } : {}),
    // How many messages of each of the game's chats have been brought to it (phoneChats.js).
    ...(source.brought && typeof source.brought === "object" && !Array.isArray(source.brought)
      ? { brought: Object.fromEntries(Object.entries(source.brought).map(([id, count]) => [clip(id, 80), Math.max(0, Math.trunc(Number(count)) || 0)]).filter(([id]) => id).slice(-400)) } : {}),
  };
};
export const withSeen = (phone, key, value) => {
  const p = normalizePhone(phone);
  const { [key]: _old, ...rest } = p.seen;
  return { ...p, seen: normalizeSeen({ ...rest, [key]: value }) };
};
export const withSeenAll = (phone, entries) => ({ ...normalizePhone(phone), seen: normalizeSeen({ ...normalizePhone(phone).seen, ...entries }) });
export const withWallpaper = (phone, wallpaper) => ({ ...normalizePhone(phone), wallpaper: clip(wallpaper, 30) });
const withThreads = (phone, rostraLike) => ({ ...normalizePhone(phone), threads: normalizeRostra(rostraLike, KEEP).threads });

// A text added to his conversation with `person` ({ author, role }), opened if there is none.
export const withText = (phone, person, message) => withThreads(phone, withDirectMessage({ threads: normalizePhone(phone).threads }, person, message, KEEP));
// Something kept of a conversation itself (how they text, what they remember), by whom it is with.
export const withThreadKept = (phone, author, kept) => {
  const p = normalizePhone(phone);
  return withThreads(p, { threads: p.threads.map((thread) => (fold(thread.author) === fold(author) ? { ...thread, ...kept } : thread)) });
};
// A text of his that was read and left at that: nothing is waiting there any more.
export const withTextLeft = (phone, author) => withThreads(phone, withLeftOnRead({ threads: normalizePhone(phone).threads }, author, KEEP));
export const withTextsRead = (phone, author) => withThreads(phone, withThreadRead({ threads: normalizePhone(phone).threads }, author, KEEP));
export const textThreadWith = (phone, author) => threadWith({ threads: normalizePhone(phone).threads }, author, KEEP);
export const unreadTexts = (phone) => normalizePhone(phone).threads.reduce((sum, thread) => sum + thread.messages.slice(thread.readTo).filter((m) => m.from !== "player").length, 0);
// (What he and the computer of his ship say stays between them: no other request of the AI has any of it.)
const betweenPeople = (phone) => normalizePhone(phone).threads.filter((thread) => thread.robot !== SHIP_COMPUTER);
// Who texted him last, newest first (for the next text to vary who writes).
export const lastSenders = (phone, most = 3) => betweenPeople(phone)
  .map((thread) => ({ author: thread.author, last: thread.messages.filter((m) => m.from === "them").at(-1) }))
  .filter((entry) => entry.last)
  .sort((a, b) => String(b.last.date).localeCompare(String(a.last.date)) || b.last.round - a.last.round)
  .slice(0, most)
  .map((entry) => entry.author);
// Who may not text him first now: anyone whose own text is still waiting for his answer ("nobody texts twice before
// he answers", the owner, 2026-12-14). A conversation that ends with their answer to his own text is settled; one that
// ends with a text they started, or two of theirs in a row, waits for him.
// `today`: the game's date; a wait lapses after WAIT_LAPSES_DAYS, so a mother he never answered may still write a
// week on (review, 2026-12-14: in the Oxford game everyone but one was waiting).
export const WAIT_LAPSES_DAYS = 3;
export const waitingOnHim = (phone, today = "") => betweenPeople(phone)
  .filter((thread) => {
    if (thread.country) return false;
    // (Two or three sent together are one text of theirs.)
    const messages = thread.messages.filter((message) => !message.more && !message.call);
    let run = 0;
    while (run < messages.length && messages[messages.length - 1 - run].from !== "player") run += 1;
    if (!run) return false;
    if (run === 1 && messages.length > 1) return false;
    const last = messages.at(-1)?.date;
    return !(today && last && diffGameDays(last, today) >= WAIT_LAPSES_DAYS);
  })
  .map((thread) => thread.author);
export const isWaitingOnHim = (phone, author, today = "") => waitingOnHim(phone, today).some((name) => fold(name) === fold(author));
export const withTextOften = (phone, often) => ({ ...normalizePhone(phone), settings: { ...normalizePhone(phone).settings, often: oftenOf(often) } });

// --- The people in his life ---------------------------------------------------------------------
// Everyone on his cards who could text him: his family and friends and inner circle (runtime/circle.js), his wives,
// girlfriends and contacts (runtime/household.js), with who they are to him. { name, role, notes }.
const PEOPLE_MOST = 40;
// Whether `name` is someone on his cards who has died (a circle card with status "dead", by its exact name): the dead
// never text him, answer him or appear among those who could ("you died mom wtf", HazePURPLEx, 2026-12-16: Fate
// London's mother, filed dead at the start, texted him on New Year's Day).
export const diedOnHisCards = (world, name) => {
  const key = fold(clip(name, 60));
  return Boolean(key) && list(world?.circle?.people).some((person) => fold(person?.status) === "dead" && fold(clip(person?.name, 60)) === key);
};
export const peopleOfHisLife = (world) => {
  const people = [];
  const add = (name, role, notes = "") => {
    const n = clip(name, 60);
    if (!n || people.some((person) => fold(person.name) === fold(n)) || diedOnHisCards(world, n)) return;
    people.push({ name: n, role: clip(role, 120), notes: clip(notes, 300) });
  };
  // Everyone in the household's records and on his phone has a card too (people.js): who they are is their card's.
  for (const person of list(world?.circle?.people)) add(person?.name, cardRoleOf(person), person?.notes);
  const household = world?.household && typeof world.household === "object" ? world.household : {};
  for (const bride of list(household.brides)) add(bride?.name, ["his wife", bride?.job].filter(Boolean).join(", "), bride?.notes);
  for (const girl of list(household.girlfriends)) add(girl?.name, ["his girlfriend", girl?.job].filter(Boolean).join(", "), girl?.notes);
  for (const contact of list(household.contacts)) add(contact?.name, ["someone he met", contact?.met].filter(Boolean).join(", "), contact?.notes);
  // Those he has texted with, whoever they are; a country's conversation (phoneChats.js, `country`) is no person.
  for (const thread of normalizePhone(world?.phone).threads) if (!thread.country && !thread.robot) add(thread.author, thread.role);
  return people.slice(0, PEOPLE_MOST);
};
// The same as somebody who writes with him is told it: without his secret agents and a girlfriend he keeps secret, whom nobody else knows of
// (circle.js), and one of the women of his past lives by what the world knows her as (mirrors.js), not by which of his lives she is from.
// `to`, who always knows of themselves.
export const peopleOthersKnow = (world, to = "") => {
  const cards = new Map(list(world?.circle?.people).map((person) => [fold(person?.name), person])), mirrors = new Set(normalizeMirrors(world?.household?.mirrors).map((mirror) => fold(mirror.name)));
  return peopleOfHisLife(world).flatMap((person) => {
    const key = fold(person.name), card = cards.get(key);
    if (key === fold(to)) return [person];
    if (card?.group === "secret" || card?.hush) return [];
    return [mirrors.has(key) && card ? { ...person, role: clip(card.role, 120) } : person];
  });
};
// Where he studies and works, where a boss, a colleague or a classmate can text from; and where he studies nowhere
// now, what he finished, so nobody takes a young man for a student ("sigh mother still things im styding?",
// HazePURPLEx, 2026-12-14: Fate London's graduate, asked by his mum when term starts).
export const placesOfHisLife = (world) => {
  const c = world?.character && typeof world.character === "object" ? world.character : {};
  const attending = list(c.studies).filter((st) => clean(st?.status || "attending") === "attending");
  const finished = attending.length ? [] : list(c.studies).filter((st) => clean(st?.status) === "finished" && clean(st?.name));
  const year = (st) => clean(st?.ends).match(/^\d{4}/)?.[0] || "";
  return [
    ...attending.map((st) => `studies at ${clean(st.name)}${st.subject ? ` (${clean(st.subject)}${st.year ? `, year ${clean(st.year)}` : ""})` : ""}`),
    ...(finished.length ? [`is not a student any more: he finished ${finished.map((st) => `${st.subject ? `${clean(st.subject)} at ` : ""}${clean(st.name)}${year(st) ? ` in ${year(st)}` : ""}`).join(" and ")}`] : []),
    ...list(c.jobs).filter((job) => clean(job?.status || "working") === "working").map((job) => `works at ${clean(job.name)}${job.role ? ` as ${clean(job.role)}` : ""}`),
  ];
};
// The name a text is filed under: a person on his cards by their name, as the AI may give it by a first name or by who
// they are to him ("Mum", "Margaret"), so their texts stay in one conversation; otherwise as given.
export const resolveTextName = (world, from) => {
  const said = clip(from, 60);
  if (!said) return "";
  const people = peopleOfHisLife(world);
  const key = fold(said);
  // A family word is the card that says it ("Mum" → "His mother"), unless a card has that very name.
  const cards = list(world?.circle?.people);
  if (!cards.some((person) => fold(person?.name) === key)) {
    const at = kinCardIndex(cards, said);
    if (at >= 0 && clip(cards[at]?.name, 60)) return clip(cards[at].name, 60);
  }
  const exact = people.find((person) => fold(person.name) === key);
  if (exact) return exact.name;
  // (A robot of his that can text goes by its own name, before anybody's first name.)
  if (robotTexting(world, said)) return robotNamed(world, said).name;
  const byFirst = people.filter((person) => fold(person.name).split(" ")[0] === key);
  if (byFirst.length === 1) return byFirst[0].name;
  const byRole = people.filter((person) => person.role.split(",").map(fold).some((part) => part && (part === key || part === `his ${key}`)));
  if (byRole.length === 1) return byRole[0].name;
  return said;
};
// Whether someone on his People cards is still a stranger to him: no meeting, no day he has known them since, nothing
// between them, no place in the household's records. Harriet, only ever seen rowing, texted him about his Friday, and
// asked who she was, made up two dinners and a walk home (HazePURPLEx, Fate London, 2026-12-16). By the records alone:
// his circle, friends and agents, and anyone with no card (a new boss), are never strangers here.
const inHousehold = (world, name) => ["brides", "girlfriends", "lovers", "contacts", "sisters", "children"].some((key) => list(world?.household?.[key]).some((entry) => fold(entry?.name) === fold(name)));
export const notMetOnRecord = (world, name) => {
  const card = list(world?.circle?.people).find((person) => fold(person?.name) === fold(name));
  return Boolean(card) && card.group === "people" && neverMet(card) && !inHousehold(world, name);
};
// And nothing has passed between them by text either: one such never texts him first while he plays, and in a time skip
// only by saying how they came by his number (withSkipTexts).
export const strangerToHim = (world, name) => notMetOnRecord(world, name)
  && !normalizePhone(world?.phone).threads.some((thread) => fold(thread.author) === fold(name) && thread.messages.some((message) => message.from === "player"));
// Who knows how he looks (R-1, step 2): whoever has met him by his records, was sent a photo by him, or matched with him
// on the dating app. Never one who knows him only as another man, whose looks aren't these.
export const knowsHisLooks = (world, name) => {
  if (knownToHerAs({ ...world?.character, wearing: "" }, name)) return false;
  if (datingMatch(world?.phone, name) || list(textThreadWith(world?.phone, name)?.messages).some((message) => message.from === "player" && message.photo)) return true;
  const key = fold(name);
  return (list(world?.circle?.people).some((person) => fold(person?.name) === key) || inHousehold(world, name)) && !notMetOnRecord(world, name);
};
// How he looks as they are told it, at a glance: "" where he has set nothing. i18n-ignore: the model's, never shown.
// `mark`: with his mark out of ten, which only somebody known to be a grown-up is told (sceneGate.js ageSaid); one under 18 is told nothing of it.
const glance = (world, mark) => [appearanceText(world?.character, { brief: true }), mark && world?.character?.looks ? `Good-looking: ${world.character.looks} out of 10.` : ""].filter(Boolean).join(" ");
// (A match's age is on their profile till they have a card.)
const agedOf = (world, name, date) => ageSaid(world, name, { date }) || (Number(datingMatch(world?.phone, name)?.age) >= 18 ? "adult" : "");
export const hisLooksLine = (world, name, { date = "" } = {}) => {
  const age = agedOf(world, name, date), told = age === "under" ? "" : glance(world, age === "adult");
  return told && knowsHisLooks(world, name) ? `You know how he looks: ${told}` : "";
};
// The same for a group, said once: nothing of it with anybody under 18 there, and his mark only where all are known to be grown up.
export const groupLooksLine = (world, names, { date = "" } = {}) => {
  const ages = list(names).map((name) => agedOf(world, name, date)), told = ages.includes("under") ? "" : glance(world, ages.every((age) => age === "adult"));
  const seen = told ? list(names).filter((name) => knowsHisLooks(world, name)) : [];
  return seen.length ? `How he looks: ${told}${seen.length < names.length ? ` Only ${seen.join(", ")} ${seen.length > 1 ? "have" : "has"} seen him.` : ""}` : "";
};
// How the dating app weighs his looks: by the mark he gave himself, and by his Charm in a game with the new bars (yourStats.js). i18n-ignore: the model's, never shown.
const likersOf = (world) => { const { likesBack } = statsAtWork(world); return likesBack === null ? "" : `about ${Math.round(likesBack * 100)} in 100 would`; };
export const datingLikesLine = (world) => (world?.character?.looks
  ? `made honestly from his profile, his photos and their taste. His looks are ${world.character.looks} out of 10: ${likersOf(world) || "the better they are, the more of them would"}`
  : `made honestly from his profile and their taste: ${likersOf(world) || "about one in three would, whoever he is"}`);
// What anyone who texts him is told of their past with him: only what is on record.
// i18n-ignore: the model's instructions, never shown.
export const pastWithHimLine = (world, name) => [
  datingMatch(world?.phone, name) && notMetOnRecord(world, name) ? "You and he matched on a dating app and have only texted since: you have never met in person, and know of him only what he has told you." : notMetOnRecord(world, name) ? "YOU HAVE NOT MET HIM, as far as the records show: no meeting, dinner, date, walk or favour has passed between you, and he never gave you his number." : "",
  "Your past with him is only what your card, your texts below and the events tell. Never claim a meeting, a conversation, a promise or a shared memory they do not show. Where they do not show that you know each other and he says so, he is right: never insist.",
].filter(Boolean).join(" ");
// Who `name` is to him, from his cards: a line, or "".
// `date`: with their age that day, where their birthday is known (ages.js).
export const cardLineOf = (world, name, { date = "" } = {}) => {
  const person = peopleOfHisLife(world).find((entry) => fold(entry.name) === fold(name));
  const card = list(world?.circle?.people).find((entry) => fold(entry?.name) === fold(name)), partner = card?.partner, age = date && card ? ageNow(card, date) : null;
  return person ? `${person.name}${age === null ? "" : `, ${age}`}${person.role ? `: ${person.role}` : ""}${partner ? `. Their own relationship: with ${partner}` : ""}${person.notes ? `. ${person.notes}` : ""}` : "";
};

// --- What the AI is told --------------------------------------------------------------------------
// i18n-ignore: the model's instructions, never shown.
// The conversation as whoever answers is shown it: every text since what their memory covers, and that memory first.
export const textThreadLines = (thread, { player = "him" } = {}) => {
  const from = Math.max(0, Math.min(thread?.remembered || 0, list(thread?.messages).length), list(thread?.messages).length - PHONE_SHOWN_MOST);
  return [
    thread?.memory ? `What you remember of your older texts with ${player}: ${thread.memory}` : "",
    threadPromptLines({ ...thread, messages: list(thread?.messages).slice(from) }, { player, most: PHONE_SHOWN_MOST }),
  ].filter(Boolean).join("\n\n");
};
// How many texts are shown whole at most, when the oldest of them are folded into their memory, and how many stay.
export const PHONE_SHOWN_MOST = 90;
export const PHONE_FOLD_FROM = 55;
export const PHONE_FOLD_KEEP = 35;
// The texts ready to be folded into what they remember, as lines, and how many messages that covers; null for none.
// Asked for with an ordinary answer (phoneReplies.js), so it is no request of its own.
export const textsToFold = (thread, { player = "him" } = {}) => {
  const messages = list(thread?.messages);
  const from = Math.min(thread?.remembered || 0, messages.length);
  if (messages.length - from < PHONE_FOLD_FROM) return null;
  const to = messages.length - PHONE_FOLD_KEEP;
  return { to, lines: messages.slice(from, to).slice(-80).map((message) => `${message.from === "player" ? player : thread.author}${message.date ? ` (${message.date})` : ""}: ${clip(message.text, 220)}`).join("\n") };
};

// For the time skip and the Advisor: the texts since the last skip (this round), and how a skip sends one. "" for none
// and no one to send them. `to`: the day the skip lands on, which is his to play with all he arranged for it and after.
export const PHONE_PROMPT_THREADS = 8;
export const PHONE_PROMPT_CHARS = 3200;
// i18n-ignore: the model's instructions, never shown.
export const phoneTextsPromptBlock = (world, { round = 0, player = "the player", skip = false, to = "" } = {}) => {
  const phone = normalizePhone(world?.phone);
  const lines = [];
  let used = 0;
  for (const thread of betweenPeople(phone).reverse().slice(0, PHONE_PROMPT_THREADS)) {
    const fresh = thread.messages.filter((message) => message.round >= Number(round));
    if (!fresh.length) continue;
    const line = `With ${thread.author}${thread.role ? `, ${thread.role}` : ""}:\n${fresh.map((message) => `  ${message.from === "player" ? player : thread.author}${message.here ? ` (face to face, ${message.here})` : message.call ? " (on the phone)" : message.photo ? " (a photo, showing)" : message.sent ? ` (with ${message.sent} sent)` : message.gift ? ` (with a gift: ${message.gift})` : ""}: ${clip(message.text, 400)}`).join("\n")}`;
    if (used + line.length > PHONE_PROMPT_CHARS) break;
    lines.push(line);
    used += line.length;
  }
  for (const line of groupsThisRound(phone, round, player)) if (used + line.length <= PHONE_PROMPT_CHARS + 1200) { lines.push(line); used += line.length; }
  const said = lines.length
    ? [`What ${player} and the people in his life texted each other since the last time skip. Private: only the two know, unless one tells. What they texted is true and the story carries on from it, never against it: what was promised, arranged or let slip, and what each said of where they are, what they are doing and what is going on at home.`, ...lines,
      ...(skip && to ? [`This period ends on the morning of ${to}. Whatever they arranged for that day or later has not happened yet: ${player} plays it himself when it comes, so never play it, bring it forward or write what came of it.`] : [])]
    : [];
  const people = peopleOfHisLife(world);
  const places = placesOfHisLife(world);
  const strangers = people.filter((person) => strangerToHim(world, person.name)).map((person) => person.name);
  const known = people.filter((person) => !strangers.includes(person.name));
  // An organisation writes by text too, as the person who signs for it: a note can only come from a country, so a
  // council's letter came as a text from "United Kingdom" ("people text me under kingdom kingdom", HazePURPLEx,
  // 2026-12-21). He is told this in every skip, even before he has anyone in his life.
  const send = skip
    ? [`Nobody reaches him by a diplomatic note (createdChats), which can only come from a country: anyone who writes to him, a person or someone writing for a council, a company, a school or any office, sends a text, under their own name, with who they write for in its role. People in his life may text him during this period only when something in it gives them a real reason (a plan with him, a night or date coming, news of their own, an answer they owe him, a birthday, work or school): at most one text each, the people closest to him first, a few in all, never for nothing.${waitingOnHim(phone).length ? ` Still waiting for his answer, so they do not text again unless something new and important happens: ${waitingOnHim(phone).join(", ")}.` : ""} Each is a characterUpdates line: text | from: <their name> | role: <who they are to him> | says: <the text, as they would write it>. ${strangers.length ? `NEVER MET HIM: ${strangers.join(", ")}. None of them texts him as if they knew him. One may write only where an event of this period gives them a reason to reach a stranger: they say who they are and how they got his number, and the line adds how: <how they got it>; without it the text is not sent. ` : ""}His people: ${known.map((person) => `${person.name}${person.role ? ` (${person.role})` : ""}`).join("; ") || "none yet"}.${places.length ? ` He ${places.join("; ")}: a boss, a colleague or a classmate there may text too.` : ""}`]
    : [];
  if (!said.length && !send.length) return "";
  return ["[Texts on His Phone]", ...said, ...send].join("\n");
};

// The story as the Advisor last told it, for a text: where he is and what is going on around him now, so that what
// someone texts fits it (where they are, who is home). The newest scene in the Advisor's own thread, without the
// record lines it filed; its opening and its end when it is long. "" for none.
export const PHONE_SCENE_CHARS = 1800;
export const latestSceneText = (advisorMessages, { most = PHONE_SCENE_CHARS } = {}) => {
  const last = [...advisorMessagesFor(advisorMessages, CHIEF_ADVISOR_THREAD)].reverse().find((message) => message?.role === "advisor");
  const scene = String(last?.text ?? "")
    .split("\n")
    .filter((line) => !/^\s*\[[A-Z][A-Z ]+\]/.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (scene.length <= most) return scene;
  const head = Math.floor(most / 4);
  return `${scene.slice(0, head).trim()}\n…\n${scene.slice(scene.length - (most - head)).trim()}`;
};

// The texts a time skip wrote among its lines: "text | from: Mum | role: his mother | says: Sunday lunch?". { from,
// role, text, how } each, in order (`how`: how a stranger came by his number).
export const readTextLines = (lines) => {
  const found = [];
  for (const raw of list(lines).flatMap((entry) => String(entry ?? "").split("\n"))) {
    const tagged = /^\[(?:TEXT|PHONE)\]/i.test(clean(raw));
    const line = clean(raw).replace(/^\[(?:TEXT|PHONE)\]\s*/i, "");
    const headed = /^text\b/i.test(line);
    if (!tagged && !headed) continue;
    const fields = {};
    for (const part of (headed ? line.replace(/^text\b\s*:?\s*/i, "") : line).split("|")) {
      const at = part.indexOf(":");
      if (at < 0) continue;
      fields[fold(part.slice(0, at)).replace(/[^a-z]/g, "")] = clean(part.slice(at + 1));
    }
    const from = clip(fields.from || fields.name || fields.who, 60);
    const text = clean(fields.says || fields.text || fields.message);
    if (from && text) found.push({ from, role: clip(fields.role || fields.who, 120), text, ...(fields.how ? { how: clip(fields.how, 160) } : {}) });
  }
  return found;
};
// The world with a time skip's texts filed, each the day the skip ends.
// At most one text a person in a time skip, their last (the owner, 2026-12-14).
export const withSkipTexts = (world, lines, { date = "", round = 0 } = {}) => {
  const all = readTextLines(lines);
  const texts = all.filter((text, at) => !all.slice(at + 1).some((later) => fold(resolveTextName(world, later.from)) === fold(resolveTextName(world, text.from))));
  if (!texts.length) return { world, texts };
  let phone = normalizePhone(world?.phone);
  for (const text of texts) {
    const author = resolveTextName(world, text.from);
    if (diedOnHisCards(world, author)) continue;
    // A stranger's text with no word of how they came by his number is not sent.
    if (strangerToHim(world, author) && !text.how) continue;
    // (The very text that is already the last thing she wrote: the skip before had it, and it had come again.)
    const last = textThreadWith(phone, author)?.messages.at(-1);
    if (last?.from === "them" && fold(last.text) === fold(text.text)) continue;
    // Who they are to him: his card's word for it first, the skip's only for someone new.
    const role = peopleOfHisLife(world).find((person) => person.name === author)?.role || text.role;
    phone = withText(phone, { author, role }, { from: "them", text: text.text, date, round });
  }
  return { world: { ...world, phone }, texts };
};

// Whether a scene is under way in the Advisor's conversation (runtime/scene.js): nobody texts him first then, and
// what they would have sent waits for the next time (the owner's plan, 2026-12-14: "quiet during scenes").
// A warm beat with no scene opened (one he would open the screen on by hand, scene.js beatWithoutScene) holds them too.
export const sceneHoldsTexts = (advisorMessages) => {
  const chief = advisorMessagesFor(advisorMessages, CHIEF_ADVISOR_THREAD);
  const run = sceneRun(chief);
  return Boolean((run && !run.reported) || beatWithoutScene(chief));
};

// --- A note from someone in his life, written as a diplomatic note -------------------------------------------------
// In a game where he is one person, a time skip sometimes wrote a person's message as a diplomatic note: it came
// through Diplomacy as from "United Kingdom", his country, with her name in its title ("Clem Ashworth: the piece is
// in", the Oxford game, 2026-12-14). Such a note is a text from her. `knownPersonNamed`: the name on his cards or
// records for `name` ("Clem Ashworth" is Clemency Ashworth: the same surname, the first name a short form), or "".
export const knownPersonNamed = (world, name) => {
  const said = clip(name, 60);
  if (!said) return "";
  const people = peopleOfHisLife(world);
  const resolved = resolveTextName(world, said);
  if (people.some((person) => fold(person.name) === fold(resolved))) return people.find((person) => fold(person.name) === fold(resolved)).name;
  const words = fold(said).split(" ").filter(Boolean);
  if (words.length < 2) return "";
  const [first, last] = [words[0], words.at(-1)];
  const bySurname = people.filter((person) => {
    const theirs = fold(person.name).split(" ").filter(Boolean);
    return theirs.length > 1 && theirs.at(-1) === last && (theirs[0].startsWith(first) || first.startsWith(theirs[0]));
  });
  return bySurname.length === 1 ? bySurname[0].name : "";
};
// Splits the notes a turn generated: those from someone in his life (their name heads the title, before ":" or a
// dash) become texts { author, text }; the rest stay notes. Only in a game where he is one person (`person`).
export const notesFromPeople = (world, chats, { person = false } = {}) => {
  if (!person) return { chats: list(chats), texts: [] };
  const texts = [];
  const kept = [];
  for (const chat of list(chats)) {
    const head = clip(String(chat?.title ?? "").split(/\s*(?::|—|–| - )\s*/)[0], 60);
    const author = knownPersonNamed(world, head);
    const said = list(chat?.messages).map((message) => (typeof message === "string" ? message : message?.text)).map((text) => clip(text, 1200)).filter(Boolean);
    if (!author || !said.length || list(chat?.countries).length > 1) { kept.push(chat); continue; }
    for (const text of said) texts.push({ author, text });
  }
  return { chats: kept, texts };
};
