/*! Open Historia — who people on Rostra are now: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/rostraNow.test.js
//
// "SEE IF rostra requires any changes" (HazePURPLEx, 2026-12-24): it was made before a country's record said who leads it, before he could
// be elected, before votes could go another way and before he could own sixty companies (docs/integration/rostra-again/README.md).
import test from "node:test";
import assert from "node:assert/strict";
import { withNewLeaders } from "./leadersChanged.js";
import { rostraAccounts, rostraLifeRules, rostraSkipBlock, withRostraSettled } from "./rostraLife.js";
import { networkOf } from "./rostraNetwork.js";
import { leadersSaid, publicOffice, roleNow } from "./rostraNow.js";
import { normalizeRostra } from "./rostraPeople.js";
import { readSkipPosts, withPlayerPost } from "./socialFeed.js";

const ME = "Rowan Marsh", UK = "United Kingdom", US = "United States";
const actor = (name, title, { system = "parliamentary_republic", state = name } = {}) => ({ politicalSystem: { type: system }, leader: { name, title }, government: { headOfGovernment: name, headOfState: state } });
const world = (more = {}) => ({
  groups: { [ME]: { kind: "person", playable: true } }, polityOverrides: { [ME]: { name: ME } },
  person: { home: UK, stats: [{ key: "publicProfile", label: "Public profile", kind: "index" }], values: { publicProfile: 20 } },
  character: { identities: [{ id: "i1", name: "Daniel Crane", fame: 10 }] },
  circle: { people: [{ name: "Seraphina Gaskell", role: "Head of Gaskell Group", born: "1988-08-14" }] },
  politicalActors: { byPolity: { [UK]: actor("David Cameron", "Prime Minister", { state: "Queen Elizabeth II" }), [US]: actor("Barack Obama", "President", { system: "presidential_republic" }) } },
  ventures: { ventures: [] }, socialFeed: [], rostra: {}, ...more,
});
const led = (before, country, next) => withNewLeaders(before, { ...before, politicalActors: { byPolity: { ...before.politicalActors.byPolity, [country]: next } } });
const asPM = (w = world()) => led(w, UK, actor(ME, "Prime Minister", { state: "Queen Elizabeth II" }));
const period = { country: ME, from: "2016-07-01", to: "2016-07-08", round: 2 };
const posted = (w, text = "First day.") => withPlayerPost(w, { by: ME, text, date: "2016-07-01", round: 1, account: rostraAccounts(w, ME)[0] }).world;

test("leading the country he is its Prime Minister on Rostra: his title, a following that grows to it, and nobody who has never heard of him", () => {
  assert.equal(publicOffice(world(), ME), null);
  const [before] = rostraAccounts(world(), ME), kept = { ...asPM(), rostra: { ...asPM().rostra, accounts: [{ key: "", followers: before.followers }] } }, w = posted(kept);
  assert.equal(rostraAccounts(w, ME)[0].role, "Prime Minister of the United Kingdom");
  assert.equal(w.socialFeed[0].role, "Prime Minister of the United Kingdom");
  const rules = rostraLifeRules(w, period);
  assert.match(rules, /Everybody has heard of him: each gets three to six/);
  assert.match(rules, /Rowan Marsh, Prime Minister of the United Kingdom, [\d,]+ followers/);
  assert.match(rules, /is one person, Prime Minister of the United Kingdom, not a country/);
  assert.doesNotMatch(rules, /never heard of him|An unknown|one private person/);
  assert.match(rostraSkipBlock(w, { country: ME, round: 1 }), /Prime Minister of the United Kingdom/);
  // He had a few hundred: they come as they would to anybody who took office, and somebody he has never met may follow him.
  const after = withRostraSettled(w, { ...period, payload: { reactions: [{ post: "p1", how: "quiet" }], follows: [{ who: "Seraphina Gaskell", account: ME }] } }).world;
  const [now] = [rostraAccounts(after, ME)[0]].filter((one) => one.followers > 20000);
  assert.ok(now, "a tenth of the way in a week");
  assert.equal(before.followers < 1000, true);
  // Nobody at all without an office, the request is what it was: an unknown, whom strangers don't follow.
  assert.match(rostraLifeRules(posted(world()), period), /never heard of him[\s\S]*An unknown|An unknown[\s\S]*never heard of him/);
});

test("an office held under another name is that man's, and nothing links the two", () => {
  const w = led(world(), UK, actor("Daniel Crane", "Prime Minister", { state: "Queen Elizabeth II" })), [own, other] = rostraAccounts(w, ME);
  assert.equal(own.role, "");
  assert.equal(other.role, "Prime Minister of the United Kingdom");
  assert.ok(other.followers > 100000 && own.followers < 1000);
  assert.match(rostraLifeRules(w, period), /Rowan Marsh, whom the player plays, is one private person/);
});

test("a seat he holds is on his account too, and makes him better known, though not to everybody", () => {
  const seat = { polity: UK, careers: [{ id: "c", stage: "serving", officeId: "parliament", name: ME, constituency: "Hackney South" }] }, w = world({ domesticPolitics: { countries: [seat] } }), [own] = rostraAccounts(w, ME);
  assert.equal(own.role, "MP, Hackney South");
  assert.ok(own.followers > rostraAccounts(world(), ME)[0].followers * 5);
  assert.match(rostraLifeRules(w, period), /never heard of him/);
});

test("who has lost an office is a former one: in what is posted, on their page, and in what the request is told", () => {
  const w = led(asPM(), US, actor("Bernie Sanders", "President", { system: "presidential_republic" }));
  assert.deepEqual(w.rostra.left.map((one) => [one.name, one.title, one.country]), [["David Cameron", "Prime Minister", UK], ["Barack Obama", "President", US]]);
  assert.deepEqual(normalizeRostra(w.rostra).left, w.rostra.left, "kept in the save");
  assert.equal(leadersSaid(w, ME), "Who leads now: United States, Bernie Sanders.");
  assert.match(rostraLifeRules(w, period), /Who leads now: United States, Bernie Sanders\./);
  // Never more than the words that made room for it, the newest first.
  const many = { ...w, politicalActors: { byPolity: { ...w.politicalActors.byPolity, ...Object.fromEntries(Array.from({ length: 12 }, (_, at) => [`Country ${at}`, actor(`Leader Number ${at}`, "President")])) } }, rostra: { left: Array.from({ length: 12 }, (_, at) => ({ name: `Old ${at}`, title: "President", country: `Country ${at}` })) } };
  assert.ok(leadersSaid(many, ME).length <= 115 && leadersSaid(many, ME).startsWith("Who leads now: Country 11, Leader Number 11; Country 10"), leadersSaid(many, ME));
  const posts = readSkipPosts([
    { author: "Barack Obama", role: "President of the United States", country: US, reach: "leader", text: "a" },
    { author: "David Cameron", role: "Prime Minister", country: UK, text: "b" },
    { author: "Bernie Sanders", role: "Senator", country: US, reach: "official", text: "c" },
    { author: "Queen Elizabeth II", role: "Queen", country: UK, reach: "leader", text: "d" },
    { author: "Barack Obama", role: "Reader of long books", country: US, reach: "famous", text: "e" },
    { author: "Priya Nair", role: "Nurse", country: UK, text: "f" },
  ], { from: period.from, to: period.to, round: 2, knownNames: [UK, US], now: (person) => roleNow(w, person) });
  assert.deepEqual(posts.map((post) => [post.role, post.reach]), [["Former President of the United States", "famous"], ["Former Prime Minister of the United Kingdom", "famous"], ["President of the United States", "leader"], ["Queen", "leader"], ["Reader of long books", "famous"], ["Nurse", undefined]]);
  // As he last posted, on his page today.
  assert.equal(roleNow(w, { author: "Barack Obama", role: "President of the United States", country: US, reach: "leader" }).role, "Former President of the United States");
  // One who comes back to it is no former one, and in a world where nobody has changed nothing is said or altered.
  const back = led(w, US, actor("Barack Obama", "President", { system: "presidential_republic" }));
  assert.deepEqual(back.rostra.left.map((one) => one.name), ["David Cameron", "Bernie Sanders"]);
  assert.equal(roleNow(back, { author: "Barack Obama", role: "President of the United States", country: US, reach: "leader" }).role, "President of the United States");
  assert.equal(leadersSaid(world(), ME), "");
  assert.deepEqual(roleNow({}, { author: "A" }), { author: "A" });
});

test("his own followers are never lost, however many companies he has", () => {
  // (Forty accounts were kept, the newest: the forty-first company dropped his own, and he began again from his fame.)
  const firms = Array.from({ length: 58 }, (_, at) => ({ id: `v${at}`, name: `Firm ${at}`, kind: "app", stage: "growing", audience: 1000 * (at + 1), quality: 80 }));
  const w = posted({ ...world({ ventures: { ventures: firms } }), rostra: { accounts: [{ key: "", followers: 2000000 }] } });
  const after = withRostraSettled(w, { ...period, payload: {} }).world, again = withRostraSettled(after, { ...period, from: period.to, to: "2016-07-15", round: 3, payload: {} }).world;
  for (const one of [after, again]) assert.ok(rostraAccounts(one, ME)[0].followers >= 2000000, String(rostraAccounts(one, ME)[0].followers));
  const many = networkOf({ accounts: Array.from({ length: 300 }, (_, at) => ({ key: at === 0 ? "" : `v:${at}`, followers: at + 1 })) }).accounts;
  assert.deepEqual([many[0].key, many.length, many.at(-1).key], ["", 160, "v:299"]);
});

test("a company of his abroad speaks on the account of the one it came from; how each is doing is told in a few words", () => {
  const coffee = { id: "coffee", name: "Zed's Coffee", kind: "cafe", stage: "growing", audience: 40000, sites: 60, staff: 360 }, france = { id: "fr", name: "Zed's Coffee France", kind: "cafe", stage: "growing", audience: 4000, sites: 5, branchOf: "coffee", country: "France" };
  const w = world({ ventures: { ventures: [coffee, france, { id: "app", name: "Dock Notes", kind: "app", stage: "big", audience: 90000, owed: 500 }] } }), names = (from) => rostraAccounts(from, ME).map((account) => account.name);
  assert.deepEqual(names(w), [ME, "Daniel Crane", "Zed's Coffee", "Dock Notes"]);
  assert.match(rostraLifeRules(w, period), /Zed's Coffee, [\d,]+ followers \(his business; 40,000 regulars in 60 places\)/);
  assert.match(rostraLifeRules(w, period), /Dock Notes, [\d,]+ followers \(his business; can't pay its bills\)/);
  // One he has posted from, or that somebody posts from for him, keeps its own.
  assert.ok(names({ ...w, socialFeed: [{ id: "p1", kind: "player", by: ME, author: "Zed's Coffee France", ven: "fr", text: "Bonjour", round: 1 }] }).includes("Zed's Coffee France"));
  assert.ok(names({ ...w, character: { ...w.character, businesses: [{ name: "Marsh Ltd", directors: [{ name: "Ana", role: "Social media manager", posts: ["Zed's Coffee France"] }] }] } }).includes("Zed's Coffee France"));
});
