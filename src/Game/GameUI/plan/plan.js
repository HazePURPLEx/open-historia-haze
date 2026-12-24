/*! Open Historia — opening Plan, on one of its pages © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The week, the Actions for the next skip, what he has promised and what is coming (docs/integration/one-look/plan.md). What asks for a page
// waits until the screen takes it, as Power's does (power/openPower.js). A plan with somebody, asked for from their page, comes by
// personOpen.js.
export const PLAN_TABS = Object.freeze([["week", "This week"], ["actions", "Actions"], ["promised", "Promised"], ["coming", "Coming up"], ["days", "Your days"]]);
const EVENT = "oh:plan-page";
let wanted = "";
export const takeWantedPlan = () => { const tab = wanted; wanted = ""; return tab; };
export const openPlan = (tab = "") => {
  wanted = PLAN_TABS.some(([key]) => key === tab) ? tab : "";
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "plan" } }));
  window.dispatchEvent(new Event(EVENT));
};
export const onWantedPlan = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
// The people a plan names, as he wrote them: "Priya Nair and Tom Ashby". (sceneOpen.js reads them the same.)
export const peopleOfPlan = (plan) => String(plan?.with || "").split(/\s*(?:,|&|\band\b)\s*/i).map((name) => name.trim()).filter(Boolean);
