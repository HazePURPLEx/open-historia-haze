/*! Open Historia — the Character screen's pages, by group, and opening one from elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 2 3" (HazePURPLEx, 2026-12-17): some twenty pages in one list, swiped through on a phone. Grouped, none removed.
// His companies on a page of their own, first in Business: "I'm thinking we movie business page to its own tab under
// businsses"; "maybe call it coperation so we can add more to it" (HazePURPLEx, 2026-12-17). Was half of Wealth.
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { usesPhoneForChats } from "./hudDock.js";
import { POLITICS_GROUP, POLITICS_TABS } from "./politics/model.js";
import { openPower } from "./power/openPower.js";
export const TABS = [["overview", "Overview"], ["wealth", "Wealth"], ["possessions", "Possessions"], ["properties", "Properties"], ["body", "Body & Health"], ["work", "Education & Work"], ["corporation", "Corporation"], ["ventures", "Ventures"], ["press", "Press"], ["deals", "Deals"], ["investors", "Investors"], ["decisions", "Decisions"], ["storylines", "Storylines"], ["powers", "Powers"], ["workshop", "Workshop"], ["robots", "Robots"], ["mirrors", "The Mirrors"], ["hers-warlord", "Her page"], ["hers-architect", "Her page"], ["hers-paragon", "Her page"], ["book", "The book"], ["shadow", "Shadow Ledger"], ["ledger", "Warlord's Ledger"], ["paragon", "Paragon's Ledger"], ["identities", "Identities"], ["schedule", "Schedule"], ["settings", "Settings"], ...POLITICS_TABS];
export const TAB_GROUPS = [
  ["you", "You", ["overview", "body", "work", "powers", "schedule", "storylines", "decisions", "settings"]],
  ["money", "Money", ["wealth", "possessions", "properties"]],
  ["business", "Business", ["corporation", "ventures", "workshop", "robots", "press", "deals", "investors"]],
  POLITICS_GROUP,
  ["women", "Women", ["mirrors", "hers-warlord", "hers-architect", "hers-paragon", "book"]],
  ["secrets", "Secrets", ["identities", "shadow", "ledger", "paragon"]],
];
// Each Mirror with a page of her own (sophieTab.jsx MirrorTab) has a tab by her form, named by her first name. A
// page asked for by its old name opens the Paragon's.
export const mirrorFormOf = (tab) => (String(tab).startsWith("hers-") ? String(tab).slice(5) : "");
export const groupOf = (tab) => TAB_GROUPS.find(([, , pages]) => pages.includes(tab))?.[0] || "you";

// The page asked for by a button elsewhere (the Events panel's card after a time skip), until the screen takes it.
const EVENT = "oh:character-tab";
let wanted = "";
export const takeWantedTab = () => { const tab = wanted === "hers" ? "hers-paragon" : wanted; wanted = ""; return tab; };
// The Politics pages have moved to the Power screen, in a game played as one person: each by its old name opens where it went.
const TO_POWER = Object.freeze({ politics: "standing", career: "standing", network: "standing", parties: "politicians", elections: "votes", parliament: "votes", legislation: "votes", government: "country", country: "country", wars: "wars" });
export const powerTabOf = (tab, world) => (usesPhoneForChats(world) && Object.hasOwn(TO_POWER, tab) ? TO_POWER[tab] : "");
export const openCharacterTab = (tab) => {
  const onPower = powerTabOf(tab, getRuntimeValue("world"));
  if (onPower) { openPower({ tab: onPower }); return; }
  wanted = tab === "hers" || TABS.some(([key]) => key === tab) ? tab : "";
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "character" } }));
  window.dispatchEvent(new Event(EVENT));
};
export const onWantedTab = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
