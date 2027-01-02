/*! Open Historia — Today: what waits for a word of his, over the writing box © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo, useState, useSyncExternalStore } from "react";
import { getLibraryState } from "../../../runtime/library.js";
import { useAiOff } from "../../../runtime/aiSwitch.js";
import { useActiveFeatures } from "../../../runtime/gameFeatures.js";
import { lifeCardsShown } from "../../../runtime/lifeCards/deal.js";
import { partText } from "../../../runtime/nativeEvents/cards.js";
import { dismissedCards, subscribeDismissed, withoutDismissed } from "../../../runtime/nativeEvents/host/dismissed.js";
import { nativeEventsSwitchOn } from "../../../runtime/nativeEvents/host/switch.js";
import { offeredEvent } from "../../../runtime/interactiveOffer.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { openSpace } from "../../Space/openSpace.js";
import { shortMoneyWith } from "../characterScreen.jsx";
import { openCharacterTab } from "../characterTabs.js";
import { Icon } from "../menu/icons.jsx";
import { moneyOf } from "./money.js";
import { decisionsOf, quietOf } from "./today.js";
import { startDay } from "./yours.js";
import { ASK_HEIR, useDied } from "./WhoCarriesOn.jsx";
import { useLife } from "./useLife.js";

const MOST = 3, campaign = () => { try { return String(getLibraryState()?.activeGameId ?? "").trim(); } catch { return ""; } }, putAway = () => dismissedCards(campaign()).size;

// `form`: the start form of a new game still waits with the Advisor: that first, and nothing else.
export function Today({ onTogglePanel, activePanel, advisorOpen, onToggleAdvisor, form = false }) {
  const { world, date, player } = useLife(), events = useRuntimeState("events", (value) => value), features = useActiveFeatures(), off = useAiOff(), away = useSyncExternalStore(subscribeDismissed, putAway, putAway), [all, setAll] = useState(false);
  const died = useDied({ world, date, player });
  const waits = useMemo(() => {
    const cards = world?.lifeCards && nativeEventsSwitchOn() ? withoutDismissed(lifeCardsShown(world, { player, date, ai: !off }), campaign()).map((one) => ({ ...one, title: partText(one.title) })) : [];
    return decisionsOf(world, { cards, offered: offeredEvent({ offer: world?.interactiveOffer, events: Array.isArray(events) ? events : [] }), date, died });
  }, [world, events, died, player, date, off, features, away]); // eslint-disable-line react-hooks/exhaustive-deps
  const money = useMemo(() => (waits.length ? null : moneyOf(world, { player, date })), [waits.length, world, player, date]), quiet = waits.length ? null : quietOf(world, money, date), said = shortMoneyWith(money || {});
  const go = (to) => () => { if (to.heir) window.dispatchEvent(new Event(ASK_HEIR)); else if (to.space) openSpace(to.space); else if (to.tab) openCharacterTab(to.tab); else if (to.event) window.dispatchEvent(new Event("oh:open-interactive-event")); else if (activePanel !== "history") onTogglePanel("history"); };
  if (form) return advisorOpen ? null : <div className="oh-main-today" role="group" aria-label="Today"><button type="button" className="oh-main-box oh-along" onClick={onToggleAdvisor}><Icon name="spark" /><span><b>Say who you are</b><small>Your first form waits with the Advisor</small></span></button></div>;
  if (quiet?.kind === "find") return <div className="oh-main-today" role="group" aria-label="Today"><button type="button" className="oh-main-box oh-along" onClick={() => openCharacterTab("work")}><Icon name="business" />
    <span><b>Find work</b><small>{quiet.months === null ? "See the jobs you can get this month" : quiet.months < 1 ? "Your savings are gone within a month" : quiet.months === 1 ? "Your savings last about 1 month" : `Your savings last about ${quiet.months} months`}{quiet.cost > 0 && <>, <span data-no-translate="">{said(quiet.cost)}</span> a month goes out</>}</small></span></button></div>;
  if (!waits.length) return <p className="oh-main-quiet">{quiet ? <><span data-no-translate="">{quiet.name}</span>: {quiet.starts ? <>starts <span data-no-translate="">{startDay(quiet.starts, date)}</span></> : quiet.left >= 0 ? <>about <span data-no-translate="">{said(quiet.left)}</span> left in a full month</> : <>about <span data-no-translate="">{said(-quiet.left)}</span> short in a full month</>}</> : "Nothing waits for you today"}</p>;
  const shown = all ? waits : waits.slice(0, MOST);
  return <div className="oh-main-today" role="group" aria-label="Today" data-all={all ? "" : undefined}>
    {shown.map((one) => <button type="button" className="oh-main-box oh-along" key={one.key} data-stops={one.stops ? "" : undefined} title={one.title} onClick={go(one.go)}><Icon name={one.icon} /><span><b>{one.title}</b></span></button>)}
    {waits.length > MOST && <button type="button" className="oh-main-box oh-main-more oh-along" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Fewer" : `${waits.length - MOST} more`}</button>}
  </div>;
}
