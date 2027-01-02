/*! Open Historia — the rules built into the game, on the Rules & AI page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything the game itself tells the AI, in the section of the Guidance column it belongs to, to read, change or delete for this scenario
// ("you can't put secret rules in my game … that includes every rule", HazePURPLEx, 2026-12-27). What is kept, and how: runtime/rules/builtIn.js.
import React, { useDeferredValue, useEffect, useState } from "react";
import { RULE, asShown, changesOf, loadCatalog, withRule } from "../../runtime/rules/builtIn.js";
import { COLONY_PEOPLE, FAMILY, NATURE, SCHEMES, LEGEND_NUMBERS, LINKS, MOSTS, NUMBERS, PAYDAY, PEOPLE_ALOFT, PLOT_NUMBERS, RELIGION, SPACE_BATTLES, SPACE_CLIMB, SPACE_EXOTIC, SPACE_FINDS, SPACE_GOODS, CITY_LAW, SPACE_JOBS, SPACE_RIVALS, SPACE_LISS, SPACE_OTHERS, SPACE_POWERS, SPACE_WAY, SHIP_CREW, STAND_NUMBERS, STATION_NUMBERS, STEP_IN, fitsRule, highestOf, mayPart } from "../../runtime/rules/numbers.js";
import { alwaysAsTold } from "../../runtime/rules/alwaysOn.js";
import { lissOpen, madeOpen } from "../../runtime/space/madeSwitch.js";
import { uiString } from "../../runtime/translator.js";

// What the game needs to be able to read an answer at all.
const ANSWER_FORM = "How the AI lays out its answers";
export const useBuiltInRules = () => {
  const [catalog, setCatalog] = useState(null);
  useEffect(() => { let here = true; loadCatalog().then((loaded) => here && setCatalog(loaded), () => {}); return () => { here = false; }; }, []);
  return catalog;
};
// What counts only where the Liss can be visited: the law and the prison of their city, and the toll of their portals. Until they are open nothing of it can happen, and nothing of it is shown.
const OF_LISS = new Set(["b0cfb2d398", "8c6bfacaac", "s-portal-toll", ...[...CITY_LAW, ...SPACE_LISS].map(({ id }) => id)]);
// (And the storm on an empty planet, until the new planets are open.)
const OF_MADE = new Set(SPACE_FINDS.map(({ id }) => id)), without = (groups, out) => groups.map((group) => ({ ...group, rules: group.rules.filter((rule) => !out.has(rule[RULE.id])) })).filter((group) => group.rules.length);
const shownNow = (groups, open, made) => { const its = open ? groups : without(groups, OF_LISS); return made ? its : without(its, OF_MADE); };
const asRule = (one) => [one.id, -1, one.text, 0, one];
// The rules of one section, under their headings.
export const rulesOfSection = (catalog, section, open = lissOpen(), made = madeOpen()) => shownNow(allOfSection(catalog, section), open, made);
const allOfSection = (catalog, section) => {
  const at = new Map((catalog?.headings || []).flatMap(([key, heading], i) => (key === section ? [[i, { heading, rules: [] }]] : [])));
  for (const rule of catalog?.rules || []) if (!rule[RULE.fixed] || alwaysAsTold(rule[RULE.text])) at.get(rule[RULE.heading])?.rules.push(rule);
  const groups = [...at.values()].filter((group) => group.rules.length);
  return section === "simulationRules" && catalog ? [{ heading: "Numbers the game keeps to", rules: NUMBERS.map(asRule) }, { heading: "Payday and what you owe", rules: PAYDAY.map(asRule) }, { heading: "Buying and building on plots", rules: PLOT_NUMBERS.map(asRule) }, { heading: "Religion", rules: RELIGION.map(asRule) }, { heading: "What people are like", rules: NATURE.map(asRule) }, { heading: "What people are up to", rules: SCHEMES.map(asRule) }, { heading: "Your family", rules: FAMILY.map(asRule) }, { heading: "Your people in space", rules: PEOPLE_ALOFT.map(asRule) }, { heading: "Your legend in space", rules: LEGEND_NUMBERS.map(asRule) }, { heading: "Somebody who wants your job in space", rules: STAND_NUMBERS.map(asRule) }, { heading: "The crew of your ship", rules: SHIP_CREW.map(asRule) }, { heading: "Rare goods in space", rules: SPACE_GOODS.map(asRule) }, { heading: "Something to find on an empty planet", rules: SPACE_FINDS.map(asRule) }, { heading: "Exotic worlds in space", rules: SPACE_EXOTIC.map(asRule) }, { heading: "The climb to the stars", rules: SPACE_CLIMB.map(asRule) }, { heading: "What you do in one part and what it does in another", rules: LINKS.map(asRule) }, { heading: "Stepping in to a vote", rules: STEP_IN.map(asRule) }, { heading: "People in your colonies", rules: COLONY_PEOPLE.map(asRule) }, { heading: "Those who aren't of the Earth", rules: SPACE_OTHERS.map(asRule) }, { heading: "Rivals in space", rules: SPACE_RIVALS.map(asRule) }, { heading: "What the Liss want of you", rules: SPACE_LISS.map(asRule) }, { heading: "Jobs and bounties in space", rules: SPACE_JOBS.map(asRule) }, { heading: "Crimes in the cities of other peoples", rules: CITY_LAW.map(asRule) }, { heading: "Fate powers in space", rules: SPACE_POWERS.map(asRule) }, { heading: "Battles in space", rules: SPACE_BATTLES.map(asRule) }, { heading: "Flying between the planets", rules: SPACE_WAY.map(asRule) }, { heading: "Space stations", rules: STATION_NUMBERS.map(asRule) }, { heading: "The most of each thing you can have", rules: MOSTS.map(asRule) }, ...groups] : groups;
};


function Rule({ rule, his, busy, onChange }) {
  const [id, , text, fixed, number] = rule, usual = number ? String(number.usual) : text, changed = typeof his === "string" && his.trim() !== usual, deleted = changed && !his.trim();
  const [draft, setDraft] = useState(null), [wrong, setWrong] = useState(false);
  const write = (words) => { setDraft(words); setWrong(false); };
  // A number the rule can't have changes nothing: what he had stays, and he is told what will do.
  const keep = () => { const words = draft.trim(); if (number && !fitsRule(id, words)) { setWrong(true); return; } onChange(id, words === usual ? null : words); write(null); };
  return <li className="oh-built-rule" data-changed={changed || undefined} data-deleted={deleted || undefined}>
    {draft === null || number ? <p data-no-translate>{asShown(rule, his)}</p> : null}
    {draft === null ? null : number ? <input type="number" min={0} max={highestOf(id)} step={mayPart(id) ? "any" : 1} aria-label={uiString("Your number for this rule")} autoFocus aria-invalid={wrong || undefined} value={draft} onChange={(event) => write(event.target.value)} />
      : <textarea aria-label={uiString("Your words for this rule")} data-no-translate autoFocus rows={Math.min(14, Math.max(2, Math.ceil(draft.length / 80)))} value={draft} onChange={(event) => write(event.target.value)} />}
    {wrong && <p className="oh-built-rule-wrong" role="alert"><span>{mayPart(id) ? "This has to be a number from 0 to" : "This has to be a whole number from 0 to"}</span> <span data-no-translate>{highestOf(id)}</span>.</p>}
    <div className="oh-built-rule-does">
      {fixed ? <span className="oh-built-rule-fixed">Always on</span>
        : draft !== null ? <><button type="button" disabled={busy} onClick={keep}>Keep</button><button type="button" onClick={() => write(null)}>Cancel</button></>
          : <>
            {!deleted && !number?.only && <button type="button" disabled={busy} onClick={() => write(changed ? his : usual)}>Change</button>}
            {!deleted && <button type="button" disabled={busy} onClick={() => onChange(id, "")}>Delete</button>}
            {changed && <button type="button" disabled={busy} onClick={() => onChange(id, null)}>Put back</button>}
            {changed && <small>{deleted ? "Deleted here" : "Changed here"}</small>}
          </>}
    </div>
  </li>;
}

export default function BuiltInRules({ groups, form, busy, onChange }) {
  const [find, setFind] = useState(""), sought = useDeferredValue(find).trim().toLowerCase(), his = changesOf(form);
  const [open, setOpen] = useState(() => new Set(groups.length === 1 ? [groups[0].heading] : []));
  const shown = groups.map((group) => ({ ...group, rules: sought ? group.rules.filter((rule) => [undefined, his[rule[RULE.id]]].some((own) => asShown(rule, own).toLowerCase().includes(sought))) : group.rules })).filter((group) => group.rules.length);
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
        {wide && <ul>{rules.map((rule) => <Rule key={rule[RULE.id]} rule={rule} his={his[rule[RULE.id]]} busy={busy} onChange={change} />)}</ul>}
      </section>;
    })}
  </div>;
}
