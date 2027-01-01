/*! Open Historia — Settings, asked for from anywhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// main.jsx opens them, over whatever is on the screen.
const EVENT = "oh:ask-settings";
export const askSettings = () => { window.dispatchEvent(new Event(EVENT)); };
export const onAskSettings = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
