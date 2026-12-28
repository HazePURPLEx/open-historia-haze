/*! Open Historia — "Stop the Earth" and the skips of space, pressed on any screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Timeline runs every turn (GameUI/time.jsx): it shows how far one is, and holds what it wrote. The Space screen presses the same presses, so it asks
// here: { what: "stop" | "skip" | "home" | "here" | "back", step }, or { what: "fly", place, to } for a trip in a ship he flies himself (`to`: a place of his there). The answer is "" once it is done, or why it couldn't be.
let runs = null;
export const runSpaceTime = (run) => { runs = run; return () => { if (runs === run) runs = null; }; };
export const pressSpaceTime = async (press) => (runs ? runs(press) : "The Timeline isn't open yet.");
