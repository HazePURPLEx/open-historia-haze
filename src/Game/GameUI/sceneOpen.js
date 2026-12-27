/*! Open Historia — asking for a scene © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Start the night" on a plan and "Start a scene" on someone's page. The Advisor panel plays scenes, and is loaded only
// when first opened, so these did nothing until then (the review, 2026-12-16). main.jsx loads it when one is asked for,
// and the request waits until the panel takes it, as the phone's do (phoneOpen.js).
// { with: [names], place, start: at once where nothing is missing, plan: the plan's id, form: which of his lives he is }
export const SCENE_ASKED = "oh:scene-asked";
let waiting = null;
export const askForScene = (request = {}) => {
  waiting = { with: Array.isArray(request.with) ? request.with.filter(Boolean) : [], place: String(request.place || ""), start: request.start === true, plan: String(request.plan || ""), ...(request.form ? { form: String(request.form) } : {}) };
  window.dispatchEvent(new CustomEvent(SCENE_ASKED));
};
export const takeSceneRequest = () => { const request = waiting; waiting = null; return request; };
// Which night he has had played out to its end (runtime/restOfNight.js), by the scene's id, "" for none: told by the scene screen as he presses it, so that the
// ending (sceneEnding.jsx) counts what the game counts.
let playedOut = "";
export const endedBy = (id, rest) => { playedOut = rest ? String(id || "") : ""; };
export const wasPlayedOut = (id) => Boolean(id) && playedOut === String(id);
