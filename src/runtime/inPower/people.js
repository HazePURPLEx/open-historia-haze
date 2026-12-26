/*! Open Historia — people in power: how one is written down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (What each field is: index.js.) A real person has only what was public on 1 January 2016, and nothing to press but what anyone
// may ask of a politician. An invented one has all of it.
const OPEN = [{ say: "Ask for a meeting", needs: "" }, { say: "Offer to help their campaign", needs: "" }];
const NO_VOTES = [{ say: "Ask for a meeting", needs: "" }, { say: "Send a gift with your name on it", needs: "" }];
// Which of the real ones are women: the scene maker draws a portrait of each (page/portrait.js) and has to know.
export const WOMEN = Object.freeze(["us-clinton", "us-warren", "gb-may", "gb-sturgeon", "fr-lepen", "fr-hidalgo", "de-merkel", "de-vdleyen", "de-petry", "de-wagenknecht", "ru-nabiullina", "ru-matviyenko"]);
export const real = (id, name, role, party, province, weight, wants, stuck, { leans = {}, votes = true } = {}) => ({ id, name, real: true, role, party, province, weight, wants, stuck, opening: "Hasn't heard of you.", doings: [], asks: votes ? OPEN : NO_VOTES, leans });
// `asks`: [what he can ask, and what it needs of them]: "" , "owes" or "his".
export const made = (id, name, role, party, province, weight, { wants, stuck, opening, doings, asks, secret, leans = {} }) => ({ id, name, real: false, role, party, province, weight, wants, stuck, opening, doings, asks: asks.map(([say, needs = ""]) => ({ say, needs })), secret, leans });
