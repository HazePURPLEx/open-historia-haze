/*! Open Historia — people in power: how one is written down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (What each field is: index.js.) A real person and an invented one have the same page: "make sure all people are considered the same" (HazePURPLEx,
// 2026-12-27). What is written of a real one is their public work and nothing else: who they are and what they were after on 1 January 2016, days at work
// that say nothing against them (doings.js `office`), and no secret.
// What there is to ask of somebody by their office: before they owe him anything, once they do, and once they are his.
export const OPEN = Object.freeze([{ say: "Ask for a meeting", needs: "" }, { say: "Offer to help their campaign", needs: "" }, { say: "Put in a word for me with your side", needs: "owes" }, { say: "Speak up for something I want", needs: "owes" }, { say: "Vote the way I say", needs: "his" }]);
export const NO_VOTES = Object.freeze([{ say: "Ask for a meeting", needs: "" }, { say: "Send a gift with your name on it", needs: "" }, { say: "Put in a word for me at the top", needs: "owes" }, { say: "Move what I asked for up the pile", needs: "owes" }, { say: "Decide it the way I say", needs: "his" }]);
// Which of the real ones are women: the scene maker draws a portrait of each (page/portrait.js) and has to know.
export const WOMEN = Object.freeze(["us-clinton", "us-warren", "gb-may", "gb-sturgeon", "fr-lepen", "fr-hidalgo", "de-merkel", "de-vdleyen", "de-petry", "de-wagenknecht", "ru-nabiullina", "ru-matviyenko"]);
export const real = (id, name, role, party, province, weight, wants, stuck, { leans = {}, votes = true } = {}) => ({ id, name, real: true, role, party, province, weight, wants, stuck, opening: "Hasn't heard of you.", doings: [], asks: votes ? OPEN : NO_VOTES, leans });
// `asks`: [what he can ask, and what it needs of them]: "" , "owes" or "his".
export const made = (id, name, role, party, province, weight, { wants, stuck, opening, doings, asks, secret, leans = {} }) => ({ id, name, real: false, role, party, province, weight, wants, stuck, opening, doings, asks: asks.map(([say, needs = ""]) => ({ say, needs })), secret, leans });
