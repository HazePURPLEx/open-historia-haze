/*! Open Historia — a person's page on Rostra says who they are now: tests. AGPL-3.0-or-later. */
// Run: node --test src/Game/GameUI/rostraPages.test.js
import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { roleNow } from "../../runtime/rostraNow.js";

test("a President who has lost is a former one on their page and in Explore; the post itself stays as it was written", async () => {
  const output = await build({ entryPoints: ["src/Game/GameUI/rostraPages.jsx"], bundle: true, write: false, format: "cjs", platform: "node", external: ["react"], loader: { ".css": "empty", ".svg": "text", ".png": "dataurl", ".webp": "dataurl" }, logLevel: "silent" });
  const loaded = { exports: {} };
  new Function("require", "module", "exports", output.outputFiles[0].text)(createRequire(import.meta.url), loaded, loaded.exports);
  const US = "United States", world = { politicalActors: { byPolity: { [US]: { politicalSystem: { type: "presidential_republic" }, leader: { name: "Bernie Sanders", title: "President" }, government: { headOfState: "Bernie Sanders", headOfGovernment: "Bernie Sanders" } } } }, rostra: { left: [{ name: "Barack Obama", title: "President", country: US }] } };
  const posts = [{ id: "p1", author: "Barack Obama", role: "President of the United States", country: US, reach: "leader", kind: "voice", text: "Good night.", date: "2016-10-01", round: 3 }];
  const shared = { posts, rostra: { follows: [] }, flags: { custom: {}, polities: {} }, canAct: true, now: (person) => roleNow(world, person), renderPost: (post) => React.createElement("p", { key: post.id }, `${post.author}, ${post.role}`) };
  const show = (part, props) => renderToStaticMarkup(React.createElement(loaded.exports[part], { ...shared, ...props })).replace(/<[^>]+>/g, "|");
  const page = show("ProfileView", { person: { author: "Barack Obama", role: "", country: US } });
  assert.match(page, /\|Former President of the United States · United States\|/);
  assert.match(page, /\|Barack Obama, President of the United States\|/);
  assert.match(show("ProfileView", { now: undefined, person: { author: "Barack Obama", role: "", country: US } }), /\|President of the United States · United States\|/, "as it was where nobody says");
  assert.match(page, /\|1\|[^a-z]*\|Post\|/); assert.match(show("ProfileView", { posts: [...posts, { ...posts[0], id: "p2" }], person: { author: "Barack Obama", role: "", country: US } }), /\|2\|[^a-z]*\|Posts\|/);
  // An alert that leads nowhere is no button.
  const note = (more) => ({ n: 1, date: "2016-10-02", ...more }), notes = (list) => renderToStaticMarkup(React.createElement(loaded.exports.NotificationsPage, { ...shared, seen: 9, accounts: [], onOpen() {}, onPerson() {}, notes: list }));
  assert.doesNotMatch(notes([note({ kind: "gain", count: 2 })]), /<button/); assert.match(notes([note({ kind: "gain", count: 1 })]), />1 new follower</);
  assert.match(notes([note({ kind: "follow", who: "Barack Obama" })]), /<button/); assert.match(notes([note({ kind: "big", count: 900, post: "p1" })]), /<button/);
});

test("a name on a profile leads to their own page, a company's to the company, and Back is the same profile", () => {
  const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8"), pages = read("./rostraPages.jsx"), phone = read("./phone.jsx");
  assert.match(pages, /<Link to=\{\{ kind: "person", name: person\.author, country \}\}>/);
  assert.match(pages, /account\.ven \? <Link to=\{\{ kind: "company", id: account\.ven, name: account\.name \}\}>/);
  assert.match(phone, /<SocialPanel [^\n]*onReading=\{readingRostra\} startWith=\{openFor\.rostra \|\| ""\}/);
});

test("Back from his own company's page is its profile, on his own page, and not the feed", () => {
  const social = readFileSync(new URL("./social.jsx", import.meta.url), "utf8");
  assert.match(social, /const own = accounts\.find\(\(entry\) => entry\.name === startWith\);/);
  assert.match(social, /if \(own\) \{ setProfile\(null\); setTabState\("mine"\); setPickedAccount\(own\.key\); \}/);
  assert.match(social, /const reading = profile\?\.author \|\| \(tab === "mine" \? account\.name : ""\);/, "the phone is told which of his own he is reading");
});
