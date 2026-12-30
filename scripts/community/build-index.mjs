/*! Open Historia — writes the list of our community's scenarios © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Writes community/index.json, which the Community page reads (server/ourCommunity.js), out of the scenario files
// named below. Run it from the repository once a new version of one is committed and pushed:
//   node scripts/community/build-index.mjs
// For a scenario that also ships with the game it writes server/seed/bundled/<bundled>/community.json, by which the game
// knows its own copy for this one (server/bundledScenarios.js).
// A scenario's address holds the commit it was last changed in, so a new version is a new address, and players with
// an unedited copy are offered the update.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COMMUNITY_BRANCH_URL, COMMUNITY_RAW_URL, COMMUNITY_URL, FIRST_COMMUNITY_POST } from "../../server/ourCommunity.js";
import { unzipBundle } from "../../src/runtime/bundleZip.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const FOLDER = path.join(ROOT, "community");

// What the page lists. A scenario keeps its number for good, whatever its version; a new one takes the next.
const SCENARIOS = [
  { number: FIRST_COMMUNITY_POST, file: "Fate-Rise-to-Power-1.2-Scenario.zip", featured: true, bundled: "rise-to-power" },
  { number: FIRST_COMMUNITY_POST + 1, file: "Fate-1.2-Testing-Mode-Scenario.zip" },
];
const AUTHOR = { login: "HazePURPLEx", avatar_url: "https://avatars.githubusercontent.com/u/342094603?v=4" };

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const PICTURE_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

const files = {};
const posts = [];
const pictures = new Set();
for (const { number, file, featured, bundled } of SCENARIOS) {
  const from = `scenarios/${file}`;
  if (git("status", "--porcelain", "--", from)) throw new Error(`${from} has changes that aren't committed.`);
  const [commit, changedAt] = git("log", "-1", "--format=%H %cI", "--", from).split(" ");
  const bytes = fs.readFileSync(path.join(ROOT, from));
  const zip = await unzipBundle(bytes);
  const { scenario, data, assets } = JSON.parse(await zip.text("scenario.json"));

  const address = `${COMMUNITY_RAW_URL}/${commit}/${from}`;
  files[address] = address;
  let cover = "";
  const type = PICTURE_TYPES[assets?.cover?.contentType];
  const picture = type && assets.cover.file ? await zip.bytes(assets.cover.file) : null;
  if (picture) {
    const name = `${scenario.id}-${sha256(picture).slice(0, 8)}.${type}`;
    fs.writeFileSync(path.join(FOLDER, name), picture);
    pictures.add(name);
    cover = `![cover](${COMMUNITY_BRANCH_URL}/community/${name})\n\n`;
  }
  const at = new Date(changedAt).toISOString();
  posts.push({
    number,
    kind: "scenario",
    title: scenario.name,
    body: `${cover}[${file}](${address})\n\n### Description\n\n${scenario.description}`,
    user: AUTHOR,
    html_url: COMMUNITY_URL,
    created_at: at,
    updated_at: at,
    labels: ["scenario", ...(featured ? ["pinned"] : [])],
    author_association: "OWNER",
    scenario_date: data.game.startDate,
    // For the test that the list is of the file as it is now.
    file: from,
    sha256: sha256(bytes),
  });
  if (bundled) {
    const link = { postId: number, bundleUrl: address, release: address, title: scenario.name, author: AUTHOR.login, fileAt: at };
    fs.writeFileSync(path.join(ROOT, "server/seed/bundled", bundled, "community.json"), `${JSON.stringify(link, null, 2)}\n`);
  }
}
for (const name of fs.readdirSync(FOLDER)) {
  if (/\.(png|jpg|webp)$/.test(name) && !pictures.has(name)) fs.rmSync(path.join(FOLDER, name));
}
fs.writeFileSync(path.join(FOLDER, "index.json"), `${JSON.stringify({ version: 2, files, posts }, null, 2)}\n`);
console.log(`community/index.json: ${posts.map((post) => post.title).join(", ")}`);
