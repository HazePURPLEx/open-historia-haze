/*! Open Historia — one rule on the Rules & AI page: its words, its marks, and what can be done with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { highestOf, mayPart } from "../../runtime/rules/numbers.js";
import { uiString } from "../../runtime/translator.js";

export function Padlock({ open = false, size = 15 }) {
  return <svg className="oh-padlock" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><rect x="2.6" y="7" width="10.8" height="7.2" rx="1.6" fill={open ? "none" : "currentColor"} /><path d={open ? "M5 7V4.6a3 3 0 0 1 5.8-1" : "M5 7V4.8a3 3 0 0 1 6 0V7"} fill="none" /></svg>;
}
export const Mark = ({ check = false }) => <span className="oh-rule-mark" data-check={check || undefined}>{check ? "Check" : "Words"}</span>;
export const MARKS_MEAN = <section className="oh-world-tools"><strong>What the marks mean</strong><Mark /><p>The AI is told this. It nearly always listens, but a small AI can slip.</p><Mark check /><p>The game holds to this itself, whatever the AI says.</p></section>;

const WHO = [["open", "Open"], ["scenario", "Locked"], ["global", "Global"]];
// `words`: what it is now, "" where it is left out; undefined: the game's own. `can`: { change, remove, putBack }. `who` and `onWho`: the admin's switch.
export default function RuleRow({ text, usual, number, words, marks = ["words"], can = {}, lead = null, name = "", notes = null, busy, who, onWho, onChange, changeLabel = "Change" }) {
  const [draft, setDraft] = useState(null), changed = words !== undefined && words.trim() !== usual, deleted = changed && !words.trim();
  const keep = () => { const said = draft.trim(); setDraft(null); if (number && !((mayPart(number.id) ? /^\d{1,8}(\.\d{1,4})?$/ : /^\d{1,8}$/).test(said) && Number(said) <= highestOf(number.id))) return; if (said || can.remove) onChange(said); };
  return <li className="oh-built-rule" data-changed={changed || undefined} data-deleted={deleted || undefined}>
    {lead}
    <div className="oh-built-rule-body">
      {draft === null || number ? <p data-no-translate>{name && <>{name} </>}{number ? text.replace("{n}", deleted || !changed ? usual : words.trim()) : deleted || !changed ? text : words}</p> : null}
      {draft === null ? null : number ? <input type="number" min={0} max={highestOf(number.id)} step={mayPart(number.id) ? "any" : 1} aria-label={uiString("Your number for this rule")} autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} />
        : <textarea aria-label={uiString("Your words for this rule")} data-no-translate autoFocus rows={Math.min(14, Math.max(2, Math.ceil(draft.length / 80)))} value={draft} onChange={(event) => setDraft(event.target.value)} />}
      <div className="oh-built-rule-does">
        {marks.map((mark) => <Mark key={mark} check={mark === "check"} />)}
        {draft !== null ? <><button type="button" disabled={busy} onClick={keep}>Keep</button><button type="button" onClick={() => setDraft(null)}>Cancel</button></>
          : <>
            {can.change && !deleted && !number?.only && <button type="button" disabled={busy} onClick={() => setDraft(changed ? words : usual)}>{changeLabel}</button>}
            {can.unlock && <button type="button" disabled={busy} onClick={can.unlock}>Unlock</button>}
            {can.remove && !deleted && <button type="button" disabled={busy} onClick={() => onChange("")}>Delete</button>}
            {can.putBack && changed && <button type="button" disabled={busy} onClick={() => onChange(null)}>Put back</button>}
            {notes}
          </>}
      </div>
    </div>
    {onWho && <div className="oh-rule-who" role="group" aria-label={uiString("Who can change it")}>{WHO.map(([key, label]) => <button type="button" key={key} aria-pressed={who === key} disabled={busy} onClick={() => { if (who !== key) onWho(key); }}><Padlock open={key === "open"} size={12} /><span>{label}</span></button>)}</div>}
  </li>;
}
