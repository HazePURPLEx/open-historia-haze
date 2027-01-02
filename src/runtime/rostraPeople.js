/*! Open Historia — Rostra's people: profiles, follows and direct messages © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i want more posts each timeskip and it to have more depth, like maybe a DM
// system where you can dm people, should feel more like twitter" (HazePURPLEx,
// 2026-12-07; profiles and follows, and DMs answered straight away).
//
// world.rostra keeps what is the player's own on the network, beside the
// public feed (world.socialFeed, socialFeed.js):
//
//   follows   the accounts the player follows: [{ author, country }]. An
//             account is a person, found by their name exactly (case and
//             spacing aside), as a post's author is written.
//   threads   the player's direct messages, one thread a person:
//             [{ id, author, role, country, messages: [{ from: "player" |
//             "them", text, date, round }], readTo }]. `readTo` is how many
//             of its messages the player has seen.
//
// A profile is drawn from the feed (profileOf): the person's newest role and
// country, their posts, and a follower count drawn as the counts under a post
// are (from their reach and a seeded luck), never stored.
//
// What the time skip is told: whom the player follows, and the private
// messages since the last skip (rostraPrivatePromptBlock), as private words
// that only the two know. The feed request after a skip is asked to let the
// people the player follows post (socialFeed.js rostraPeriodRules).
//
// And what makes it a network: his accounts and followers, what he liked, trends, notifications (rostraNetwork.js).
//
// Plain data and rules, no React and no AI, so node can test them.
import { networkOf } from "./rostraNetwork.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const same = (left, right) => Boolean(fold(left)) && fold(left) === fold(right);
const list = (value) => (Array.isArray(value) ? value : []);
const clip = (value, limit) => {
  const text = clean(value);
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
};
// A message keeps its line breaks, but no run of blank lines.
const messageText = (value, limit) => {
  const text = String(value ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
};
const DATE = /^-?\d{1,6}-\d{2}-\d{2}$/;

export const ROSTRA_FOLLOWS_MOST = 200;
export const ROSTRA_THREADS_MOST = 60;
export const ROSTRA_MESSAGES_MOST = 80;
// How long a direct message may be: the player's box counts to it; a reply the
// model writes longer is kept to the second.
export const DM_MAX_CHARS = 1000;
const REPLY_LIMIT = 1200;

const normalizeFollow = (raw) => {
  const author = clip(raw?.author ?? raw, 60);
  return author ? { author, country: clip(raw?.country, 80) } : null;
};
// (A phone holds thousands of them and one skip asks for them hundreds of times over: each is read once. Nothing changes a message in place.)
const read = new WeakMap();
const normalizeMessage = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  if (!read.has(raw)) { const message = readMessage(raw); read.set(raw, message); if (message) read.set(message, message); }
  return read.get(raw);
};
const readMessage = (raw) => {
  const text = messageText(raw?.text, raw?.from === "player" ? DM_MAX_CHARS : REPLY_LIMIT);
  if (!text) return null;
  return {
    from: raw?.from === "player" ? "player" : "them",
    text,
    date: DATE.test(clean(raw?.date)) ? clean(raw.date) : "",
    round: Math.max(0, Math.trunc(Number(raw?.round)) || 0),
    // His phone's texts (phoneTexts.js): one more of the same burst, and the plan it settled (schedule.js, by id).
    ...(raw?.more === true ? { more: true } : {}),
    ...(clip(raw?.plan, 60) ? { plan: clip(raw.plan, 60) } : {}),
    // What came with it: money sent ("£50"), a gift, a photo told in words, or said on a call.
    ...(clip(raw?.sent, 30) ? { sent: clip(raw.sent, 30) } : {}),
    ...(clip(raw?.gift, 120) ? { gift: clip(raw.gift, 120) } : {}),
    ...(raw?.photo === true ? { photo: true } : {}),
    ...(clip(raw?.call, 40) ? { call: clip(raw.call, 40) } : {}),
    // (Said face to face, and where: its `call` is then the talk it was part of. `done`: it was done and not said. talk/told.js.)
    ...(clip(raw?.here, 80) ? { here: clip(raw.here, 80), ...(raw?.done === true ? { done: true } : {}) } : {}),
    // The Advisor's draft it was sent from (GameUI/advisorDrafts.js), so the draft says it went.
    ...(clip(raw?.fromDraft, 120) ? { fromDraft: clip(raw.fromDraft, 120) } : {}),
    // A message of his (a gift too) whose answer has not come yet (true, or the id of what he offered them in it), so one cut off can be asked for again.
    ...(raw?.from === "player" && raw?.waits ? { waits: raw.waits === true || clip(raw.waits, 60) } : {}),
  };
};
// (A phone thread's own, phoneTexts.js: how they text, what they remember of older texts and how many of the first
// messages that covers, and the last day a text moved how they see him.)
const threadExtras = (raw, dropped) => ({
  ...(clip(raw?.style, 160) ? { style: clip(raw.style, 160) } : {}),
  ...(clip(raw?.memory, 1200) ? { memory: clip(raw.memory, 1200), remembered: Math.max(0, (Math.trunc(Number(raw?.remembered)) || 0) - dropped) } : {}),
  ...(DATE.test(clean(raw?.felt)) ? { felt: clean(raw.felt) } : {}),
  // (How worked up dirty texts have her, and the day: dirtyTexts.js.)
  ...(Number(raw?.heat) > 0 && DATE.test(clean(raw?.heatOn)) ? { heat: Math.min(100, Math.round(Number(raw.heat))), heatOn: clean(raw.heatOn) } : {}),
});
const normalizeThread = (raw, most = ROSTRA_MESSAGES_MOST) => {
  const author = clip(raw?.author, 60);
  if (!author) return null;
  const every = list(raw?.messages).map(normalizeMessage).filter(Boolean);
  const messages = every.slice(-most);
  return {
    ...threadExtras(raw, every.length - messages.length),
    id: clip(raw?.id, 40),
    author,
    // (As long as a card's own words for them: people.js cardRoleOf.)
    role: clip(raw?.role, 120),
    country: clip(raw?.country, 80),
    // (The id of a robot he built, where it is one and no person: robotPeople.js.)
    ...(clip(raw?.robot, 60) ? { robot: clip(raw.robot, 60) } : {}),
    messages,
    readTo: Math.max(0, Math.min(messages.length, Math.trunc(Number(raw?.readTo)) || 0)),
  };
};

// `most`: how many messages a thread keeps (his phone keeps far more than Rostra).
export const normalizeRostra = (raw, { most = ROSTRA_MESSAGES_MOST } = {}) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  // (Each person once, by their folded name: true the first time it is met. His phone comes through here too, with everybody who texts him.)
  const firstOf = () => { const met = new Set(); return (author) => { const key = fold(author); if (key && met.has(key)) return false; met.add(key); return true; }; };
  const follows = [], followed = firstOf();
  for (const entry of list(source.follows)) {
    const follow = normalizeFollow(entry);
    if (follow && followed(follow.author)) follows.push(follow);
  }
  const threads = [], written = firstOf();
  const taken = new Set();
  for (const entry of list(source.threads)) {
    const thread = normalizeThread(entry, most);
    if (!thread || !written(thread.author)) continue;
    let id = thread.id;
    for (let n = threads.length + 1; !id || taken.has(id); n += 1) id = `dm${n}`;
    taken.add(id);
    threads.push({ ...thread, id });
  }
  return { follows: follows.slice(-ROSTRA_FOLLOWS_MOST), threads: threads.slice(-ROSTRA_THREADS_MOST), ...networkOf(source) };
};

// --- Follows -----------------------------------------------------------------------

export const isFollowing = (rostra, author) => normalizeRostra(rostra).follows.some((follow) => same(follow.author, author));
// Followed (`on`) or not.
export const withFollow = (rostra, { author, country = "" } = {}, on = true) => {
  const r = normalizeRostra(rostra);
  const name = clip(author, 60);
  if (!name) return r;
  const rest = r.follows.filter((follow) => !same(follow.author, name));
  return normalizeRostra({ ...r, follows: on ? [...rest, { author: name, country }] : rest });
};
// The feed's posts by the people the player follows, newest first.
export const followingPosts = (posts, rostra) => {
  const follows = normalizeRostra(rostra).follows;
  return list(posts).filter((post) => post?.kind !== "player" && follows.some((follow) => same(follow.author, post?.author)));
};

// Everybody the search knows by name, each once: who has posted (`posts` oldest first, their newest word on who they are standing), who he
// follows whether or not they have posted yet (BUGS.md B-128), and the people of his own life. `now` says who somebody is today.
export const everyoneOn = ({ posts = [], rostra = null, people = [], now = (person) => person } = {}) => {
  const all = new Map();
  const add = (person) => { const key = fold(person.author); if (key && !all.has(key)) all.set(key, person); };
  for (const post of [...list(posts)].reverse()) if (post?.kind !== "player") add(now({ author: post.author, role: post.role, country: post.country, reach: post.reach }));
  for (const person of list(people)) add({ author: person.name, role: person.role, country: "" });
  for (const follow of normalizeRostra(rostra).follows) add(now({ author: follow.author, role: "", country: follow.country || "" }));
  return [...all.values()];
};

// --- Profiles ----------------------------------------------------------------------

// The same seeded luck the counts under a post use (socialFeed.js), for a person.
const seeded = (text) => {
  let hash = 2166136261;
  for (const char of String(text)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return ((hash >>> 0) % 10000) / 10000;
};
// How many follow a person, by the reach the skip gave them.
const REACH_FOLLOWERS = Object.freeze({ leader: 25e6, official: 1.8e6, famous: 40e6, ordinary: 900 });
const VOICE_FOLLOWERS = 450e3;
// A person on Rostra, from the feed: { author, role, country, reach, posts (newest first), followers } or null.
// `posts` as socialFeedView gives them (newest first).
export const profileOf = (posts, author) => {
  const theirs = list(posts).filter((post) => post?.kind !== "player" && same(post?.author, author));
  if (!theirs.length) return null;
  const newest = theirs[0];
  const reach = theirs.find((post) => post.reach)?.reach || "";
  const base = REACH_FOLLOWERS[reach] ?? (newest.kind === "everyday" ? REACH_FOLLOWERS.famous / 4 : VOICE_FOLLOWERS);
  return {
    author: newest.author,
    role: theirs.find((post) => post.role)?.role || "",
    country: theirs.find((post) => post.country)?.country || "",
    reach,
    posts: theirs,
    followers: Math.round(base * (0.4 + seeded(fold(newest.author)) * 1.6)),
  };
};

// --- Direct messages ---------------------------------------------------------------

export const threadWith = (rostra, author, options) => normalizeRostra(rostra, options).threads.find((thread) => same(thread.author, author)) || null;
// The threads, the one with the newest message first.
export const threadsByNewest = (rostra) => [...normalizeRostra(rostra).threads].reverse();
// A message added to the thread with `person` ({ author, role, country }), which is opened if there is none; the
// newest thread moves to the end. A message the player wrote and has seen is read.
// Whether a conversation ends with these words of his: they went, no answer came, and sent again they are not to stand there twice (BUGS.md B-513).
export const endsWithHis = (thread, text) => { const last = thread?.messages?.at(-1); return last?.from === "player" && last.text === normalizeMessage({ from: "player", text })?.text; };
export const withNoneWaiting = (messages) => list(messages).map((message) => { if (!message.waits) return message; const { waits: _answered, ...rest } = message; return rest; });
// One of his that was read and left at that: nothing is waiting there any more.
export const withLeftOnRead = (rostra, author, options = {}) => {
  const r = normalizeRostra(rostra, options);
  return { ...r, threads: r.threads.map((thread) => (same(thread.author, author) ? { ...thread, messages: withNoneWaiting(thread.messages) } : thread)) };
};
export const withDirectMessage = (rostra, person = {}, message = {}, options = {}) => {
  const r = normalizeRostra(rostra, options);
  const author = clip(person.author, 60);
  const kept = normalizeMessage(message);
  if (!author || !kept) return r;
  const old = r.threads.find((thread) => same(thread.author, author));
  // (Whatever is said next, by either of them, nothing before it is waiting any more.)
  const messages = [...withNoneWaiting(old?.messages || []), kept];
  const thread = {
    ...old,
    id: old?.id || "",
    author: old?.author || author,
    role: clip(person.role, 90) || old?.role || "",
    country: clip(person.country, 80) || old?.country || "",
    ...(clip(person.robot, 60) || old?.robot ? { robot: clip(person.robot, 60) || old.robot } : {}),
    messages,
    readTo: kept.from === "player" ? messages.length : Math.min(old?.readTo ?? 0, messages.length),
  };
  return normalizeRostra({ ...r, threads: [...r.threads.filter((entry) => entry !== old), thread] }, options);
};
export const withThreadRead = (rostra, author, options = {}) => {
  const r = normalizeRostra(rostra, options);
  return normalizeRostra({ ...r, threads: r.threads.map((thread) => (same(thread.author, author) ? { ...thread, readTo: thread.messages.length } : thread)) }, options);
};
// How many threads hold a message the player has not seen.
export const unreadThreads = (rostra) => normalizeRostra(rostra).threads.filter((thread) => thread.readTo < thread.messages.length).length;

// --- What the AI is told ----------------------------------------------------------

// For the reply to a direct message (gameplay.js answerRostraMessage): the conversation so far, oldest first.
// i18n-ignore: the model's instructions, never shown.
export const threadPromptLines = (thread, { player = "the player", most = 24 } = {}) => list(thread?.messages)
  .slice(-most)
  .map((message) => `${message.from === "player" ? player : thread.author}${message.date ? ` (${message.date})` : ""}${message.here ? ` [${message.done ? "" : "said "}face to face, ${message.here}]` : message.call ? " [said on the phone]" : message.sent ? ` [sent them ${message.sent}]` : message.gift ? ` [had a gift delivered to them: ${message.gift}; the note with it]` : message.photo ? " [a photo, showing]" : ""}: ${message.text}`)
  .join("\n");

// For the time skip: the private messages of the period (those of this round, which the skip ends) and whom the player
// follows. "" for nothing.
export const ROSTRA_PRIVATE_THREADS = 8;
export const ROSTRA_PRIVATE_CHARS = 3600;
// i18n-ignore: the model's instructions, never shown.
export const rostraPrivatePromptBlock = (rostra, { round = 0, leader = "the player's leader" } = {}) => {
  const r = normalizeRostra(rostra);
  const lines = [];
  let used = 0;
  for (const thread of [...r.threads].reverse().slice(0, ROSTRA_PRIVATE_THREADS)) {
    const fresh = thread.messages.filter((message) => message.round >= Number(round));
    if (!fresh.length) continue;
    const line = `With ${thread.author}${thread.role ? `, ${thread.role}` : ""}${thread.country ? ` (${thread.country})` : ""}:\n${fresh.map((message) => `  ${message.from === "player" ? leader : thread.author}: ${clip(message.text, 400)}`).join("\n")}`;
    if (used + line.length > ROSTRA_PRIVATE_CHARS) break;
    lines.push(line);
    used += line.length;
  }
  if (!lines.length) return "";
  return [
    "[Private Messages on Rostra]",
    `What ${leader} said in private messages since the last time skip, and the answers. They are private: only the two of them know, unless one of them leaks it or a spy service reads it. What was promised, agreed, threatened or let slip binds them as it would in person: carry it into the events where it matters, and let them act on it.`,
    ...lines,
  ].join("\n");
};
