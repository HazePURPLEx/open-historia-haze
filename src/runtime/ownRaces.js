/*! Open Historia — races he has made himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A race of his own: a name, a colour and the faces he has put in it. Kept with what he makes in the Editor (server/makerStore.js, the list "races"),
// so every game of his has it: { id, name, at, what }, `what` being { colour, faces } as text. For the Editor and the game's screens alike. Pure.
export const RACE_NAME_MOST = 40, OWN_COLOUR = "#c98f4a";
const COLOUR = /^#[0-9a-f]{6}$/i;
export const raceWord = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, RACE_NAME_MOST);
export const sameRace = (a, b) => raceWord(a).toLowerCase() === raceWord(b).toLowerCase();
/** What is kept of one, made sound: { colour, faces: [keys of heads] }. */
export const soundOwnRace = (raw) => ({ colour: COLOUR.test(raw?.colour || "") ? raw.colour.toLowerCase() : OWN_COLOUR, faces: [...new Set((Array.isArray(raw?.faces) ? raw.faces : []).filter((key) => typeof key === "string" && key))] });
/** The list as the server gives it: [{ id, name, colour, faces }], by name. One that can't be read is left out. */
export const ownRacesIn = (kept) => (Array.isArray(kept) ? kept : []).flatMap((one) => { try { const name = raceWord(one.name); return name ? [{ id: one.id, name, ...soundOwnRace(JSON.parse(one.what)) }] : []; } catch { return []; } }).sort((a, b) => a.name.localeCompare(b.name));
/** Why a race can't have this name, or "". `taken`: the names there are. */
export const raceNameTaken = (name, taken) => (!raceWord(name) ? "Give the race a name first." : taken.some((one) => sameRace(one, name)) ? "There is a race of that name already." : "");
