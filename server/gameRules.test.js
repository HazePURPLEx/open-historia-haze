// Run: node --test server/gameRules.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generateKeyPairSync, sign } from "node:crypto";
import { ADMIN_KEY, SPARE_KEY } from "./adminKeys.js";
import { EVERY_NUMBER } from "../src/runtime/rules/numbers.js";
import { FOR, createGameRules, readGlobalBody, readKeyBody, readScenarioBody } from "./gameRules.js";

// Every key here is made for the run and thrown away.
const pair = () => { const { privateKey, publicKey } = generateKeyPairSync("ed25519"); return { key: privateKey, line: publicKey.export({ type: "spki", format: "der" }).toString("base64") }; };
const seal = (what, body, by) => { const text = typeof body === "string" ? body : JSON.stringify(body); return { body: text, signature: sign(null, Buffer.from(what + text), by.key).toString("base64") }; };
const RULE = "0123456789", ID = "11111111-2222-3333-4444-555555555555", PASSWORD = "a long password";
const rules = (number, more = {}) => ({ number, date: "2026-12-28", rules: { [RULE]: "Words." }, added: [], always: {}, ...more });
const folder = async (run) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rules-")); try { return await run(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); } };
const none = async () => { throw new Error("offline"); };

test("the lines in the game are public halves, or empty, and never anything secret", () => {
  for (const line of [ADMIN_KEY, SPARE_KEY]) assert.match(line, /^(?:[A-Za-z0-9+/]{59}=)?$/);
});

test("only a file signed with the admin's key is taken, and the last good one stays", () => folder(async (dir) => {
  const admin = pair(), spare = pair(), stranger = pair(), game = createGameRules({ dir, adminKey: admin.line, spareKey: spare.line, fetchFile: none });
  assert.equal(game.state().global, ""); assert.equal(game.takeGlobal(seal(FOR.global, rules(2), admin)), true);
  const good = game.state().global; assert.equal(JSON.parse(good).number, 2);
  assert.throws(() => game.takeGlobal(seal(FOR.global, rules(9), stranger)), /signed by the admin/);
  assert.throws(() => game.takeGlobal({ body: JSON.stringify(rules(9)), signature: "" }), /signed by the admin/);
  const sent = seal(FOR.global, rules(9), admin); assert.throws(() => game.takeGlobal({ ...sent, body: sent.body.replace("Words.", "Other.") }), /signed by the admin/);
  // Signed for something else: a scenario's locks are no global rules.
  assert.throws(() => game.takeGlobal(seal(FOR.scenario, rules(9), admin)), /signed by the admin/);
  assert.equal(game.takeGlobal(seal(FOR.global, rules(1), admin)), false); assert.equal(game.takeGlobal(seal(FOR.global, rules(2, { rules: {} }), admin)), false, "an older one, or another with the same number");
  assert.equal(game.state().global, good); assert.equal(createGameRules({ dir, adminKey: admin.line, spareKey: spare.line }).state().global, good, "kept for the next start");
  const file = path.join(dir, "global.json"); fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("Words.", "Mine."));
  assert.equal(createGameRules({ dir, adminKey: admin.line, spareKey: spare.line }).state().global, "", "changed on the disk: not used");
}));

test("every number of the game can be locked and made global, and a kind this version doesn't know doesn't shut out the rest", () => {
  assert.ok(EVERY_NUMBER.length > 100); for (const key of ["n", "m", "r", "g"]) assert.ok(EVERY_NUMBER.some(({ id }) => id.startsWith(`${key}-`)), key);
  const usual = Object.fromEntries(EVERY_NUMBER.map((one) => [one.id, String(one.usual)])), part = Object.fromEntries(EVERY_NUMBER.map((one) => [one.id, one.part ? "0.0125" : "7"])), out = Object.fromEntries(EVERY_NUMBER.map((one) => [one.id, ""]));
  for (const all of [usual, part, out, { ...usual, "z-of-later2": "0.5", "l-stays": "" }]) {
    for (const [id, said] of Object.entries(all)) { readScenarioBody(JSON.stringify({ scenario: ID, rules: { [id]: said } })); readGlobalBody(JSON.stringify(rules(5, { rules: { [id]: said } }))); }
    assert.deepEqual(readGlobalBody(JSON.stringify(rules(5, { rules: all }))).rules, all);
  }
  for (const id of ["z-of-later", "g-seeds-days", "zz-later", "Z-later", "z-", "z-a.b"]) assert.throws(() => readScenarioBody(JSON.stringify({ scenario: ID, rules: { [id]: "words" } })), undefined, id);
});

test("a signed file is plain data: anything that isn't a rule text, a number or left out is refused, whoever signed it", () => folder(async (dir) => {
  const admin = pair(), game = createGameRules({ dir, adminKey: admin.line, fetchFile: none }); game.takeGlobal(seal(FOR.global, rules(1), admin));
  const good = game.state().global, bad = [
    rules(5, { script: "alert(1)" }), rules(5, { url: "https://example.com" }), rules(5, { rules: { [RULE]: { code: "x" } } }), rules(5, { rules: { [RULE]: ["x"] } }), rules(5, { rules: { [RULE]: 5 } }), rules(5, { rules: { [RULE]: null } }),
    rules(5, { rules: { "../../server.js": "x" } }), rules(5, { rules: { constructor: "x" } }), `{"number":5,"date":"2026-12-28","rules":{"__proto__":"x"},"added":[],"always":{}}`, rules(5, { rules: { "n-asks": "process.exit()" } }), rules(5, { rules: { "n-asks": "-1" } }), rules(5, { rules: { "m-wives": "1e9" } }), rules(5, { rules: { "n-asks": "0.5" } }), rules(5, { rules: { "r-small": "0.5; x" } }), rules(5, { rules: { "r-small": ".5" } }),
    rules(5, { rules: { [RULE]: "x".repeat(8001) } }), rules(5, { rules: { [RULE]: "a\u0000b" } }), rules(5, { added: [{ id: "g-1", words: "x", run: "y" }] }), rules(5, { added: [{ id: "<b>", words: "x" }] }), rules(5, { added: [{ id: ["g-1"], words: "x" }] }), rules(5, { added: {} }),
    rules(5, { always: { adults: "" } }), rules(5, { always: { adults: "  " } }), rules(5, { always: { other: "x" } }), rules(5, { always: { people: "" } }), rules(5, { always: { no: " " } }), rules(5, { always: { family: false } }), rules("5"), rules(5.5), rules(0), rules(5, { date: ["2026-12-28"] }), rules(5, { date: "today" }), [], "null", "5", "not json",
  ];
  for (const body of bad) assert.throws(() => game.takeGlobal(seal(FOR.global, body, admin)), undefined, JSON.stringify(body).slice(0, 120));
  assert.throws(() => game.takeGlobal({ ...seal(FOR.global, rules(5), admin), run: "x" })); assert.throws(() => game.takeGlobal("<html></html>"));
  assert.equal(game.state().global, good);
  for (const body of [{ scenario: ID }, { scenario: ID, rules: [] }, { scenario: "../x", rules: { [RULE]: "x" } }, { scenario: ID, rules: { [RULE]: "x" }, more: 1 }]) assert.throws(() => readScenarioBody(JSON.stringify(body)));
  for (const body of [{ number: 1, date: "2026-12-28", admin: "x" }, { number: 1, date: "2026-12-28", admin: admin.line, more: 1 }]) assert.throws(() => readKeyBody(JSON.stringify(body)));
  // Text that looks like code or a page is only ever text.
  const odd = { [RULE]: "<script>alert(1)</script> ${process.exit()} https://example.com" }; assert.deepEqual(readGlobalBody(JSON.stringify(rules(5, { rules: odd }))).rules, odd);
}));

test("what the admin keeps holds at once on his computer: with the key the game knows, never with another one or from a file somebody wrote", () => folder(async (dir) => {
  const at = path.join(dir, "draft.json"), first = createGameRules({ dir, adminKey: "", spareKey: "", fetchFile: none }), said = (game) => JSON.parse(game.state({ local: true }).global || "{}").always;
  first.admin.make({ password: PASSWORD, sparePassword: PASSWORD }); first.admin.draft({ always: { people: "His words." } });
  assert.equal(first.state({ local: true }).global, "", "anybody can make a key in a game that knows none"); assert.equal(first.state({ local: true }).admin.holds, false);
  const line = first.state({ local: true }).admin.lines.admin, open = (adminKey = line) => createGameRules({ dir, adminKey, spareKey: "", fetchFile: none });
  // In the next client, which knows it: at once, with the admin side shut, and for this computer only.
  let game = open(); assert.deepEqual(said(game), { people: "His words." }); assert.equal(game.state().global, ""); assert.equal(said(open(pair().line)), undefined);
  game.admin.open({ password: PASSWORD }); let { admin } = game.state({ local: true }); assert.deepEqual([admin.holds, admin.unsent, admin.sent.always], [true, 1, {}]);
  game.admin.draft({ always: { people: "Others." } }); assert.deepEqual(said(game), { people: "Others." }); game.admin.draft({}); assert.deepEqual(said(game), {}); assert.throws(() => game.admin.draft({ always: { people: " " } }));
  // Written by hand, or signed by somebody else: nothing. One an older version kept, unsigned, is signed once the admin opens the side.
  const kept = JSON.parse(fs.readFileSync(at, "utf8")), other = { always: { people: "Not his." } };
  for (const bad of [other, { ...kept, body: kept.body.replace('"always":{}', '"always":{"people":"Not his."}') }, seal(FOR.draft, rules(1, other), pair()), seal(FOR.global, rules(1, other), { key: pair().key })]) { fs.writeFileSync(at, JSON.stringify(bad)); assert.equal(open().state({ local: true }).global, ""); }
  fs.writeFileSync(at, JSON.stringify({ rules: {}, added: [], always: { people: "Kept in 0.0.32." } })); game = open(); assert.equal(said(game), undefined); game.admin.open({ password: PASSWORD }); assert.deepEqual(said(game), { people: "Kept in 0.0.32." });
}));

test("newer rules from outside win over what was kept before them", () => folder(async (dir) => {
  const admin = pair(), game = createGameRules({ dir, adminKey: admin.line, fetchFile: none }); fs.writeFileSync(path.join(dir, "draft.json"), JSON.stringify(seal(FOR.draft, rules(1, { always: { no: "Kept." } }), admin)));
  assert.deepEqual(JSON.parse(game.state({ local: true }).global).always, { no: "Kept." }); game.takeGlobal(seal(FOR.global, rules(1, { always: { no: "Sent." } }), admin)); assert.deepEqual(JSON.parse(game.state({ local: true }).global).always, { no: "Sent." });
}));

test("nothing in the parts that read it runs a text, shows it as HTML, or goes to an address in it", () => {
  const read = (file) => fs.readFileSync(new URL(file, import.meta.url), "utf8");
  for (const file of ["./gameRules.js", "./gameRulesHere.js", "../src/runtime/rules/locks.js", "../src/runtime/rules/builtIn.js", "../src/runtime/rules/numbers.js", "../src/Game/GameUI/BuiltInRules.jsx", "../src/Game/GameUI/GlobalRules.jsx"])
    assert.doesNotMatch(read(file), /\beval\b|new Function|dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|document\.write|child_process|node:vm|srcDoc/, file);
  assert.deepEqual([...read("./gameRules.js").matchAll(/(?:fetchFile|github)\((\w+)/g)].map((found) => found[1]).filter((name) => !["address", "RULES_FILE_URL", "RULES_API_URL", "file"].includes(name)), []);
});

test("rules are fetched once, and without an answer or with a bad one the ones here hold", () => folder(async (dir) => {
  const admin = pair(), asked = []; let text = JSON.stringify(seal(FOR.global, rules(3), admin));
  const fetchFile = async (address) => { asked.push(address); return { ok: true, text: async () => text }; };
  assert.equal(await createGameRules({ dir, adminKey: "", fetchFile }).refresh(), false); assert.equal(await createGameRules({ dir, adminKey: admin.line, fetchFile, online: () => false }).refresh(), false); assert.deepEqual(asked, [], "no key, or update checks off: nothing is asked");
  const game = createGameRules({ dir, adminKey: admin.line, fetchFile }); await game.started(); await game.started(); assert.equal(asked.length, 1); assert.equal(JSON.parse(game.state().global).number, 3);
  text = "<html>Not found</html>"; assert.equal(await game.refresh(), false); assert.equal(JSON.parse(game.state().global).number, 3);
}));

test("the admin's key is made and kept under a password, and nothing secret is shown", () => folder(async (dir) => {
  const game = createGameRules({ dir, adminKey: "", spareKey: "", fetchFile: none });
  assert.throws(() => game.admin.make({ password: "short", sparePassword: PASSWORD }), /at least 10/); assert.throws(() => game.admin.draft({}), /Open the admin side/);
  const { spareFile } = game.admin.make({ password: PASSWORD, sparePassword: "another password" }), seen = game.state({ local: true });
  assert.equal(seen.admin.open, true); assert.equal(seen.admin.known, false); assert.match(seen.admin.lines.admin, /^[A-Za-z0-9+/]{59}=$/); assert.equal(spareFile.spare, seen.admin.lines.spare);
  assert.equal(game.state().admin, undefined, "another device is told nothing of it");
  await assert.rejects(game.admin.send(), /doesn't know your key yet/); assert.throws(() => game.locksToSave({}, JSON.stringify({ body: JSON.stringify({ scenario: "", rules: { [RULE]: "x" } }) })), /doesn't know your key yet/);
  assert.throws(() => game.admin.make({ password: PASSWORD, sparePassword: PASSWORD }), /already/);
  game.admin.close(); assert.equal(game.isOpen, false); assert.throws(() => game.admin.open({ password: "a wrong password" }), /isn't the password/); game.admin.open({ password: PASSWORD }); assert.equal(game.isOpen, true);
  // What is on the disk, and what the page is told, opens nothing: the only secret in it is shut under the password.
  const kept = JSON.parse(fs.readFileSync(path.join(dir, "admin.json"), "utf8")); assert.deepEqual(Object.keys(kept).sort(), ["admin", "data", "iv", "salt", "spare", "tag"]);
  assert.deepEqual(fs.readdirSync(dir), ["admin.json"]); assert.doesNotMatch(JSON.stringify(game.state({ local: true })), /salt|"data"|token|password/);
}));

const opened = async (dir, run) => {
  const maker = createGameRules({ dir, adminKey: "", spareKey: "", fetchFile: none }), { spareFile } = maker.admin.make({ password: PASSWORD, sparePassword: "another password" }), { lines } = maker.state({ local: true }).admin;
  return run({ lines, spareFile, game: (options = {}) => createGameRules({ dir, adminKey: lines.admin, spareKey: lines.spare, fetchFile: none, ...options }) });
};
const draftOf = (kept) => JSON.stringify({ body: JSON.stringify({ scenario: "", rules: kept }) });

test("only the open admin side locks a scenario's rules; anybody else's save leaves them as they are", () => folder((dir) => opened(dir, ({ game: make }) => {
  const game = make(), draft = draftOf({ [RULE]: "Mine.", "n-asks": "5", "r-small": "0.05", "r-say1from": "" });
  assert.throws(() => game.locksToSave({}, draft), /Only the admin/); assert.deepEqual(game.locksToSave({}, ""), { lockedRules: "", lockedScenario: "" });
  game.admin.open({ password: PASSWORD }); const locked = game.locksToSave({}, draft); game.checkLocks(locked, "scenario"); game.checkLocks(locked, "game"); game.checkLocks({}, "scenario");
  assert.deepEqual(readScenarioBody(JSON.parse(locked.lockedRules).body), { scenario: locked.lockedScenario, rules: { [RULE]: "Mine.", "n-asks": "5", "r-small": "0.05", "r-say1from": "" } });
  const more = game.locksToSave(locked, draftOf({ [RULE]: "Mine." })); assert.equal(more.lockedScenario, locked.lockedScenario); assert.notEqual(more.lockedRules, locked.lockedRules);
  game.admin.close(); assert.deepEqual(game.locksToSave(locked, undefined), locked); assert.deepEqual(game.locksToSave(locked, locked.lockedRules), locked); assert.throws(() => game.locksToSave(locked, ""), /Only the admin/); assert.throws(() => game.locksToSave(locked, draftOf({})), /Only the admin/);
  const text = locked.lockedRules;
  for (const [what, world] of Object.entries({ "words changed": { ...locked, lockedRules: text.replace("Mine.", "Ours.") }, "cut out": { lockedScenario: locked.lockedScenario }, "its id cut out": { lockedRules: text }, "of another scenario": { ...locked, lockedScenario: ID }, "no signature": { ...locked, lockedRules: draft }, "rubbish": { ...locked, lockedRules: "x" }, "not as text": { ...locked, lockedRules: JSON.parse(text) }, "in a list": { ...locked, lockedRules: [text] }, "its id in a list": { ...locked, lockedScenario: [locked.lockedScenario] } }))
    for (const kind of ["scenario", "game"]) assert.throws(() => game.checkLocks(world, kind), /locked rules were changed or taken out/, `${what}, ${kind}`);
  // A new version over one that has locks here: with them, or signed as having none; never simply without.
  for (const world of [{}, undefined, { ...locked, lockedScenario: ID }]) assert.throws(() => game.checkUpdate(locked, world), /locked rules were changed or taken out/); game.checkUpdate(locked, more); game.checkUpdate({ lockedRules: "x" }, locked); game.checkUpdate({}, {});
  game.admin.open({ password: PASSWORD }); game.checkUpdate(locked, {}); const none = game.locksToSave(locked, draftOf({})); assert.equal(none.lockedScenario, locked.lockedScenario); assert.deepEqual(readScenarioBody(JSON.parse(none.lockedRules).body).rules, {}, "the last one unlocked");
  game.admin.close(); game.checkLocks(none, "scenario"); game.checkUpdate(locked, none); game.checkUpdate(none, locked);
})));

test("the spare key puts a new admin key in place: games in progress hold, the old key signs nothing new", () => folder((dir) => opened(dir, ({ lines, spareFile, game: make }) => {
  const old = make(); old.admin.open({ password: PASSWORD }); const locked = old.locksToSave({}, draftOf({ [RULE]: "Mine." }));
  assert.throws(() => old.admin.replace({ spareFile, sparePassword: "a wrong password", password: PASSWORD }), /don't open a spare key/);
  old.admin.replace({ spareFile: JSON.stringify(spareFile), sparePassword: "another password", password: "the new password" });
  const now = old.state({ local: true }).admin; assert.notEqual(now.lines.admin, lines.admin); assert.equal(now.known, true); old.checkLocks(locked, "game"); assert.throws(() => old.checkLocks(locked, "scenario"));
  const again = old.locksToSave(locked, locked.lockedRules); assert.deepEqual(again, locked, "a save that says the same changes nothing");
  const signedAgain = old.locksToSave(locked, draftOf({ [RULE]: "Mine." })); old.checkLocks(signedAgain, "scenario");
  // A player's game, which has only heard of the first key, learns of the new one from the scenario itself.
  return folder((theirs) => { const player = createGameRules({ dir: theirs, adminKey: lines.admin, spareKey: lines.spare, fetchFile: none }); player.checkLocks(locked, "scenario"); player.checkLocks(signedAgain, "scenario"); assert.throws(() => player.checkLocks(locked, "scenario")); player.checkLocks(locked, "game"); const stranger = pair(); assert.throws(() => player.takeGlobal({ ...seal(FOR.global, rules(9), stranger), key: seal(FOR.key, { number: 9, date: "2026-12-28", admin: stranger.line }, stranger) }), /spare key/); });
})));

test("sending: signed, one number higher each time, to the one repository, and nothing is lost when it fails", () => folder((dir) => opened(dir, async ({ game: make }) => {
  const calls = []; let file = null, refused = 0;
  const reply = (status, value) => ({ ok: status < 300, status, json: async () => value, text: async () => Buffer.from(file.content, "base64").toString("utf8") });
  const fetchFile = async (address, { method = "GET", body, headers } = {}) => {
    calls.push([method, address]); if (!address.startsWith("https://raw.")) assert.equal(headers.authorization, `Bearer github_pat_${"a".repeat(30)}`);
    if (refused) return reply(refused, {}); if (address.startsWith("https://raw.")) return file ? reply(200) : reply(404);
    if (!address.endsWith("/contents/rules.json")) return reply(200, { private: false }); if (method === "GET") return file ? reply(200, file) : reply(404, {});
    const put = JSON.parse(body); assert.equal(put.sha, file?.sha); assert.match(put.committer.email, /@users\.noreply\.github\.com$/); file = { sha: String(calls.length), content: put.content }; return reply(200, {});
  };
  const game = make({ fetchFile }); game.admin.open({ password: PASSWORD }); await assert.rejects(game.admin.send(), /GitHub pass/);
  await assert.rejects(game.admin.github({ token: "ghp_wide" }), /fine-grained/); await game.admin.github({ token: `github_pat_${"a".repeat(30)}` });
  game.admin.draft({ rules: { "n-asks": "4" }, added: [{ id: "g-1", words: " Nobody can fly. " }], always: { adults: "Everybody is an adult." } }); assert.equal(game.state({ local: true }).admin.unsent, 3); assert.throws(() => game.admin.draft({ always: { family: "" } }), /not left empty/);
  refused = 401; await assert.rejects(game.admin.send(), /new one/); refused = 0; assert.equal(game.state({ local: true }).admin.unsent, 3, "still there");
  assert.equal(game.state({ local: true }).admin.github, false, "asked for again"); await assert.rejects(game.admin.send(), /GitHub pass/); await game.admin.github({ token: `github_pat_${"a".repeat(30)}` });
  await game.admin.send(); assert.equal(game.state({ local: true }).admin.unsent, 0); game.admin.draft({ rules: { "n-asks": "5" } }); await game.admin.send();
  const player = createGameRules({ dir: path.join(dir, "player"), adminKey: game.state({ local: true }).admin.lines.admin, fetchFile }); await player.started();
  assert.deepEqual(readGlobalBody(player.state().global), { number: 2, date: new Date().toISOString().slice(0, 10), rules: { "n-asks": "5" }, added: [], always: {} });
  assert.ok(calls.every(([, address]) => /^https:\/\/(?:api\.github\.com\/repos|raw\.githubusercontent\.com)\/HazePURPLEx\/fate-rules(?:\/|$)/.test(address)));
})));
