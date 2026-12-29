/*! Open Historia — Global rules, and the admin side of the Rules & AI page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a global system on the rulepage, Only I can edit, NO player can edit it, only me the admin" (HazePURPLEx, 2026-12-28), made like the pictures of that
// day. Everybody can open this page and read all of it. What it can do, it can do only with the admin's key, which the game's own server keeps
// (server/gameRules.js). What holds, and which rule wins: runtime/rules/locks.js. For people: docs/admin-rules.md.
import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { RULE } from "../../runtime/rules/builtIn.js";
import { EVERY_NUMBER } from "../../runtime/rules/numbers.js";
import { ALWAYS_ON, TO_WRITE, alwaysUsual, globalBlock, globalRules, onGlobalRules, readGlobalRules } from "../../runtime/rules/locks.js";
import { adminNow, adminOpen, adminStep, askAdmin, draftAdded, draftAlways, draftRule, onAdmin } from "../../runtime/rules/adminSide.js";
import { saveTextToDisk } from "../../runtime/saveFile.js";
import { acceptFor } from "../../runtime/fileAccept.js";
import { uiString } from "../../runtime/translator.js";
import RuleRow, { Mark, Padlock } from "./RuleRow.jsx";

export const useAdmin = () => { const admin = useSyncExternalStore(onAdmin, adminNow, adminNow); useEffect(() => { if (!admin) void askAdmin(); }, [admin]); return admin; };
// One step at a time, with what went wrong said where it was asked.
const useStep = () => {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const run = async (what) => { if (busy) return false; setBusy(true); setError(""); try { await what(); return true; } catch (wrong) { setError(wrong.message); return false; } finally { setBusy(false); } };
  return { busy, error, run };
};
const Wrong = ({ text }) => (text ? <p role="alert" className="oh-ad-error">{text}</p> : null);
const dayWords = (date) => { const at = new Date(`${date}T00:00:00Z`); return Number.isNaN(at.getTime()) ? "" : at.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); };

export function AdminBar({ admin, global = false }) {
  const { busy, error, run } = useStep(), { unsent, known, github } = admin.admin;
  return <><div className="oh-admin-bar"><Padlock open size={18} />
    <span>{!global ? "Admin side open on this computer" : <><span>Admin side open.</span> {unsent > 0 ? <><span data-no-translate>{unsent}</span> <span>{unsent === 1 ? "change not sent" : "changes not sent"}</span></> : <span>Nothing is waiting to be sent</span>}</>}</span>
    {global && <button type="button" className="oh-ad-primary" disabled={busy || !unsent || !known || !github} onClick={() => run(() => adminStep("send"))}>Send to all players</button>}
    <button type="button" className="oh-ad-back" disabled={busy} onClick={() => run(() => adminStep("close"))}>Close admin side</button>
  </div><Wrong text={error} /></>;
}

// Under every change the admin hasn't sent: it is a draft, and no game has it yet, the admin's own included (server/gameRules.js).
const NOT_SENT = <small>Not sent yet. Until you send it, the AI isn't told this and no game changes, yours included.</small>;
// One that is always on. In the admin's words it is told with its title in front (locks.js alwaysBlock), and the page says so.
const alwaysOn = (words, unsent) => <><span className="oh-built-rule-fixed">Always on</span>{unsent ? NOT_SENT : words && <small>The AI is told this as it stands here, the title in front included.</small>}</>;
// One of the two that are the admin's to write, while it is empty: a box to write in, and none of the game's own words in the way ("remove those pre-lines i
// want to enter my own", HazePURPLEx, 2026-12-29). That a usual rule holds until then is said, and its words are behind "Show it".
function EmptyRule({ lead, name, until, unsent, busy, onKeep }) {
  const [words, setWords] = useState(""), [shown, setShown] = useState(false);
  return <li className="oh-built-rule">{lead}<div className="oh-built-rule-body">
    <p data-no-translate>{name}</p>
    <textarea rows={2} data-no-translate aria-label={uiString("Your words for this rule")} placeholder={uiString("Write your rule here")} value={words} onChange={(event) => setWords(event.target.value)} />
    <div className="oh-built-rule-does"><Mark /><button type="button" disabled={busy || !words.trim()} onClick={() => onKeep(words.trim())}>Keep</button>
      {unsent ? NOT_SENT : <small>The usual rule holds until you write this.</small>}<button type="button" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "Hide it" : "Show it"}</button>{shown && <small><q data-no-translate>{until}</q></small>}</div>
  </div></li>;
}

export default function GlobalRules({ admin, catalog, busy: pageBusy }) {
  const asAdmin = adminOpen(admin), here = useSyncExternalStore(onGlobalRules, globalRules, globalRules), draft = asAdmin ? admin.admin.draft : null, now = draft ? readGlobalRules(draft) : here;
  const { busy: working, error, run } = useStep(), busy = pageBusy || working, [writing, setWriting] = useState(null);
  const known = useMemo(() => new Map(EVERY_NUMBER.map((one) => [one.id, { text: one.text, usual: String(one.usual), number: one }]).concat((catalog?.rules || []).map((rule) => [rule[RULE.id], { text: rule[RULE.text], usual: rule[RULE.text] }]))), [catalog]);
  const lead = <span className="oh-rule-lock" data-global><Padlock /></span>, may = (more) => (asAdmin ? more : {});
  const unsent = (part, id) => asAdmin && now[part][id] !== here[part][id], addedSent = (one) => !asAdmin || here.added.some(({ id, words }) => id === one.id && words === one.words);
  const add = async () => { const words = writing.trim(); if (words && await run(() => draftAdded(`g-${Date.now().toString(36)}`, words))) setWriting(null); };
  return <div className="oh-built-rules">
    {asAdmin ? <AdminBar admin={admin} global /> : <div className="oh-admin-bar" data-player><Padlock size={18} /><span>{here.number ? <><span>Version</span> <span data-no-translate>{here.number}, {dayWords(here.date)}</span></> : "No global rules have been sent out yet. The four below always hold."}</span></div>}
    {!asAdmin && admin && !admin.online && <p>Update checks are switched off on this computer, so newer global rules aren't fetched.</p>}
    <Wrong text={error} />
    <ul>
      {ALWAYS_ON.map(({ id, name }) => <RuleRow key={id} lead={lead} name={now.always[id] ? name : ""} text={now.always[id] ?? alwaysUsual(id)} usual={alwaysUsual(id)} words={now.always[id]} marks={["words", "check"]} busy={busy} can={may({ change: true, putBack: true })} onChange={(said) => run(() => draftAlways(id, said))} notes={alwaysOn(now.always[id], unsent("always", id))} />)}
      {TO_WRITE.map(({ id, name, until }) => asAdmin && !now.always[id] ? <EmptyRule key={id} lead={lead} name={name} until={until} unsent={unsent("always", id)} busy={busy} onKeep={(said) => run(() => draftAlways(id, said))} /> : <RuleRow key={id} lead={lead} name={name} text="" usual="" words={now.always[id]} busy={busy} can={may({ change: true, remove: Boolean(now.always[id]) })} onChange={(said) => run(() => draftAlways(id, said || null))} notes={now.always[id] ? alwaysOn(true, unsent("always", id)) : <small><span>Not written yet: that is for the owner of the game. An empty rule doesn't mean it is allowed. Until it is written, the AI is told:</span> <q data-no-translate>{until}</q></small>} />)}
      {Object.entries(now.rules).map(([id, words]) => {
        const rule = known.get(id);
        // (A rule whose text in the game is another one now has another id: said, and never dropped in silence.)
        if (!rule) return catalog && <RuleRow key={id} lead={lead} text={words} usual={words} words={words} busy={busy} can={may({ unlock: () => run(() => draftRule(id, null)) })} notes={<small>Does nothing now: the game's own words for this rule have changed. Find it in its section and make it global again.</small>} />;
        const { text, usual, number } = rule;
        return <RuleRow key={id} lead={lead} text={text} usual={usual} number={number} words={words} marks={[number ? "check" : "words"]} busy={busy} can={may({ change: true, remove: true, putBack: true, unlock: () => run(() => draftRule(id, null)) })} onChange={(said) => run(() => draftRule(id, said ?? usual))} notes={unsent("rules", id) ? NOT_SENT : !words.trim() ? <small>Left out of every game</small> : null} />;
      })}
      {now.added.map(({ id, words }) => <RuleRow key={id} lead={lead} text={words} usual={words} busy={busy} can={may({ change: true, remove: true })} onChange={(said) => run(() => draftAdded(id, said || null))} notes={addedSent({ id, words }) ? null : NOT_SENT} />)}
    </ul>
    {asAdmin && <>
      {writing === null ? <div><button type="button" className="oh-ad-back" disabled={busy} onClick={() => setWriting("")}>+ Add a global rule</button></div>
        : <div className="oh-admin-form"><textarea autoFocus rows={3} data-no-translate aria-label={uiString("Your words for this rule")} value={writing} onChange={(event) => setWriting(event.target.value)} /><div className="oh-rules-actions"><button type="button" className="oh-ad-primary" disabled={busy || !writing.trim()} onClick={add}>Keep</button><button type="button" className="oh-ad-back" onClick={() => setWriting(null)}>Cancel</button></div></div>}
      <p>To make one of the game's own rules global, find it in its section under "Built into the game".</p>
    </>}
  </div>;
}

// The right-hand column of the Global rules page.
export function GlobalRulesNotes({ admin }) {
  const here = useSyncExternalStore(onGlobalRules, globalRules, globalRules), sent = globalBlock(adminOpen(admin) ? readGlobalRules(admin.admin.draft) : here);
  return <>
    <section className="oh-world-tools"><strong>Which rule wins</strong><ol><li>Global rules</li><li>The scenario's locked rules</li><li>What a player changed</li></ol></section>
    {sent && <section className="oh-world-tools"><strong>Exactly what is sent</strong><p>Rules added here go to the AI like this, in front of each request about your world. The others stand where the game says them.</p><pre className="oh-rules-sent" tabIndex={0} data-no-translate>{sent}</pre>{sent !== globalBlock(here) && NOT_SENT}</section>}
  </>;
}

const Secret = ({ label, value, onChange, fresh = false }) => <label className="oh-ad-field"><span>{label}</span><input type="password" autoComplete={fresh ? "new-password" : "off"} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
function Copied({ text }) { const [done, setDone] = useState(false); return <button type="button" className="oh-ad-back" onClick={() => navigator.clipboard.writeText(text).then(() => setDone(true), () => {})}>{done ? "Copied" : "Copy both lines"}</button>; }

// "Admin…", for everybody to see. Without the admin's key it opens nothing.
export function AdminDoor({ admin }) {
  const [shown, setShown] = useState(""), [form, setForm] = useState({}), [spare, setSpare] = useState(null), { busy, error, run } = useStep();
  if (!admin?.admin) return null;
  const { here, open, known, github, lines } = admin.admin, put = (key) => (value) => setForm((now) => ({ ...now, [key]: value })), done = () => { setForm({}); setShown(""); };
  // (The spare key's file is given once. It stays at hand here until this page is left, in case it wasn't saved.)
  const saveSpare = (file) => saveTextToDisk(JSON.stringify(file, null, 2), "fate-spare-key.json");
  const spareAgain = spare && <><p>Your spare key was saved as a file, fate-spare-key.json. Put it on a USB stick and take it off this computer.</p><button type="button" className="oh-ad-back" onClick={() => run(() => saveSpare(spare))}>Save the spare key again</button></>;
  if (open && known && github) return null;
  if (open) return <section className="oh-world-tools oh-admin-form">{spareAgain}<strong>{known ? "Your GitHub pass" : "Your two public lines"}</strong>
    {!known ? <><p>The game has to know these two lines before it takes your rules. Send them to the Claude that builds the game. They are safe to show: they can check your rules, not make any.</p><pre className="oh-rules-sent" tabIndex={0} data-no-translate>{`${lines.admin}\n${lines.spare}`}</pre><Copied text={`${lines.admin}\n${lines.spare}`} /></>
      : <><ol><li><a href="https://github.com/new?name=fate-rules&visibility=public" target="_blank" rel="noreferrer">Make the repository</a>. Leave it public and press Create.</li><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">Make a pass</a>: pick "Only select repositories", choose fate-rules, and under Permissions give Contents "Read and write".</li><li>Copy the pass and put it in here. It stays on this computer, under your password.</li></ol>
        <Secret label="GitHub pass" value={form.token ?? ""} onChange={put("token")} /><button type="button" className="oh-ad-primary" disabled={busy || !form.token} onClick={async () => { if (await run(() => adminStep("github", { token: form.token }))) done(); }}>Keep</button></>}
    <Wrong text={error} /></section>;
  if (!shown) return <section className="oh-world-tools"><button type="button" className="oh-admin-door" onClick={() => setShown(here ? "open" : admin.ready ? "replace" : "make")}>Admin...</button></section>;
  const make = async () => { let file = null; if (await run(async () => { if (form.password !== form.again) throw new Error("The two passwords aren't the same."); ({ spareFile: file } = await adminStep("make", { password: form.password, sparePassword: form.spare })); setSpare(file); await saveSpare(file); })) done(); };
  return <section className="oh-world-tools oh-admin-form"><strong>Admin</strong>
    {shown === "open" && <form onSubmit={async (event) => { event.preventDefault(); if (await run(() => adminStep("open", { password: form.password }))) done(); }}><Secret label="Password" value={form.password ?? ""} onChange={put("password")} /><button type="submit" className="oh-ad-primary" disabled={busy || !form.password}>Open the admin side</button></form>}
    {shown === "make" && <><p>For the owner of the game. This makes your key and a spare one, on this computer only. Never send a password or a key file to anybody.</p>
      <Secret fresh label="Password" value={form.password ?? ""} onChange={put("password")} /><Secret fresh label="The same password again" value={form.again ?? ""} onChange={put("again")} /><Secret fresh label="Another password, for the spare key" value={form.spare ?? ""} onChange={put("spare")} />
      <p>The spare key is saved as a file, this once. Keep it off this computer, on a USB stick. With it you can replace a lost or stolen key.</p><button type="button" className="oh-ad-primary" disabled={busy || !form.password || !form.spare} onClick={make}>Make my keys</button></>}
    {shown === "replace" && <><p>There is no admin key on this computer. The owner can put a new one in place with the spare key.</p>
      <label className="oh-ad-field"><span>Spare key file</span><input type="file" accept={acceptFor(".json,application/json")} onChange={async (event) => { const file = event.target.files?.[0]; if (file) put("file")(await file.text()); }} /></label>
      <Secret label="The spare key's password" value={form.spare ?? ""} onChange={put("spare")} /><Secret fresh label="A new password" value={form.password ?? ""} onChange={put("password")} />
      <button type="button" className="oh-ad-primary" disabled={busy || !form.file || !form.password} onClick={async () => { if (await run(() => adminStep("replace", { spareFile: form.file, sparePassword: form.spare, password: form.password }))) done(); }}>Make a new key</button></>}
    <Wrong text={error} />
    <div className="oh-rules-actions">{shown === "open" && admin.ready && <button type="button" className="oh-admin-door" onClick={() => setShown("replace")}>Lost the password?</button>}<button type="button" className="oh-admin-door" onClick={done}>Cancel</button></div>
  </section>;
}
