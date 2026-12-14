/*! Open Historia — Rostra, the social network's posts and rules: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/socialFeed.test.js
//
// What a time skip's posts become in the feed, how the player posts and
// quotes, what the feed's tabs show, and what the next skip is told.

import test from "node:test";
import assert from "node:assert/strict";

import { mergeSegmentPayloads } from "../Game/AI/jumpSegments.js";
import {
  ROSTRA_REFRESH_POSTS,
  SOCIAL_FEED_LIMIT,
  SOCIAL_POST_MAX_CHARS,
  SOCIAL_PROMPT_CHARS,
  compactCount,
  leaderOf,
  mentionsPlayer,
  normalizeSocialFeed,
  postEngagement,
  promptPosts,
  readSkipPosts,
  rostraRefreshRules,
  socialFeedPromptBlock,
  socialFeedView,
  wantsEverydayPost,
  withPlayerPost,
  withSkipPosts,
} from "./socialFeed.js";

const KNOWN = ["French Republic", "Federal Republic of Germany", "Kingdom of Spain"];
const PERIOD = { from: "2026-03-01", to: "2026-03-31", round: 5, knownNames: KNOWN };

const post = (id, fields = {}) => ({ id, author: "Ana Lima", role: "Columnist", country: "", text: `Post ${id}`, date: "2026-02-10", round: 4, kind: "voice", ...fields });

test("a skip's posts land in the feed with ids after the feed's last, in date order", () => {
  const feed = [post("p7")];
  const posts = readSkipPosts([
    { author: "Olaf Scholz", role: "Chancellor", country: "Federal Republic of Germany", date: "2026-03-20", text: "We stand by our partners." },
    { author: "Marine Dubois", role: "Analyst", country: "french republic", date: "2026-03-05", text: "Markets are nervous." },
  ], { feed, ...PERIOD });
  assert.deepEqual(posts.map((entry) => [entry.id, entry.author, entry.date]), [
    ["p8", "Marine Dubois", "2026-03-05"],
    ["p9", "Olaf Scholz", "2026-03-20"],
  ]);
  // The map's exact spelling, never another name folded onto it.
  assert.equal(posts[0].country, "French Republic");
  assert.equal(posts[1].country, "Federal Republic of Germany");
  assert.equal(posts.every((entry) => entry.round === 5 && entry.kind === "voice"), true);
  const next = withSkipPosts(feed, posts);
  assert.deepEqual(next.map((entry) => entry.id), ["p7", "p8", "p9"]);
});

test("a country the map does not have is left off the post, and a country is not a person", () => {
  const posts = readSkipPosts([
    { author: "Pedro Sánchez", role: "Prime Minister", country: "Spain", text: "Madrid will not be pressured." },
    { author: "Kingdom of Spain", text: "An official statement." },
    { author: "French Republic", text: "A country signing a post." },
    { author: "", text: "Nobody." },
    { author: "Someone", text: "" },
  ], PERIOD);
  assert.equal(posts.length, 1);
  assert.equal(posts[0].country, "", "\"Spain\" is not the map's \"Kingdom of Spain\"");
});

// Who counts as a person is the prompt's to say, in every language; the game
// knows only the polities' exact names. "Government of Italy" used to be
// dropped by an English word list while "Gouvernement italien" was kept.
test("an author is left out only for being a polity's exact name, the same in every language", () => {
  const known = [...KNOWN, "Российская Федерация"];
  const posts = readSkipPosts([
    { author: "Government of Italy", text: "A statement from Rome." },
    { author: "Gouvernement italien", text: "Une déclaration de Rome." },
    { author: "Правительство России", text: "Заявление Москвы." },
    { author: "российская  федерация", text: "A country signing in another case and spacing." },
    { author: "KINGDOM OF SPAIN", text: "Another country, shouting." },
  ], { ...PERIOD, knownNames: known });
  assert.deepEqual(posts.map((entry) => entry.author), ["Government of Italy", "Gouvernement italien", "Правительство России"]);
});

test("a post's reach and mentions are what the skip said, each mention as the map spells it", () => {
  const posts = readSkipPosts([
    { author: "Olaf Scholz", role: "Chancellor", text: "Paris and Berlin agree.", reach: "leader", mentions: ["french republic", "Atlantis", "Federal Republic of Germany"] },
    { author: "Marine Dubois", role: "Analyste", text: "La France hésite.", mentions: ["French Republic"] },
    { author: "Ana Lima", text: "No reach given.", reach: "emperor-of-everything" },
  ], PERIOD);
  assert.equal(posts[0].reach, "leader");
  assert.deepEqual(posts[0].mentions, ["French Republic", "Federal Republic of Germany"], "the map's exact names; one it does not have is left out");
  assert.equal("reach" in posts[1], false, "an analyst is a voice with a following: no reach");
  assert.deepEqual(posts[1].mentions, ["French Republic"]);
  assert.equal("reach" in posts[2], false, "a reach that is none of them is no reach");
  assert.equal("mentions" in posts[2], false, "a post that mentions nobody saves as it always did");
  // Kept through the feed, and never on the player's own post.
  assert.deepEqual(normalizeSocialFeed(withSkipPosts([], posts))[0].mentions, ["French Republic", "Federal Republic of Germany"]);
  const mine = normalizeSocialFeed([post("p1", { kind: "player", reach: "leader", mentions: ["French Republic"] })])[0];
  assert.equal("reach" in mine || "mentions" in mine, false);
});

test("a date outside the period is the period's last day; a missing one too", () => {
  const posts = readSkipPosts([
    { author: "A B", text: "Too early.", date: "2025-01-01" },
    { author: "C D", text: "No date." },
    { author: "E F", text: "Inside.", date: "2026-03-12" },
  ], PERIOD);
  assert.deepEqual(posts.map((entry) => entry.date), ["2026-03-12", "2026-03-31", "2026-03-31"]);
});

test("quotes resolve: an id in the feed, or #n for an earlier post of the same answer; anything else drops the post", () => {
  const feed = [post("p20", { kind: "player", author: "Leader", by: "French Republic", country: "French Republic", round: 5 })];
  const posts = readSkipPosts([
    { author: "Olaf Scholz", text: "Bold words from Paris.", quote: "p20", date: "2026-03-03" },
    { author: "Lena Weiss", text: "The Chancellor is right.", quote: "#1", date: "2026-03-04" },
    { author: "Nobody Real", text: "Quoting a post that is not there.", quote: "p999" },
    { author: "Time Traveller", text: "Quoting a later post.", quote: "#5" },
    { author: "Self Quoter", text: "Quoting myself.", quote: "#4" },
  ], { feed, ...PERIOD });
  assert.deepEqual(posts.map((entry) => [entry.id, entry.author, entry.quote]), [
    ["p21", "Olaf Scholz", "p20"],
    ["p22", "Lena Weiss", "p21"],
  ]);
});

test("a quote is never dated before what it quotes, so it never comes first", () => {
  const feed = [post("p3", { date: "2026-03-15" })];
  const posts = readSkipPosts([
    { author: "Late Original", text: "Said on the 20th.", date: "2026-03-20" },
    { author: "Early Answer", text: "Answering it on the 2nd?", date: "2026-03-02", quote: "#1" },
    { author: "Feed Answer", text: "Answering the 15th's on the 1st?", date: "2026-03-01", quote: "p3" },
  ], { feed, ...PERIOD });
  const byAuthor = Object.fromEntries(posts.map((entry) => [entry.author, entry]));
  assert.equal(byAuthor["Early Answer"].date, "2026-03-20");
  assert.equal(byAuthor["Feed Answer"].date, "2026-03-15");
  assert.ok(Number(byAuthor["Early Answer"].id.slice(1)) > Number(byAuthor["Late Original"].id.slice(1)));
  assert.equal(byAuthor["Early Answer"].quote, byAuthor["Late Original"].id);
});

test("an off-topic post is kept as everyday; a repeat is not kept twice", () => {
  const feed = [post("p1", { text: "Same words." })];
  const posts = readSkipPosts([
    { author: "Taylor Quinn", role: "Singer", text: "New album out Friday!", offTopic: true },
    { author: "Someone Else", text: "Same words." },
  ], { feed, ...PERIOD });
  assert.equal(posts.length, 1);
  assert.equal(posts[0].kind, "everyday");
});

test("the skip's segments hand on every segment's posts, and they land in the feed", () => {
  const merged = mergeSegmentPayloads([
    { events: [], summary: "One.", stopDate: "2026-03-15", socialPosts: [{ author: "A B", text: "First half." }] },
    { events: [], summary: "Two.", stopDate: "2026-03-31", socialPosts: [{ author: "C D", text: "Second half." }] },
    { events: [], summary: "Three.", stopDate: "2026-03-31" },
  ]);
  assert.equal(merged.socialPosts.length, 2);
  const world = { socialFeed: [] };
  const feed = withSkipPosts(world.socialFeed, readSkipPosts(merged.socialPosts, PERIOD));
  assert.deepEqual(feed.map((entry) => entry.text), ["First half.", "Second half."]);
});

test("the player posts as their country's leader, and may quote a post that is there", () => {
  const world = {
    countryStats: { "French Republic": { leader: "Claire Martin" } },
    socialFeed: [post("p4")],
  };
  const made = withPlayerPost(world, { by: "French Republic", text: "France will mediate.", quote: "p4", date: "2026-03-31", round: 6 });
  assert.equal(made.error, undefined);
  assert.deepEqual(
    { id: made.post.id, author: made.post.author, role: made.post.role, country: made.post.country, kind: made.post.kind, by: made.post.by, quote: made.post.quote, round: made.post.round },
    { id: "p5", author: "Claire Martin", role: "Leader of French Republic", country: "French Republic", kind: "player", by: "French Republic", quote: "p4", round: 6 },
  );
  assert.equal(made.world.socialFeed.length, 2);
  assert.equal(world.socialFeed.length, 1, "the world handed in is not changed");
});

test("the political model's leader is preferred, and a polity with none posts under its own name", () => {
  const world = {
    politicalActors: {
      byPolity: {
        "French Republic": {
          polityKey: "French Republic",
          politicalSystem: { type: "presidential republic" },
          government: { headOfState: { name: "Claire Martin", title: "President" } },
        },
      },
    },
  };
  assert.deepEqual(leaderOf(world, "French Republic"), { name: "Claire Martin", title: "President" });
  const made = withPlayerPost({}, { by: "Kingdom of Spain", text: "Hola.", date: "2026-03-31", round: 1 });
  assert.equal(made.post.author, "Kingdom of Spain");
  assert.equal(made.post.role, "");
});

test("a post the player cannot make is refused with a reason and nothing written", () => {
  assert.match(withPlayerPost({}, { by: "French Republic", text: "   " }).error, /words/);
  assert.match(withPlayerPost({}, { by: "", text: "Hello" }).error, /Nobody/);
  assert.match(withPlayerPost({}, { by: "French Republic", text: "x".repeat(SOCIAL_POST_MAX_CHARS + 1) }).error, /at most/);
  assert.match(withPlayerPost({ socialFeed: [] }, { by: "French Republic", text: "Hi", quote: "p9" }).error, /no longer there/);
});

test("the feed keeps its newest posts, and a quote of one that has gone is marked", () => {
  const many = Array.from({ length: SOCIAL_FEED_LIMIT + 5 }, (_, at) => post(`p${at + 1}`, { text: `Post ${at + 1}` }));
  many.push(post(`p${SOCIAL_FEED_LIMIT + 6}`, { quote: "p2", text: "Quoting an old one." }));
  const feed = normalizeSocialFeed(many);
  assert.equal(feed.length, SOCIAL_FEED_LIMIT);
  assert.equal(feed[0].id, "p7");
  assert.equal(feed.at(-1).quoteGone, true);
  // Malformed posts are left out, and the same id once.
  assert.deepEqual(normalizeSocialFeed([post("p1"), post("p1"), { id: "x", author: "A", text: "B" }, null]).map((entry) => entry.id), ["p1"]);
});

test("the tabs: everything, the player's country, what mentions them, and their own", () => {
  const feed = [
    post("p1", { author: "Claire Martin", kind: "player", by: "French Republic", country: "French Republic", text: "Paris speaks." }),
    post("p2", { author: "Olaf Scholz", country: "Federal Republic of Germany", quote: "p1", text: "We hear Paris." }),
    post("p3", { author: "Jean Dupont", country: "French Republic", text: "Strikes in Lyon." }),
    post("p4", { author: "Ana Lima", text: "Claire Martin should resign.", mentions: ["French Republic"] }),
    post("p5", { author: "Taylor Quinn", kind: "everyday", text: "Coffee." }),
    // The twin of p4 in French: mentioned by what the skip said, as p4 is.
    post("p6", { author: "Luc Bernard", text: "Claire Martin doit démissionner.", mentions: ["french republic"] }),
    // The country's name in the words, and nothing said: not a mention.
    post("p7", { author: "Ana Lima", text: "The French Republic and Claire Martin again." }),
  ];
  const ids = (tab) => socialFeedView(feed, { tab, country: "French Republic" }).map((entry) => entry.id).sort();
  assert.deepEqual(ids("all"), ["p1", "p2", "p3", "p4", "p5", "p6", "p7"]);
  assert.deepEqual(ids("country"), ["p1", "p3"]);
  assert.deepEqual(ids("mentions"), ["p2", "p4", "p6"]);
  assert.deepEqual(ids("mine"), ["p1"]);
  const quoting = socialFeedView(feed, { tab: "all" }).find((entry) => entry.id === "p2");
  assert.equal(quoting.quoted.id, "p1");
  assert.equal(mentionsPlayer(feed[0], { feed, country: "French Republic" }), false, "not their own post");
});

test("a mention is a polity's exact name: Niger is not Nigeria, Oman is not Romania", () => {
  const about = (mentions) => post("p9", { mentions });
  assert.equal(mentionsPlayer(about(["Nigeria"]), { country: "Niger" }), false);
  assert.equal(mentionsPlayer(about(["Romania"]), { country: "Oman" }), false);
  assert.equal(mentionsPlayer(about(["Niger"]), { country: "Niger" }), true);
  assert.equal(mentionsPlayer(about(["  niger "]), { country: "Niger" }), true, "case and spacing aside");
  assert.equal(mentionsPlayer(post("p9", { text: "Niger, Niger, Niger." }), { country: "Niger" }), false, "never the words");
});

test("the player's post has no reactions until a time skip has passed over it", () => {
  const mine = post("p1", { kind: "player", round: 6 });
  const answer = post("p2", { quote: "p1", round: 7 });
  assert.deepEqual(postEngagement(mine, [mine], 6), { quotes: 0, reposts: 0, likes: 0 });
  const later = postEngagement(mine, [mine, answer], 7);
  assert.equal(later.quotes, 1);
  assert.ok(later.likes > 0 && later.reposts > 0);
  assert.deepEqual(postEngagement(answer, [mine, answer], 7), postEngagement(answer, [mine, answer], 7), "the same every time it is drawn");
  assert.equal(compactCount(950), "950");
  assert.equal(compactCount(1234), "1.2K");
  assert.equal(compactCount(2500000), "2.5M");
});

test("how far a post carries is the reach the skip gave it, whatever language its role is in", () => {
  const president = post("p3", { role: "President", reach: "leader", round: 7 });
  const president_fr = post("p3", { role: "Président de la République", reach: "leader", round: 7 });
  const minister = post("p3", { role: "Ministre des Affaires étrangères", reach: "official", round: 7 });
  const unsaid = post("p3", { role: "President", round: 7 });
  const likes = (entry) => postEngagement(entry, [entry], 8).likes;
  assert.equal(likes(president_fr), likes(president), "the same reach carries the same in any language");
  assert.ok(likes(president) > likes(minister));
  // A post with no reach (a journalist's, or one written before the skip gave
  // any) carries as a voice with a following, whatever its role says.
  assert.equal(likes(unsaid), likes(post("p3", { role: "Columnist", round: 7 })));
  assert.ok(likes(unsaid) < likes(minister));
  assert.ok(likes(post("p3", { kind: "everyday", reach: "ordinary", round: 7 })) < likes(unsaid));
});

test("the player's post is in the next skip's [Social Media] block, as their own public words", () => {
  const made = withPlayerPost({ countryStats: { "French Republic": { leader: "Claire Martin" } }, socialFeed: [post("p1")] }, {
    by: "French Republic", text: "France will not recognise the annexation.", date: "2026-03-31", round: 6,
  });
  const block = socialFeedPromptBlock({ feed: made.world.socialFeed, players: ["French Republic"], round: 6 });
  assert.match(block, /^\[Social Media\]/);
  assert.match(block, /p2 \| 2026-03-31 \| Claire Martin, Leader of French Republic, French Republic \[posted by the player, since the last time skip\]: "France will not recognise the annexation\."/);
  assert.match(block, /Posts by the leader of French Republic are the player's own words/);
  assert.match(block, /Write socialPosts:/);
  assert.match(block, /quote: that post's id/);
  // How far each voice carries, and whom each post is about, are the skip's to say.
  assert.match(block, /reach \(leader: a head of state or government; official: another office holder;/);
  assert.match(block, /mentions \(the exact map names of the polities it speaks of or to, or empty\)/);
  assert.match(rostraRefreshRules({ players: ["French Republic"] }), /reach \(leader: .*mentions \(the exact map names/);
  // Whose voice: the skip never writes the player's own posts.
  assert.match(block, /Never write a post as the leader of French Republic, or as anyone who speaks for its government/);
  // After the next skip it is still the player's, no longer new.
  const after = socialFeedPromptBlock({ feed: made.world.socialFeed, players: ["French Republic"], round: 7 });
  assert.match(after, /\[posted by the player\]: "France will not/);
});

test("the block is bounded, and leads with the player's posts and the answers to them", () => {
  const filler = Array.from({ length: 80 }, (_, at) => post(`p${at + 1}`, { text: `${"Long words ".repeat(30)}${at}`, round: 3 }));
  const mine = post("p81", { kind: "player", by: "French Republic", round: 6, text: "Mine." });
  const answer = post("p82", { quote: "p81", round: 6, text: "An answer." });
  const feed = [...filler, mine, answer];
  const chosen = promptPosts(feed, { round: 6 }).map((entry) => entry.id);
  assert.ok(chosen.includes("p81") && chosen.includes("p82"));
  // A leader, by the reach the skip gave, comes next, whatever language the
  // role is in; a role that only reads like a leader's does not.
  const withLeaders = [
    post("p2", { role: "Präsident", reach: "leader", round: 3 }),
    post("p3", { role: "President", round: 3 }),
    ...filler.slice(3),
    mine,
    answer,
  ];
  const ranked = promptPosts(withLeaders, { round: 6 }).map((entry) => entry.id);
  assert.deepEqual(ranked.slice(0, 3), ["p81", "p82", "p2"]);
  assert.equal(ranked.includes("p3"), false, "an old post with no reach is one of everyone else's");
  const block = socialFeedPromptBlock({ feed, players: ["French Republic"], round: 6 });
  assert.ok(block.length < SOCIAL_PROMPT_CHARS + 2600, `${block.length} chars`);
  assert.match(block, /p81 \|/);
  assert.match(block, /"Nothing has been posted yet\."|p82 \|/);
  assert.match(socialFeedPromptBlock({ feed: [], players: ["French Republic"], round: 1 }), /Nothing has been posted yet\./);
});

test("a post about nothing in world affairs is asked for every other skip", () => {
  assert.equal(wantsEverydayPost([], 3), true);
  const feed = [post("p1", { kind: "everyday", round: 3 })];
  assert.equal(wantsEverydayPost(feed, 3), false, "one came with the last skip");
  assert.equal(wantsEverydayPost(feed, 4), true);
  assert.match(socialFeedPromptBlock({ feed: [], players: ["X"], round: 1 }), /exactly one post about nothing in world affairs/);
  assert.match(socialFeedPromptBlock({ feed, players: ["X"], round: 3 }), /No post about everyday things this time/);
});

test("Refresh asks for a feed's worth of posts by public figures, never in the player's name", () => {
  const rules = rostraRefreshRules({ players: ["French Republic"], date: "1936-05-01" });
  assert.match(rules, new RegExp(`Write ${ROSTRA_REFRESH_POSTS} posts, dated 1936-05-01`));
  assert.match(rules, /Exactly one post about nothing in world affairs/);
  assert.match(rules, /"#n" for an earlier post of your list/);
  assert.match(rules, /Never write a post as the leader of French Republic, or as anyone who speaks for its government/);
  assert.match(rostraRefreshRules({ players: ["French Republic", "Kingdom of Spain"] }), /dated today.*\n[\s\S]*speaks for their governments/);
  assert.match(rostraRefreshRules(), /the leader of the player's polity/);
});

test("in a shared game every player's leader is the player's own to write", () => {
  const block = socialFeedPromptBlock({ feed: [], players: ["French Republic", "Kingdom of Spain"], round: 2 });
  assert.match(block, /Never write a post as the leader of French Republic, Kingdom of Spain, or as anyone who speaks for their governments/);
});

test("the skip writes as many posts as the player chose in Rostra", async () => {
  const { SKIP_POST_AMOUNTS, readSkipPostAmount, writeSkipPostAmount, socialFeedPromptBlock: block } = await import("./socialFeed.js");
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  assert.equal(readSkipPostAmount(storage), "normal");
  writeSkipPostAmount("many", storage);
  assert.equal(readSkipPostAmount(storage), "many");
  writeSkipPostAmount("loads", storage);
  assert.equal(readSkipPostAmount(storage), "many");
  assert.ok(block({ feed: [], players: ["France"], amount: "many" }).includes(SKIP_POST_AMOUNTS.many));
  assert.ok(block({ feed: [], players: ["France"] }).includes(SKIP_POST_AMOUNTS.normal));
  assert.ok(block({ feed: [], players: ["France"], amount: "few" }).includes("about 6 to 12 posts for a month"));
  const { readFileSync } = await import("node:fs");
  const social = readFileSync(new URL("../Game/GameUI/social.jsx", import.meta.url), "utf8");
  assert.match(social, /if \(tab === "all"\) return \[\.\.\.socialFeedView\(feed, \{ tab, country \}\)\]\.sort\(\(a, b\) => postNumberOf\(b\.id\) - postNumberOf\(a\.id\)\)/);
  assert.match(social, /window\.addEventListener\("oh:rostra-writing", told\)/);
});

// "lets fix one" (HazePURPLEx, 2026-12-07): "Normal" asked a month's skip for 35 to 50 posts and "More" for 60 to 85,
// of which it keeps 30. The number asked is worked out for the period and never passes what is kept; what the player's
// choice wanted beyond it goes to the second wave, up to what one answer keeps.
test("the posts a skip is asked for fit what it keeps, and the rest go to the second wave", async () => {
  const { SOCIAL_POSTS_PER_SKIP, skipPostRange, wavePostRange, socialFeedPromptBlock: block, rostraPeriodRules } = await import("./socialFeed.js");
  assert.deepEqual(skipPostRange("normal", 7), { low: 8, high: 12 });
  assert.deepEqual(skipPostRange("few", 30), { low: 6, high: 13 }, "the old 6 to 12 a month");
  for (const amount of ["few", "normal", "many"]) {
    for (const days of [1, 7, 14, 30, 90, 365]) {
      const skip = skipPostRange(amount, days);
      const wave = wavePostRange(amount, days);
      assert.ok(skip.high <= SOCIAL_POSTS_PER_SKIP && wave.high <= SOCIAL_POSTS_PER_SKIP, `${amount} ${days}`);
      assert.ok(skip.low >= 1 && skip.low <= skip.high && wave.low <= wave.high, `${amount} ${days}`);
    }
  }
  assert.deepEqual(skipPostRange("many", 30), { low: 24, high: 30 }, "cut to what is kept");
  assert.deepEqual(wavePostRange("normal", 7), { low: 12, high: 18 }, "the wave's own when nothing was cut");
  assert.deepEqual(wavePostRange("many", 30), { low: 24, high: 30 }, "and more when the skip was cut short");
  assert.match(block({ feed: [], players: ["France"], amount: "normal", days: 30 }), /Write socialPosts: what was posted during this period, in date order, 24 to 30 posts\./);
  assert.match(rostraPeriodRules({ players: ["France"], from: "2016-01-01", to: "2016-01-08" }), /^Write 12 to 18 more posts/);
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /days: isGameDate\(normalizeString\(variables\?\.periodFrom\) \|\| normalizeString\(variables\?\.date\)\) && isGameDate\(normalizeString\(variables\?\.targetDate\)\) \? diffGameDays\(normalizeString\(variables\?\.periodFrom\) \|\| normalizeString\(variables\?\.date\), variables\.targetDate\) : null,/);
  assert.match(gameplay, /round,\n {10}\/\/ More than its usual 12 to 18[^\n]*\n {10}amount: readSkipPostAmount\(\),/);
});

test("a wave of posts after a skip is written only while that skip's turn stands", async () => {
  const { rostraWaveTurn, rostraWaveStands } = await import("./socialFeed.js");
  const period = { from: "2016-02-03", to: "2016-02-10", round: 9 };
  const skip = { fromDate: "2016-02-03", date: "2016-02-10", round: 9, summary: "Tensions erupt along the border." };
  const older = { fromDate: "2016-01-27", date: "2016-02-03", round: 8, summary: "An orbital network." };
  const world = { simulationHistory: [skip, older] };
  const turn = rostraWaveTurn(world, period);
  assert.equal(turn, skip);
  assert.equal(rostraWaveStands(world, turn, period), true);
  // Skipped again since: still its own period, still written.
  assert.equal(rostraWaveStands({ simulationHistory: [{ fromDate: "2016-02-10", date: "2016-02-17", round: 10, summary: "Next." }, skip, older] }, turn, period), true);
  // Undone: the turn is gone.
  assert.equal(rostraWaveStands({ simulationHistory: [older] }, turn, period), false);
  // Cut short by Intervene: the turn ends earlier.
  assert.equal(rostraWaveStands({ simulationHistory: [{ ...skip, date: "2016-02-06" }, older] }, turn, period), false);
  // Undone and played again over the same days: another turn.
  assert.equal(rostraWaveStands({ simulationHistory: [{ ...skip, summary: "A quiet week." }, older] }, turn, period), false);
  // No such turn to begin with.
  assert.equal(rostraWaveTurn({ simulationHistory: [older] }, period), null);
  assert.equal(rostraWaveStands(world, null, period), false);
});

// HazePURPLEx, 2026-12-08: every Rostra post opened "quote: p50 — …", the quote written into the words.
test("a quote written into a post's words is taken out of them, and is its quote where none was given", async () => {
  const { quoteLeadOf, normalizeSocialPost, readSkipPosts } = await import("./socialFeed.js");
  assert.deepEqual(quoteLeadOf("quote: p50 — The count went 2 for"), { quote: "p50", text: "The count went 2 for" });
  assert.deepEqual(quoteLeadOf("(quote: #2) Nonsense."), { quote: "#2", text: "Nonsense." });
  assert.deepEqual(quoteLeadOf('Quoting p50 (Sofia Marchetti: "the freeze"). Indeed.'), { quote: "p50", text: "Indeed." });
  // Words, not a quote.
  for (const words of ["Re: the budget is fine", "Quote of the day: p50", "quote: p50"]) assert.deepEqual(quoteLeadOf(words), { quote: "", text: words });
  // A post kept with it (an older save) reads clean, and keeps the quote it names.
  const kept = normalizeSocialPost({ id: "p51", author: "Sofia Marchetti", text: "quote: p50 — The count went 2 for." });
  assert.equal(kept.text, "The count went 2 for.");
  assert.equal(kept.quote, "p50");
  assert.equal(normalizeSocialPost({ id: "p52", author: "Sofia Marchetti", text: "quote: p50 — Again.", quote: "p49" }).quote, "p49");
  // A skip's post quoting its own list's first post in its words.
  const posts = readSkipPosts([{ author: "Ana Lopez", text: "First." }, { author: "Bo Li", text: "quote: #1 — Second." }], { feed: [], to: "2016-01-10" });
  assert.deepEqual(posts.map((post) => [post.text, post.quote || ""]), [["First.", ""], ["Second.", "p1"]]);
});

test("a player who is one person is never a country on Rostra", async () => {
  const { rostraRefreshRules, rostraPeriodRules, socialFeedPromptBlock, readSkipPosts } = await import("./socialFeed.js");
  const persons = [{ name: "Zed", home: "United Kingdom" }];
  for (const text of [rostraRefreshRules({ players: ["Zed"], persons, date: "2016-01-08" }), rostraPeriodRules({ players: ["Zed"], persons, from: "2016-01-01", to: "2016-01-08" })]) {
    assert.match(text, /Zed, whom the player plays, is one private person, not a country/);
    assert.match(text, /people of United Kingdom, where Zed lives/);
    assert.doesNotMatch(text, /leader of Zed/);
  }
  assert.match(socialFeedPromptBlock({ players: ["Zed"], persons }), /Posts by Zed are the player's own words/);
  // A country player is told as before.
  assert.match(rostraRefreshRules({ players: ["France"] }), /Never write a post as the leader of France/);
  const posts = readSkipPosts([
    { author: "Tobias Rehn", role: "Political editor", country: "Zed", date: "2016-01-08", text: "Our foreign ministry has said nothing." },
    { author: "Elif Kaya", role: "Nurse", country: "United Kingdom", date: "2016-01-08", text: "Third night shift in a row." },
  ], { to: "2016-01-08", knownNames: ["Zed", "United Kingdom"], persons });
  assert.deepEqual(posts.map((post) => post.author), ["Elif Kaya"]);
});

test("a post written while he wears an identity is that man's: its name, its reach, never marked as the player's", async () => {
  const { withPlayerPost, normalizeSocialPost } = await import("./socialFeed.js");
  const world = { character: { identities: [{ id: "identity-1", name: "Nightshade", fame: 50 }], wearing: "identity-1" }, socialFeed: [] };
  const { post } = withPlayerPost(world, { by: "Zandar Zandarian", text: "Velvet opens Friday.", date: "2016-01-10", round: 2 });
  assert.equal(post.author, "Nightshade");
  assert.equal(post.as, "Nightshade");
  assert.equal(post.reach, "official");
  assert.equal(normalizeSocialPost(post).as, "Nightshade");
  const plain = withPlayerPost({ socialFeed: [] }, { by: "Zandar Zandarian", text: "Morning.", date: "2016-01-10", round: 2 }).post;
  assert.equal(plain.as, undefined);
});

test("a person the player plays keeps his private life: posts only about what is public of him", async () => {
  const { socialFeedPromptBlock } = await import("./socialFeed.js");
  const block = socialFeedPromptBlock({ feed: [], players: ["Zandar Zandarian"], persons: [{ name: "Zandar Zandarian", home: "United Kingdom" }], round: 2 });
  assert.match(block, /only about what is public/);
  assert.match(block, /His texts, calls, chats, plans, home life and family are private: nobody posts about them or hints at them unless the story made them public, and strangers, famous people included, never know them\./);
});
