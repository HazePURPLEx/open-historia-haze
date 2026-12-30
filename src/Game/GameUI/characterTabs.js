/*! Open Historia — his sheet's pages, which window each is on, and opening one from elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 2 3" (HazePURPLEx, 2026-12-17): some twenty pages in one list, swiped through on a phone. Grouped, none removed; and from 2026-12-24
// on two windows, You and Business, in place of the one Character screen.
// His companies on a page of their own, first in Business: "I'm thinking we movie business page to its own tab under
// businsses"; "maybe call it coperation so we can add more to it" (HazePURPLEx, 2026-12-17). Was half of Wealth.
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { usesPhoneForChats } from "./hudDock.js";
import { POLITICS_GROUP, POLITICS_TABS } from "./politics/model.js";
import { openPlan } from "./plan/plan.js";
import { openPower } from "./power/openPower.js";
import { openScience } from "./science/openScience.js";
export const TABS = [["overview", "Overview"], ["story", "Your story so far"], ["legend", "Your legend"], ["wealth", "Wealth"], ["possessions", "Possessions"], ["properties", "Properties"], ["body", "Body & Health"], ["work", "Education & Work"], ["corporation", "Corporation"], ["ventures", "Ventures"], ["market", "The market"], ["press", "Press"], ["deals", "Deals"], ["investors", "Investors"], ["powers", "Powers"], ["mirrors", "The Mirrors"], ["hers-warlord", "Her page"], ["hers-architect", "Her page"], ["hers-paragon", "Her page"], ["book", "The book"], ["ledger", "Warlord"], ["shadow", "Architect"], ["paragon", "Paragon"], ["years", "Years to come"], ["identities", "Identities"], ["settings", "Settings"], ...POLITICS_TABS];
// The windows those pages are on (docs/integration/one-look/plan.md: "You" and "Business" on the bar, each on the one window), as { "<window>": [its
// name, [[page, name, [the pages of the sheet on it, the first first]]]] }. A page of more than one has them along its top.
export const WINDOWS = Object.freeze({
  you: ["You", [
    ["overview", "Overview", ["overview"]], ["story", "Your story so far", ["story"]], ["legend", "Your legend", ["legend"]], ["body", "Body and looks", ["body"]], ["powers", "Powers", ["powers"]], ["properties", "Properties", ["properties"]], ["things", "Equipment", ["possessions"]], ["work", "Work and study", ["work"]],
    ["identities", "Who you are", ["identities"]], ["mirrors", "The Mirrors", ["mirrors", "hers-warlord", "hers-architect", "hers-paragon"]], ["ledgers", "Your three lives", ["ledger", "shadow", "paragon", "years", "book"]],
    POLITICS_GROUP, ["settings", "Settings", ["settings"]],
  ]],
  business: ["Business", [
    ["companies", "Your companies", ["corporation", "ventures"]], ["market", "The market", ["market"]], ["money", "Money", ["wealth"]], ["deals", "Deals", ["deals", "investors"]], ["press", "Press", ["press"]],
  ]],
});
// Where a page of the sheet is: { screen, page, tabs }, the You window's first for one that is nowhere.
export const placeOfTab = (tab) => {
  for (const [screen, [, pages]] of Object.entries(WINDOWS)) for (const [page, , tabs] of pages) if (tabs.includes(tab)) return { screen, page, tabs };
  return { screen: "you", page: "overview", tabs: ["overview"] };
};
// Where a link to a page of the sheet leads, by any name it has had (window/trail.js): with a Back, as openCharacterTab has none.
export const spotOfTab = (tab) => (Object.hasOwn(TO_PLAN, tab) ? { screen: "plan", tab: TO_PLAN[tab] } : TO_SCIENCE.includes(tab) ? { screen: "science", tab } : { screen: placeOfTab(tab).screen, tab });
// Each Mirror with a page of her own (sophieTab.jsx MirrorTab) has a tab by her form, named by her first name. A
// page asked for by its old name opens the Paragon's.
export const mirrorFormOf = (tab) => (String(tab).startsWith("hers-") ? String(tab).slice(5) : "");

// The page asked for by a button elsewhere (the Events panel's card after a time skip), until the screen takes it.
const EVENT = "oh:character-tab";
let wanted = null;
// { tab, one }, or null. (`screen`: the window that asks; what is on the other one waits for it.)
export const takeWantedTab = (screen = "") => { if (!wanted || (screen && placeOfTab(wanted.tab).screen !== screen)) return null; const taken = wanted; wanted = null; return taken; };
// The Politics pages have moved to the Power screen, in a game played as one person: each by its old name opens where it went.
const TO_POWER = Object.freeze({ politics: "standing", career: "standing", network: "standing", parties: "politicians", elections: "votes", parliament: "votes", legislation: "votes", government: "country", country: "country", wars: "wars" });
export const powerTabOf = (tab, world) => (usesPhoneForChats(world) && Object.hasOwn(TO_POWER, tab) ? TO_POWER[tab] : "");
// And his days, his storylines and what he has settled, to Plan.
const TO_PLAN = Object.freeze({ schedule: "days", storylines: "promised", decisions: "promised" });
// And his workshop and his robots, to Science.
const TO_SCIENCE = Object.freeze(["workshop", "robots"]);
// `one`: a company of the Business window by its key (business/model.js), for its own page.
export const openCharacterTab = (tab, one = "") => {
  const onPower = powerTabOf(tab, getRuntimeValue("world"));
  if (onPower) { openPower({ tab: onPower }); return; }
  if (Object.hasOwn(TO_PLAN, tab)) { openPlan(TO_PLAN[tab]); return; }
  if (TO_SCIENCE.includes(tab)) { openScience(tab); return; }
  wanted = { tab: tab === "hers" ? "hers-paragon" : TABS.some(([key]) => key === tab) ? tab : "overview", one };
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: placeOfTab(wanted.tab).screen } }));
  window.dispatchEvent(new Event(EVENT));
};
export const onWantedTab = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
