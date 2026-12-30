/*! Open Historia — lets the game go on for a moment © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A city is some seconds of work. Between its steps the page gets to draw and to listen, so that nothing stands still while it is built.
export const breath = () => new Promise((go) => { setTimeout(go); });
/** Goes through a generator's steps, with a breath after each; gives what it returns. */
export const inSteps = async (steps) => { let now = steps.next(); while (!now.done) { await breath(); now = steps.next(); } return now.value; };
