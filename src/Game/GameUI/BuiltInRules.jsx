/*! Open Historia — the rules built into the game, on the Rules & AI page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything the game itself tells the AI, in the section of the Guidance column it belongs to, to read, change or delete for this scenario
// ("you can't put secret rules in my game … that includes every rule", HazePURPLEx, 2026-12-27). What is kept, and how: runtime/rules/builtIn.js.
// Who may change a rule, and the admin's padlocks: runtime/rules/locks.js.
import React, { useDeferredValue, useEffect, useState, useSyncExternalStore } from "react";
import { RULE, changesOf, loadCatalog, ownChangesOf, withRule } from "../../runtime/rules/builtIn.js";
import { COLONY_PEOPLE, FAMILY, FIGURES, LEGEND_NUMBERS, LINKS, MOSTS, NUMBERS, PEOPLE_ALOFT, PLOT_NUMBERS, RELIGION, SPACE_BATTLES, SPACE_CLIMB, SPACE_EXOTIC, SPACE_GOODS, SPACE_JOBS, SPACE_OTHERS, SPACE_POWERS, SPACE_WAY, SHIP_CREW, STAND_NUMBERS, STATION_NUMBERS, STEP_IN } from "../../runtime/rules/numbers.js";
import { alwaysBlock, globalRules, globalTurn, lockOf, lockedRulesOf, onGlobalRules, withLock, withToWrite } from "../../runtime/rules/locks.js";
import { CHECKS, CHECKS_HEADING } from "../../runtime/rules/checks.js";
import { adminOpen, draftRule } from "../../runtime/rules/adminSide.js";
import { uiString } from "../../runtime/translator.js";
import RuleRow, { Padlock } from "./RuleRow.jsx";

// What the game needs to be able to read an answer at all.
const ANSWER_FORM = "How the AI lays out its answers";
export const useBuiltInRules = () => {
  const [catalog, setCatalog] = useState(null);
  useEffect(() => { let here = true; loadCatalog().then((loaded) => here && setCatalog(loaded), () => {}); return () => { here = false; }; }, []);
  return catalog;
};
// Those that always hold, read from the code as it is told now, whoever changes the words there (locks.js, bedroom.js), under the heading of the rest of their file.
const ALWAYS_UNDER = ["intimacyRules", "Your body, voices and moves"];
const alwaysRows = (now) => alwaysBlock(now).split("\n").map((line, i) => [`always-${i}`, -1, line, 1]);
const asRule = (one) => [one.id, -1, one.text, 0, one];
// The rules of one section, under their headings.
export const rulesOfSection = (catalog, section) => {
  const at = new Map((catalog?.headings || []).flatMap(([key, heading], i) => (key === section ? [[i, { heading, rules: [], always: key === ALWAYS_UNDER[0] && heading === ALWAYS_UNDER[1] }]] : [])));
  for (const rule of catalog?.rules || []) at.get(rule[RULE.heading])?.rules.push(rule);
  const groups = [...at.values()].filter((group) => group.rules.length);
  if (section === ALWAYS_UNDER[0] && catalog) groups.push({ heading: CHECKS_HEADING, rules: CHECKS.map((text, i) => [`check-${i}`, -1, text, 1]) });
  return section === "simulationRules" && catalog ? [{ heading: "Numbers the game keeps to", rules: NUMBERS.map(asRule) }, { heading: "Buying and building on plots", rules: PLOT_NUMBERS.map(asRule) }, { heading: "Religion", rules: RELIGION.map(asRule) }, { heading: "Your family", rules: FAMILY.map(asRule) }, { heading: "Your people in space", rules: PEOPLE_ALOFT.map(asRule) }, { heading: "Your legend in space", rules: LEGEND_NUMBERS.map(asRule) }, { heading: "Somebody who wants your job in space", rules: STAND_NUMBERS.map(asRule) }, { heading: "The crew of your ship", rules: SHIP_CREW.map(asRule) }, { heading: "Rare goods in space", rules: SPACE_GOODS.map(asRule) }, { heading: "Exotic worlds in space", rules: SPACE_EXOTIC.map(asRule) }, { heading: "The climb to the stars", rules: SPACE_CLIMB.map(asRule) }, { heading: "What you do in one part and what it does in another", rules: LINKS.map(asRule) }, { heading: "Stepping in to a vote", rules: STEP_IN.map(asRule) }, { heading: "People in your colonies", rules: COLONY_PEOPLE.map(asRule) }, { heading: "Those who aren't of the Earth", rules: SPACE_OTHERS.map(asRule) }, { heading: "Jobs and bounties in space", rules: SPACE_JOBS.map(asRule) }, { heading: "Fate powers in space", rules: SPACE_POWERS.map(asRule) }, { heading: "Battles in space", rules: SPACE_BATTLES.map(asRule) }, { heading: "Flying between the planets", rules: SPACE_WAY.map(asRule) }, { heading: "Space stations", rules: STATION_NUMBERS.map(asRule) }, { heading: "How far projects, peace and war can go", rules: FIGURES.map(asRule) }, { heading: "The most of each thing you can have", rules: MOSTS.map(asRule) }, ...groups] : groups;
};


export const usualWords = (rule) => (rule[4] ? String(rule[4].usual) : rule[RULE.text]);

export default function BuiltInRules({ groups, form, busy, onChange, admin = null, onError }) {
  const [find, setFind] = useState(""), sought = useDeferredValue(find).trim().toLowerCase(), asAdmin = adminOpen(admin), draft = asAdmin ? admin.admin.draft : null;
  useSyncExternalStore(onGlobalRules, globalTurn, globalTurn);
  // (The admin sees what the global rules will be once they are sent, a player what they are.)
  const his = asAdmin ? { ...ownChangesOf(form), ...lockedRulesOf(form), ...draft.rules } : changesOf(form);
  const [open, setOpen] = useState(() => new Set(groups.length === 1 ? [groups[0].heading] : []));
  // (Those that always hold: in the words the AI is told now, the admin's once they are sent. 2: a skip's line, which goes out with the two the admin writes behind it.)
  const sent = useSyncExternalStore(onGlobalRules, globalRules, globalRules), told = groups.map((group) => ({ ...group, rules: [...(group.always ? alwaysRows(sent) : []), ...group.rules.map((rule) => (rule[RULE.fixed] === 2 ? rule.map((part, i) => (i === RULE.text ? withToWrite(part, sent) : part)) : rule))] }));
  const shown = told.map((group) => ({ ...group, rules: sought ? group.rules.filter((rule) => rule[RULE.text].toLowerCase().includes(sought) || his[rule[RULE.id]]?.toLowerCase().includes(sought)) : group.rules })).filter((group) => group.rules.length);
  const lockAt = (id) => (asAdmin ? (Object.hasOwn(draft.rules, id) ? "global" : Object.hasOwn(lockedRulesOf(form), id) ? "scenario" : "") : lockOf(form, id));
  const change = (rule, words) => {
    const id = rule[RULE.id], usual = usualWords(rule);
    if (lockAt(id) === "scenario") onChange("lockedRules", withLock(form, id, words ?? usual)); else onChange("builtInRules", withRule(form, id, words === usual ? null : words));
  };
  // Open, locked in this scenario, or global: it keeps the words it has now.
  const setWho = async (rule, who) => {
    const id = rule[RULE.id], usual = usualWords(rule), words = his[id] ?? usual, was = lockAt(id) || "open";
    try {
      if (who === "global") { await draftRule(id, words); return; }
      if (was === "global") await draftRule(id, null);
      if (who === "scenario") onChange("lockedRules", withLock(form, id, words));
      // (Global no more: the scenario's own words hold again.)
      else if (was === "global") { if (Object.hasOwn(lockedRulesOf(form), id)) onChange("lockedRules", withLock(form, id, null)); }
      else { if (Object.hasOwn(lockedRulesOf(form), id)) onChange("lockedRules", withLock(form, id, null)); onChange("builtInRules", withRule(form, id, words.trim() === usual ? null : words)); }
    } catch (error) { onError?.(error.message); }
  };
  const row = (rule) => {
    const id = rule[RULE.id], [, , text, fixed, number] = rule, lock = fixed ? "" : lockAt(id), words = fixed ? undefined : his[id], usual = usualWords(rule), may = !fixed && lock !== "global" && (asAdmin || !lock), changed = words !== undefined && words.trim() !== usual;
    return <RuleRow key={id} text={text} usual={usual} number={number} words={words} busy={busy} marks={[number || CHECKS.includes(text) ? "check" : "words"]} can={{ change: may, remove: may, putBack: may }}
      lead={!asAdmin && lock ? <span className="oh-rule-lock" data-global={lock === "global" || undefined}><Padlock /></span> : null} who={lock || "open"} onWho={asAdmin && !fixed ? (who) => setWho(rule, who) : null} onChange={(said) => change(rule, said)}
      notes={fixed ? <span className="oh-built-rule-fixed">Always on</span> : lock === "global" ? <small>{asAdmin ? "Change it under Global rules" : "Global rule"}</small> : lock && !asAdmin ? <small>Locked in this scenario</small> : changed ? <small>{words.trim() ? "Changed here" : "Deleted here"}</small> : null} />;
  };
  const turn = (heading) => setOpen((now) => { const next = new Set(now); if (!next.delete(heading)) next.add(heading); return next; });
  return <div className="oh-built-rules">
    <input type="search" aria-label={uiString("Find a rule")} placeholder={uiString("Find a rule")} value={find} onChange={(event) => setFind(event.target.value)} />
    {!shown.length && <p>No rule here has that in it.</p>}
    {shown.map(({ heading, rules }) => {
      const wide = Boolean(sought) || open.has(heading), changed = rules.filter((rule) => !rule[RULE.fixed] && Object.hasOwn(his, rule[RULE.id]) && his[rule[RULE.id]].trim() !== usualWords(rule)).length;
      return <section key={heading}>
        <button type="button" className="oh-built-rules-heading" aria-expanded={wide} disabled={Boolean(sought)} onClick={() => turn(heading)}><span aria-hidden="true">{wide ? "-" : "+"}</span><strong>{uiString(heading)}</strong><small><span data-no-translate>{rules.length}</span>{changed > 0 && <> &middot; <span>Changed</span> <span data-no-translate>{changed}</span></>}</small></button>
        {wide && heading === ANSWER_FORM && <p className="oh-built-rules-warning" role="note">Take care here: with a wrong change the game may not be able to read the AI's answers. "Put back" mends it.</p>}
        {wide && <ul>{rules.map(row)}</ul>}
      </section>;
    })}
  </div>;
}
