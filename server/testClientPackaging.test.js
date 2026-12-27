// Run: node --test server/testClientPackaging.test.js
// The owner's test app is described in several places that nothing checks as it runs: its config, the running app, its
// workflow. Where they disagree it would install over the client, open the client's saves, or never find an update.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (relative) => fs.readFileSync(new URL(`../${relative}`, import.meta.url), "utf8");
const config = read("electron-builder.test.yml");
const main = read("electron/main.cjs");
const bootstrap = read("electron/bootstrap.cjs");
const channel = read("electron/channel.cjs");
const workflow = read(".github/workflows/desktop-test.yml");
const { build } = JSON.parse(read("package.json"));
const value = (key) => config.match(new RegExp(`^\\s*(?:- )?${key}:\\s*(.+?)\\s*$`, "m"))?.[1];

test("the test app is an application of its own, beside the client", () => {
  for (const other of [build.appId, ...["beta", "multiplayer"].map((name) => read(`electron-builder.${name}.yml`).match(/^appId: (.+)$/m)[1])]) assert.notEqual(value("appId"), other);
  assert.notEqual(value("productName"), build.productName);
  assert.match(value("productName"), /^[-_+0-9a-zA-Z .]+$/, "not usable as the install folder's name");
  assert.equal(channel.match(/TEST_APP_NAME = "([^"]+)"/)[1], value("productName"));
  // What the player reads, and no name anything is looked up by.
  assert.equal(value("shortcutName"), "Fate Test");
  assert.equal(value("uninstallDisplayName"), "Fate Test");
  // Named before its data folder is asked for, or it would open the client's saves.
  assert.ok(bootstrap.indexOf('=== "test") app.setName(TEST_APP_NAME)') > 0);
  assert.ok(bootstrap.indexOf('=== "test") app.setName(TEST_APP_NAME)') < bootstrap.indexOf('app.getPath("userData")'));
  assert.match(bootstrap, /!\["beta", "multiplayer", "test"\]\.includes/);
  assert.match(main, /const IS_TEST = CHANNEL === "test";/);
  // The map folder it writes to is its own too.
  assert.match(main, /const ASSETS_DIR = IS_BETA && app\.isPackaged/);
  // The downloader's folder is named after package.json's name.
  assert.match(workflow, /p\.name='open-historia-fate-test'/);
});

test("the app, its installer and its workflow name one release, and it is not the client's", () => {
  const tag = "desktop-test";
  assert.ok(value("url").endsWith(`/releases/download/${tag}`));
  assert.ok(main.match(/TEST_UPDATE_MANIFEST =\s*"([^"]+)"/)[1].endsWith(`/releases/download/${tag}/latest.json`));
  assert.match(workflow, new RegExp(`^  TAG: ${tag}$`, "m"));
  assert.doesNotMatch(workflow, /TAG: .*stable|--tag desktop-stable|- release$/m);
  assert.ok(workflow.includes(value("artifactName").replace("${ext}", "exe")), "latest.json names the installer that is built");
  const order = ["check-test-client.mjs", "publish-update-chunks.mjs --dir", "-f name=\"$setup\"", "release/latest.yml latest.json --clobber"].map((text) => workflow.indexOf(text));
  assert.ok(order.every((at, index) => at > 0 && (!index || at > order[index - 1])), "tried first, then the files, then the word that they are there");
});

test("it packs what the client packs", () => {
  const files = config.slice(config.indexOf("\nfiles:\n") + 8, config.indexOf("\nasarUnpack:")).split("\n").map((line) => line.trim()).filter((line) => line.startsWith("- ")).map((line) => line.slice(2).replace(/^"(.*)"$/, "$1"));
  assert.deepEqual(files, build.files);
  for (const key of ["icon", "include"]) assert.ok(fs.existsSync(new URL(`../${value(key)}`, import.meta.url)), value(key));
});
