/*! Open Historia — his social media manager © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { managerRules, managersOf, postsFor, readManagerPosts } from "./socialManager.js";
import { fileCharacterReply, normalizeCharacter } from "./character.js";
import { rostraAccounts, rostraLifeRules } from "./rostraLife.js";
import { normalizeSocialFeed, withPlayerPost } from "./socialFeed.js";
import { ownKey } from "./rostraNetwork.js";

const world = (directors) => ({
  groups: { Zandar: { kind: "person", playable: true } },
  person: { values: { publicProfile: 30 } },
  character: { identities: [{ id: "id1", name: "Nightshade" }], businesses: [
    { name: "Zandarian Ltd", kind: "tech", stake: 100, status: "running", account: true, bank: 1000, directors },
    { name: "Lorraine Labs", stake: 100, status: "running", account: true, bank: 0 },
  ] },
  ventures: { ventures: [
    { id: "v1", name: "Z-ed", kind: "app", stage: "growing", owner: "Zandarian Ltd", audience: 40000 },
    { id: "v2", name: "Spotter", kind: "app", stage: "launched", owner: "Lorraine Labs", audience: 100 },
  ] },
});
const tamsin = (more = {}) => ({ name: "Tamsin Hale", role: "Social media manager", salary: 32000, rating: 4, ...more });

test("each of his companies has a Rostra account of its own, and posts from it are its", () => {
  const accounts = rostraAccounts(world([]), "Zandar");
  const co = accounts.find((a) => a.co === "Zandarian Ltd");
  assert.ok(co && co.key === "co:zandarian ltd");
  const made = withPlayerPost(world([]), { by: "Zandar", text: "We're hiring.", date: "2016-02-08", round: 9, account: co, manager: "Tamsin Hale" });
  assert.equal(made.post.co, "Zandarian Ltd");
  assert.equal(made.post.manager, "Tamsin Hale");
  assert.equal(made.post.author, "Zandarian Ltd");
  assert.equal(ownKey(normalizeSocialFeed(made.world.socialFeed).at(-1)), "co:zandarian ltd");
});

test("a paid manager runs their company's and its products' accounts by default, or the ones he ticks, never an identity's", () => {
  const accounts = rostraAccounts(world([]), "Zandar");
  const [m] = managersOf(world([tamsin()]), accounts, { player: "Zandar" });
  assert.deepEqual(m.accounts.map((a) => a.name), ["Zandarian Ltd", "Z-ed"]);
  assert.equal(m.often, "regular");
  const [picked] = managersOf(world([tamsin({ posts: ["him", "Lorraine Labs", "Nightshade"] })]), accounts, { player: "Zandar" });
  assert.deepEqual(picked.accounts.map((a) => a.key), ["", "co:lorraine labs"]);
  assert.deepEqual(managersOf(world([tamsin({ salary: 0 })]), accounts), [], "unpaid: no posts");
  assert.deepEqual(managersOf(world([tamsin({ role: "CMO" })]), accounts), [], "another job");
});

test("how often decides how many, and the rules name the accounts, the tone and what he has settled", () => {
  assert.equal(postsFor({ often: "busy" }, 7), 8);
  assert.equal(postsFor({ often: "quiet" }, 14), 4);
  const accounts = rostraAccounts(world([]), "Zandar");
  const managers = managersOf(world([tamsin({ tone: "bold", posts: ["him", "Z-ed"] })]), accounts, { player: "Zandar" });
  const rules = managerRules(managers, { me: "Zandar", days: 7, decisions: [{ what: "Memory stays on the phone" }] });
  assert.match(rules, /Write managerPosts/);
  assert.match(rules, /Tamsin Hale, Zandarian Ltd's social media manager, 4\/5 \(very good at it\): about 4 posts, bold in tone/);
  assert.match(rules, /Zandar \(his own account: they write as him, in his voice\)/);
  assert.match(rules, /no secret identities/);
  assert.match(rules, /Memory stays on the phone/);
  assert.equal(managerRules([], {}), "");
});

test("the Rostra request is told about them only where he has one", () => {
  const w = world([tamsin()]);
  const told = rostraLifeRules(w, { country: "Zandar", from: "2016-02-07", to: "2016-02-14", round: 9 });
  assert.match(told, /Write managerPosts/);
  assert.match(told, /what his social media manager puts out on them is managerPosts/);
  assert.doesNotMatch(rostraLifeRules(world([]), { country: "Zandar", from: "2016-02-07", to: "2016-02-14", round: 9 }), /managerPosts/);
});

test("only posts from accounts a manager runs are put out, dated inside the period", () => {
  const accounts = rostraAccounts(world([]), "Zandar");
  const managers = managersOf(world([tamsin()]), accounts, { player: "Zandar" });
  const out = readManagerPosts([
    { account: "Z-ed", text: "Now in Polish.", date: "2016-02-10", about: "" },
    { account: "Nightshade", text: "Never.", date: "2016-02-10" },
    { account: "Zandar", text: "Not ticked.", date: "2016-02-10" },
    { account: "zandarian ltd", text: "Hiring engineers.", date: "2017-01-01", about: "Z-ed" },
  ], managers, { from: "2016-02-07", to: "2016-02-14", ventures: world([]).ventures.ventures });
  assert.deepEqual(out.map((p) => [p.account.name, p.date, p.manager, p.about]), [["Z-ed", "2016-02-10", "Tamsin Hale", ""], ["Zandarian Ltd", "2016-02-14", "Tamsin Hale", "v1"]]);
});

test("the manager's settings are filed on their director line", () => {
  const { world: after } = fileCharacterReply({ character: world([]).character }, "[CHARACTER] business update | name: Zandarian Ltd | director: Tamsin Hale | role: Social media manager | salary: 32000 | rating: 4 | posts on: him, Z-ed | often: busy | tone: funny", { player: "Zandar", date: "2016-02-07" });
  const d = normalizeCharacter(after.character).businesses[0].directors[0];
  assert.deepEqual([d.role, d.rating, d.posts, d.often, d.tone], ["Social media manager", 4, ["him", "Z-ed"], "busy", "funny"]);
  const { world: again } = fileCharacterReply(after, "[CHARACTER] business update | name: Zandarian Ltd | director: Tamsin Hale | tone: warm", { player: "Zandar", date: "2016-02-08" });
  const kept = normalizeCharacter(again.character).businesses[0].directors[0];
  assert.deepEqual([kept.posts, kept.often, kept.tone], [["him", "Z-ed"], "busy", "warm"], "changing one keeps the rest");
});
