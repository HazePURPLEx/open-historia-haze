/*! Open Historia — Rostra as a network: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/rostraNetwork.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { accountsOf, followersForFame, mainPosts, matchingPosts, networkOf, notificationsOf, numbersFor, repliesTo, settleNetwork, storiesUp, unseenNotifications, withBio, withMarked } from "./rostraNetwork.js";
import { rostraAccounts, rostraLeaderRules, rostraLifeRules, rostraPeopleOf, rostraSkipBlock, withRostraSettled } from "./rostraLife.js";
import { normalizeRostra } from "./rostraPeople.js";
import { mentionsPlayer, normalizeSocialFeed, postEngagement, readSkipPosts, withPlayerPost, withSkipPosts } from "./socialFeed.js";

const ME = "Zandar Zandarian";
const world = {
  groups: { [ME]: { kind: "person", playable: true } },
  polityOverrides: { [ME]: { name: ME } },
  person: { home: "United Kingdom", stats: [{ key: "publicProfile", label: "Public profile", kind: "index" }], values: { publicProfile: 20 } },
  character: { identities: [{ id: "i1", name: "Daniel Crane", fame: 10 }] },
  circle: { people: [
    { name: "Clemency Ashworth", role: "Junior writer", title: "Secret title", notes: "Secret notes", born: "1996-02-17", stage: "dating", met: "At a bar" },
    { name: "Seraphina Gaskell", role: "Head of Gaskell Group", title: "The Warlord's Mirror", born: "1988-08-14" },
    { name: "Little One", stage: "family", born: "2003-01-01" },
    { name: "JAX", group: "secret", role: "His intelligence service" },
  ] },
  ventures: { ventures: [{ id: "v1", name: "Z-Parley", kind: "app", stage: "launched", audience: 1100, quality: 80 }] },
  socialFeed: [], rostra: {},
};
const period = { country: ME, from: "2016-01-01", to: "2016-01-08", round: 2 };
const post = (base, more) => withPlayerPost(base, { by: ME, date: "2016-01-01", round: 1, ...more }).world;

test("his accounts: himself, each identity and each venture that is out, an unknown's following small", () => {
  const accounts = rostraAccounts(world, ME);
  assert.deepEqual(accounts.map((account) => [account.key, account.name]), [["", ME], ["as:i1", "Daniel Crane"], ["v:v1", "Z-Parley"]]);
  assert.ok(accounts[0].followers > 200 && accounts[0].followers < 900, String(accounts[0].followers));
  assert.ok(followersForFame(0) === 40 && followersForFame(100) > 5e6);
  assert.ok(accountsOf({}, { person: false, author: "A Leader" })[0].followers > 1e7, "a country's leader is followed as one");
  const kept = withBio(normalizeRostra({}), accounts[0], "I build things.");
  assert.equal(rostraAccounts({ ...world, rostra: normalizeRostra(kept) }, ME)[0].bio, "I build things.");
});

test("a save, or his phone, without any of it is as it was, and what he liked is kept", () => {
  assert.deepEqual(networkOf({}), {});
  assert.deepEqual(normalizeRostra({}), { follows: [], threads: [] });
  const liked = normalizeRostra(withMarked(normalizeRostra({}), "likes", "p3"));
  assert.deepEqual(liked.likes, ["p3"]);
  assert.equal(normalizeRostra(withMarked(liked, "likes", "p3", false)).likes, undefined);
});

test("posts: a photo with no words, a story, a reply and one about a venture; from the account he picks", () => {
  let w = post(world, { photo: "The skyline from a roof", story: true });
  w = post(w, { text: "Z-Parley speaks Welsh now", about: "v1" });
  w = post(w, { text: "Thanks for having us", account: rostraAccounts(world, ME)[2], reply: "p2" });
  w = post(w, { text: "Nice suit", account: rostraAccounts(world, ME)[1] });
  const [story, about, reply, other] = w.socialFeed;
  assert.deepEqual([story.photo, story.story, story.text], ["The skyline from a roof", true, ""]);
  assert.equal(about.about, "v1");
  assert.deepEqual([reply.author, reply.ven, reply.reply], ["Z-Parley", "v1", "p2"]);
  assert.deepEqual([other.author, other.as, other.asId], ["Daniel Crane", "Daniel Crane", "i1"]);
  assert.deepEqual(mainPosts(w.socialFeed).map((entry) => entry.id), ["p2", "p4"]);
  assert.deepEqual(storiesUp(w.socialFeed, 1).map((entry) => entry.id), ["p1"]);
  assert.deepEqual(storiesUp(w.socialFeed, 2), [], "down after the next skip");
  assert.deepEqual(repliesTo(w.socialFeed, "p2").map((entry) => entry.id), ["p3"]);
  assert.match(withPlayerPost(w, { by: ME, text: "hm", reply: "p99" }).error, /no longer there/);
  assert.match(withPlayerPost(w, { by: ME, text: " " }).error, /needs words/);
  assert.deepEqual(matchingPosts(w.socialFeed, "#welsh").map((entry) => entry.id), ["p2"]);
});

test("the request's posts: replies, photos and stories are read, and nobody posts from an account of his", () => {
  const w = post(world, { text: "Anyone awake?" });
  const posts = readSkipPosts([
    { author: "Priya Nair", text: "me", reply: "p1", date: "2016-01-02" },
    { author: "Tom Hale", text: "me", reply: "p1", date: "2016-01-02" },
    { author: "Clemency Ashworth", text: "", photo: "A red scarf on a chair", story: true, date: "2016-01-03" },
    { author: "Z-Parley", text: "Buy us!", date: "2016-01-03" },
    { author: "Owen Pryce", text: "Tried Z-Parley in Dalston", mentions: ["Z-Parley", "Nowhere"], date: "2016-01-03" },
    { author: "Ida Lane", text: "to nobody", reply: "p77", date: "2016-01-03" },
    { author: "Ida Lane", text: "same", reply: "#1", date: "2016-01-01" },
  ], { feed: w.socialFeed, from: period.from, to: period.to, round: 2, knownNames: [ME, "United Kingdom"], persons: [{ name: ME }], own: rostraAccounts(w, ME).map((account) => account.name) });
  assert.deepEqual(posts.map((entry) => [entry.author, entry.reply || "", Boolean(entry.story)]), [["Priya Nair", "p1", false], ["Tom Hale", "p1", false], ["Ida Lane", "p2", false], ["Clemency Ashworth", "", true], ["Owen Pryce", "", false]]);
  assert.deepEqual(posts.at(-1).mentions, ["Z-Parley"]);
  const feed = withSkipPosts(w.socialFeed, posts);
  assert.ok(mentionsPlayer(posts[0], { feed, country: ME }) && mentionsPlayer(posts.at(-1), { feed, country: ME, own: ["Z-Parley"] }) && !mentionsPlayer(posts[3], { feed, country: ME }));
});

test("how a post went makes its numbers, his followers, the venture's users and his Public profile, and takes nothing away", () => {
  for (const went of ["ignored", "quiet", "liked", "big", "viral", "backlash"]) {
    const numbers = numbersFor({ id: "p1", round: 1 }, { followers: 400, went });
    assert.ok(numbers.views >= numbers.likes && numbers.likes >= numbers.reposts && numbers.followed >= 0, went);
  }
  assert.ok(numbersFor({ id: "p1", round: 1 }, { followers: 400, went: "viral" }).views > 150000);
  let w = post(world, { text: "My app translates cats", about: "v1" });
  w = post(w, { text: "toast again" });
  w = { ...w, socialFeed: withSkipPosts(w.socialFeed, readSkipPosts([{ author: "Priya Nair", text: "ha", reply: "p1", date: "2016-01-02" }], { feed: w.socialFeed, from: period.from, to: period.to, round: 2 })) };
  const before = rostraAccounts(w, ME);
  const { world: after, notes } = withRostraSettled(w, { ...period, payload: {
    reactions: [{ post: "p1", how: "viral", likedBy: ["clemency ashworth", "Seraphina Gaskell", "Nobody Here"] }],
    follows: [{ who: "Clemency Ashworth" }, { who: "Priya Nair", account: "Z-Parley" }, { who: "Seraphina Gaskell" }],
    trends: [{ topic: "#CatTalk", posts: 41000, about: "An app" }],
  } });
  const [viral, toast] = after.socialFeed;
  assert.deepEqual([viral.went, viral.likedBy, toast.went], ["viral", ["Clemency Ashworth"], "quiet"], "one who has never heard of him does not like it; one passed over went quietly");
  assert.ok(viral.users > 400 && after.ventures.ventures[0].audience > 1100 && after.ventures.ventures[0].audience <= 2200);
  assert.equal(viral.users, after.ventures.ventures[0].audience - w.ventures.ventures[0].audience, "it says how many came");
  // (To a place that was full nobody new came in, and the post doesn't say they did: B-583.)
  const full = { ...w, ventures: { ...w.ventures, ventures: w.ventures.ventures.map((venture, at) => (at ? venture : { ...venture, kind: "cafe", sites: 1, audience: 800 })) } }, seen = withRostraSettled(full, { ...period, payload: { reactions: [{ post: "p1", how: "viral" }] } }).world;
  assert.deepEqual([seen.ventures.ventures[0].audience, seen.socialFeed[0].went, seen.socialFeed[0].users], [800, "viral", undefined]);
  const now = rostraAccounts(after, ME);
  assert.ok(now[0].followers > before[0].followers + 1000);
  assert.deepEqual([now[0].fans, now[2].fans], [["Clemency Ashworth"], ["Priya Nair"]]);
  assert.equal(after.person.values.publicProfile, 22);
  assert.deepEqual(after.rostra.trends.list[0].topic, "#CatTalk");
  assert.ok(notes.length >= 3);
  assert.equal(postEngagement(viral, after.socialFeed, 2).views, viral.views);
  // Settled once: the next skip leaves them as they are, and nothing goes down.
  const again = withRostraSettled(after, { ...period, from: period.to, to: "2016-01-15", round: 3, payload: {} }).world;
  assert.deepEqual(again.socialFeed[0], viral);
  assert.ok(rostraAccounts(again, ME).every((account, index) => account.followers >= now[index].followers));
  // Notifications: newest first, seen once looked at.
  const notes2 = notificationsOf({ feed: after.socialFeed, rostra: after.rostra, mine: (entry) => entry.kind === "player" });
  assert.ok(["viral", "follow", "like", "reply"].every((kind) => notes2.some((note) => note.kind === kind)));
  assert.ok(notes2.every((note, index) => index === 0 || notes2[index - 1].n >= note.n));
  assert.equal(unseenNotifications(notes2, { seen: notes2[0].n }), 0);
  assert.deepEqual(normalizeRostra(after.rostra).marks, after.rostra.marks, "kept as it is");
  assert.deepEqual(normalizeSocialFeed(after.socialFeed), after.socialFeed);
});

test("an identity's post that takes off makes that man known, not him", () => {
  const w = post(world, { text: "Nice suit", account: rostraAccounts(world, ME)[1] });
  const after = withRostraSettled(w, { ...period, payload: { reactions: [{ post: "p1", how: "big" }] } }).world;
  assert.equal(after.character.identities[0].fame, 11);
  assert.equal(after.person.values.publicProfile, 20);
});

test("what the request is told: his posts, the people he knows, and nobody's secrets", () => {
  assert.deepEqual(rostraPeopleOf(world, { date: "2016-01-08" }).map((one) => one.name), ["Clemency Ashworth", "Seraphina Gaskell"], "nobody under 18, nobody secret");
  const w = post(world, { text: "Anyone awake?" });
  const rules = rostraLifeRules(w, period);
  assert.match(rules, /p1 \| 2016-01-01 \| Zandar Zandarian/);
  assert.match(rules, /People who know him: Clemency Ashworth, 19, Junior writer/);
  assert.match(rules, /People who do not know him: Seraphina Gaskell/);
  assert.match(rules, /they never reply to him, name him, like him or follow him/);
  assert.match(rules, /nobody links him to the others/);
  for (const secret of ["Secret title", "Secret notes", "Mirror", "JAX", "Little One"]) assert.ok(!rules.includes(secret), secret);
  assert.equal(rostraSkipBlock(world, { country: ME, round: 1 }), "", "he posted nothing: the skip is told nothing");
  assert.match(rostraSkipBlock(w, { country: ME, round: 1 }), /Anyone awake[\s\S]*/);
  assert.match(rostraSkipBlock(w, { country: ME, round: 1 }), /write no posts/);
});

test("a save from before: his old posts go quietly, are not asked about, and never show a leader's likes", () => {
  const old = normalizeSocialFeed([{ id: "p1", kind: "player", author: ME, by: ME, country: ME, text: "old", date: "2015-06-01", round: 2 }]);
  const w = { ...world, socialFeed: old };
  assert.ok(postEngagement(old[0], old, 9).likes < 2000);
  assert.ok(!rostraLifeRules(w, { ...period, round: 9 }).includes("Write reactions"));
  assert.equal(withRostraSettled(w, { ...period, round: 9 }).world.socialFeed[0].went, "quiet");
  // A country's leader keeps a leader's.
  assert.ok(postEngagement({ id: "p1", kind: "player", author: "A Leader", by: "France", country: "France", text: "x", round: 1 }, [], 5).likes > 20000);
});

test("a country's leader: replies, reactions and trends are asked for too, with a leader's following", () => {
  const nation = { socialFeed: [], rostra: {}, countryStats: { France: { leader: "A Leader" } } };
  const w = withPlayerPost(nation, { by: "France", text: "We stand with our friends.", date: "2016-01-01", round: 1 }).world;
  const rules = rostraLeaderRules(w, { country: "France", round: 2 });
  assert.match(rules, /Write reactions: one entry for each of his posts \(p1\)/);
  assert.match(rules, /Write trends/);
  const after = withRostraSettled(w, { country: "France", round: 2, from: "2016-01-01", to: "2016-01-08", payload: { reactions: [{ post: "p1", how: "liked" }] } }).world;
  assert.ok(after.socialFeed[0].likes > 100000);
  assert.equal(after.person, undefined, "nothing of one person's is made for it");
});

// "why does the player start with 17million rostra followers" (HazePURPLEx, 2026-12-20): a Fate game's Rostra account
// made before the player's person group existed was a leader's (22 million or so), and kept.
test("one person starts with his own fame's following, whenever his group is made, and a leader's start kept is made again", async () => {
  const { rostraAccounts } = await import("./rostraLife.js");
  const name = "Zandar Zandarian";
  const person = { stats: [{ key: "publicProfile", label: "Public profile", kind: "number" }], values: { publicProfile: 20 } };
  const own = (world) => rostraAccounts(world, name)[0].followers;
  // No person group yet, but his own sheet: one person.
  const early = own({ person });
  assert.ok(early < 1000, String(early));
  // Kept already at the leader's start (17,839,663 for this name): made again from his fame.
  const leaderStart = own({});
  assert.ok(leaderStart > 1.6e7, String(leaderStart));
  assert.equal(own({ person, rostra: { accounts: [{ key: "", followers: leaderStart }] } }), early);
  // A number that has moved since is his own, kept as it is.
  assert.equal(own({ person, rostra: { accounts: [{ key: "", followers: leaderStart + 5 }] } }), leaderStart + 5);
  // A nation game's leader (no sheet of his own) keeps a leader's following.
  assert.equal(own({ rostra: { accounts: [{ key: "", followers: leaderStart }] } }), leaderStart);
});
