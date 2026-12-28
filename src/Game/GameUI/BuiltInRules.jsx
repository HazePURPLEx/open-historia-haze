/*! Open Historia — the rules built into the game, on the Rules & AI page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything the game itself tells the AI, in the section of the Guidance column it belongs to, to read, change or delete for this scenario
// ("you can't put secret rules in my game … that includes every rule", HazePURPLEx, 2026-12-27). What is kept, and how: runtime/rules/builtIn.js.
import React, { useDeferredValue, useEffect, useState } from "react";
import { RULE, changesOf, loadCatalog, withRule } from "../../runtime/rules/builtIn.js";
import { MOSTS, NUMBERS, highestOf } from "../../runtime/rules/numbers.js";
import { CHECKS, TOLD } from "../../runtime/rules/adultRules.js";
import { uiString } from "../../runtime/translator.js";

// What the game needs to be able to read an answer at all.
const ANSWER_FORM = "How the AI lays out its answers";
export const useBuiltInRules = () => {
  const [catalog, setCatalog] = useState(null);
  useEffect(() => { let here = true; loadCatalog().then((loaded) => here && setCatalog(loaded), () => {}); return () => { here = false; }; }, []);
  return catalog;
};
const asRule = (one) => [one.id, -1, one.text, 0, one];
// The rules of one section, under their headings.
export const rulesOfSection = (catalog, section) => {
  // (What belongs to the set "Adult rules" stands there and nowhere else: runtime/rules/adultRules.js.)
  if (section === "adultRules") { const all = new Map((catalog?.rules || []).map((rule) => [rule[RULE.id], rule])); return catalog ? [...CHECKS.map(({ heading, checks }) => ({ heading, rules: checks.map((check) => [check.rule, -1, `${check.rule} ${check.sets} ${check.then}`, 1, check]) })), { heading: "What the AI is told", rules: Object.keys(TOLD).flatMap((id) => all.get(id) ? [all.get(id)] : []) }] : []; }
  const at = new Map((catalog?.headings || []).flatMap(([key, heading], i) => (key === section ? [[i, { heading, rules: [] }]] : [])));
  for (const rule of catalog?.rules || []) if (!Object.hasOwn(TOLD, rule[RULE.id])) at.get(rule[RULE.heading])?.rules.push(rule);
  const groups = [...at.values()].filter((group) => group.rules.length);
  return section === "simulationRules" && catalog ? [{ heading: "Numbers the game keeps to", rules: NUMBERS.map(asRule) }, { heading: "The most of each thing you can have", rules: MOSTS.map(asRule) }, ...groups] : groups;
};


function Rule({ rule, his, busy, onChange }) {
  const [id, , text, fixed, number] = rule, usual = number ? String(number.usual) : text, changed = typeof his === "string" && his.trim() !== usual, deleted = changed && !his.trim();
  const [draft, setDraft] = useState(null);
  const keep = () => { const words = draft.trim(); onChange(id, words === usual || (number && !(/^\d{1,8}$/.test(words) && Number(words) <= highestOf(id))) ? null : words); setDraft(null); };
  return <li className="oh-built-rule" data-changed={changed || undefined} data-deleted={deleted || undefined}>
    {draft === null || number ? <p data-no-translate>{number ? text.replace("{n}", deleted || !changed ? usual : his.trim()) : deleted ? text : changed ? his : text}</p> : null}
    {draft === null ? null : number ? <input type="number" min={0} max={highestOf(id)} aria-label={uiString("Your number for this rule")} autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} />
      : <textarea aria-label={uiString("Your words for this rule")} data-no-translate autoFocus rows={Math.min(14, Math.max(2, Math.ceil(draft.length / 80)))} value={draft} onChange={(event) => setDraft(event.target.value)} />}
    {Object.hasOwn(TOLD, id) && <dl className="oh-adult-rule-when"><dt>When it is told</dt><dd>{TOLD[id][0]}</dd><dt>In the code</dt><dd data-no-translate><code>src/{TOLD[id][1]}</code> {TOLD[id][2]}</dd></dl>}
    <div className="oh-built-rule-does">
      {fixed ? <span className="oh-built-rule-fixed">Always on</span>
        : draft !== null ? <><button type="button" disabled={busy} onClick={keep}>Keep</button><button type="button" onClick={() => setDraft(null)}>Cancel</button></>
          : <>
            {!deleted && !number?.only && <button type="button" disabled={busy} onClick={() => setDraft(changed ? his : usual)}>Change</button>}
            {!deleted && <button type="button" disabled={busy} onClick={() => onChange(id, "")}>Delete</button>}
            {changed && <button type="button" disabled={busy} onClick={() => onChange(id, null)}>Put back</button>}
            {changed && <small>{deleted ? "Deleted here" : "Changed here"}</small>}
          </>}
    </div>
  </li>;
}

// What the game checks by itself: what sets it off, what then happens and where it is in the code. To read; it is always on.
function Check({ check: { rule, sets, then, where } }) {
  return <li className="oh-built-rule">
    <p>{rule}</p>
    <dl className="oh-adult-rule-when"><dt>What sets it off</dt><dd>{sets}</dd><dt>What happens</dt><dd>{then}</dd><dt>In the code</dt><dd data-no-translate>{where.map(([file, name]) => <span key={file + name}><code>src/{file}</code> {name}</span>)}</dd></dl>
    <div className="oh-built-rule-does"><span className="oh-built-rule-fixed">Always on</span></div>
  </li>;
}

export default function BuiltInRules({ groups, form, busy, onChange }) {
  const [find, setFind] = useState(""), sought = useDeferredValue(find).trim().toLowerCase(), his = changesOf(form);
  const [open, setOpen] = useState(() => new Set(groups.length === 1 ? [groups[0].heading] : []));
  const shown = groups.map((group) => ({ ...group, rules: sought ? group.rules.filter((rule) => rule[RULE.text].toLowerCase().includes(sought) || his[rule[RULE.id]]?.toLowerCase().includes(sought)) : group.rules })).filter((group) => group.rules.length);
  const change = (id, text) => onChange("builtInRules", withRule(form, id, text));
  const turn = (heading) => setOpen((now) => { const next = new Set(now); if (!next.delete(heading)) next.add(heading); return next; });
  return <div className="oh-built-rules">
    <input type="search" aria-label={uiString("Find a rule")} placeholder={uiString("Find a rule")} value={find} onChange={(event) => setFind(event.target.value)} />
    {!shown.length && <p>No rule here has that in it.</p>}
    {shown.map(({ heading, rules }) => {
      const wide = Boolean(sought) || open.has(heading), changed = rules.filter((rule) => !rule[RULE.fixed] && Object.hasOwn(his, rule[RULE.id])).length;
      return <section key={heading}>
        <button type="button" className="oh-built-rules-heading" aria-expanded={wide} disabled={Boolean(sought)} onClick={() => turn(heading)}><span aria-hidden="true">{wide ? "-" : "+"}</span><strong>{uiString(heading)}</strong><small><span data-no-translate>{rules.length}</span>{changed > 0 && <> &middot; <span>Changed</span> <span data-no-translate>{changed}</span></>}</small></button>
        {wide && heading === ANSWER_FORM && <p className="oh-built-rules-warning" role="note">Take care here: with a wrong change the game may not be able to read the AI's answers. "Put back" mends it.</p>}
        {wide && <ul>{rules.map((rule) => rule[4]?.sets ? <Check key={rule[RULE.id]} check={rule[4]} /> : <Rule key={rule[RULE.id]} rule={rule} his={his[rule[RULE.id]]} busy={busy} onChange={change} />)}</ul>}
      </section>;
    })}
  </div>;
}
