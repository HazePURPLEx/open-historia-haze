/*! Open Historia — Rostra as a network: accounts, followers, likes, trends, notifications © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i would like to rework rostra, atm its barely anything i want it to work like a proper social media" (HazePURPLEx,
// 2026-12-17; Twitter and Instagram in one, answered by time skips only, tied to the people he knows, his ventures, his
// stats and his identities). The posts stay in world.socialFeed (socialFeed.js) and his follows and messages in
// world.rostra (rostraPeople.js), which now also keeps, only where there is any:
//
//   accounts  his accounts: { key, followers, bio, fans: [names who follow him] }. key "" is his own, "as:<id>" an
//             identity's (runtime/character.js), "v:<id>" a venture's (runtime/ventures.js), "co:<name>" one of his
//             companies' ("just about company and personal accounts", HazePURPLEx, 2026-12-18; socialManager.js).
//   likes     the posts he liked, by id; reposts: those he shared
//   trends    { round, list: [{ topic, posts, about }] }, the newest period's
//   marks     what happened that no post tells: [{ n, round, date, kind, account, who, post, count }]
//   seen      the newest notification he has looked at
//   left      who has stopped leading a country in this game: [{ name, title, country }] (leadersChanged.js), so nobody goes on
//             posting as its Prime Minister (rostraNow.js)
//
// The request after a skip says how each post of his went, in one word (WENT), and who followed him; every number is the
// game's (settleNetwork): views from his followers and how it went, likes and followers from the views, users for the
// venture it was about, and his Public profile from a post that took off. Nothing here takes anything away from him.
//
// Plain data and rules, no React and no AI.
import { diffGameDays, isGameDate } from "./gameDates.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);
const clip = (value, most) => { const text = clean(value); return text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text; };
const whole = (value, most = 8e9) => Math.max(0, Math.min(most, Math.round(Number(value) || 0)));
export const seededLuck = (text) => {
  let hash = 2166136261;
  for (const char of String(text)) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  return (hash >>> 0) / 4294967296;
};

// (`accounts`: he may have sixty businesses, their companies and the men he goes by.)
const MOST = Object.freeze({ accounts: 160, marked: 400, marks: 120, trends: 8, fans: 80, left: 600 });
export const BIO_MOST = 160;
export const WENT = Object.freeze(["ignored", "quiet", "liked", "big", "viral", "backlash"]);
const MARK_KINDS = new Set(["follow", "like", "gain", "big", "viral", "backlash"]);

// Whoever has stopped leading a country: in ten years of history some three hundred and fifty. One list is looked over once, however often it is asked for.
const looked = new WeakSet();
const leftOf = (raw) => {
  if (looked.has(raw)) return raw;
  const left = list(raw).map((one) => ({ name: clip(one?.name, 60), title: clip(one?.title, 90), country: clip(one?.country, 80) })).filter((one) => one.name && one.country).slice(-MOST.left);
  looked.add(left);
  return left;
};

// --- What is kept -----------------------------------------------------------------------------------
// Only the parts that hold something, so a save (or his phone, which keeps threads the same way) without them is as it was.
export const networkOf = (raw) => {
  const accounts = [];
  for (const entry of list(raw?.accounts)) {
    if (!entry || typeof entry !== "object") continue;
    const key = clip(entry.key, 80);
    if (accounts.some((kept) => kept.key === key)) continue;
    const fans = [...new Map(list(entry.fans).map((name) => [fold(name), clip(name, 60)]).filter(([name]) => name)).values()].slice(-MOST.fans);
    accounts.push({ key, followers: whole(entry.followers), ...(clip(entry.bio, BIO_MOST) ? { bio: clip(entry.bio, BIO_MOST) } : {}), ...(fans.length ? { fans } : {}) });
  }
  const ids = (value) => [...new Set(list(value).map(clean).filter((id) => /^p\d{1,7}$/.test(id)))].slice(-MOST.marked);
  const trends = list(raw?.trends?.list).map((trend) => ({ topic: clip(trend?.topic, 40), posts: whole(trend?.posts, 5e7), about: clip(trend?.about, 120) })).filter((trend) => trend.topic).slice(0, MOST.trends);
  const marks = list(raw?.marks).filter((mark) => MARK_KINDS.has(mark?.kind) && Number(mark.n) > 0).map((mark) => ({
    n: Number(mark.n), round: whole(mark.round), date: clip(mark.date, 14), kind: mark.kind, account: clip(mark.account, 80),
    ...(clip(mark.who, 60) ? { who: clip(mark.who, 60) } : {}), ...(clip(mark.post, 12) ? { post: clip(mark.post, 12) } : {}), ...(whole(mark.count) ? { count: whole(mark.count) } : {}),
  })).slice(-MOST.marks);
  const likes = ids(raw?.likes);
  const reposts = ids(raw?.reposts);
  const left = leftOf(raw?.left);
  return {
    // (His own is the first there is and the last to go: at forty accounts it was dropped, and he began again from nobody.)
    ...(accounts.length ? { accounts: accounts.length > MOST.accounts ? [...accounts.filter((one) => one.key === ""), ...accounts.filter((one) => one.key !== "").slice(1 - MOST.accounts)] : accounts } : {}),
    ...(likes.length ? { likes } : {}),
    ...(reposts.length ? { reposts } : {}),
    ...(trends.length ? { trends: { round: whole(raw.trends.round), list: trends } } : {}),
    ...(marks.length ? { marks } : {}),
    ...(Number(raw?.seen) > 0 ? { seen: Number(raw.seen) } : {}),
    ...(left.length ? { left } : {}),
  };
};

// --- His accounts -----------------------------------------------------------------------------------
export const ownKey = (post) => (post?.ven ? `v:${clean(post.ven)}` : post?.co ? `co:${fold(post.co)}` : post?.as ? `as:${clean(post.asId) || fold(post.as)}` : "");
// How many follow somebody as known as that (0 to 100): nobody has about forty, an unknown of 20 a few hundred, a name
// people half know 18,000, the most famous there are 8 million.
export const followersForFame = (fame) => Math.round(40 * 10 ** (Math.max(0, Math.min(100, Number(fame) || 0)) / 100 * 5.3));
// His accounts now: himself, each identity he can still use, each venture that is out. `person` false: a country's
// leader, with a leader's following.
// A leader's start, as his own account is first made when he is not one person: 22 million or so.
const leaderStart = (name) => whole(2.2e7 * (0.75 + seededLuck(`:${name}`) * 0.5));
export const accountsOf = (world, { person = true, author = "", role = "", fame = 0, identities = [], ventures = [], companies = [] } = {}) => {
  const kept = new Map(list(world?.rostra?.accounts).map((account) => [account.key, account]));
  // One person's own account kept at a leader's start exactly, never moved since: made before the game knew he was one
  // person, and not his ("why does the player start with 17million rostra followers", HazePURPLEx, 2026-12-20). It is
  // made again from his fame. Exactly that number, which no post or week can have left it at.
  const wrong = person && kept.get("")?.followers === leaderStart(author);
  const made = (key, name, about, start, more = {}) => {
    const account = key === "" && wrong ? null : kept.get(key);
    return { key, name: clip(name, 60), role: clip(about, 90), bio: account?.bio || "", fans: account?.fans || [], followers: account ? account.followers : whole(start * (0.75 + seededLuck(`${key}:${name}`) * 0.5)), ...more };
  };
  return [
    made("", author, role, person ? followersForFame(fame) : 2.2e7, { fame }),
    ...(person ? list(identities).filter((one) => one?.name && one.status !== "burned").map((one) => made(`as:${clean(one.id) || fold(one.name)}`, one.name, one.role, followersForFame(one.fame), { as: one.name, asId: clean(one.id), fame: Number(one.fame) || 0 })) : []),
    // (A company's official account draws on all that it owns.)
    ...(person ? list(companies).filter((one) => clean(one?.name)).map((one) => made(`co:${fold(one.name)}`, one.name, "", 20 + (Number(one.audience) || 0) * 0.1, { co: clean(one.name), audience: Number(one.audience) || 0 })) : []),
    ...(person ? list(ventures).filter((one) => one?.id && !["idea", "building", "closed"].includes(one.stage)).map((one) => made(`v:${one.id}`, one.name, "", 20 + (Number(one.audience) || 0) * 0.15, { ven: one.id, audience: Number(one.audience) || 0 })) : []),
  ];
};
const withAccount = (rostra, key, change) => {
  const accounts = list(rostra?.accounts);
  const at = accounts.findIndex((account) => account.key === key);
  const next = { key, followers: 0, ...(at >= 0 ? accounts[at] : {}), ...change };
  return { ...rostra, accounts: at >= 0 ? accounts.map((account, index) => (index === at ? next : account)) : [...accounts, next] };
};
export const withBio = (rostra, account, bio) => withAccount(rostra, account.key, { followers: account.followers, bio: clip(bio, BIO_MOST) });
// His accounts kept as they stand, from his first post on: until then a following is only worked out.
export const withAccountsKept = (rostra, accounts) => list(accounts).reduce((next, account) => (list(next?.accounts).some((kept) => kept.key === account.key) ? next : withAccount(next, account.key, { followers: account.followers })), rostra);
// Liked or shared, and taken back.
export const withMarked = (rostra, which, id, on = true) => {
  const field = which === "reposts" ? "reposts" : "likes";
  const rest = list(rostra?.[field]).filter((entry) => entry !== id);
  return { ...rostra, [field]: on ? [...rest, id] : rest };
};

// --- How a post of his went -------------------------------------------------------------------------
// Its views, likes, reposts, and those who followed him for it. A thing nobody saw costs him nothing.
const GOES = Object.freeze({
  ignored: { own: 0.15, floor: 4, spread: 10, likes: 0.02, follow: 0 },
  quiet: { own: 0.4, floor: 15, spread: 40, likes: 0.045, follow: 0.0015 },
  liked: { own: 1.1, floor: 120, spread: 400, likes: 0.07, follow: 0.004 },
  big: { own: 5, floor: 6000, spread: 20000, likes: 0.065, follow: 0.006 },
  viral: { own: 25, floor: 180000, spread: 900000, likes: 0.06, follow: 0.008 },
  backlash: { own: 6, floor: 8000, spread: 30000, likes: 0.012, follow: 0.001 },
});
const USERS_A_VIEW = 0.003;
export const numbersFor = (post, { followers = 0, went = "quiet" } = {}) => {
  const how = GOES[went] || GOES.quiet;
  const luck = seededLuck(`${post?.id}:${post?.round}:${went}`);
  // A reply is read by those reading what it answers; a story only by those who follow him.
  const part = post?.reply ? 0.3 : 1;
  const views = Math.round((followers * how.own * (0.8 + luck * 0.5) + (post?.story ? 0 : how.floor + luck * how.spread)) * part);
  const likes = Math.round(views * how.likes * (0.7 + seededLuck(`likes:${post?.id}`) * 0.6));
  return { went, views, likes, reposts: post?.story ? 0 : Math.round(likes * (0.06 + seededLuck(`reposts:${post?.id}`) * 0.14)), followed: Math.round(views * how.follow) };
};
export const unsettledPosts = (feed, round) => list(feed).filter((post) => post?.kind === "player" && post.views === undefined && Number(post.round) < Number(round));

// (`carries`: one that was liked goes round, for somebody as famous as he is by now: yourStats.js.)
// The period's answers, onto his accounts: `reactions` [{ post, how, likedBy }] as the request said them (a post it
// passed over went quietly), `follows` [{ who, account }], `trends`. `accounts` accountsOf; `names` the folded names that
// may follow or like him by name (the people he knows, and whoever has posted). Answers { rostra, feed, users: { venture id: n },
// fame: { account key: points }, gained }.
const FAME_OF = Object.freeze({ big: 1, viral: 2 });
const FAME_MOST = 3;
export const settleNetwork = ({ rostra = {}, feed = [], accounts = [], reactions = [], follows = [], trends = [], names = new Map(), from = "", to = "", round = 0, carries = false } = {}) => {
  let next = rostra;
  const said = new Map(list(reactions).map((entry) => [clean(entry?.post), entry]));
  const now = new Map(accounts.map((account) => [account.key, { ...account, start: account.followers, fans: [...account.fans] }]));
  const marks = [];
  const users = {};
  const fame = {};
  // (A mark comes after every post there is and every mark before it: notificationsOf orders them by `n`.)
  let n = Math.max(0, ...list(feed).map((post) => (Number(String(post?.id).slice(1)) || 0) * 1000), ...list(rostra?.marks).map((entry) => Number(entry.n) || 0));
  const mark = (entry) => { n += 1; marks.push({ n, round, date: to, ...entry }); };
  const named = (value) => names.get(fold(value)) || "";
  const due = new Set(unsettledPosts(feed, round).map((post) => post.id));
  const posts = list(feed).map((post) => {
    if (!due.has(post.id)) return post;
    const key = ownKey(post);
    const account = now.get(key) || now.get("");
    if (!account) return post;
    const entry = said.get(post.id);
    const how = WENT.includes(fold(entry?.how)) ? fold(entry.how) : "quiet", went = carries && how === "liked" ? "big" : how;
    const { followed, ...numbers } = numbersFor(post, { followers: account.start, went });
    const likedBy = [...new Set(list(entry?.likedBy).map(named).filter(Boolean))].slice(0, 8);
    account.followers += followed;
    for (const who of likedBy) mark({ kind: "like", account: account.key, who, post: post.id });
    if (["big", "viral", "backlash"].includes(went)) mark({ kind: went, account: account.key, post: post.id, count: numbers.views });
    if (FAME_OF[went]) fame[account.key] = Math.min(FAME_MOST, (fame[account.key] || 0) + FAME_OF[went]);
    const venture = post.ven || post.about;
    const brought = venture && went !== "backlash" ? Math.round(numbers.views * USERS_A_VIEW) : 0;
    if (brought) users[venture] = (users[venture] || 0) + brought;
    return { ...post, ...numbers, ...(likedBy.length ? { likedBy } : {}), ...(brought ? { users: brought } : {}) };
  });
  for (const entry of list(follows).slice(0, 12)) {
    const who = named(entry?.who ?? entry);
    const wanted = fold(entry?.account);
    const account = [...now.values()].find((one) => wanted && fold(one.name) === wanted) || now.get("");
    if (!who || !account || account.fans.some((fan) => fold(fan) === fold(who))) continue;
    account.fans.push(who);
    account.followers += 1;
    mark({ kind: "follow", account: account.key, who });
  }
  // As known as he is, so many follow in time: a tenth of the way a week, never down.
  const weeks = isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to)) / 7 : 1;
  let gained = 0;
  for (const account of now.values()) {
    const draws = account.ven || account.co ? account.audience * (account.co ? 0.1 : 0.15) : account.fame === undefined ? 0 : followersForFame(account.fame);
    if (draws > account.followers) account.followers = Math.round(account.followers + (draws - account.followers) * (1 - 0.9 ** weeks));
    const more = account.followers - account.start;
    if (more > 0) mark({ kind: "gain", account: account.key, count: more });
    gained += Math.max(0, more);
    next = withAccount(next, account.key, { followers: account.followers, ...(account.bio ? { bio: account.bio } : {}), ...(account.fans.length ? { fans: account.fans } : {}) });
  }
  const told = networkOf({ trends: { round, list: trends } }).trends;
  next = { ...next, marks: [...list(rostra?.marks), ...marks], ...(told ? { trends: told } : {}) };
  return { rostra: { ...next, ...networkOf(next) }, feed: posts, users, fame, gained };
};

// --- Notifications ----------------------------------------------------------------------------------
// Newest first: { n, kind, who, account, post, of, count, date, round }: replies to him, quotes of him, posts that name
// one of his accounts, and the marks. `mine(post)` is a post of his.
export const notificationsOf = ({ feed = [], rostra = {}, mine = () => false, mentions = () => false } = {}) => {
  const byId = new Map(list(feed).map((post) => [post.id, post]));
  const found = list(rostra?.marks).map((mark) => ({ ...mark }));
  for (const post of list(feed)) {
    if (mine(post)) continue;
    const n = (Number(String(post.id).slice(1)) || 0) * 1000;
    const answered = byId.get(post.reply);
    const quoted = byId.get(post.quote);
    const base = { n, round: post.round, date: post.date, who: post.author, post: post.id };
    if (answered && mine(answered)) found.push({ ...base, kind: "reply", account: ownKey(answered), of: answered.id });
    else if (quoted && mine(quoted)) found.push({ ...base, kind: "quote", account: ownKey(quoted), of: quoted.id });
    else if (mentions(post)) found.push({ ...base, kind: "mention", account: "" });
  }
  return found.sort((a, b) => b.n - a.n);
};
export const unseenNotifications = (notes, rostra) => list(notes).filter((note) => note.n > (Number(rostra?.seen) || 0)).length;

// --- The feed as it is read -------------------------------------------------------------------------
// Main posts (no replies, no stories), the stories still up (this period's and what he has put up since), a post's
// replies, oldest first, and a thread's beginning.
export const mainPosts = (posts) => list(posts).filter((post) => !post.reply && !post.story);
export const storiesUp = (posts, round) => list(posts).filter((post) => post.story && Number(post.round) >= Number(round));
export const repliesTo = (posts, id) => list(posts).filter((post) => post.reply === id && !post.story).sort((a, b) => Number(String(a.id).slice(1)) - Number(String(b.id).slice(1)));
export const matchingPosts = (posts, words) => {
  const wanted = fold(words).replace(/^[#@]/, "").split(" ").filter(Boolean);
  if (!wanted.length) return [];
  return list(posts).filter((post) => { if (post.story) return false; const told = fold(`${post.author} ${post.role} ${post.text} ${post.photo || ""}`); return wanted.every((word) => told.includes(word)); });
};
