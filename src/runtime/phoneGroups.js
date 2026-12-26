/*! Open Historia — his phone's group chats and dating app © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Group chats with two or more people … a dating app, 18+ only" (the phone plan, HazePURPLEx, 2026-12-16), kept in
// world.phone beside his conversations (phoneTexts.js normalizePhone):
//   groups: [{ id, name, members: [names on his cards], messages: [{ from: "player" or a member, text, date, round }],
//              readTo }]   (`waits` on his last message while nobody has answered it yet: phoneMessages.jsx says what for)
//   dating: { looking: "women" | "men" | "everyone", profiles: [{ id, name, age, job, bio, looks, personality, likes,
//              opener, seen: "" | "liked" | "passed", date }] }
// `likes`: whether they would like him back, settled when they are written and never told before he answers: a match is
// both of theirs to make. Everyone on it is 18 or over, he included.
//
// Pure, and runs in bare node.

import { isGameDate } from "./gameDates.js";

export const GROUPS_MOST = 20;
export const GROUP_MEMBERS_MOST = 6;
export const GROUP_MESSAGES_MOST = 1500;
export const GROUP_REPLIES_MOST = 5;
export const GROUP_SHOWN = 40;
export const DATING_LOOKING = Object.freeze(["women", "men", "everyone"]);
const DATING_KEPT = 120;

const TEXT_MOST = 1200;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 400) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value, 120).toLocaleLowerCase();
const whole = (value) => Math.max(0, Math.trunc(Number(value)) || 0);

const normalizeGroup = (raw) => {
  const members = [...new Map(list(raw?.members).map((name) => clean(name, 60)).filter(Boolean).map((name) => [fold(name), name])).values()].slice(0, GROUP_MEMBERS_MOST);
  const id = clean(raw?.id, 40);
  if (!id || members.length < 2) return null;
  const messages = list(raw?.messages).map((message, index, all) => {
    const text = String(message?.text ?? "").trim().slice(0, TEXT_MOST);
    const from = message?.from === "player" ? "player" : members.find((name) => fold(name) === fold(message?.from)) || "";
    return text && from ? { from, text, date: isGameDate(message.date) ? message.date : "", round: whole(message.round), ...(clean(message.plan, 60) ? { plan: clean(message.plan, 60) } : {}), ...(message.waits === true && from === "player" && index === all.length - 1 ? { waits: true } : {}) } : null;
  }).filter(Boolean).slice(-GROUP_MESSAGES_MOST);
  return { id, name: clean(raw?.name, 60) || members.map((name) => name.split(" ")[0]).join(", "), members, messages, readTo: Math.min(messages.length, whole(raw?.readTo)) };
};
export const normalizeGroups = (raw) => [...new Map(list(raw).map(normalizeGroup).filter(Boolean).map((group) => [group.id, group])).values()].slice(-GROUPS_MOST);

// One group changed or added; the rest as they were.
const put = (phone, group) => ({ ...phone, groups: normalizeGroups([...normalizeGroups(phone?.groups).filter((entry) => entry.id !== group.id), group]) });
export const groupOf = (phone, id) => normalizeGroups(phone?.groups).find((group) => group.id === id) || null;
export const withNewGroup = (phone, { id, name = "", members = [] }) => put(phone, { id, name, members, messages: [], readTo: 0 });
export const withoutGroup = (phone, id) => ({ ...phone, groups: normalizeGroups(phone?.groups).filter((group) => group.id !== id) });
export const withGroupRead = (phone, id) => { const group = groupOf(phone, id); return group ? put(phone, { ...group, readTo: group.messages.length }) : phone; };
// Messages added to a group: his own read at once, theirs not.
export const withGroupMessages = (phone, id, messages) => {
  const group = groupOf(phone, id);
  if (!group) return phone;
  const next = [...group.messages, ...messages];
  return put(phone, { ...group, messages: next, readTo: messages.at(-1)?.from === "player" ? next.length : group.readTo });
};
// Whether it ends with these words of his, as a group keeps them: longer ones than a private message does.
export const groupEndsWithHis = (group, text) => { const last = group?.messages?.at(-1); return last?.from === "player" && last.text.trim() === String(text ?? "").trim().slice(0, TEXT_MOST).trim(); };
// His last message there, read by all of them and left at that.
export const withGroupLeft = (phone, id) => { const group = groupOf(phone, id); return group ? put(phone, { ...group, messages: group.messages.map(({ waits: _over, ...message }) => message) }) : phone; };
export const groupLines = (group, { player = "him", most = GROUP_SHOWN } = {}) => list(group?.messages).slice(-most)
  .map((message) => `${message.from === "player" ? player : message.from}${message.date ? ` (${message.date})` : ""}: ${message.text}`).join("\n");
// What the group says back, each by a member, at most GROUP_REPLIES_MOST: whoever is not in it says nothing.
export const readGroupAnswer = (group, payload) => list(payload?.messages).map((message) => ({ from: list(group?.members).find((name) => fold(name) === fold(message?.from) || fold(name).split(" ")[0] === fold(message?.from)) || "", text: String(message?.text ?? "").trim().slice(0, 600) }))
  .filter((message) => message.from && message.text).slice(0, GROUP_REPLIES_MOST);
// For the time skip and the Advisor: what was said in his groups this round.
export const groupsThisRound = (phone, round, player) => normalizeGroups(phone?.groups).map((group) => {
  const fresh = group.messages.filter((message) => message.round >= Number(round));
  return fresh.length ? `Group chat "${group.name}" (${group.members.join(", ")}), which all of them see:\n${fresh.slice(-20).map((message) => `  ${message.from === "player" ? player : message.from}: ${clean(message.text, 300)}`).join("\n")}` : "";
}).filter(Boolean);

// --- Dating ---------------------------------------------------------------------------------------------

const normalizeDate = (raw) => {
  const name = clean(raw?.name, 60);
  const age = whole(raw?.age);
  if (!name || age < 18 || age > 99) return null;
  return {
    id: clean(raw?.id, 60) || `date-${fold(name).replace(/[^a-z0-9]+/g, "-")}`, name, age, job: clean(raw?.job, 120), bio: clean(raw?.bio, 400), looks: clean(raw?.looks, 400), personality: clean(raw?.personality, 300),
    likes: raw?.likes === true, opener: clean(raw?.opener, 300), seen: ["liked", "passed"].includes(raw?.seen) ? raw.seen : "", date: isGameDate(raw?.date) ? raw.date : "",
  };
};
export const normalizeDating = (raw) => ({
  looking: DATING_LOOKING.includes(raw?.looking) ? raw.looking : "women",
  profiles: [...new Map(list(raw?.profiles).map(normalizeDate).filter(Boolean).map((entry) => [fold(entry.name), entry])).values()].slice(-DATING_KEPT),
});
export const withLooking = (phone, looking) => ({ ...phone, dating: normalizeDating({ ...normalizeDating(phone?.dating), looking }) });
// New people on it, as the AI wrote them: nobody under 18, nobody he already knows, nobody he has seen there.
export const withDates = (phone, profiles, { known = [], date = "" } = {}) => {
  const dating = normalizeDating(phone?.dating);
  const taken = new Set([...known, ...dating.profiles.map((entry) => entry.name)].map(fold));
  const fresh = list(profiles).map((entry) => normalizeDate({ ...entry, likes: entry?.likesHim === true, seen: "", id: "", date })).filter((entry) => entry && !taken.has(fold(entry.name)));
  return { phone: { ...phone, dating: normalizeDating({ ...dating, profiles: [...dating.profiles, ...fresh] }) }, added: fresh.length };
};
export const datesToSee = (phone) => normalizeDating(phone?.dating).profiles.filter((entry) => !entry.seen);
export const withDateSeen = (phone, id, seen) => { const dating = normalizeDating(phone?.dating); return { ...phone, dating: { ...dating, profiles: dating.profiles.map((entry) => (entry.id === id ? { ...entry, seen } : entry)) } }; };
export const datingMatch = (phone, name) => normalizeDating(phone?.dating).profiles.find((entry) => entry.seen === "liked" && entry.likes && fold(entry.name) === fold(name)) || null;
