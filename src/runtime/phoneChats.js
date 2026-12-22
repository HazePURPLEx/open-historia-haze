/*! Open Historia — his Diplomacy conversations, on his phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "is it possible to just disable the diplomacy screen all together so it only uses the phone, the diplomacy was for
// the country stuff" (HazePURPLEx, 2026-12-16). In a game where he is one person there is no Diplomacy panel
// (GameUI/hudDock.js usesPhoneForChats), so whatever is written to the game's chats, by a save from before or by
// anything that still writes there, is brought over to his phone: one person is a conversation, several a group chat.
// The chats themselves are left as they are, and world.phone.brought remembers how many messages of each have come.
//
// Pure, and runs in bare node.

import { isGameDate } from "./gameDates.js";
import { GROUP_MEMBERS_MOST, groupOf, normalizeGroups, withNewGroup } from "./phoneGroups.js";
import { knownPersonNamed, normalizePhone, peopleOfHisLife, resolveTextName, textThreadWith, withText, withThreadKept } from "./phoneTexts.js";
import { isRealCountryName, ownerIdentityKey } from "./ownerNames.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const THEIRS = new Set(["leader", "assistant", "npc"]);
const dayOf = (value) => (isGameDate(clean(value).slice(0, 10)) ? clean(value).slice(0, 10) : "");

// A chat's messages as his phone keeps them, with who said each: [{ from: "player" | name, text, date }].
const saidIn = (chat, only = "") => list(chat?.messages).map((message) => {
  const role = fold(message?.role);
  const text = String(message?.text ?? "").trim();
  const from = role === "user" ? "player" : THEIRS.has(role) ? only || clean(message?.speaker) : "";
  return text && from ? { from, text, date: dayOf(message?.time ?? message?.date) } : null;
}).filter(Boolean);

// Older lines set among the ones already there by their day; the counts kept beside them still cover what they covered.
const merged = (had, came) => {
  const rows = [...came.map((message, index) => ({ message, order: index, was: -1 })), ...had.map((message, index) => ({ message, order: came.length + index, was: index }))];
  rows.sort((a, b) => (a.message.date && b.message.date ? a.message.date.localeCompare(b.message.date) : 0) || a.order - b.order);
  const upTo = (count) => (count > 0 ? rows.findIndex((row) => row.was === count - 1) + 1 : 0);
  return { messages: rows.map((row) => row.message), upTo };
};

// Whether a chat's side is a country, by the world's own records: a real country's name, a polity of the game's, or his
// own country. A country is no person: what it writes is kept as a conversation of its own under the chat's title,
// marked with the country (`country`, as a leader's line is), so no card is made for it and two of its chats are never
// one ("people text me under kingdom kingdom", HazePURPLEx, 2026-12-21: a council's letter, a note from "United Kingdom",
// came as a text from "United Kingdom", with a card for them in People).
const isCountry = (world, name) => {
  const key = ownerIdentityKey(name);
  if (!key) return false;
  const records = [world?.polityOverrides, world?.countryStats].flatMap((map) => (map && typeof map === "object" ? Object.keys(map) : []));
  return isRealCountryName(name) || [...records, world?.character?.settings?.country].some((one) => ownerIdentityKey(one) === key);
};

// Whether someone he knows goes by exactly that name, so a friend called Georgia, Jordan or Chad is herself and not the
// country (BUGS.md B-9). Never his own country, whatever a card is called.
const isHisPerson = (world, name) => ownerIdentityKey(name) !== ownerIdentityKey(world?.character?.settings?.country)
  && peopleOfHisLife(world).some((person) => fold(person.name) === fold(name));

// The name such a conversation goes by: its title, with its country where that is someone's name, or already the name of
// another conversation (one of his people's, or another country's).
const titleFor = (world, phone, title, country) => {
  const said = clean(title).slice(0, 60).trim() || country;
  const had = textThreadWith(phone, said);
  if (had ? fold(had.country) === fold(country) : !knownPersonNamed(world, said)) return said;
  return `${said.slice(0, Math.max(1, 57 - country.length)).trim()} (${country})`.slice(0, 60);
};

// { world, news: [{ from, text }] }: the world with every message not brought yet on his phone, and what came new. The
// first time, what was in his chats is old and read; after that, what arrives waits to be read.
export const withChatsOnPhone = (world, chats, { mine = [], round = 0 } = {}) => {
  const before = normalizePhone(world?.phone);
  const first = !before.brought;
  const brought = { ...(before.brought || {}) };
  const own = new Set(mine.map(fold).filter(Boolean));
  let phone = before;
  const news = [];
  for (const chat of list(chats)) {
    const id = clean(chat?.id);
    // (An institution's council or hearing is a state's business, and he is none.)
    if (!id || chat.institutionId || chat.lifecycleInstitutionId) continue;
    const every = list(chat.messages).length;
    // (Rolled back, a chat is shorter than what came from it: what it says from here on is new again.)
    const from = Math.min(brought[id] || 0, every);
    if (from === every) { if (brought[id] > every) brought[id] = every; continue; }
    brought[id] = every;
    const sides = [...new Map(list(chat.countries).map((side) => clean(typeof side === "string" ? side : side?.name || side?.code)).filter((name) => name && !own.has(fold(name))).map((name) => [fold(name), name])).values()];
    const country = sides.length === 1 && isCountry(world, sides[0]) && !isHisPerson(world, sides[0]) ? sides[0] : "";
    const others = country ? [titleFor(world, phone, chat.title, country)] : sides.map((name) => resolveTextName(world, name));
    const rest = { ...chat, messages: list(chat.messages).slice(from) };
    if (others.length === 1) {
      const came = saidIn(rest, others[0]).map((message) => ({ from: message.from === "player" ? "player" : "them", text: message.text, date: message.date, round: first ? 0 : round }));
      if (!came.length) continue;
      const had = textThreadWith(phone, others[0]);
      const { messages, upTo } = first && had ? merged(had.messages, came) : { messages: [...(had?.messages || []), ...came], upTo: (count) => count };
      phone = withText(phone, { author: others[0], role: had?.role || "", ...(country ? { country } : {}) }, came.at(-1));
      phone = withThreadKept(phone, others[0], { messages, remembered: upTo(had?.remembered || 0), readTo: first ? (had && had.readTo < had.messages.length ? upTo(had.readTo) : messages.length) : had?.readTo || 0 });
      if (!first && came.at(-1).from === "them") news.push({ from: others[0], text: came.at(-1).text });
    } else if (others.length > 1) {
      const members = others.slice(0, GROUP_MEMBERS_MOST);
      const came = saidIn(rest).map((message) => ({ ...message, from: message.from === "player" ? "player" : members.find((name) => fold(name) === fold(resolveTextName(world, message.from))) || "", round: first ? 0 : round })).filter((message) => message.from);
      if (!came.length) continue;
      const key = `chat-${id}`.slice(0, 40);
      if (!groupOf(phone, key)) phone = withNewGroup(phone, { id: key, name: clean(chat.title), members });
      phone = { ...phone, groups: normalizeGroups(phone.groups).map((group) => (group.id === key ? { ...group, messages: [...group.messages, ...came], readTo: first ? group.messages.length + came.length : group.readTo } : group)) };
      const last = came.at(-1);
      if (!first && last.from !== "player") news.push({ from: last.from, text: last.text, group: key });
    }
  }
  if (!first && JSON.stringify(brought) === JSON.stringify(before.brought)) return { world, news };
  return { world: { ...world, phone: normalizePhone({ ...phone, brought }) }, news };
};
