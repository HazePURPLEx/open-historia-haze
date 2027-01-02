/*! Open Historia — asking for an evening with somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A date, "Take her out", "Spend the evening" on somebody's page: an ordinary evening (Evening.jsx). main.jsx loads the screen when one is asked for, and the
// request waits until it is taken, as a scene's does (sceneOpen.js).
// { with: a name, along: [names] who come home with the two of them (a date with more than one), at: "pub" | "bar" | "home" | "work" | "gym" | "shop" | "street", or nothing for where it would begin, place: the town or the place of it, plan: the date's id, form: which of his lives he is, there: they are where he is, drawn: "her" where the button itself says so }
export const EVENING_ASKED = "oh:evening-asked";
let waiting = null;
export const askForEvening = (request = {}) => {
  waiting = { with: String(request.with || ""), along: Array.isArray(request.along) ? request.along.filter(Boolean) : [], at: String(request.at || ""), place: String(request.place || ""), plan: String(request.plan || ""), form: String(request.form || ""), there: request.there === true, drawn: request.drawn === "her" ? "her" : "" };
  window.dispatchEvent(new CustomEvent(EVENING_ASKED));
};
export const takeEvening = () => { const request = waiting; waiting = null; return request?.with ? request : null; };
