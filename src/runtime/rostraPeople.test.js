/*! Open Historia — Rostra's people: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/rostraPeople.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  withLeftOnRead,
  DM_MAX_CHARS, ROSTRA_MESSAGES_MOST, everyoneOn, followingPosts, isFollowing, normalizeRostra, profileOf, rostraPrivatePromptBlock,
  endsWithHis, threadPromptLines, threadWith, threadsByNewest, unreadThreads, withDirectMessage, withFollow, withThreadRead,
} from "./rostraPeople.js";
import { rostraPeriodRules, socialFeedView } from "./socialFeed.js";
import { normalizeWorldState } from "./gameState.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const POSTS = [
  { id: "p1", author: "Xi Jinping", role: "President", country: "Celestial Republic", text: "The Zenith Initiative begins.", date: "2016-01-03", round: 2, kind: "voice", reach: "leader" },
  { id: "p2", author: "Bella Hadid", role: "Model", country: "", text: "Yoga in the hills.", date: "2016-02-03", round: 3, kind: "everyday" },
  { id: "p3", author: "xi  jinping", role: "", country: "Celestial Republic", text: "A milestone for science.", date: "2016-02-01", round: 3, kind: "voice" },
  { id: "p4", author: "Zandar", role: "Protector", country: "New Republica", text: "Peace.", date: "2016-02-02", round: 3, kind: "player", by: "New Republica" },
];

test("follows: by name exactly, case and spacing aside, kept once, and the Following feed is theirs", () => {
  let r = withFollow({}, { author: "Xi Jinping", country: "Celestial Republic" });
  r = withFollow(r, { author: "XI JINPING" });
  assert.equal(r.follows.length, 1);
  assert.ok(isFollowing(r, "xi jinping"));
  assert.equal(isFollowing(r, "Xi"), false, "never by likeness");
  const feed = socialFeedView(POSTS, { tab: "all", country: "New Republica" });
  assert.deepEqual(followingPosts(feed, r).map((post) => post.id), ["p3", "p1"]);
  assert.equal(isFollowing(withFollow(r, { author: "Xi Jinping" }, false), "Xi Jinping"), false);
});

test("a profile is drawn from the feed: newest role and country, posts newest first, followers by reach", () => {
  const feed = socialFeedView(POSTS, { tab: "all", country: "New Republica" });
  const xi = profileOf(feed, "Xi Jinping");
  assert.deepEqual([xi.role, xi.country, xi.reach, xi.posts.map((post) => post.id)], ["President", "Celestial Republic", "leader", ["p3", "p1"]]);
  assert.ok(xi.followers > 5e6, "a leader has millions");
  assert.equal(profileOf(feed, "Xi Jinping").followers, xi.followers, "the same each time");
  assert.equal(profileOf(feed, "Zandar"), null, "the player's own posts make no profile here");
  assert.equal(profileOf(feed, "Nobody"), null);
});

test("direct messages: one thread a person, newest last, unread until seen, and kept to their bounds", () => {
  let r = withDirectMessage({}, { author: "Xi Jinping", role: "President", country: "Celestial Republic" }, { from: "player", text: "Shall we talk?", date: "2016-02-10", round: 9 });
  assert.equal(unreadThreads(r), 0, "the player's own is read");
  r = withDirectMessage(r, { author: "xi jinping" }, { from: "them", text: "Name your price.", date: "2016-02-10", round: 9 });
  r = withDirectMessage(r, { author: "Narendra Modi" }, { from: "player", text: "Hello", date: "2016-02-10", round: 9 });
  assert.equal(r.threads.length, 2);
  assert.equal(threadWith(r, "Xi Jinping").role, "President", "kept from the first message");
  assert.deepEqual(threadWith(r, "Xi Jinping").messages.map((m) => m.from), ["player", "them"]);
  assert.equal(threadsByNewest(r)[0].author, "Narendra Modi");
  assert.equal(unreadThreads(r), 1);
  assert.equal(unreadThreads(withThreadRead(r, "XI JINPING")), 0);
  assert.deepEqual(withDirectMessage(r, { author: "" }, { from: "player", text: "x" }), normalizeRostra(r), "nobody to write to");
  const long = withDirectMessage({}, { author: "A" }, { from: "player", text: "y".repeat(DM_MAX_CHARS + 50) });
  assert.ok(threadWith(long, "A").messages[0].text.length <= DM_MAX_CHARS);
  let many = {};
  for (let i = 0; i < ROSTRA_MESSAGES_MOST + 5; i += 1) many = withDirectMessage(many, { author: "A" }, { from: i % 2 ? "them" : "player", text: `m${i}` });
  assert.equal(threadWith(many, "A").messages.length, ROSTRA_MESSAGES_MOST);
  assert.deepEqual(threadPromptLines(threadWith(r, "Xi Jinping"), { player: "Zandar" }).split("\n"), ["Zandar (2016-02-10): Shall we talk?", "Xi Jinping (2016-02-10): Name your price."]);
});

test("the time skip is told this period's private messages, as words only the two know", () => {
  let r = withDirectMessage({}, { author: "Xi Jinping", role: "President" }, { from: "player", text: "Old words.", round: 7 });
  r = withDirectMessage(r, { author: "Xi Jinping" }, { from: "player", text: "Lift the tariffs and I share fusion.", round: 9 });
  r = withDirectMessage(r, { author: "Xi Jinping" }, { from: "them", text: "Agreed, quietly.", round: 9 });
  const block = rostraPrivatePromptBlock(r, { round: 9, leader: "Zandar, leader of New Republica" });
  assert.match(block, /^\[Private Messages on Rostra\]/);
  assert.match(block, /only the two of them know, unless one of them leaks it/);
  assert.match(block, /Zandar, leader of New Republica: Lift the tariffs and I share fusion\.\n {2}Xi Jinping: Agreed, quietly\./);
  assert.doesNotMatch(block, /Old words/);
  assert.equal(rostraPrivatePromptBlock(r, { round: 10 }), "");
});

test("the world keeps it, and it is never public in a shared game", () => {
  const world = normalizeWorldState({ rostra: { follows: [{ author: "Xi Jinping" }], threads: [{ author: "A", messages: [{ from: "player", text: "hi" }] }] } });
  assert.equal(world.rostra.follows[0].author, "Xi Jinping");
  assert.equal(world.rostra.threads[0].id, "dm1");
  assert.doesNotMatch(read("../multiplayer/host/projection.js").match(/PUBLIC_WORLD_KEYS = Object\.freeze\(\[[^\]]*\]/)[0], /"rostra"/);
});

test("after each time skip, one background request writes the rest of the period's network", () => {
  const rules = rostraPeriodRules({ players: ["New Republica"], from: "2016-01-10", to: "2016-02-10", feed: POSTS, follows: ["Xi Jinping"], round: 9 });
  // 31 days at "Normal": the skip keeps 30 of the 35 to 53 wanted, so the wave takes the 23 it was cut short of.
  assert.match(rules, /Write 12 to 23 more posts from the period 2016-01-10 to 2016-02-10/);
  assert.match(rules, /The player follows Xi Jinping/);
  assert.match(rules, /\[p4\]|p4/, "the posts to answer, by id");
  assert.match(rules, /Never write a post as the leader of New Republica/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /void refreshRostraAfterSkip\(\{ from: normalizeString\(applyArgs\.baseGame\?\.gameDate\), to: normalizeString\(applied\?\.game\?\.gameDate \|\| date\), round: Number\(applied\?\.game\?\.round\) \|\| 0 \}\)/);
  assert.match(gameplay, /export const refreshRostraAfterSkip = async[\s\S]{0,400}if \(!isActiveFeatureEnabled\("socialMedia"\) \|\| inSharedGame\(\)\) return \{ kept: 0 \};[\s\S]{0,700}backgroundAiAllowance\(\)\.allowed/);
  assert.match(gameplay, /\.\.\.\(apart \? \{\} : \{ requestKind: BACKGROUND_REQUEST \}\),\n {6}userMessage: apart \? "A time skip has just ended\./);
  // A wave that comes back during a turn waits for it and is written after it; one for a past period is still kept.
  assert.match(gameplay, /for \(let attempt = 0; attempt < ROSTRA_WAVE_WRITE_TRIES; attempt \+= 1\) \{\n {6}await waitForSimulationIdle\(\{ signal \}\);/);
  assert.doesNotMatch(gameplay, /if \(normalizeString\(to\) && gameDate !== normalizeString\(to\)\) return \{ kept: 0 \};/);
  assert.match(gameplay, /tellRostraWriting\(\{ writing: false, from, to, kept \}\)/);
  // Never into a game where the skip's turn was undone or cut short (socialFeed.js rostraWaveStands).
  assert.match(gameplay, /const skipTurn = rostraWaveTurn\(world, \{ \.\.\.period, round \}\);\n {4}if \(!skipTurn\) \{/);
  assert.match(gameplay, /written = true;\n {8}if \(!stillStands\(latest\)\) \{ undone = true; return null; \}/);
  // Written without the model's reasoning, which only made it late.
  assert.match(read("../Game/AI/main.jsx"), /export const REASONING_OFF_TASKS = new Set\(\["rostraFeed"\]\)/);
  // And the skip's own prompt carries the private messages.
  assert.match(gameplay, /const privately = rostraPrivatePromptBlock\(world\.rostra/);
  const prompts = JSON.parse(read("../Game/AI/defaultPrompts.json")).tasks;
  assert.match(prompts.rostraFeed, /\$\{rostraFeedSituation\}/);
  assert.match(prompts.rostraMessage, /\$\{rostraMessageThread\}/);
});

test("a direct message is answered straight away by one request, or left on read", async () => {
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /export const answerRostraMessage = async/);
  assert.match(gameplay, /runJsonTask\("rostraMessage", \{/);
  assert.match(gameplay, /rostra: withDirectMessage\(latest\.rostra, person, \{ from: "player", text: message, date, round, waits: true \}\)/);
  assert.match(gameplay, /if \(!reply\) \{\n    await mutateWorldState\(\(latest\) => \(leftCampaign\(campaign\) \? null : \{ \.\.\.latest, rostra: withLeftOnRead\(latest\.rostra, author\) \}\)\);\n    return \{ replied: false, reply: "" \};/);
  const schemas = await import("../Game/AI/gameplaySchemas.js").catch(() => null);
  if (schemas) {
    assert.deepEqual(schemas.normalizeGameplayPayload("rostraMessage", "Fine."), { reply: "Fine." });
  }
  assert.match(read("../Game/AI/providerConfig.js"), /key: "rostraMessage", label: "Rostra DMs"/);
  // A private answer is diplomacy: told the difficulty, as the Chat is.
  assert.doesNotMatch(read("./difficulty.js"), /"rostraMessage",/);
  const panel = read("../Game/GameUI/social.jsx");
  assert.match(panel, /\["messages", "Messages", MailIcon\]/);
  assert.match(panel, /await answerRostraMessage\(\{ person:/);
  assert.match(panel, /\[\["all", "For you"\], \["following", "Following"\]\]/);
  assert.match(panel, /onProfile=\{openProfile\}/);
});

test("the search knows whoever he follows, posted or not, and each person once (B-128)", () => {
  const rostra = withFollow(withFollow(null, { author: "David Cameron", country: "United Kingdom" }), { author: "xi jinping", country: "Celestial Republic" });
  const all = everyoneOn({ posts: [{ author: "Rory Vale", kind: "player" }, ...POSTS], rostra, people: [{ name: "Mara Finch", role: "Bar manager" }], now: (person) => (person.author === "David Cameron" ? { ...person, role: "Prime Minister" } : person) });
  assert.deepEqual(all.find((one) => one.author === "David Cameron"), { author: "David Cameron", role: "Prime Minister", country: "United Kingdom" });
  assert.equal(all.filter((one) => /^xi +jinping$/i.test(one.author)).length, 1);
  assert.ok(all.some((one) => one.author === "Mara Finch"));
  assert.equal(all.some((one) => one.author === "Rory Vale"), false, "not himself");
  assert.deepEqual(everyoneOn(), []);
});

test("words no answer came to, sent again, stand in the conversation once", () => {
  const say = (r, from, text) => withDirectMessage(r, { author: "Dana Holt" }, { from, text, date: "2016-02-10", round: 9 }), sent = say({}, "player", "  Are you up? ");
  assert.equal(endsWithHis(threadWith(sent, "Dana Holt"), "Are you up?"), true); assert.equal(endsWithHis(threadWith(sent, "Dana Holt"), "Hello?"), false);
  assert.equal(endsWithHis(threadWith(say(sent, "them", "Always"), "Dana Holt"), "Are you up?"), false); assert.equal(endsWithHis(null, "Are you up?"), false);
});

test("a private message waits for its answer until one comes, or it is read and left; the AI is told nothing of it", () => {
  const his = (more) => withDirectMessage(null, { author: "Dana Holt" }, { from: "player", text: "Are you up?", date: "2016-02-10", round: 9, ...more }), last = (r) => threadWith(r, "Dana Holt").messages.at(-1);
  const asked = his({ waits: true });
  assert.equal(last(JSON.parse(JSON.stringify(asked))).waits, true);
  assert.equal(last(withLeftOnRead(asked, "dana holt")).waits, undefined);
  assert.equal(threadWith(withDirectMessage(asked, { author: "Dana Holt" }, { from: "them", text: "Always" }), "Dana Holt").messages.some((one) => one.waits), false);
  assert.equal(threadPromptLines(threadWith(asked, "Dana Holt")), threadPromptLines(threadWith(his(), "Dana Holt")));
  assert.equal(rostraPrivatePromptBlock(asked, { round: 9 }), rostraPrivatePromptBlock(his(), { round: 9 }));
});
