/*! Open Historia — "Do anything. Type it here": the writing box of the one main screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he writes is queued as an Action of his exactly as it stands, as on his Actions page (actions.jsx queueWritten), or handed to the Advisor for him to send. Over it stand the pages, people and
// places whose names begin as he types (find.js): one is opened when he presses it, never by itself. Without the AI, nothing is queued here: it finds.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAiOff } from "../../../runtime/aiSwitch.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { queueWritten } from "../actions.jsx";
import { openSpace } from "../../Space/openSpace.js";
import { hasShips } from "../../Space/waiting.js";
import { Icon } from "../menu/icons.jsx";
import { OWN_PAGES, openOwnPage } from "../menu/ownPages.js";
import { useOffers } from "../menu/offers.js";
import { everybody } from "../people/model.js";
import { openPersonPage } from "../personOpen.js";
import { openPlan } from "../plan/plan.js";
import { TABS, openCharacterTab } from "../characterTabs.js";
import { named } from "./find.js";
import { useLife } from "./useLife.js";

const PANELS = [["you", "You", "you"], ["people", "People", "people"], ["business", "Business", "business"], ["power", "Power", "power"], ["science", "Science", "science"], ["plan", "Actions", "events"], ["social", "Phone", "phone"], ["history", "Events", "events"]];
const TOLD_MS = 8000;
const queuedOf = (rows) => (Array.isArray(rows) ? rows.filter((one) => (one?.status ?? "planned") === "planned").length : 0);

export function WriteBox({ onTogglePanel, activePanel, onAdvisor, advisorOpen, onToggleAdvisor, advisorWaits }) {
  const [text, setText] = useState(""), [at, setAt] = useState(-1), [here, setHere] = useState(false), [told, setTold] = useState(""), busy = useRef(false), box = useRef(null);
  const { world, date } = useLife(), off = useAiOff(), { places } = useOffers(), queued = useRuntimeState("actions", queuedOf) || 0, typed = text.trim(), looks = here && typed.length > 1;
  const everything = useMemo(() => (looks ? [
    ...PANELS.map(([panel, name, icon]) => ({ key: panel, name, icon, note: "Page", press: () => { if (activePanel !== panel) onTogglePanel(panel); } })),
    ...(hasShips(world) ? [{ key: "ships", name: "Ships", icon: "ship", note: "Page", press: () => openSpace({ place: "fleets" }) }] : []),
    ...OWN_PAGES.map((one) => ({ key: one.key, name: one.name, icon: one.icon, note: "Page", press: () => openOwnPage(one) })),
    ...TABS.map(([tab, name]) => ({ key: `tab:${tab}`, name, icon: "you", note: "Page", press: () => openCharacterTab(tab) })),
    ...everybody(world, date).filter((one) => !one.gone).map((one) => ({ key: `who:${one.name}`, name: one.name, icon: "people", note: one.tie || "Person", own: true, press: () => openPersonPage(one.name) })),
  ] : []), [looks, world, date, activePanel, onTogglePanel]);
  const found = useMemo(() => { if (!looks) return []; const once = new Set(), all = [...named(everything, typed, 4), ...(places?.(typed) || []).slice(0, 4).map((one) => ({ ...one, icon: "compass", own: true }))]; return all.filter((one) => { const key = `${one.name}|${one.note}`; if (once.has(key)) return false; once.add(key); return true; }).slice(0, 7); }, [looks, everything, places, typed]);
  useEffect(() => { if (!told) return undefined; const later = setTimeout(() => setTold(""), TOLD_MS); return () => clearTimeout(later); }, [told]);
  const clear = () => { setText(""); setAt(-1); }, open = (one) => { clear(); setTold(""); box.current?.blur(); setHere(false); one.press(); };
  const run = async () => {
    if (at >= 0 && found[at]) { open(found[at]); return; }
    if (!typed || busy.current) return;
    if (off) { if (found[0]) open(found[0]); else setTold("Nothing by that name."); return; }
    busy.current = true;
    try { await queueWritten(typed); clear(); setTold("Added to your actions. It happens when you skip ahead."); } catch { setTold("It couldn't be saved. Try again."); } finally { busy.current = false; }
  };
  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); void run(); }
    else if (found.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) { event.preventDefault(); const step = event.key === "ArrowDown" ? 1 : -1; setAt((was) => Math.max(-1, Math.min(found.length - 1, was + step))); }
    else if (event.key === "Escape") { event.stopPropagation(); if (text) clear(); else event.currentTarget.blur(); }
  };
  return <form className="oh-main-write oh-along" aria-label="Do anything" onSubmit={(event) => { event.preventDefault(); void run(); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setHere(false); setAt(-1); } }}>
    {found.length > 0 && <ul className="oh-main-box" role="listbox" id="oh-main-found" aria-label="Found">{found.map((one, n) => <li key={`${one.key || one.name}:${n}`} role="option" aria-selected={at === n}><button type="button" tabIndex={-1} onMouseDown={(event) => event.preventDefault()} onClick={() => open(one)}><Icon name={one.icon} /><span data-no-translate={one.own ? "" : undefined}>{one.name}</span><small>{one.note}</small></button></li>)}</ul>}
    {told && !found.length && <p className="oh-main-box" role="status"><span>{told}</span>{queued > 0 && !off && <button type="button" onClick={() => { setTold(""); openPlan("actions"); }}>Your actions</button>}<button type="button" aria-label="Close" onClick={() => setTold("")}>✕</button></p>}
    <div><Icon name={off ? "search" : "pen"} />
      <input ref={box} value={text} placeholder={off ? "Find a place, a person or a page" : "Do anything. Type it here"} aria-label={off ? "Find a place, a person or a page" : "Do anything"} role="combobox" aria-expanded={found.length > 0} aria-controls="oh-main-found" autoComplete="off" spellCheck={!off} onFocus={() => setHere(true)} onChange={(event) => { setText(event.target.value); setAt(-1); setTold(""); setHere(true); }} onKeyDown={onKeyDown} />
      {queued > 0 && <button type="button" className="oh-main-queued" title="Your actions" aria-label={`Your actions, ${queued} waiting`} onClick={() => openPlan("actions")}><Icon name="events" /><i data-no-translate="">{queued > 9 ? "9+" : queued}</i></button>}
      <button type="button" className="oh-main-advisor" aria-pressed={advisorOpen} aria-label={advisorWaits ? "Advisor, 1 new" : "Advisor"} onClick={() => { if (typed) { onAdvisor(typed); clear(); } else onToggleAdvisor(); }}><Icon name="spark" /><span>{typed ? "Ask the Advisor" : "Advisor"}</span>{advisorWaits && <i data-no-translate="" aria-hidden="true">1</i>}</button>
      <button type="submit" className="oh-main-do" disabled={!typed}>{off ? "Open" : "Do it"}</button>
    </div>
  </form>;
}
