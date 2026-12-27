/*! Open Historia — Rostra in one person's life: what the skip and its posts are told, and what comes of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In a one-person game (runtime/groups.js playerIsPerson) Rostra is written by the one request that follows a time skip
// (AI/gameplay.js refreshRostraAfterSkip) and by nothing else: the skip itself is only told what he posted, so that it can
// matter, and is quicker for writing no posts. That request writes the period's posts, says how each of his went and who
// followed him; the game makes the numbers of it (rostraNetwork.js settleNetwork) and hands them on here to his ventures,
// his Public profile and his identities.
//
// Nobody's secrets are given to it: of the people he knows it has a name, an age, the work the world knows them by and
// whether they know him. Never their title, notes, feelings or orders, where a scenario keeps what nobody may learn.
// Plain data and rules, no React and no AI.
import { ageNow, childByCard } from "./ages.js";
import { ageOn, normalizeCharacter } from "./character.js";
import { playerIsPerson } from "./groups.js";
import { homeOf, movePersonStat, personStatValue } from "./person.js";
import { accountsOf, ownKey, settleNetwork, unsettledPosts } from "./rostraNetwork.js";
import { SOCIAL_POST_MAX_CHARS, describePost, leaderOf, normalizeSocialFeed, openPolls, personPlayerRules, rangeText } from "./socialFeed.js";
import { HOUSEHOLD_NAME, leadersSaid, publicOffice } from "./rostraNow.js";
import { withThe } from "./hisOffice.js";
import { companyVentures, isPlace, normalizeVentures, reachOf, unitOf } from "./ventures.js";
import { managerRules, managersOf } from "./socialManager.js";
import { normalizeDeals } from "./deals.js";
import { lustGain, statsAtWork, withReason } from "./yourStats.js";
import { supplierNamed } from "./turf/supplierList.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);

export const PUBLIC_PROFILE = "Public profile";

// His accounts, in the game as it stands.
// One person: his group says so, or the world has his own sheet (a nation game has none). The sheet comes with the
// scenario; the group is made when the game starts, and a Rostra account made before it was a leader's, 17 million
// followers strong (HazePURPLEx, 2026-12-20).
export const rostraAccounts = (world, country) => {
  const person = playerIsPerson(world, country) || list(world?.person?.stats).length > 0;
  const leader = leaderOf(world, country), name = leader?.name || clean(country);
  // What he holds for all to see, under his own name or another of his (rostraNow.js): a Prime Minister has a Prime Minister's following.
  const office = person ? publicOffice(world, name) : null, known = (fame, held) => Math.max(Number(fame) || 0, held?.fame || 0);
  // One of his companies abroad speaks on the account of the one it came from, but where he, or whoever posts for him, has used its own.
  const ventures = person ? normalizeVentures(world?.ventures).ventures : [], posted = new Set(list(world?.socialFeed).map((post) => post?.ven).filter(Boolean));
  const run = new Set(person ? list(world?.character?.businesses).flatMap((b) => list(b?.directors).flatMap((d) => list(d?.posts).map(fold))) : []);
  return accountsOf(world, {
    person,
    author: name,
    role: person ? office?.role || "" : leader?.name ? leader.title || `Leader of ${clean(country)}` : "",
    fame: person ? known(personStatValue(world, PUBLIC_PROFILE), office) : 0,
    identities: person ? normalizeCharacter(world?.character).identities.map((one) => { const held = publicOffice(world, name, one.name); return held ? { ...one, role: held.role, fame: known(one.fame, held) } : one; }) : [],
    ventures: ventures.filter((one) => !one.branchOf || posted.has(one.id) || run.has(fold(one.name)) || !ventures.some((parent) => parent.id === one.branchOf)),
    // His companies (not one an identity holds), each with all that it owns behind it.
    companies: person ? normalizeCharacter(world?.character).businesses.filter((b) => !b.heldBy && !["closed", "sold"].includes(b.status)).map((b) => ({ name: b.name, audience: companyVentures(world?.ventures, b.name).reduce((sum, v) => sum + (Number(v.audience) || 0), 0) })) : [],
  });
};

// --- The people he knows ----------------------------------------------------------------------------
const KNOWS = Object.freeze({ known: "knows him", talking: "he and they are getting to know each other", dating: "they are dating him", girlfriend: "his girlfriend", wife: "his wife", ex: "his ex", friend: "his friend", family: "his family" });
export const ROSTRA_PEOPLE_MOST = 24;
export const rostraPeopleOf = (world, { date = "" } = {}) => list(world?.circle?.people)
  // (Nor does somebody he only buys from abroad post about their life where everybody can read it: turf/suppliers.js.)
  .filter((person) => clean(person?.name) && person.group !== "secret" && !childByCard(person) && !(person.group === "people" && supplierNamed(person.name)) && !["dead", "missing", "captured"].includes(person.status))
  .map((person) => ({ name: clean(person.name), role: clean(person.role), where: clean(person.where), age: person.born && date && ageOn(person.born, date) !== null ? ageNow(person, date) : null, knows: KNOWS[person.stage] || (person.stage === "met" || clean(person.met) ? "has met him" : "") }))
  // (Nobody under 18 is given to it.)
  .filter((person) => person.age === null || person.age === undefined || person.age >= 18)
  .sort((a, b) => Number(Boolean(b.knows)) - Number(Boolean(a.knows)))
  .slice(0, ROSTRA_PEOPLE_MOST);

// --- What the request is told -----------------------------------------------------------------------
const AMOUNTS = Object.freeze({ few: [8, 12], normal: [16, 22], many: [24, 30] });
export const lifePostRange = (amount = "normal", days = 7) => {
  const [low, high] = AMOUNTS[amount] || AMOUNTS.normal;
  const part = Number(days) > 0 && Number(days) <= 2 ? 0.6 : 1;
  return { low: Math.round(low * part), high: Math.round(high * part) };
};
const RECENT = 24;
// His posts the request is asked about: those of the last skip, or the two before where their answers never came. Any
// older one, from before this was kept, goes quietly (settleNetwork).
const ASKED_ROUNDS = 3;
const ASKED_MOST = 12;
const askedOf = (feed, round) => unsettledPosts(feed, round).filter((post) => Number(round) - Number(post.round) <= ASKED_ROUNDS).slice(-ASKED_MOST);
const count = (value) => Number(value || 0).toLocaleString("en-US");
// What is asked besides the posts: how his went, who followed him, what people talked about.
// i18n-ignore: the model's instructions, never shown.
const reactionsAsk = (his, { accounts, likers }) => [
  his.length ? `Write reactions: one entry for each of his posts (${his.map((post) => post.id).join(", ")}): post (its id), how (ignored, quiet, liked, big: it went round; viral: everyone saw it; backlash: people turned on it) and likedBy (${likers} who liked it). Judge each by what it says and shows and how many follow that account${accounts[0].followers < 1e5 ? ": most posts by someone with a few hundred followers are ignored, quiet or liked, a funny, striking or truly new one can go big, and viral is once in a long while" : ""}.` : "",
  `Write follows: those who began to follow ${accounts.length > 1 ? "one of his accounts" : "him"}, of ${likers.replace(/,$/, "")}: who (their full name) and account (its name). Empty when nobody did.`,
  "Write trends: 4 to 6 things people were talking about: topic (a hashtag or a few words), posts (how many), about (a few words on why).",
];
// For a country's leader, after the period's rules (socialFeed.js rostraPeriodRules).
// i18n-ignore: the model's instructions, never shown.
export const rostraLeaderRules = (world, { country = "", round = 0 } = {}) => {
  const accounts = rostraAccounts(world, country);
  const his = askedOf(normalizeSocialFeed(world?.socialFeed), round).filter((post) => fold(post.by || post.country) === fold(country));
  return [
    "Answer a post with a reply (reply: that post's id, or \"#n\" for one of your list) where someone would simply answer it, and quote it only where they would share it with words of their own. Some posts come with a photo (photo: what it shows, one plain sentence).",
    `${accounts[0].name}, whom the player plays, has ${count(accounts[0].followers)} followers. "His" below is this leader's.`,
    ...reactionsAsk(his, { accounts, likers: "people who have posted" }),
  ].filter(Boolean).join("\n");
};
// Those it is told of: his own, each man he goes by, and the biggest of what he runs, whatever he posted from and whoever is run for him.
const TOLD_ACCOUNTS = 14;
const toldAccounts = (accounts) => { const own = accounts.filter((account) => !account.ven && !account.co), firms = accounts.filter((account) => account.ven || account.co); return firms.length <= TOLD_ACCOUNTS ? accounts : [...own, ...firms.sort((a, b) => b.followers - a.followers).slice(0, TOLD_ACCOUNTS)]; };
// i18n-ignore: the model's instructions, never shown.
export const rostraLifeRules = (world, { country = "", from = "", to = "", round = 0, amount = "normal", days = 7 } = {}) => {
  const accounts = rostraAccounts(world, country);
  const me = accounts[0];
  const home = homeOf(world);
  const feed = normalizeSocialFeed(world?.socialFeed);
  const his = askedOf(feed, round);
  const people = rostraPeopleOf(world, { date: to });
  const known = people.filter((person) => person.knows);
  const others = people.filter((person) => !person.knows);
  const who = (person) => `${person.name}${person.age ? `, ${person.age}` : ""}${person.role ? `, ${person.role}` : ""}${person.where ? `, ${person.where}` : ""}`;
  const recent = feed.filter((post) => !post.space).slice(-RECENT).filter((post) => !his.includes(post)).map((post) => describePost(post, feed, round));
  const marked = (ids) => list(ids).slice(-12).map((id) => feed.find((post) => post.id === id && Number(post.round) >= Number(round) - 1)).filter(Boolean).map((post) => `${post.id} (${post.author})`);
  const liked = marked(world?.rostra?.likes);
  const shared = marked(world?.rostra?.reposts);
  const polls = openPolls(feed).filter((post) => Number(post.round) < Number(round));
  const follows = list(world?.rostra?.follows).map((follow) => clean(follow?.author)).filter(Boolean).slice(-20);
  // Somebody everybody has heard of (his office, or his Public profile), and how what he runs is doing, for those who post about it.
  const famous = (me.fame || 0) >= HOUSEHOLD_NAME, runs = new Map(normalizeVentures(world?.ventures).ventures.map((venture) => [venture.id, venture]));
  const doing = (account) => { const venture = runs.get(account.ven); if (!venture) return ""; return venture.owed > 0 || venture.last?.short > 0 ? "; can't pay its bills" : venture.audience > 0 ? `; ${count(venture.audience)} ${unitOf(venture)}${venture.stage === "fading" || venture.momentum === "falling" ? ", losing them" : isPlace(venture) && venture.sites > 1 ? ` in ${count(venture.sites)} places` : ""}` : ""; };
  // His social media managers (socialManager.js): who puts out what on which of his accounts, with nobody asking him.
  const managers = managersOf(world, accounts, { player: me.name });
  const ran = new Map(managers.map((m) => [m.name, m.rating]));
  return [
    `Rostra is everyone's social network, Twitter and Instagram in one: short posts, photos, stories, replies. Most of it is people, ordinary and well known, getting on with their lives, not politics. Write ${rangeText(lifePostRange(amount, days))} posts from the period ${from || "just ended"} to ${to || "today"}, dated inside it, oldest first.`,
    his.length ? `  • First, the answers to ${me.name}'s own posts, listed below as his: replies (reply: that post's id) from people who would really answer it, strangers under names of their own and people who know him. Funny, kind, curious, rude or bored, as people are, mostly a line long. ${famous ? "Everybody has heard of him: each gets three to six." : "An unknown gets none to two; one that took off gets four to six."}` : "",
    known.length ? `  • A few of the people he knows, living their own lives: work, a night out, food, a trip, something that annoyed them, a photo. Each in the voice of who they are; different ones from last time, and nobody who would not be on it.` : "",
    others.length ? (famous ? "  • Now and then one of those who do not know him, about their own life or work. They know of him as everybody does, and have never met him." : "  • Now and then one of those who do not know him, about their own life or work. They have never heard of him: they never reply to him, name him, like him or follow him.") : "",
    `  • Everyone else${home ? ` in ${withThe(home)} and beyond` : ""}: football, music, television, films, tech, jokes, complaints, people his age, stars being themselves, and a local thing people are talking about.`,
    "  • Two to four on the period's news, by those who make it, report it or are fed up with it.",
    "  • Several replies to one another's posts, so there are threads to read.",
    follows.length ? `  • He follows ${follows.join(", ")}: let those with something to say post.` : "",
    "  • About a third with a photo (photo: what it shows, one plain sentence; clothed and fit for anyone to see). Two to four of them stories (story: true), up for a day: a moment, a photo, a line.",
    leadersSaid(world, me.name),
    `His accounts: ${toldAccounts(accounts).map((account) => `${account.name}${account.role ? `, ${account.role}` : ""}, ${count(account.followers)} followers${account.ven ? ` (his business${doing(account)})` : account.co ? " (his company)" : account.as ? " (a man of his own as far as anyone knows: nobody links him to the others, or hints at it)" : ""}`).join("; ")}. Never write a post from one of them${managers.length ? " in posts: what his social media manager puts out on them is managerPosts, below" : ""}.`,
    known.length ? `People who know him: ${known.map((person) => `${who(person)} (${person.knows})`).join("; ")}. What is between him and any of them is private: they never say in public that they are with him, were with him or want him, unless the story has made it public. A like, a joke or a plain reply is as far as it goes.` : "",
    others.length ? `People who do not know him: ${others.map(who).join("; ")}.` : "",
    ...personPlayerRules([{ name: me.name, home, office: me.role }]),
    "Nobody under 18 posts about love, looks or sex, or is posted about that way.",
    recent.length ? `The newest posts, not to be repeated:\n${recent.join("\n")}` : "Nothing has been posted yet.",
    his.length ? `His posts since the last time skip:\n${his.map((post) => `${describePost(post, feed, round)} (from ${accounts.find((account) => account.key === ownKey(post))?.name || me.name}${post.about ? ", about what he runs" : ""}${post.manager ? `, put out by his social media manager ${post.manager}${ran.has(post.manager) ? `, ${ran.get(post.manager)}/5: judge it as that good a manager's post would do` : ""}` : ""})`).join("\n")}` : "He has posted nothing since the last time skip.",
    liked.length || shared.length ? `${liked.length ? `He liked ${liked.join(", ")}.` : ""}${shared.length ? ` He reposted ${shared.join(", ")}.` : ""} Whoever wrote one may have noticed.`.trim() : "",
    managerRules(managers, { me: me.name, days, decisions: normalizeDeals(world?.deals).decisions }),
    ...reactionsAsk(his, { accounts, likers: "those who know him, or have posted," }),
    polls.length ? `Write pollResults for his open ${polls.length === 1 ? "poll" : "polls"} (${polls.map((post) => post.id).join(", ")}), as those who saw it voted: poll (its id), shares (whole percentages in the choices' order, adding up to 100), votes (how many voted, no more than saw it) and consensus (one sentence: what people said).` : "",
    `Each post: author (a person's full name, or the name of a real paper, club, brand or channel), role (who they are now, in a few words), country (the exact map name of where they belong), date (YYYY-MM-DD inside the period), text (at most ${SOCIAL_POST_MAX_CHARS} characters, as they would type it; may be empty with a photo), reply (the id of the post it answers, or "#n" for an earlier one of your list), quote (the same, for one it shares with words of its own), photo, story, offTopic (true for anything that is not news), reach (leader, official, famous or ordinary), mentions (the exact map names of countries it speaks of, and any account of his it is about). Leave empty what doesn't apply.`,
  ].filter(Boolean).join("\n");
};

// What the time skip itself is told: what he has said in public, so that it can matter. It writes no posts.
// i18n-ignore: the model's instructions, never shown.
export const rostraSkipBlock = (world, { country = "", round = 0 } = {}) => {
  const feed = normalizeSocialFeed(world?.socialFeed);
  const his = feed.filter((post) => post.kind === "player" && Number(round) - Number(post.round) <= 1).slice(-12);
  if (!his.length) return "";
  const accounts = rostraAccounts(world, country);
  return [
    "[Social Media]",
    `What ${accounts[0].name} posted lately on Rostra, the social network, for all to read. As far as each account reaches: ${accounts.filter((account) => his.some((post) => ownKey(post) === account.key)).map((account) => `${account.name}, ${count(account.followers)} followers`).join("; ")}. Where one would really have a consequence this period, let an event show it; most have none. The answers are written apart: write no posts, followers or likes.`,
    ...his.map((post) => `${describePost(post, feed, round)}${post.views !== undefined ? ` Seen by ${count(post.views)}, ${count(post.likes)} likes.` : ""}`),
  ].join("\n");
};

// --- What comes of it -------------------------------------------------------------------------------
// The request's answer, its posts already in the feed, onto the world: how his posts went, his followers, what they did
// for his ventures, and for his Public profile and his identities' fame where one took off. { world, notes }.
const BUZZ = 0.4;
export const withRostraSettled = (world, { payload = {}, country = "", from = "", to = "", round = 0 } = {}) => {
  const accounts = rostraAccounts(world, country);
  const person = playerIsPerson(world, country);
  const people = person ? rostraPeopleOf(world, { date: to }) : [];
  // (Somebody he knows carries as a private person does, where the request said no more of them.)
  const privately = new Set(people.map((one) => fold(one.name)));
  const feed = normalizeSocialFeed(world?.socialFeed).map((post) => (post.kind !== "player" && !post.reach && privately.has(fold(post.author)) ? { ...post, reach: "ordinary" } : post));
  // Those who may follow or like him by name: whoever knows him, and whoever posts; never one who has never heard of him.
  // (But where everybody has heard of him.)
  const strangers = new Set((accounts[0]?.fame || 0) >= HOUSEHOLD_NAME ? [] : people.filter((one) => !one.knows).map((one) => fold(one.name)));
  const names = new Map([...feed.filter((post) => post.kind !== "player" && !post.space).map((post) => post.author), ...people.filter((one) => one.knows).map((one) => one.name)].filter((name) => !strangers.has(fold(name))).map((name) => [fold(name), name]));
  const done = settleNetwork({ rostra: world?.rostra, feed, accounts, reactions: payload.reactions, follows: payload.follows, trends: payload.trends, names, from, to, round, carries: person && statsAtWork(world).alwaysTrends });
  let next = { ...world, rostra: done.rostra, socialFeed: done.feed };
  const notes = [];
  if (done.gained) notes.push(`${count(done.gained)} new followers`);
  if (person && Object.keys(done.users).length) {
    const kept = normalizeVentures(next.ventures), came = new Map(), due = new Set(unsettledPosts(feed, round).map((post) => post.id));
    const ventures = kept.ventures.map((venture) => {
      const sent = done.users[venture.id];
      if (!sent || ["idea", "building", "closed"].includes(venture.stage)) return venture;
      // (No more at once than it has already, or a few hundred for a new one, and never past everyone it can reach.)
      const audience = Math.min(Math.max(venture.audience, reachOf(venture) || Infinity), venture.audience + Math.min(sent, Math.max(500, venture.audience)));
      const gained = audience - venture.audience;
      if (!(gained > 0)) return venture;
      came.set(venture.id, gained / sent);
      notes.push(`${venture.name}: ${count(gained)} more from Rostra`);
      return { ...venture, audience, ...(gained >= venture.audience * 0.05 ? { momentum: "rising", buzz: Math.min(2, (Number(venture.buzz) || 0) + BUZZ) } : {}) };
    });
    // (A post says how many it brought who could come in, not all it sent to one that was full: BUGS.md B-583.)
    const socialFeed = next.socialFeed.map((post) => {
      if (!due.has(post.id) || !post.users) return post;
      const { users, ...rest } = post, many = Math.round(users * (came.get(clean(post.ven || post.about)) || 0));
      return many ? { ...rest, users: many } : rest;
    });
    next = { ...next, socialFeed, ventures: { ...kept, ventures } };
  }
  const points = done.fame[""] || 0;
  const profile = person ? personStatValue(next, PUBLIC_PROFILE) : null;
  if (points && profile !== null) {
    const moved = movePersonStat(next, PUBLIC_PROFILE, lustGain(next, "publicProfile", points, { date: to, from }));
    if (moved.stat && moved.after !== moved.before) { next = withReason(next, moved.world, moved.stat.key, { date: to, why: "A post that went round" }); notes.push(`${PUBLIC_PROFILE} +${moved.after - moved.before}`); }
  }
  const known = Object.entries(done.fame).filter(([key]) => key.startsWith("as:"));
  if (person && known.length) {
    const sheet = normalizeCharacter(next.character);
    next = { ...next, character: normalizeCharacter({ ...sheet, identities: sheet.identities.map((one) => { const more = known.find(([key]) => key === `as:${one.id}`)?.[1]; return more ? { ...one, fame: Math.min(100, (Number(one.fame) || 0) + more) } : one; }) }) };
  }
  return { world: next, notes };
};
