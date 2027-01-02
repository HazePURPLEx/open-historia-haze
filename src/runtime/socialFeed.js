/*! Open Historia — Rostra, the world's social network: its posts and rules © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a new button where the projects button was where it opens a social media
// application and you can read posts made by powerful and influenceial people
// or you can also write posts as the leader of your country. you should also be
// able to quote other peoples posts like you can on twitter/x and every once in
// a while there should be a celebrity post of something unrelated to world
// affairs or just a normal person talking about something unrelated to world
// affairs. things that happen on the social media should be in the time skip
// ai's (simulation agent) context" (the owner, 2026-11-02).
//
// Rostra (GameUI/social.jsx) is a feed kept on the world, world.socialFeed,
// oldest first. Two things write it and nothing else:
//   - the player, as their country's leader (withPlayerPost). It costs no
//     request: the world answers with the next time skip.
//   - the time skip, in the one answer it already gives (its socialPosts field,
//     AI/gameplaySchemas.js): the people who make the news on the period's
//     events, their answers to the player's posts, and now and then one post
//     about nothing in world affairs (readSkipPosts).
// And the skip reads it back: the posts that matter go into its prompt as
// public statements by the people who wrote them (socialFeedPromptBlock).
//
// A post is named by its id ("p12"), which the skip quotes by: the model mints
// no ids of its own and is shown no other.
//
// The plain data and rules, no React and no AI, so node can test them, and so a
// shared game's host (multiplayer/host/gameHost.js) posts for its guests with
// the same rules the player's own screen uses.
import { keptOf, mostOf } from "./rules/numbers.js";
import { compareGameDates, diffGameDays, gameDateDayNumber, isGameDate } from "./gameDates.js";
import { derivePoliticalDecisionAuthority, getPoliticalProfile } from "./politicalActors.js";
import { wornIdentity } from "./character.js";
import { WENT } from "./rostraNetwork.js";
import { settledRows } from "./settledRows.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);
const clip = (value, limit) => {
  const text = clean(value);
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
};
// A post's text keeps its line breaks (a list, a sign-off), but no run of blank lines.
const postText = (value, limit) => {
  const text = String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
};

// How long a post may be: the player's box counts to the first; a post the
// model writes longer than it was asked to is kept to the second.
export const postMost = () => mostOf("m-post");
const WRITTEN_POST_LIMIT = 420;
const AUTHOR_LIMIT = 60;
const ROLE_LIMIT = 90;
const COUNTRY_LIMIT = 80;
// A photo is told in words (the screen draws its card), and an account of a venture's is named by the venture's id.
export const PHOTO_MAX_CHARS = 200;
const VENTURE_ID_LIMIT = 60;

// How many posts the world keeps (the oldest go first), and how many one time
// skip may add, however many segments it was asked in.
export const SOCIAL_FEED_LIMIT = 500;
export const SOCIAL_POSTS_PER_SKIP = 30;

// What a post is: written by a person who plays (the player), by someone who
// makes the news (a voice), or about nothing in world affairs (everyday).
export const SOCIAL_POST_KINDS = Object.freeze(["player", "voice", "everyday"]);
const KIND_SET = new Set(SOCIAL_POST_KINDS);

// How far a post carries, as the time skip says it of the one who wrote it
// (its `reach`), in whatever language the post is in:
//   leader     a head of state or government, a monarch
//   official   another office: a minister, a general, a lawmaker, a diplomat
//   famous     a star, a household name
//   ordinary   a private person
// and none for everyone else, a voice with a following: a journalist, an
// analyst, an activist (postEngagement). A post written before the skip said
// any has none either.
export const SOCIAL_POST_REACH = Object.freeze(["leader", "official", "famous", "ordinary"]);
const REACH_SET = new Set(SOCIAL_POST_REACH);

// The polities a post speaks of or to, as the time skip names them (its
// `mentions`), each the map's exact name: what the Mentions tab reads.
export const MAX_POST_MENTIONS = 6;

const POST_ID = /^p(\d{1,7})$/;
const postNumber = (id) => {
  const match = POST_ID.exec(clean(id));
  return match ? Number(match[1]) : 0;
};

// A quote the model wrote into a post's words instead of its quote field: "quote: p50 — The count went…", "(quote:
// #2) …", "Quoting p50 (Sofia Marchetti: "…"). …" (HazePURPLEx, 2026-12-08: every Rostra post opened "quote: p50 —").
// Only a lead naming a post's id or its place in the answer: "Re: the budget" and "Quote of the day:" are words.
const QUOTE_LEAD = /^\s*[([]?\s*(?:quote|quotes|quoting|re|replying to)\s*:?\s*["'“]?(p\d{1,7}|#\s*\d{1,3})["'”]?(?![\w])\s*(?:\([^)]*\))?\s*[)\]]?\s*[—–\-:|.,]*\s*/i;
export const quoteLeadOf = (text) => {
  const said = String(text ?? "");
  const match = QUOTE_LEAD.exec(said);
  const rest = match ? said.slice(match[0].length).trim() : "";
  return match && rest ? { quote: match[1].replace(/\s+/g, ""), text: rest } : { quote: "", text: said };
};

// --- Polls ----------------------------------------------------------------------

// A player's post can be a poll (the owner, 2026-11-03, after a picture of one:
// "take inspiration from this image to add a poll thing"): the post is the
// question, and two to four choices go under it. The public of the leader's
// country votes over the next time skip, which writes the result in the answer
// it already gives (its pollResults field, readSkipPollResults): the share each
// choice won, how many voted, and one sentence on what the public said. Until
// then the poll is open, and from then on it shows its final results.
export const POLL_CHOICES_MIN = 2;
export const POLL_CHOICES_MAX = 4;
export const POLL_CHOICE_MAX_CHARS = 40;
const CONSENSUS_LIMIT = 240;
const MAX_VOTES = 9999999999;

// Shares as whole percentages that add up to 100, in the choices' order: what
// the model wrote, scaled, and the points rounding loses given to the largest
// remainders. Null for no share at all.
const wholeShares = (raw, count) => {
  const values = Array.from({ length: count }, (_, index) => {
    const number = Number(String(list(raw)[index] ?? "").replace(/[%\s,]/g, ""));
    return Number.isFinite(number) && number > 0 ? number : 0;
  });
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!total) return null;
  const exact = values.map((value) => (value / total) * 100);
  const shares = exact.map(Math.floor);
  let left = 100 - shares.reduce((sum, value) => sum + value, 0);
  const order = exact.map((value, index) => [value - Math.floor(value), index]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, index] of order) {
    if (left <= 0) break;
    shares[index] += 1;
    left -= 1;
  }
  return shares;
};

// A poll as it is kept: its choices, each once and none blank, and its results
// once the public has voted. Null for one with fewer than two choices.
export const normalizePoll = (raw) => {
  if (!isRecord(raw)) return null;
  const seen = new Set();
  const choices = [];
  for (const entry of list(raw.choices ?? raw.options)) {
    const choice = clip(entry, POLL_CHOICE_MAX_CHARS);
    if (!choice || seen.has(fold(choice))) continue;
    seen.add(fold(choice));
    choices.push(choice);
    if (choices.length >= POLL_CHOICES_MAX) break;
  }
  if (choices.length < POLL_CHOICES_MIN) return null;
  const poll = { choices };
  const results = isRecord(raw.results) ? raw.results : null;
  const shares = results ? wholeShares(results.shares, choices.length) : null;
  if (shares) {
    const votes = Math.round(Number(String(results.votes ?? "").replace(/[\s,]/g, "")));
    poll.results = {
      shares,
      votes: Number.isFinite(votes) && votes > 0 ? Math.min(MAX_VOTES, votes) : 0,
      consensus: clip(results.consensus, CONSENSUS_LIMIT),
      round: Number.isFinite(Number(results.round)) ? Math.max(0, Math.trunc(Number(results.round))) : 0,
    };
  }
  return poll;
};

// The choices the player typed, as a poll, or { error } (a sentence for them).
export const pollFromChoices = (choices) => {
  const typed = list(choices).map((choice) => clean(choice)).filter(Boolean);
  if (typed.some((choice) => Array.from(choice).length > POLL_CHOICE_MAX_CHARS)) return { error: `A choice is at most ${POLL_CHOICE_MAX_CHARS} characters.` };
  const poll = normalizePoll({ choices: typed });
  if (!poll || poll.choices.length !== typed.length) return { error: `A poll needs ${POLL_CHOICES_MIN} to ${POLL_CHOICES_MAX} different choices.` };
  return { poll };
};

// The player's polls the public has not voted on yet, oldest first.
export const openPolls = (feed) => normalizeSocialFeed(feed).filter((post) => post.poll && !post.poll.results);

// The answer's pollResults, read onto the open polls they name (by id). An
// entry for a poll that is not open, or with no share at all, changes nothing.
// `round` the round the skip lands on.
export const readSkipPollResults = (raw, { feed = [], round = 0 } = {}) => {
  const posts = normalizeSocialFeed(feed);
  const open = new Map(openPolls(posts).map((post) => [post.id, post]));
  const answered = new Map();
  for (const entry of list(raw)) {
    if (!isRecord(entry)) continue;
    const id = clean(entry.poll ?? entry.id ?? entry.post);
    const post = open.get(id);
    if (!post || answered.has(id)) continue;
    // Shares by choice, where the model named them instead of listing them.
    const asked = entry.shares ?? entry.results ?? entry.percentages;
    const shares = isRecord(asked)
      ? post.poll.choices.map((choice) => asked[choice] ?? Object.entries(asked).find(([key]) => fold(key) === fold(choice))?.[1])
      : asked;
    const poll = normalizePoll({ ...post.poll, results: { shares, votes: entry.votes, consensus: entry.consensus, round } });
    if (poll?.results) answered.set(id, poll);
  }
  if (!answered.size) return { feed: posts, answered: 0 };
  return {
    feed: posts.map((post) => (answered.has(post.id) ? { ...post, poll: answered.get(post.id) } : post)),
    answered: answered.size,
  };
};

// Independent deliveries in a background wave: valid poll answers are useful
// even when every public post was a duplicate or failed validation. Reuse this
// against the snapshot during validation and the latest world during commit.
export const readRostraWaveDeliveries = ({ posts = [], managerPosts = [], pollResults, feed = [], from = "", round = 0 } = {}) => {
  const eligible = new Set(openPolls(feed).filter(post => !from || !post.date || post.date <= from).map(post => post.id));
  const results = list(pollResults).filter(entry => eligible.has(clean(entry?.poll ?? entry?.id ?? entry?.post)));
  const voted = readSkipPollResults(results, { feed, round });
  return { posts, managerPosts, voted, usable: Boolean(posts.length || managerPosts.length || voted.answered) };
};

// The winning choice's place, or -1 while the poll is open or tied at the top.
export const pollWinner = (poll) => {
  const shares = poll?.results?.shares;
  if (!Array.isArray(shares) || !shares.length) return -1;
  const top = Math.max(...shares);
  return shares.filter((share) => share === top).length === 1 ? shares.indexOf(top) : -1;
};

// --- Posts ----------------------------------------------------------------------

// One kept post, or null when it has no id, no author or nothing to say.
export const normalizeSocialPost = (raw) => {
  if (!isRecord(raw)) return null;
  const id = clean(raw.id);
  const author = clip(raw.author, AUTHOR_LIMIT);
  // A quote written into the words is taken out of them (and kept as the quote, where none was given).
  const lead = quoteLeadOf(postText(raw.text, Math.max(WRITTEN_POST_LIMIT, keptOf("m-post"))));
  const text = lead.text;
  if (!postNumber(id) || !author || (!text && !clean(raw.photo))) return null;
  const kind = KIND_SET.has(clean(raw.kind)) ? clean(raw.kind) : "voice";
  const post = {
    id,
    author,
    role: clip(raw.role, ROLE_LIMIT),
    country: clip(raw.country, COUNTRY_LIMIT),
    text,
    date: isGameDate(raw.date) ? clean(raw.date) : "",
    round: Number.isFinite(Number(raw.round)) ? Math.max(0, Math.trunc(Number(raw.round))) : 0,
    kind,
  };
  const quote = clean(raw.quote) || lead.quote;
  if (postNumber(quote) && quote !== id) post.quote = quote;
  // Only when the skip said them, so a post without saves exactly as before.
  if (kind !== "player" && REACH_SET.has(clean(raw.reach))) post.reach = clean(raw.reach);
  const mentions = [...new Set(list(raw.mentions).map((name) => clip(name, COUNTRY_LIMIT)).filter(Boolean))].slice(0, MAX_POST_MENTIONS);
  if (kind !== "player" && mentions.length) post.mentions = mentions;
  // Put there by the game itself, from what is his in space and big moments of his on the Earth (links/posts.js): never told to the AI (spokenPosts).
  if (kind !== "player" && raw.space === true) post.space = true;
  // Whose seat wrote a player's post: in a shared game, which person's country.
  if (kind === "player" && clean(raw.by)) post.by = clip(raw.by, COUNTRY_LIMIT);
  // Written while he wore one of his identities (runtime/character.js): the world reads it as that man's, never his,
  // and it reaches as far as that man is known.
  if (kind === "player" && clean(raw.as)) {
    post.as = clip(raw.as, AUTHOR_LIMIT);
    if (clean(raw.asId)) post.asId = clip(raw.asId, VENTURE_ID_LIMIT);
    if (REACH_SET.has(clean(raw.reach))) post.reach = clean(raw.reach);
  }
  // What it is on a network (rostraNetwork.js): a reply to another post, a photo, a story, up for the period only.
  const reply = clean(raw.reply);
  if (postNumber(reply) && reply !== id) post.reply = reply;
  if (clip(raw.photo, PHOTO_MAX_CHARS)) post.photo = clip(raw.photo, PHOTO_MAX_CHARS);
  if (raw.story === true && !post.reply) post.story = true;
  if (kind === "player") {
    // The venture whose account wrote it (`ven`), or that it is about; how it went, once a skip has passed over it.
    if (clean(raw.ven)) post.ven = clip(raw.ven, VENTURE_ID_LIMIT);
    // One of his companies' official account (rostraNetwork.js), and the social media manager who put it out
    // (socialManager.js), where one did.
    if (kind === "player" && clean(raw.co)) post.co = clip(raw.co, AUTHOR_LIMIT);
    if (kind === "player" && clean(raw.manager)) post.manager = clip(raw.manager, AUTHOR_LIMIT);
    if (clean(raw.about)) post.about = clip(raw.about, VENTURE_ID_LIMIT);
    if (Number.isFinite(Number(raw.views)) && raw.views !== undefined && raw.views !== null) {
      for (const key of ["views", "likes", "reposts", "users"]) if (Number(raw[key]) > 0 || key !== "users") post[key] = Math.max(0, Math.round(Number(raw[key]) || 0));
      if (WENT.includes(raw.went)) post.went = raw.went;
      const likedBy = list(raw.likedBy).map((name) => clip(name, AUTHOR_LIMIT)).filter(Boolean).slice(0, 8);
      if (likedBy.length) post.likedBy = likedBy;
    }
  }
  // Only a player asks a poll.
  const poll = kind === "player" ? normalizePoll(raw.poll) : null;
  if (poll) post.poll = poll;
  return post;
};

// The feed as it is kept: every post well formed and once, oldest first, a
// quote only of a post that is still there, and no more than the world keeps.
const postAsIs = settledRows(normalizeSocialPost);
export const normalizeSocialFeed = (raw) => {
  const seen = new Set();
  const posts = [];
  for (const entry of list(raw)) {
    const post = postAsIs(entry);
    if (!post || seen.has(post.id)) continue;
    seen.add(post.id);
    posts.push(post);
  }
  posts.sort((a, b) => postNumber(a.id) - postNumber(b.id));
  const kept = posts.slice(-SOCIAL_FEED_LIMIT);
  const ids = new Set(kept.map((post) => post.id));
  // A quote of a post that has since gone shows as the quote alone, as a post
  // whose original was deleted does anywhere.
  return kept.map((post) => (post.quote && !ids.has(post.quote) ? { ...post, quoteGone: true } : post));
};

// The feed as anything sent to the AI may have it: without what the game put there itself from what is his in space.
export const spokenPosts = (feed) => normalizeSocialFeed(feed).filter((post) => !post.space);

const nextNumber = (feed) => list(feed).reduce((high, post) => Math.max(high, postNumber(post?.id)), 0) + 1;

const findPost = (feed, id) => list(feed).find((post) => post?.id === clean(id)) ?? null;

// --- The player's leader -----------------------------------------------------------

// Who speaks for a polity: the person the political model names as its primary
// decision-maker, else the leader its stat sheet names. { name, title }, or
// null when the world names nobody (the player then posts under the country's
// own name).
export const leaderOf = (world, polity) => {
  const name = clean(polity);
  if (!name) return null;
  try {
    const profile = getPoliticalProfile(world, name);
    const authority = derivePoliticalDecisionAuthority(profile);
    const primary = authority?.primary;
    const person = clean(typeof primary === "string" ? primary : primary?.name);
    if (person) {
      // (An office written as a bare name takes the title of the record's leader, where that is the same person.)
      const leader = profile?.leader;
      const title = clean(typeof primary === "string" ? "" : primary?.title)
        || (fold(typeof leader === "string" ? leader : leader?.name) === fold(person) ? clean(leader?.title) : "");
      return { name: clip(person, AUTHOR_LIMIT), title: clip(title, ROLE_LIMIT) };
    }
  } catch {
    // No political model for this world: the stat sheet may still name one.
  }
  const sheets = isRecord(world?.countryStats) ? world.countryStats : {};
  const key = Object.keys(sheets).find((entry) => fold(entry) === fold(name));
  const leader = clean(key ? sheets[key]?.leader : "");
  return leader ? { name: clip(leader, AUTHOR_LIMIT), title: "" } : null;
};

// The account a player posts from: their leader, or the country itself.
export const playerAccount = (world, polity) => {
  const country = clean(polity);
  // In one of his identities, he posts as that man ("a secret identity that actually works like one", HazePURPLEx,
  // 2026-12-12), from an account as known as the identity is.
  const worn = wornIdentity(world?.character);
  if (worn) return { author: worn.name, role: "", country, as: worn.name, asId: worn.id, reach: worn.fame >= 75 ? "famous" : worn.fame >= 40 ? "official" : "ordinary" };
  const leader = leaderOf(world, country);
  return {
    author: leader?.name || country,
    role: leader?.name ? (leader.title || `Leader of ${country}`) : "",
    country,
  };
};

// A post the player writes, as their country's leader. `by` is their country;
// `quote` the id of the post they quote, if any; `choices` a poll's choices,
// when the post asks one (its text is then the question). Returns { world,
// post } or { error } (a sentence for the player), and never writes anything
// itself.
export const withPlayerPost = (world, { by = "", text = "", quote = "", date = "", round = 0, choices = null, reply = "", photo = "", story = false, about = "", account = null, manager = "" } = {}) => {
  const country = clean(by);
  const body = postText(text, postMost() + 1);
  if (!country) return { error: "Nobody to post as." };
  if (!body && !clean(photo)) return { error: "A post needs words." };
  if (body.length > postMost()) return { error: `A post is at most ${postMost()} characters.` };
  const asked = Array.isArray(choices) ? pollFromChoices(choices) : null;
  if (asked?.error) return { error: asked.error };
  const feed = normalizeSocialFeed(world?.socialFeed);
  const quoted = clean(quote);
  if (quoted && !findPost(feed, quoted)) return { error: "That post is no longer there to quote." };
  const answered = clean(reply);
  if (answered && !findPost(feed, answered)) return { error: "That post is no longer there to answer." };
  // From one of his accounts (rostraNetwork.js accountsOf), or the one he is in now.
  const from = !account ? playerAccount(world, country)
    : account.ven ? { author: account.name, role: "", country, ven: account.ven }
      : account.co ? { author: account.name, role: "", country, co: account.co }
      : account.as ? { author: account.name, role: "", country, as: account.as, asId: account.asId, reach: account.fame >= 75 ? "famous" : account.fame >= 40 ? "official" : "ordinary" }
        : { author: account.name, role: account.role, country };
  const post = normalizeSocialPost({
    id: `p${nextNumber(feed)}`,
    ...from,
    reply: answered,
    photo,
    story,
    about,
    text: body,
    date,
    round,
    kind: "player",
    by: country,
    manager,
    quote: quoted,
    ...(asked?.poll ? { poll: asked.poll } : {}),
  });
  return { world: { ...(isRecord(world) ? world : {}), socialFeed: normalizeSocialFeed([...feed, post]) }, post };
};

// --- What a time skip wrote --------------------------------------------------------

// The skip is asked for people, never a country, a government or a people
// (socialFeedPromptBlock): that is the prompt's to say, in any language. What
// the game checks is what it can know exactly: an author is a name, and not
// one of the world's polities by its exact name (case and spacing aside). An
// English word list used to drop "Government of Italy" and let "Gouvernement
// italien" through.
const plausibleAuthor = (author, known) => {
  if (!author || author.length > AUTHOR_LIMIT || !/\p{L}/u.test(author)) return false;
  // A country is not a person.
  return !known.has(fold(author));
};

// The map's own spelling of a polity the model named, or "" for one it does
// not have: names are exact, so nothing is folded onto a different name.
const exactPolity = (value, byFold) => byFold.get(fold(value)) || "";

// The posts of a time skip's answer as they are kept: a person for an author,
// the map's exact name for a country (or none), a date inside the period, and a
// quote that names a post: the id of one in the feed, or "#n" for the nth post
// of the same answer, earlier in it. A quote of anything else drops the post,
// which only makes sense beside what it quotes. A quote is never dated before
// what it quotes. Ids are given here, after the feed's last, in date order.
//
// `knownNames` every polity name the world knows (countryInfoPanel.js
// knownPolityNames); `from` and `to` the period's dates; `round` the round the
// skip lands on.
// `now`: a poster as the countries' records have them today (rostraNow.js roleNow), so nobody posts as the Prime Minister they no longer are.
export const readSkipPosts = (raw, { feed = [], from = "", to = "", round = 0, knownNames = [], persons = [], own = [], now = (person) => person } = {}) => {
  // A post "from" a player who is one person speaks for a country there is not: dropped (personPlayerRules).
  const personFolds = new Set(personsOf(persons).map(({ name }) => fold(name)));
  // `own`: the names of his accounts (rostraNetwork.js accountsOf). Nobody else posts from one; a post may name one.
  const ownFolds = new Map(list(own).map((name) => [fold(name), clean(name)]));
  const byFold = new Map();
  for (const name of list(knownNames)) {
    const text = clean(name);
    if (text && !byFold.has(fold(text))) byFold.set(fold(text), text);
  }
  const known = new Set(byFold.keys());
  const kept = normalizeSocialFeed(feed);
  const fromDay = gameDateDayNumber(from);
  const toDay = gameDateDayNumber(to);
  const inPeriod = (date) => {
    const day = gameDateDayNumber(date);
    if (day === null) return false;
    return (fromDay === null || day >= fromDay) && (toDay === null || day <= toDay);
  };
  const fallbackDate = isGameDate(to) ? clean(to) : "";
  const later = (a, b) => (isGameDate(b) && (!isGameDate(a) || compareGameDates(a, b) < 0) ? b : a);

  // First what each post says, by its place in the answer (1-based).
  const read = new Map();
  // A post the skip wrote again word for word: one it was shown in [Social
  // Media], or one it wrote twice. A post has no id until the game gives it
  // one below, so its words are all there is to know it by. Whole texts equal
  // but for case and spacing, never a likeness, so it is the same in every
  // language and never drops a post that says something else.
  // (A reply's words are its author's: two people may both say "congrats". A photo alone is known by what it shows.)
  const wordsOf = (author, text, photo, reply) => (reply ? `${fold(author)}: ${fold(text)}` : fold(text) || `photo: ${fold(photo)}`);
  const seenTexts = new Set(kept.map((post) => wordsOf(post.author, post.text, post.photo, post.reply)));
  list(raw).forEach((entry, index) => {
    if (read.size >= SOCIAL_POSTS_PER_SKIP || !isRecord(entry)) return;
    const author = clean(entry.author ?? entry.name);
    // A quote written into the words ("quote: p50 — …") is taken out of them, and is the quote where none was given.
    const lead = quoteLeadOf(postText(entry.text ?? entry.content, Math.max(WRITTEN_POST_LIMIT, keptOf("m-post"))));
    const text = lead.text;
    const words = wordsOf(author, text, entry.photo, clean(entry.reply));
    if ((!text && !clean(entry.photo)) || !plausibleAuthor(author, known) || ownFolds.has(fold(author)) || seenTexts.has(words)) return;
    if (personFolds.has(fold(clean(entry.country)))) return;
    let date = inPeriod(entry.date) ? clean(entry.date) : fallbackDate;
    const asked = clean(entry.quote ?? entry.quotes) || lead.quote;
    let quote = null;
    if (asked) {
      const place = POST_ID.test(asked) ? null : /^#?\s*(\d{1,3})$/.exec(asked);
      const earlier = place && Number(place[1]) <= index ? read.get(Number(place[1])) : null;
      const original = place ? null : kept.find((post) => post.id === asked);
      if (!earlier && !original) return;
      quote = earlier ? { place: Number(place[1]) } : { id: original.id };
      date = later(date, earlier ? earlier.date : original.date);
    }
    // What it answers, named the same way; a reply to nothing there is says nothing on its own.
    const toPost = clean(entry.reply);
    let reply = null;
    if (toPost) {
      const place = POST_ID.test(toPost) ? null : /^#?\s*(\d{1,3})$/.exec(toPost);
      const earlier = place && Number(place[1]) <= index ? read.get(Number(place[1])) : null;
      const original = place ? null : kept.find((post) => post.id === toPost);
      if (!earlier && !original) return;
      reply = earlier ? { place: Number(place[1]) } : { id: original.id };
      date = later(date, earlier ? earlier.date : original.date);
    }
    seenTexts.add(words);
    read.set(index + 1, {
      author,
      role: entry.role,
      country: exactPolity(entry.country, byFold),
      text,
      date,
      kind: entry.offTopic === true || entry.everyday === true ? "everyday" : "voice",
      reach: entry.reach,
      // The map's exact spelling of each, and none it does not have.
      mentions: list(entry.mentions).map((name) => ownFolds.get(fold(name)) || exactPolity(name, byFold)).filter(Boolean),
      quote,
      reply,
      photo: entry.photo,
      story: entry.story === true,
      place: index + 1,
    });
  });

  // Then their ids, oldest first, the answer's order within a day: what a post
  // quotes is dated no later than it and comes earlier in the answer, so it
  // always has its id first.
  let number = nextNumber(kept);
  const ids = new Map();
  const posts = [];
  for (const entry of [...read.values()].sort((a, b) => compareGameDates(a.date, b.date) || a.place - b.place)) {
    const id = `p${number}`;
    const post = normalizeSocialPost({
      ...now(entry),
      id,
      round,
      quote: entry.quote?.id || (entry.quote ? ids.get(entry.quote.place) : ""),
      reply: entry.reply?.id || (entry.reply ? ids.get(entry.reply.place) : ""),
    });
    if (!post) continue;
    number += 1;
    ids.set(entry.place, id);
    posts.push(post);
  }
  return posts;
};

// The feed with a skip's posts added (readSkipPosts' answer, already read).
export const withSkipPosts = (feed, posts) => normalizeSocialFeed([...normalizeSocialFeed(feed), ...list(posts)]);

// --- What the screen shows -------------------------------------------------------

// A deterministic number from a post's id, so the counts under a post do not
// change each time it is drawn.
const seeded = (text) => {
  let hash = 2166136261;
  for (const char of String(text)) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  return (hash >>> 0) / 4294967296;
};

// The likes a post of each reach draws before luck: a leader's as many as a
// player's (the player posts as their country's leader), and a voice with a
// following's (no reach) 9,000.
const REACH_LIKES = Object.freeze({ leader: 180000, official: 24000, famous: 90000, ordinary: 400 });
const VOICE_LIKES = 9000;

// How far a post carries: the reach the skip gave who wrote it, a little luck,
// and the people who quoted it. Shown under a post as counts; nothing in the
// game reads them. A player's post has none until a time skip has passed over
// it: the world answers with the next one. A post with no reach carries as a
// voice with a following, and one about everyday things the skip gave no
// reach (one written before it said any) as a star's or a private person's,
// by the luck of its id.
export const postEngagement = (post, feed = [], round = 0) => {
  const quotes = list(feed).filter((entry) => entry?.quote === post?.id).length;
  if (!post || (post.kind === "player" && Number(round) <= Number(post.round))) return { quotes, reposts: 0, likes: 0 };
  if (post.views !== undefined) return { quotes, reposts: post.reposts || 0, likes: post.likes || 0, views: post.views };
  // (One person's own post, from before a skip said how each went: a private person's, not a leader's.)
  const reach = post.kind === "player" && !post.as
    ? same(post.by, post.author) || post.ven ? REACH_LIKES.ordinary : REACH_LIKES.leader
    : REACH_LIKES[post.reach]
      ?? (post.kind === "everyday"
        ? (seeded(`${post.id}:celebrity`) < 0.5 ? REACH_LIKES.famous : REACH_LIKES.ordinary)
        : VOICE_LIKES);
  const luck = 0.25 + seeded(post.id) * 1.5;
  // (A reply is liked by far fewer than a post.)
  const likes = Math.round(reach * luck * (1 + quotes * 0.35) * (post.reply ? 0.04 : 1));
  const reposts = Math.round(likes * (0.08 + seeded(`${post.id}:r`) * 0.14));
  return { quotes, reposts, likes };
};

// 1234 → "1.2K", 2500000 → "2.5M": as counts are written under a post.
export const compactCount = (value) => {
  const number = Math.max(0, Math.round(Number(value) || 0));
  if (number < 1000) return String(number);
  const [divisor, suffix] = number < 1e6 ? [1e3, "K"] : [1e6, "M"];
  const shown = number / divisor;
  return `${shown >= 100 ? Math.round(shown) : Math.round(shown * 10) / 10}${suffix}`;
};

const same = (left, right) => Boolean(fold(left)) && fold(left) === fold(right);

// Does this post speak to or of the player: does it quote one of theirs, or is
// their country among the polities the skip said it mentions (exact names, case
// and spacing aside)? Never read from the post's words: "Niger" inside
// "Nigeria" counted, and "la France" never did. Not the player's own posts.
export const mentionsPlayer = (post, { feed = [], country = "", own = [] } = {}) => {
  if (!post || (post.kind === "player" && same(post.by || post.country, country))) return false;
  const quoted = post.quote ? findPost(feed, post.quote) : null;
  if (quoted?.kind === "player" && same(quoted.by || quoted.country, country)) return true;
  const answered = post.reply ? findPost(feed, post.reply) : null;
  if (answered?.kind === "player" && same(answered.by || answered.country, country)) return true;
  return list(post.mentions).some((name) => same(name, country) || list(own).some((mine) => same(name, mine)));
};

// The feed as one of the app's tabs shows it, newest first:
//   all       every post
//   country   posts by people of the player's country
//   mentions  posts that quote the player or mention their country
//   mine      the player's own
export const SOCIAL_TABS = Object.freeze(["all", "country", "mentions", "mine"]);
export const socialFeedView = (feed, { tab = "all", country = "" } = {}) => {
  const posts = normalizeSocialFeed(feed);
  const keep = (post) => {
    if (tab === "mine") return post.kind === "player" && same(post.by || post.country, country);
    if (tab === "country") return same(post.country, country);
    if (tab === "mentions") return mentionsPlayer(post, { feed: posts, country });
    return true;
  };
  return posts
    .filter(keep)
    .sort((a, b) => compareGameDates(b.date, a.date) || postNumber(b.id) - postNumber(a.id))
    .map((post) => ({ ...post, quoted: post.quote ? findPost(posts, post.quote) : null }));
};

// The newest post's number, for the dock's count of posts not yet seen.
export const newestPostNumber = (feed) => list(feed).reduce((high, post) => Math.max(high, postNumber(post?.id)), 0);
export const postsAfter = (feed, seenNumber) => list(feed).filter((post) => postNumber(post?.id) > Number(seenNumber || 0)).length;

// --- What the time skip is told ----------------------------------------------------

// How much of the feed the skip reads: the posts that matter most, up to this
// many and this many characters, so a long campaign's feed never grows the prompt.
export const SOCIAL_PROMPT_POSTS = 24;
export const SOCIAL_PROMPT_CHARS = 4800;
const PROMPT_TEXT_LIMIT = 280;

// Whether this skip is asked for a post about nothing in world affairs: when
// none came with the last one. Every other skip, then, and never left to chance.
export const wantsEverydayPost = (feed, round) => !list(feed).some((post) =>
  post?.kind === "everyday" && Number(round) - Number(post.round) < 1);

// i18n-ignore: a post as the model reads it.
// Where its author belongs, as anyone may see it: never whose an identity's or a venture's account is.
export const countryShown = (post) => (post?.as || post?.ven || post?.co || same(post?.country, post?.author) ? "" : clean(post?.country));
export const describePost = (post, feed, round) => {
  const who = [clean(post.author), clean(post.role), countryShown(post)].filter(Boolean).join(", ");
  const marks = [];
  if (post.kind === "player" && !post.as) marks.push(Number(post.round) >= Number(round) ? "posted by the player, since the last time skip" : "posted by the player");
  if (post.kind === "everyday") marks.push("not about world affairs");
  const quoted = post.quote ? findPost(feed, post.quote) : null;
  const quoting = quoted
    ? ` Quoting ${quoted.id} (${clean(quoted.author)}: "${clip(quoted.text, 90)}").`
    : "";
  if (post.story) marks.push("a story");
  const answered = post.reply ? findPost(feed, post.reply) : null;
  const answering = answered ? ` Replying to ${answered.id} (${clean(answered.author)}: "${clip(answered.text || answered.photo, 90)}").` : "";
  const photo = post.photo ? ` [Photo: ${clip(post.photo, 120)}]` : "";
  return `${post.id} | ${post.date || "undated"} | ${who}${marks.length ? ` [${marks.join("; ")}]` : ""}:${quoting}${answering}${photo}${post.text ? ` "${clip(post.text, PROMPT_TEXT_LIMIT)}"` : ""}${pollLine(post.poll)}`;
};

// A poll's choices, and what the public answered once it has.
// i18n-ignore: a poll as the model reads it.
const pollLine = (poll) => {
  if (!poll) return "";
  const results = poll.results;
  if (!results) return ` Poll, open until this time skip: ${poll.choices.map((choice) => `"${choice}"`).join(" / ")}.`;
  const shares = poll.choices.map((choice, index) => `"${choice}" ${results.shares[index]}%`).join(", ");
  return ` Poll result: ${shares}${results.votes ? ` (${results.votes.toLocaleString("en-US")} votes)` : ""}.${results.consensus ? ` ${results.consensus}` : ""}`;
};

// What the empty feed's Refresh asks for (gameplay.js generateRostraPosts): the
// first posts of a game, before any time skip has written one ("if there are
// no posts, it should say refresh page with a refresh button to generate
// them", the owner, 2026-11-03). The same people and rules as a skip's posts,
// about the world as it stands. `date` the game's day.
// i18n-ignore: the model's instructions, never shown.
export const ROSTRA_REFRESH_POSTS = "8 to 12";
// What a post's reach and mentions are, said where its other fields are.
// i18n-ignore: the model's instructions, never shown.
const POST_REACH_AND_MENTIONS = "reach (leader: a head of state or government; official: another office holder; famous: a star; ordinary: a private person; left out for anyone else, such as a journalist or an analyst), mentions (the exact map names of the polities it speaks of or to, or empty)";
// A player who plays one person (runtime/groups.js kind "person") is not a country: Rostra wrote posts "from" him as
// one, a "Political editor · Zed" and an opposition MP of his parliament (HazePURPLEx, 2026-12-11). `persons`:
// [{ name, home }], the players who are one person and the country each lives in.
const personsOf = (persons) => list(persons).map((entry) => (isRecord(entry) ? { name: clean(entry.name), home: clean(entry.home), office: clean(entry.office) } : { name: clean(entry), home: "", office: "" })).filter((entry) => entry.name);
// i18n-ignore: a country's name in the model's instructions.
const withArticle = (country) => (/^United /.test(country) ? `the ${country}` : country);
// i18n-ignore: the model's instructions, never shown.
// His private life stays his: a famous author posted about his texts with his mother ("JK Rowling talking as if she
// can hear my phone calls", HazePURPLEx, 2026-12-14).
export const personPlayerRules = (persons) => personsOf(persons).map(({ name, home, office }) =>
  `${name}, whom the player plays, is one ${office ? `person, ${office}` : "private person"}, not a country: there is no government, parliament, press or people of ${name}, and never give ${name} as a post's country. Never write a post as ${name}: those are the player's to write. Others may post about ${name} by name${home ? ` (people of ${withArticle(home)}, where ${name} lives, post as anywhere)` : ""}, but only about what is public: what was reported, filmed or shown, his businesses and public life, and only as far as his fame reaches. His texts, calls, chats, plans, home life and family are private: nobody posts about them or hints at them unless the story made them public, and strangers, famous people included, never know them.`);
// The line that keeps the player's own posts his: for the countries he plays, and for one he plays as a person.
const playerPostRules = (people, persons) => {
  const own = new Set(personsOf(persons).map(({ name }) => fold(name)));
  const countries = people.filter((name) => !own.has(fold(name)));
  return [
    ...(countries.length || !own.size ? [`Never write a post as the leader of ${countries.length ? countries.join(", ") : "the player's polity"}, or as anyone who speaks for ${countries.length > 1 ? "their governments" : "its government"}: those posts are the player's to write. Their opposition, press and people may post.`] : []),
    ...personPlayerRules(persons),
  ];
};
// i18n-ignore: the model's instructions, never shown.
export const rostraRefreshRules = ({ players = [], persons = [], date = "" } = {}) => {
  const people = list(players).map(clean).filter(Boolean);
  return [
    `Write ${ROSTRA_REFRESH_POSTS} posts, dated ${date || "today"} or the few days before it, oldest first, about the world as it stands and what has happened lately.`,
    "  • The people who make the news: heads of state and government, ministers, generals, party leaders, journalists, analysts, chief executives, activists. Each writes in their own voice, under their real name where history gives one.",
    "  • Quote one another where someone would: a rival answering a rival, a journalist picking a statement apart (quote: \"#2\" for the 2nd post of your own list).",
    "  • Exactly one post about nothing in world affairs: a celebrity, a sports star or an ordinary person talking about everyday things (offTopic: true).",
    `Each post: author (a person's full name, never a country, a government or a people), role (their office or what they do), country (the exact map name of the polity they belong to, or empty), date (YYYY-MM-DD), text (at most ${postMost()} characters, written as that person would post it), quote (empty, or "#n" for an earlier post of your list), ${POST_REACH_AND_MENTIONS}.`,
    ...playerPostRules(people, persons),
  ].join("\n");
};

// What the feed request after each time skip asks for (gameplay.js refreshRostraAfterSkip): "i want more posts each
// timeskip" (HazePURPLEx, 2026-12-07). The skip writes the posts of the people its events concern; this writes the
// rest of the period's network round them: more voices, more answers, ordinary people, the people the player follows.
// `recent` the feed's newest posts as the prompt shows them (with their ids, to quote), `follows` the names the player
// follows. i18n-ignore: the model's instructions, never shown.
// Fewer than the 20 to 30 it was: a wave that size took minutes and landed a whole skip late (a save of 2026-12-07:
// each week's wave arrived after the next skip). The skip itself now writes more (SKIP_POST_AMOUNTS).
export const ROSTRA_PERIOD_POSTS = "12 to 18";

// How many posts the time skip itself writes, as the player chose in Rostra (readSkipPostAmount): "few" is the old
// ask, "normal" and "many" fill the feed with the skip, before the second wave arrives.
export const SKIP_POST_AMOUNTS = Object.freeze({
  few: "about 6 to 12 posts for a month (fewer for a shorter period, a few more for a longer one)",
  normal: "about 8 to 12 posts for a week (scaled to the period's length: more for a longer one, fewer for a shorter one)",
  many: "about 15 to 20 posts for a week (scaled to the period's length: more for a longer one, fewer for a shorter one)",
});
// The same as posts a week, to be worked out for the period's own length (skipPostRange). "lets fix one" (HazePURPLEx,
// 2026-12-07): "Normal" asked a month's skip for 35 to 50 posts and "More" for 60 to 85, of which it keeps
// SOCIAL_POSTS_PER_SKIP (30); the rest was written for nothing, and made every skip's answer longer and slower.
export const SKIP_POST_RATES = Object.freeze({ few: Object.freeze([1.5, 3]), normal: Object.freeze([8, 12]), many: Object.freeze([15, 20]) });
// The second wave's own least and most (refreshRostraAfterSkip), and the narrowest a range asked is when it is cut.
export const WAVE_POSTS = Object.freeze([12, 18]);
const CUT_SPREAD = 6;
const postRange = (low, high, most) => {
  const top = Math.max(1, Math.min(most, Math.round(high)));
  const bottom = Math.max(1, Math.min(Math.round(low), top));
  return { low: top < Math.round(high) ? Math.max(1, Math.min(bottom, top - CUT_SPREAD)) : bottom, high: top };
};
const rateOf = (amount) => SKIP_POST_RATES[amount] || SKIP_POST_RATES.normal;
const weeksOf = (days) => Math.max(1, Number(days) || 30) / 7;
// How many posts the time skip itself is asked for, for a period of `days`: { low, high }, never more than it keeps.
export const skipPostRange = (amount = "normal", days = 30) => {
  const [low, high] = rateOf(amount);
  return postRange(low * weeksOf(days), high * weeksOf(days), SOCIAL_POSTS_PER_SKIP);
};
// How many the second wave is asked for: its usual 12 to 18, and more where the player's choice wanted more than the
// skip itself could keep (what the skip was cut short of), up to what one answer keeps.
export const wavePostRange = (amount = "normal", days = 30) => {
  const [low, high] = rateOf(amount);
  const skip = skipPostRange(amount, days);
  const short = Math.max(0, Math.round(high * weeksOf(days)) - skip.high);
  return postRange(Math.max(WAVE_POSTS[0], Math.round(low * weeksOf(days)) - skip.high), Math.max(WAVE_POSTS[1], short), SOCIAL_POSTS_PER_SKIP);
};
export const rangeText = ({ low, high }) => (low === high ? `${high}` : `${low} to ${high}`);
export const SKIP_POST_AMOUNT_KEY = "oh:rostra-skip-posts";
export const readSkipPostAmount = (storage = globalThis.localStorage) => {
  try {
    const value = storage?.getItem?.(SKIP_POST_AMOUNT_KEY);
    return Object.hasOwn(SKIP_POST_AMOUNTS, value) ? value : "normal";
  } catch {
    return "normal";
  }
};
export const writeSkipPostAmount = (value, storage = globalThis.localStorage) => {
  if (!Object.hasOwn(SKIP_POST_AMOUNTS, value)) return;
  try { storage?.setItem?.(SKIP_POST_AMOUNT_KEY, value); } catch { /* kept for this session only */ }
};
export const ROSTRA_PERIOD_RECENT = 30;
// The time skip a wave of posts belongs to, as the world's record of turns holds it: the turn from `from` to `to`
// (in round `round`, where given), or null when there is none. A wave is written only while that turn stands, with
// the summary it had when the wave was asked for: undone, or cut short by Intervene, its period never happened as
// told (the review of 2026-12-07: such a wave filed its posts into the restored game, dated after its day), and a turn
// played again over the same days is another turn, with a summary of its own.
const textOf = (value) => (typeof value === "string" ? value.trim() : "");
export const rostraWaveTurn = (world, { from = "", to = "", round = 0 } = {}) => (Array.isArray(world?.simulationHistory) ? world.simulationHistory : [])
  .find((entry) => entry && textOf(entry.fromDate) === textOf(from) && textOf(entry.date) === textOf(to) && (!Number(round) || Number(entry.round) === Number(round))) ?? null;
export const rostraWaveStands = (world, turn, period = {}) => Boolean(turn) && textOf(rostraWaveTurn(world, period)?.summary) === textOf(turn.summary);

export const rostraPeriodRules = ({ players = [], persons = [], from = "", to = "", feed = [], follows = [], round = 0, amount = "normal", days = null } = {}) => {
  const wanted = rangeText(wavePostRange(amount, days ?? (isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : 30)));
  const people = list(players).map(clean).filter(Boolean);
  const posts = spokenPosts(feed);
  const recent = posts.slice(-ROSTRA_PERIOD_RECENT).map((post) => describePost(post, posts, round)).filter(Boolean);
  const names = list(follows).map(clean).filter(Boolean);
  return [
    `Write ${wanted} more posts from the period ${from || "just ended"} to ${to || "today"}, dated inside it, oldest first: the rest of what the network said about this period's events, round the posts below.`,
    "  • A full network: heads of state and government, ministers, generals, opposition leaders, journalists, analysts, chief executives, activists, soldiers, scientists, and ordinary people in many countries, including the player's own people and the people of the countries the events concern. Each writes in their own voice, under their real name where history gives one; ordinary people under names of their own.",
    "  • Answers and arguments: quote the posts below (quote: that post's id) where people would pile in, agree, mock, correct or reply, rival to rival, journalist to minister, citizen to leader; and quote your own (\"#2\" for the 2nd post of your list) to make a thread of a quarrel. Every post of the player's below gets several answers.",
    "  • Two or three posts about nothing in world affairs: celebrities, sports stars, ordinary people's days (offTopic: true).",
    names.length ? `  • The player follows ${names.join(", ")}: let those of them the period gives a reason post in it.` : "",
    "  • Never repeat a post below, nor say again what one already said.",
    recent.length ? `The newest posts:\n${recent.join("\n")}` : "Nothing has been posted yet.",
    `Each post: author (a person's full name, never a country, a government or a people), role (their office or what they do), country (the exact map name of the polity they belong to, or empty), date (YYYY-MM-DD inside the period), text (at most ${postMost()} characters, written as that person would post it), quote (a post's id from above, "#n" for an earlier post of your list, or empty), ${POST_REACH_AND_MENTIONS}.`,
    ...playerPostRules(people, persons),
  ].filter(Boolean).join("\n");
};

// What was said on Rostra in one country and about it, for a Search feed's
// prompt (gameplay.js generatePlaceFeed): the newest posts by its people and by
// its leader, and its leader's polls with what the public answered, so that the
// people there talk about what is being said where they live. "" for nothing.
export const PLACE_ROSTRA_POSTS = 8;
export const placeRostraLines = (feed, { country = "" } = {}) => {
  const name = clean(country);
  if (!name) return "";
  const posts = spokenPosts(feed);
  return [...posts]
    .reverse()
    .filter((post) => same(post.country, name) || (post.kind === "player" && same(post.by, name)))
    .slice(0, PLACE_ROSTRA_POSTS)
    .reverse()
    .map((post) => `${post.date || "undated"} | ${[clean(post.author), clean(post.role)].filter(Boolean).join(", ")}: "${clip(post.text, PROMPT_TEXT_LIMIT)}"${pollLine(post.poll)}`)
    .join("\n");
};

// The posts the skip is shown, most important first: every post of the
// player's of the last two rounds, then the answers to them, then the newest
// of leaders (by the reach the skip gave them), then the newest of everyone
// else, at most SOCIAL_PROMPT_POSTS. The block keeps them in this order while
// they fit in SOCIAL_PROMPT_CHARS, and lists what it kept oldest first.
export const promptPosts = (feed, { round = 0 } = {}) => {
  const posts = spokenPosts(feed);
  const newestFirst = [...posts].reverse();
  const recent = (post) => Number(round) - Number(post.round) <= 1;
  const picked = new Map();
  const take = (post) => {
    if (picked.size < SOCIAL_PROMPT_POSTS && !picked.has(post.id)) picked.set(post.id, post);
  };
  const playersPosts = newestFirst.filter((post) => post.kind === "player" && recent(post));
  const playerIds = new Set(playersPosts.map((post) => post.id));
  playersPosts.slice(0, 10).forEach(take);
  newestFirst.filter((post) => post.quote && playerIds.has(post.quote)).slice(0, 8).forEach(take);
  newestFirst.filter((post) => post.kind !== "everyday" && post.reach === "leader").slice(0, 6).forEach(take);
  newestFirst.forEach(take);
  return [...picked.values()];
};

// The [Social Media] block of a time skip's prompt: what was posted, as public
// statements that can move events, and what the skip is to write in its
// socialPosts field. `players` the polities people play (their leaders' posts
// are theirs alone to write); `round` the round being simulated.
// i18n-ignore: the model's instructions, never shown.
// `days`: the period's length, which the number of posts asked is worked out for (skipPostRange); without it, the
// amount's own words, as before.
export const socialFeedPromptBlock = ({ feed = [], players = [], persons = [], round = 0, amount = "normal", days = null } = {}) => {
  const people = list(players).map(clean).filter(Boolean);
  const own = new Set(personsOf(persons).map(({ name }) => fold(name)));
  const countries = people.filter((name) => !own.has(fold(name)));
  const authors = [...(countries.length || !own.size ? [`the leader of ${countries.length ? countries.join(", ") : "the player's polity"}`] : []), ...people.filter((name) => own.has(fold(name)))].join(" and by ");
  const posts = normalizeSocialFeed(feed);
  const kept = [];
  let used = 0;
  for (const post of promptPosts(posts, { round })) {
    const line = describePost(post, posts, round);
    if (used + line.length > SOCIAL_PROMPT_CHARS) continue;
    used += line.length + 1;
    kept.push({ post, line });
  }
  const lines = kept.sort((a, b) => postNumber(a.post.id) - postNumber(b.post.id)).map((entry) => entry.line);
  const everyday = wantsEverydayPost(posts, round);
  // An open poll is always shown, whatever else the block had room for: the
  // skip is to answer it.
  const polls = openPolls(posts);
  for (const post of polls) {
    if (!kept.some((entry) => entry.post.id === post.id)) lines.push(describePost(post, posts, round));
  }
  return [
    "[Social Media]",
    "Rostra is this world's social network, where the people who make the news post in public. Each post below is a public statement by the person who wrote it, and it can move events as a speech would: a leader's post can insult a neighbour or reassure an ally, calm a market or start a run on it, call people into the streets, embarrass a government or sink a negotiation. Where a post would really have consequences in this period, write them into the events, and let the people it concerns answer it.",
    `Posts by ${authors} are the player's own words, made in public: carry their consequences like those of an order, and never treat them as private.`,
    lines.length ? lines.join("\n") : "Nothing has been posted yet.",
    `Write socialPosts: what was posted during this period, in date order, ${Number(days) > 0 ? `${rangeText(skipPostRange(amount, days))} posts` : SKIP_POST_AMOUNTS[amount] || SKIP_POST_AMOUNTS.normal}.`,
    "  • The people who make the news, on this period's events: heads of state and government, ministers, generals, party leaders, journalists, analysts, chief executives, activists. Each writes in their own voice, under their real name where history gives one.",
    "  • Answers to the player's posts since the last time skip: the people they concern quote them (quote: that post's id) and say what they make of them. Most of the player's posts get at least one answer.",
    "  • Quote other posts too where someone would: a rival answering a rival, a journalist picking a statement apart.",
    everyday
      ? "  • And exactly one post about nothing in world affairs: a celebrity, a sports star or an ordinary person talking about everyday things (offTopic: true)."
      : "  • No post about everyday things this time: every post is about world affairs.",
    `Each post: author (a person's full name, never a country, a government or a people), role (their office or what they do), country (the exact map name of the polity they belong to, or empty), date (YYYY-MM-DD inside the period), text (at most ${postMost()} characters, written as that person would post it, in the language the events are written in), quote (the id of the post it quotes, from the list above or "#2" for the 2nd post of your own list, else empty), ${POST_REACH_AND_MENTIONS}.`,
    ...playerPostRules(people, persons),
    ...(polls.length ? [
      `Write pollResults: the player's open ${polls.length === 1 ? "poll" : "polls"} (${polls.map((post) => post.id).join(", ")}), as the public of the leader's country voted on ${polls.length === 1 ? "it" : "them"} during this period. For each: poll (its id), shares (the percentage of voters who chose each choice, whole numbers in the choices' order, adding up to 100), votes (how many people voted, as many as would answer such a poll there) and consensus (one sentence: what the public said and why).`,
      "  • Decide the shares from what that public really thinks of the question in this world, never from what the leader would like to hear. A poll asked in a country at war, in a crisis or under a government its people distrust can go against it.",
      "  • The result is public opinion the government has to live with: let it show where it matters, in the events and in what people post (quoting the poll, cheering or mocking the result).",
    ] : []),
  ].join("\n");
};
