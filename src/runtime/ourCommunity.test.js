/*! Open Historia — our own community's list: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { createHash } from "node:crypto";
import fs from "node:fs";
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { COMMUNITY_INDEX_URL, COMMUNITY_URL, communityFileUrl, isCommunityPost } from "../../server/ourCommunity.js";
import { fetchableHubOrigin, normalizeHubOrigin } from "../../server/hubProvenance.js";
import { DISCORD_URL, GITHUB_URL, REDDIT_URL, REPORT_BUG_URL } from "./communityLinks.js";
import { resetHubIndexCache } from "./hubFiles.js";
import { downloadHubScenario, fetchHubPosts, hubCopiesByPostId, hubCopyStatus, hubPostUrl, hubUpdateReason } from "./hubPosts.js";

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url));
const list = JSON.parse(read("community/index.json"));
const realFetch = globalThis.fetch;
let asked = [];
const serve = (answers) => {
  asked = [];
  resetHubIndexCache();
  globalThis.fetch = async (url) => {
    asked.push(String(url));
    const answer = answers[url];
    return answer === undefined ? new Response("", { status: 404 }) : new Response(answer);
  };
};
afterEach(() => { globalThis.fetch = realFetch; resetHubIndexCache(); });

test("the Community page lists our own scenarios, and asks the original game's hub for nothing", async () => {
  serve({ [COMMUNITY_INDEX_URL]: JSON.stringify(list) });
  const posts = await fetchHubPosts({ force: true });
  assert.deepEqual(asked, [COMMUNITY_INDEX_URL]);
  assert.equal(posts.length, list.posts.length);
  for (const post of posts) {
    assert.ok(isCommunityPost(post.id));
    assert.equal(post.url, COMMUNITY_URL);
    assert.equal(hubPostUrl(post.id), COMMUNITY_URL);
    assert.ok(post.releaseUrl && post.releaseUrl === post.bundleUrl);
    assert.ok(post.coverImageUrl && post.description && post.startDate);
    assert.ok(!/https?:|cover\]/.test(post.fullDescription), "the addresses are not part of its description");
  }
});

test("a list that can't be read says so", async () => {
  serve({});
  await assert.rejects(fetchHubPosts({ force: true }), /could not be reached/);
});

test("an import comes from our own repository, keeps its link and is counted nowhere", async () => {
  serve({ [COMMUNITY_INDEX_URL]: JSON.stringify(list) });
  const [post] = await fetchHubPosts({ force: true });
  const file = `/api/hub/file?url=${encodeURIComponent(post.bundleUrl)}`;
  serve({ [file]: read(list.posts[0].file) });
  const bundle = await downloadHubScenario({ postId: post.id, bundleUrl: post.bundleUrl, title: post.title, author: post.author });
  assert.equal(bundle.scenario.name, post.title);
  assert.ok(asked.every((url) => url === file || url === "/api/ui-settings"), asked.join("\n"));
  const hubOrigin = normalizeHubOrigin(bundle.hubOrigin);
  assert.equal(hubOrigin.release, post.bundleUrl, "the stores keep where it came from");
  assert.equal(hubUpdateReason({ hubOrigin }, post), null);
  assert.equal(hubUpdateReason({ hubOrigin }, { ...post, bundleUrl: post.bundleUrl.replace(/[0-9a-f]{40}/, "0".repeat(40)) }), "newer");
});

test("the list is of the files as they are now (scripts/community/build-index.mjs)", () => {
  for (const post of list.posts) {
    assert.equal(createHash("sha256").update(read(post.file)).digest("hex"), post.sha256, `${post.file} has changed: run the script again`);
  }
  for (const [, name] of JSON.stringify(list).matchAll(/try\/editor\/community\/([\w.-]+\.(?:png|jpg|webp))/g)) assert.ok(read(`community/${name}`).length);
});

test("the Rise to Power that comes with the game counts as in the library", async () => {
  serve({ [COMMUNITY_INDEX_URL]: JSON.stringify(list) });
  const [post] = await fetchHubPosts({ force: true });
  const link = JSON.parse(read("server/seed/bundled/rise-to-power/community.json"));
  assert.equal(link.bundleUrl, post.bundleUrl, "run scripts/community/build-index.mjs again");
  const hubOrigin = normalizeHubOrigin(link);
  const statusOf = (origin, of = post) => hubCopyStatus(hubCopiesByPostId([{ id: "fate-rise-to-power", hubOrigin: origin }]).get(post.id), of).status;
  assert.equal(statusOf(hubOrigin), "current");
  // Another file there: an update when it is newer, and none when it is older.
  const other = { ...post, bundleUrl: post.bundleUrl.replace(/[0-9a-f]{40}/, "0".repeat(40)) };
  assert.equal(statusOf(hubOrigin, { ...other, updatedAt: "2099-01-01T00:00:00.000Z" }), "update");
  assert.equal(statusOf(hubOrigin, { ...other, updatedAt: "2020-01-01T00:00:00.000Z" }), "current");
  // A game saved to a file keeps carrying the scenario: the list holds no older versions to fetch.
  assert.equal(fetchableHubOrigin(hubOrigin), null);
});

test("only our own files count as ours", () => {
  const ours = "https://raw.githubusercontent.com/HazePURPLEx/open-historia-haze";
  const commit = "a".repeat(40);
  assert.ok(communityFileUrl(`${ours}/${commit}/scenarios/X-1.0.zip`));
  for (const url of [
    `${ours}/${commit}/scenarios/../../../../evil/repo/main/x.zip`,
    `${ours}/${commit}/scenarios/x.zip?y=.zip`,
    `${ours}-evil/${commit}/scenarios/x.zip`,
    `${ours}/main/scenarios/x.zip`,
    `https://evil.example/${commit}/scenarios/x.zip`,
    "",
  ]) assert.equal(communityFileUrl(url), "", url);
});

test("no way out of the game leads to the original game's community", () => {
  for (const url of [DISCORD_URL, REDDIT_URL, GITHUB_URL, REPORT_BUG_URL, COMMUNITY_URL]) {
    assert.ok(!/github\.com\/Open-Historia\/|QaqAK7fQAg|r\/OpenHistoria/i.test(url), url);
  }
});
