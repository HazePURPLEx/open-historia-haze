/*! Open Historia — opening a panel on one person © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Someone has one page, on the People screen (people/PeopleScreen.jsx). Anything else that names them opens it there, and the page opens
// what is kept elsewhere: their texts on his phone, a plan with them in his week. Each request waits until the panel takes it, as
// the phone's do (phoneOpen.js), so the press that first mounts the panel is not lost.

import { goTo } from "./window/trail.js";

const waiting = { people: null, plan: null };
const listeners = { people: new Set(), plan: new Set() };

const ask = (panel, request) => {
  waiting[panel] = request;
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel } }));
  for (const listener of [...listeners[panel]]) listener();
};
// What a panel was asked to open on, once: null when nothing is waiting.
export const takePersonRequest = (panel) => {
  const request = waiting[panel];
  waiting[panel] = null;
  return request;
};
export const onPersonRequest = (panel, listener) => {
  listeners[panel].add(listener);
  return () => { listeners[panel].delete(listener); };
};

const clean = (value) => String(value ?? "").trim();
// A panel's own ear for them, for its effect: takes what was waiting, and what comes while it is open.
export const followPersonRequests = (panel, open) => {
  const take = () => { const request = takePersonRequest(panel); if (request) open(request); };
  take();
  return onPersonRequest(panel, take);
};

// The People screen: one of its pages (people/model.js TABS), or somebody's own, by their name or, of one he hasn't met, by `who`
// (people/strangers.js).
export const openPeople = ({ tab = "", name = "", who = "" } = {}) => ask("people", { tab: clean(tab), name: clean(name), who: clean(who) });
export const openPersonPage = (name) => { if (clean(name)) openPeople({ name }); };
// His week on Plan, waiting for him to pick when he sees them: { what, kind, with }. (By the trail, so that Back is their page again.)
export const openPlanWith = (plan) => { if (!clean(plan?.with)) return; goTo({ screen: "plan", tab: "week" }); ask("plan", { plan: { what: clean(plan.what), kind: clean(plan.kind) || "social", with: clean(plan.with) } }); };
// Their conversation on his phone (phone.jsx listens, and opens the phone on it), with what is already written for him
// to send, and the Advisor's draft it came from. `call`: ringing them instead.
export const openTextsWith = (person) => {
  if (clean(person?.name)) window.dispatchEvent(new CustomEvent("oh:text-person", { detail: { author: clean(person.name), role: clean(person.role), draft: String(person.draft ?? ""), fromDraft: clean(person.fromDraft), ...(person.call ? { call: true } : {}) } }));
};
