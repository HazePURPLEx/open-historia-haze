/*! Open Historia — what his figure wears in his picture, from what he has on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The still picture of him on his Things page (GameUI/figurePicture.js; the inventory's plan, 2026-12-25) is drawn by the scene maker's own man. What a
// thing looks like is never read from its name: it is on the thing, set by us for the Shop and the starting things, and by him with one press for
// anything else:
//   item  { …, looks: { piece: one of the maker's own for that place ("jumper"), colour: one of its colours ("grey") } }
// One that says nothing is a plain one of its place. A bag, a holster and a ring aren't drawn: the maker has none. Pure.
import { COLOURS, WARDROBE } from "../SceneMaker/js/people/names.js";
import { figureOf } from "./figureMatch.js";

const HIS = WARDROBE.him;
// By place: where the maker wears it, and the plain one (where there is one). The neck has two of the maker's places.
const PLACE = Object.freeze({
  head: { at: ["hat"], plain: "cap" }, eyes: { at: ["glasses"], plain: "round" }, ears: { at: ["earrings"], plain: "studs" }, neck: { at: ["necklace", "scarf"], plain: "chain" },
  under: { at: ["under"], plain: "trunks" }, top: { at: ["top"], plain: "tee" }, coat: { at: ["over"], plain: "coat" }, "left-wrist": { at: ["watch"], plain: "leather" }, "right-wrist": { at: ["watch"], plain: "leather" },
  waist: { at: ["belt"], plain: "leather" }, legs: { at: ["bottom"], plain: "trousers" }, feet: { at: ["shoes"], plain: "trainers" }, fingers: { at: ["gloves"] }, suit: { at: ["over"], plain: "jacket" },
});
const PLAIN_COLOUR = { top: "grey", bottom: "charcoal", over: "charcoal", shoes: "black" };
const NO_COLOUR = new Set(["glasses", "earrings", "necklace"]);
// What a thing for a place can look like: [{ key, label, at }]. A suit is a jacket and trousers of one colour, and nothing to pick but that.
export const piecesFor = (place) => (place === "suit" ? [] : (PLACE[place]?.at || []).flatMap((at) => HIS[at].filter((one) => one.key !== "none").map(({ key, label }) => ({ key, label, at }))));
export const looksShown = (place) => Boolean(PLACE[place]);
const pieceAt = (place, looks) => { const all = piecesFor(place); return all.find((one) => one.key === looks?.piece) || all.find((one) => one.key === PLACE[place]?.plain) || null; };
export const hasColour = (place, looks) => place === "suit" || (Boolean(pieceAt(place, looks)) && !NO_COLOUR.has(pieceAt(place, looks).at));
export { COLOURS };

// How he looks: as he has made himself in the scene maker, else by Body and looks. `kept`: { shape, look } of his own there, or null.
// What he has on goes over it, all of it, and nothing he hasn't.
// (There is no picture of him at all where his age isn't known to be 18 or over: lookAlone.js canEditOwnLook, asked by the page.)
export const figureDressed = (character, { kept = null } = {}) => {
  const { shape, look } = kept || figureOf(character), wear = Object.fromEntries(Object.keys(HIS).filter((slot) => slot !== "hair").map((slot) => [slot, "none"])), colours = {};
  const put = (at, piece, colour) => { wear[at] = piece; const tint = COLOURS.some((one) => one.key === colour) ? colour : PLAIN_COLOUR[at]; if (tint && !NO_COLOUR.has(at)) colours[at] = tint; };
  wear.under = "trunks";
  // (A suit first, so that a coat goes over it.)
  const placeOf = (item) => (item.place && item.place !== "on" ? item.place : item.slot), worn = (character?.possessions || []).filter((item) => item.wearing);
  for (const item of [...worn].sort((a, b) => (placeOf(b) === "suit") - (placeOf(a) === "suit"))) {
    const place = placeOf(item), colour = item.looks?.colour;
    if (place === "suit") { put("over", "jacket", colour); put("bottom", "trousers", colour || "charcoal"); if (wear.top === "none") put("top", "dressshirt", "white"); continue; }
    const one = pieceAt(place, item.looks); if (one) put(one.at, one.key, colour);
  }
  const { extras: _extras, pieces: _pieces, show: _show, ...rest } = look || {};
  return { shape: shape || {}, look: { ...rest, ...(look?.extras ? { extras: look.extras } : {}), wear, colours: { ...(look?.colours || {}), ...colours } } };
};
// The same in the scene maker and in every scene: { wear, colours, mark }, laid over the clothes he was made in there, or null where his sheet says he has nothing
// on. A top, trousers or shoes it doesn't speak of stay as he was made: he is never undressed by it.
export const wornInScenes = (character) => {
  if (!(character?.possessions || []).some((item) => item.wearing)) return null; const { wear, colours } = figureDressed(character, { kept: { shape: {}, look: {} } }).look, on = { ...wear };
  for (const at of ["under", "top", "bottom", "shoes"]) if (on[at] === "none" || at === "under") delete on[at]; return { wear: on, colours, mark: pictureKey({ on, colours }) };
};
// (A mark of all of it, in short: another for anything that is different.)
export function pictureKey(figure) { let h = 5381; for (const c of JSON.stringify(figure)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return `1.${h.toString(36)}.${JSON.stringify(figure).length}`; }
