/*! Open Historia — global rules and locked rules: signed by the admin, checked here © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Only I can edit, NO player can edit it, only me the admin" (HazePURPLEx, 2026-12-28). What is locked, and which rule wins: src/runtime/rules/locks.js.
// How it works, for people: docs/admin-rules.md.
//
// A signed file is an envelope, {"body":"<text>","signature":"<base64>"}, with a notice of a new admin key beside them where there is one ("key"). The
// signature (Ed25519) is over the exact text of the body, so nothing has to be written out again the same way before it is checked.
//
// IT IS PLAIN DATA, AND ONLY DATA. The three readers below take rule texts, numbers and "left out", each in its own place, and refuse the whole file for
// anything else in it. Nothing from it is run, shown as HTML, or used as an address or the name of a file. A file that is refused changes nothing: the last
// good one stays.
import fs from "node:fs";
import path from "node:path";
import { createCipheriv, createDecipheriv, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, randomUUID, scryptSync, sign, verify } from "node:crypto";
import { ADMIN_KEY, RULES_API_URL, RULES_FILE_URL, SPARE_KEY } from "./adminKeys.js";

const refuse = (message, status = 400) => Object.assign(new Error(message), { status });
export const FOR = Object.freeze({ global: "fate-global\n", scenario: "fate-scenario\n", key: "fate-key\n", draft: "fate-draft\n" });
const FILE_MOST = 4_000_000, WORDS_MOST = 8000, RULES_MOST = 10_000, ADDED_MOST = 200, FETCH_MS = 6000;

// ---- The strict readers ----
const WRONG = "This isn't a rules file the game can read.";
const only = (value, keys) => {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).some((key) => !keys.includes(key))) throw refuse(WRONG);
  return value;
};
const parse = (text) => { if (typeof text !== "string" || text.length > FILE_MOST) throw refuse(WRONG); try { return JSON.parse(text); } catch { throw refuse(WRONG); } };
// eslint-disable-next-line no-control-regex
const words = (value) => { if (typeof value !== "string" || value.length > WORDS_MOST || /[\u0000-\u0008\u000b-\u001f\u007f]/.test(value)) throw refuse(WRONG); return value; };
const whole = (value) => { if (!Number.isSafeInteger(value) || value < 1) throw refuse(WRONG); return value; };
const like = (value, form) => typeof value === "string" && form.test(value);
const day = (value) => { if (!like(value, /^\d{4}-\d{2}-\d{2}$/)) throw refuse(WRONG); return value; };
// A rule of the AI's by its id in catalog.js, with its words; or a number the game keeps to (numbers.js), with digits, and for any
// other kind than n- and m- up to four after a point; a price (n-…-price) may have them too.
// A kind this version doesn't know yet is read too, or a new one would shut out every rule. Empty: left out.
const rulesIn = (value) => {
  const ids = Object.keys(value && typeof value === "object" && !Array.isArray(value) ? value : (() => { throw refuse(WRONG); })());
  if (ids.length > RULES_MOST) throw refuse(WRONG);
  for (const id of ids) {
    if (/^[nm]-[a-z-]{1,30}$/.test(id) && !/^n-[a-z-]+-price$/.test(id)) { if (typeof value[id] !== "string" || !/^\d{0,8}$/.test(value[id])) throw refuse(WRONG); }
    else if (/^[a-z]-[a-z0-9-]{1,30}$/.test(id)) { if (typeof value[id] !== "string" || !/^(\d{1,8}(\.\d{1,4})?)?$/.test(value[id])) throw refuse(WRONG); }
    else if (/^[0-9a-f]{10}$/.test(id)) words(value[id]);
    else throw refuse(WRONG);
  }
  return value;
};
export const readGlobalBody = (text) => {
  const body = only(parse(text), ["number", "date", "rules", "added", "always"]);
  whole(body.number); day(body.date); rulesIn(body.rules);
  if (!Array.isArray(body.added) || body.added.length > ADDED_MOST) throw refuse(WRONG);
  for (const one of body.added) { only(one, ["id", "words"]); if (!like(one.id, /^g-[0-9a-z]{1,20}$/) || !words(one.words).trim()) throw refuse(WRONG); }
  for (const said of Object.values(only(body.always, ["adults", "family", "people", "no"]))) if (!words(said).trim()) throw refuse("The rules that are always on can be put in other words, but not left empty.");
  return body;
};
const SCENARIO_ID = /^[0-9a-f-]{36}$/;
export const readScenarioBody = (text) => {
  const body = only(parse(text), ["scenario", "rules"]);
  if (!like(body.scenario, SCENARIO_ID) || !rulesIn(body.rules)) throw refuse(WRONG);
  return body;
};
export const readKeyBody = (text) => {
  const body = only(parse(text), ["number", "date", "admin"]);
  whole(body.number); day(body.date); if (!publicKey(body.admin)) throw refuse(WRONG);
  return body;
};
const envelope = (value) => {
  const read = only(typeof value === "string" ? parse(value) : value, ["body", "signature", "key"]);
  if (typeof read.body !== "string" || typeof read.signature !== "string") throw refuse(WRONG);
  return read;
};

// ---- Keys ----
const publicKey = (line) => { try { if (typeof line !== "string" || !/^[A-Za-z0-9+/=]{40,80}$/.test(line)) return null; const key = createPublicKey({ key: Buffer.from(line, "base64"), type: "spki", format: "der" }); return key.asymmetricKeyType === "ed25519" ? key : null; } catch { return null; } };
const lineOf = (key) => createPublicKey(key).export({ type: "spki", format: "der" }).toString("base64");
const signed = (what, body, key) => ({ body, signature: sign(null, Buffer.from(what + body), key).toString("base64") });
const isBy = (what, read, line) => { const key = publicKey(line); try { return Boolean(key) && verify(null, Buffer.from(what + read.body), key, Buffer.from(read.signature, "base64")); } catch { return false; } };
// What is kept under a password: nothing in it can be read without it.
const under = (password, salt) => scryptSync(String(password), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 128 * 32768 * 8 * 2 });
const shut = (secret, lock, salt) => {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", lock, iv), data = Buffer.concat([cipher.update(JSON.stringify(secret)), cipher.final()]);
  return { salt: salt.toString("base64"), iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") };
};
const unshut = (kept, lock) => {
  const decipher = createDecipheriv("aes-256-gcm", lock, Buffer.from(kept.iv, "base64")); decipher.setAuthTag(Buffer.from(kept.tag, "base64"));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(kept.data, "base64")), decipher.final()]).toString("utf8"));
};
const secretKey = (text) => createPrivateKey({ key: Buffer.from(text, "base64"), type: "pkcs8", format: "der" });
const goodPassword = (password) => { if (typeof password !== "string" || password.length < 10) throw refuse("Choose a password of at least 10 characters."); };

const TAMPERED = {
  scenario: "This scenario's locked rules were changed or taken out, so it can't be used. Get the original scenario again.",
  game: "This game's locked rules were changed or taken out, so it can't be opened.",
};
const today = () => new Date().toISOString().slice(0, 10);
const inOrder = (rules) => Object.fromEntries(Object.keys(rules || {}).sort().map((id) => [id, rules[id]]));

export const createGameRules = ({ dir, adminKey = ADMIN_KEY, spareKey = SPARE_KEY, shippedFile = "", fetchFile = fetch, online = () => true } = {}) => {
  const at = (name) => path.join(dir, name);
  const read = (name) => { try { return JSON.parse(fs.readFileSync(at(name), "utf8")); } catch { return null; } };
  // (Written beside it and moved into place, so that a stop halfway never leaves half of one.)
  const write = (name, value) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(at(`${name}.new`), JSON.stringify(value), { mode: 0o600 }); fs.renameSync(at(`${name}.new`), at(name)); };

  // The notices of a new admin key, oldest first. Each is signed by the spare key and has a higher number than the one before.
  let notices = [], global = null, first = null, admin = null;
  const noticeOf = (value) => { const seen = envelope(value), body = readKeyBody(seen.body); if (!isBy(FOR.key, seen, spareKey)) throw refuse("This isn't signed by the spare key."); return { envelope: { body: seen.body, signature: seen.signature }, body }; };
  const learn = (value) => { const notice = noticeOf(value); if (notice.body.number > (notices.at(-1)?.body.number ?? 0)) { notices = [...notices, notice]; write("keys.json", notices.map((one) => one.envelope)); } };
  const currentKey = () => notices.at(-1)?.body.admin ?? adminKey;
  const everyKey = () => [...new Set([adminKey, ...notices.map((one) => one.body.admin)])].filter(Boolean);

  const globalOf = (value, keys) => { const seen = envelope(value); if (!keys.some((line) => isBy(FOR.global, seen, line))) throw refuse("This isn't signed by the admin."); return { envelope: seen, body: readGlobalBody(seen.body) }; };
  // A file from outside: signed with the admin's key as it is now, and newer than the one here.
  const takeGlobal = (value) => {
    const seen = envelope(value); if (seen.key) learn(seen.key);
    const next = globalOf(seen, [currentKey()]);
    if (next.body.number <= (global?.body.number ?? 0)) return false;
    global = next; write("global.json", seen); return true;
  };
  const start = () => {
    for (const one of read("keys.json") || []) { try { const notice = noticeOf(one); if (notice.body.number > (notices.at(-1)?.body.number ?? 0)) notices.push(notice); } catch { /* Not the spare key's: passed over. */ } }
    try { const kept = read("global.json"); if (kept) global = globalOf(kept, everyKey()); } catch { /* Changed by hand: the copy that came with the game, or the one online. */ }
    try { if (shippedFile && fs.existsSync(shippedFile)) takeGlobal(fs.readFileSync(shippedFile, "utf8")); } catch { /* None that is good. */ }
  };
  start();
  // Asked for once, as the game starts. Without an answer, or with a bad one, the last good rules hold.
  const refresh = async () => {
    if (!currentKey() || !online()) return false;
    try { const answer = await fetchFile(RULES_FILE_URL, { signal: AbortSignal.timeout(FETCH_MS) }); return answer.ok ? takeGlobal(await answer.text()) : false; } catch { return false; }
  };

  // ---- Locked scenarios, and the games made from them ----
  // Refuses a world whose locks were changed or cut out. One of its own computer's games holds with any key the game has known, so that a new key never
  // shuts a game in progress; a scenario needs the key as it is now.
  const checkLocks = (world, what) => {
    const text = world?.lockedRules, id = world?.lockedScenario; if (!text && !id) return;
    // (As text and nothing else, which is how the page and the AI's side read it: the same thing in another form would pass here and lock nothing there.)
    if ((text && typeof text !== "string") || (id && typeof id !== "string")) throw refuse(TAMPERED[what], 409);
    let seen = null; try { seen = text && id ? envelope(text) : null; if (seen?.key) learn(seen.key); } catch { throw refuse(TAMPERED[what], 409); }
    const keys = what === "game" ? everyKey() : [currentKey()].filter(Boolean);
    if (!keys.length && seen) throw refuse("This has rules locked by the admin, and this version of the game can't check them yet. Get the newest version.", 409);
    try { if (seen && keys.some((line) => isBy(FOR.scenario, seen, line)) && readScenarioBody(seen.body).scenario === id) return; } catch { /* Said below. */ }
    throw refuse(TAMPERED[what], 409);
  };
  // A new version brought in over a scenario that has locks here has to have that scenario's locks too, unless the admin is the one who brings it in.
  const checkUpdate = (stored, world) => {
    if (admin || !(stored?.lockedRules || stored?.lockedScenario)) return;
    if (!world?.lockedRules || (stored.lockedScenario && stored.lockedScenario !== world.lockedScenario)) throw refuse(TAMPERED.scenario, 409);
  };
  // The locks a scenario is saved with. `sent` is undefined where the save says nothing of them.
  const locksToSave = (stored, sent) => {
    const kept = { lockedRules: stored?.lockedRules || "", lockedScenario: stored?.lockedScenario || "" };
    if (sent === undefined || (sent || "") === kept.lockedRules) return kept;
    const rulesOf = (text) => (text ? inOrder(rulesIn(only(parse(envelope({ signature: "", ...parse(text) }).body), ["scenario", "rules"]).rules)) : {});
    const rules = rulesOf(sent), same = JSON.stringify(rules) === JSON.stringify(rulesOf(kept.lockedRules));
    if (same && (!admin || (kept.lockedRules && isBy(FOR.scenario, envelope(kept.lockedRules), currentKey())))) return kept;
    if (!admin) throw refuse("Only the admin can lock or unlock rules. Open the admin side first, then save.", 403);
    mustBeKnown();
    // (With the last one unlocked it is signed as having none, so that players who have it with its locks can take the new version: checkUpdate.)
    const known = SCENARIO_ID.test(kept.lockedScenario); if (!known && !Object.keys(rules).length) return { lockedRules: "", lockedScenario: "" };
    const id = known ? kept.lockedScenario : randomUUID(), body = JSON.stringify({ scenario: id, rules }); readScenarioBody(body);
    return { lockedRules: JSON.stringify({ ...signed(FOR.scenario, body, admin.key), ...withNotice() }), lockedScenario: id };
  };
  const withNotice = () => (notices.length ? { key: notices.at(-1).envelope } : {});

  // ---- The admin side ----
  const mustBeOpen = () => { if (!admin) throw refuse("Open the admin side first.", 403); };
  const mustBeKnown = () => { mustBeOpen(); if (admin.line !== currentKey()) throw refuse("This version of the game doesn't know your key yet. Send the two public lines to be put into it.", 409); };
  const keepAdmin = () => write("admin.json", { admin: admin.line, ...(admin.spare ? { spare: admin.spare } : {}), ...shut({ key: admin.key.export({ type: "pkcs8", format: "der" }).toString("base64"), token: admin.token }, admin.lock, admin.salt) });
  const newAdmin = (password, spare = "") => { const { privateKey } = generateKeyPairSync("ed25519"), salt = randomBytes(16); admin = { key: privateKey, line: lineOf(privateKey), spare, token: "", salt, lock: under(password, salt) }; keepAdmin(); };
  const base = () => ({ rules: global?.body.rules ?? {}, added: global?.body.added ?? [], always: global?.body.always ?? {} });
  const tidy = (raw) => { const body = readGlobalBody(JSON.stringify({ number: 1, date: today(), rules: raw?.rules ?? {}, added: raw?.added ?? [], always: raw?.always ?? {} })); return { rules: inOrder(body.rules), added: body.added.map((one) => ({ id: one.id, words: one.words.trim() })), always: inOrder(body.always) }; };
  // What the admin has kept and not sent yet. It is signed too, so that it can hold at once in the games on this computer, before it is sent to anybody
  // else: only for the admin's key as the game knows it, never for a file somebody wrote or a key somebody
  // made, and only until newer rules come in. Its number is the one it would be sent with.
  const keepDraft = (raw) => write("draft.json", signed(FOR.draft, JSON.stringify({ number: (global?.body.number ?? 0) + 1, date: today(), ...tidy(raw) }), admin.key));
  const draftNow = () => { try { const kept = read("draft.json"); return kept ? tidy(typeof kept.body === "string" ? parse(kept.body) : kept) : base(); } catch { return base(); } };
  const heldHere = () => { try { const kept = read("draft.json"); if (!kept || !currentKey()) return ""; const seen = envelope(kept); return isBy(FOR.draft, seen, currentKey()) && readGlobalBody(seen.body).number === (global?.body.number ?? 0) + 1 ? JSON.stringify({ ...parse(seen.body), number: global?.body.number ?? 0, date: global?.body.date ?? "" }) : ""; } catch { return ""; } };
  const changesIn = (now, then) => {
    const count = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((id) => a[id] !== b[id]).length, byId = (rows) => Object.fromEntries(rows.map((one) => [one.id, one.words]));
    return count(now.rules, then.rules) + count(byId(now.added), byId(then.added)) + count(now.always, then.always);
  };
  const state = ({ local = false } = {}) => {
    const kept = local ? read("admin.json") : null, draft = admin && local ? draftNow() : null, held = local ? heldHere() : "";
    return {
      global: held || (global?.envelope.body ?? ""), ready: Boolean(currentKey()), online: online(),
      // (Which computer has a key, and whether it is open, is told to that computer only.)
      ...(local ? { admin: { here: Boolean(kept), open: Boolean(admin), ...(admin ? { known: admin.line === currentKey(), github: Boolean(admin.token), lines: { admin: admin.line, spare: kept?.spare ?? "" }, draft, sent: base(), holds: Boolean(held), unsent: changesIn(draft, base()) } : {}) } } : {}),
    };
  };
  const github = async (address, token, options = {}) => {
    let answer; try { answer = await fetchFile(address, { ...options, headers: { accept: "application/vnd.github+json", authorization: `Bearer ${token}`, "user-agent": "fate-rules", ...(options.body ? { "content-type": "application/json" } : {}) }, signal: AbortSignal.timeout(20_000) }); } catch { throw refuse("GitHub can't be reached. Check your internet and try again.", 502); }
    // (Forgotten here, so that the page asks for the next one.)
    if (answer.status === 401 && admin?.token === token) { admin.token = ""; keepAdmin(); }
    if (answer.status === 401) throw refuse("GitHub doesn't take this pass any more. Make a new one and put it in here.", 409);
    if (answer.status === 403) throw refuse("GitHub says this pass may not do that. It needs Contents: Read and write, for the fate-rules repository.", 409);
    return answer;
  };
  const adminSide = {
    // Makes both keys. The spare one is given back once, shut under its own password, and is kept nowhere here.
    make({ password, sparePassword }) {
      if (read("admin.json")) throw refuse("There is an admin key on this computer already.", 409);
      if (currentKey()) throw refuse("This game has an admin already. With the spare key you can put a new admin key in place of a lost one.", 409);
      goodPassword(password); goodPassword(sparePassword);
      const { privateKey } = generateKeyPairSync("ed25519"), salt = randomBytes(16), line = lineOf(privateKey);
      newAdmin(password, line);
      return { spareFile: { what: "Fate spare admin key", spare: line, ...shut({ key: privateKey.export({ type: "pkcs8", format: "der" }).toString("base64") }, under(sparePassword, salt), salt) } };
    },
    open({ password }) {
      const kept = read("admin.json"); if (!kept) throw refuse("There is no admin key on this computer.", 404);
      const salt = Buffer.from(String(kept.salt), "base64"), lock = under(password ?? "", salt); let secret;
      try { secret = unshut(kept, lock); } catch { throw refuse("That isn't the password.", 403); }
      const key = secretKey(secret.key); admin = { key, line: lineOf(key), spare: kept.spare ?? "", token: String(secret.token ?? ""), salt, lock };
      // (One kept by a version that didn't sign it yet.)
      const unsigned = read("draft.json"); if (unsigned && typeof unsigned.body !== "string") keepDraft(draftNow());
    },
    close() { admin = null; },
    // A lost or stolen admin key: the spare one names a new one. Every game takes it with the next rules that are sent.
    replace({ spareFile, sparePassword, password }) {
      goodPassword(password); let spare;
      try { const kept = typeof spareFile === "string" ? JSON.parse(spareFile) : spareFile; spare = secretKey(unshut(kept, under(sparePassword ?? "", Buffer.from(kept.salt, "base64"))).key); } catch { throw refuse("That file and password don't open a spare key.", 403); }
      if (!spareKey || lineOf(spare) !== spareKey) throw refuse("That isn't the spare key this game knows.", 403);
      newAdmin(password, spareKey);
      learn(signed(FOR.key, JSON.stringify({ number: (notices.at(-1)?.body.number ?? 0) + 1, date: today(), admin: admin.line }), spare));
    },
    draft(raw) { mustBeOpen(); keepDraft(raw); },
    async github({ token }) {
      mustBeOpen(); const pass = String(token ?? "").trim();
      if (!/^github_pat_[A-Za-z0-9_]{20,300}$/.test(pass)) throw refuse("That isn't a fine-grained pass. Its text begins with github_pat_.");
      const answer = await github(RULES_API_URL, pass); if (!answer.ok) throw refuse("The repository fate-rules isn't there yet. Make it first, as a public one.", 409);
      if ((await answer.json()).private) throw refuse("The repository fate-rules is private, so players' games can't read it. Make it public.", 409);
      admin.token = pass; keepAdmin();
    },
    async send() {
      mustBeKnown(); if (!admin.token) throw refuse("Put your GitHub pass in first.", 409);
      const file = `${RULES_API_URL}/contents/rules.json`, there = await github(file, admin.token); let sha, before = 0;
      if (there.ok) { const kept = await there.json(); sha = kept.sha; try { before = globalOf(Buffer.from(String(kept.content), "base64").toString("utf8"), everyKey()).body.number; } catch { /* Not one of ours: written over. */ } }
      else if (there.status !== 404) throw refuse(`GitHub answered ${there.status}. Try again in a while.`, 502);
      const body = JSON.stringify({ number: Math.max(before, global?.body.number ?? 0) + 1, date: today(), ...draftNow() }); readGlobalBody(body);
      const sent = { ...signed(FOR.global, body, admin.key), ...withNotice() }, who = { name: "HazePURPLEx", email: "HazePURPLEx@users.noreply.github.com" };
      const done = await github(file, admin.token, { method: "PUT", body: JSON.stringify({ message: `Global rules, version ${JSON.parse(body).number}`, content: Buffer.from(JSON.stringify(sent)).toString("base64"), ...(sha ? { sha } : {}), author: who, committer: who }) });
      if (!done.ok) throw refuse(done.status === 404 ? "The repository fate-rules isn't there, or your pass can't write to it." : `GitHub answered ${done.status}. Nothing was sent.`, 502);
      takeGlobal(sent); fs.rmSync(at("draft.json"), { force: true });
    },
  };
  return { state, takeGlobal, refresh, started: () => (first ??= refresh()), checkLocks, checkUpdate, locksToSave, admin: adminSide, get isOpen() { return Boolean(admin); } };
};
