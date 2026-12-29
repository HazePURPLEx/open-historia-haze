/*! Open Historia — the scene maker's figure of him, made to match You, Body and looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "2) Yes but for just the player he can edit it himself" (HazePURPLEx, 2026-12-25). For him alone and only by the button
// (GameUI/you/BodyAndLooks.jsx). It sets what he has set on the page; every other slider, his clothes and their colours stay as he has them.
import { familyOf } from "../SceneMaker/js/people/anybody.js";
import { chosenOn, familiesLike, newcomer } from "../SceneMaker/js/people/newcomer.js";
import { DEFAULT_LOOK, SHAPES } from "../SceneMaker/js/people/names.js";
import { ageNow } from "./ages.js";
import { appearanceOf, CHOICES } from "./appearance.js";
import { wornInScenes } from "./figureClothes.js";
import { BUILD_SHAPES } from "./firstLook.js";
import { madeLists } from "./makerKeep.js";
import { agesIn, hereNow } from "./sceneMoves.js";

const TALL = SHAPES.find((one) => one.key === "height" && one.who === "him");
export const FIGURE_HEIGHT = Object.freeze({ min: TALL.min, max: TALL.max });
// (The maker's own sliders, -1 to 1; abs and the beard from 0.)
const ABS = { soft: 0, some: 0.3, defined: 0.65, very: 1 };
const BEARD = { none: 0, stubble: 0.45, short: 0.62, full: 1 };
const known = (field, value) => CHOICES[field].some((one) => one.key === value);

// { shape, look } with what he has set on it. A word of the story's own that the maker has no such thing for is passed over.
export const figureOf = (character, { shape = {}, look = {} } = {}) => {
  const a = appearanceOf(character), nextShape = { ...shape }, nextLook = { ...DEFAULT_LOOK.him, ...look };
  if (a.height) nextShape.height = Math.min(TALL.max, Math.max(TALL.min, a.height));
  Object.assign(nextShape, BUILD_SHAPES.him[a.build] || {});
  if (a.defined in ABS) nextShape.abs = ABS[a.defined];
  for (const field of ["eyes", "hair", "hairColour", "skin"]) if (a[field] && known(field, a[field])) nextLook[field] = a[field];
  // (With one of his whole heads on, his eyes, skin and beard are the head's, so what he chose goes there too.)
  return { shape: nextShape, look: chosenOn(nextLook, { eyes: known("eyes", a.eyes) ? a.eyes : "", skin: known("skin", a.skin) ? a.skin : "", beard: BEARD[a.beard] ?? null }) };
};
// Him as he begins where he has made nobody of himself: as Body and looks says, and the rest as his name gives it. The same man in the editor and in a scene.
// He begins with one of the whole heads, as everybody does: of a family that has the skin, eyes and hair he chose, where he chose any.
export const himAsSaid = (character, name, date = "") => { const { skin = "", eyes = "", hairColour = "" } = appearanceOf(character), among = skin || eyes || hairColour ? familiesLike({ skin, eyes, hairColour }) : [], family = among.length ? familyOf("him", name, { among }) : ""; return figureOf(character, newcomer("him", name, { age: ageNow(character, date), family })); };
// agesIn (sceneMoves.js) with him in it: `him()`, his look where he has made none, and `on`, what he has on (figureClothes.js): the clothes on his Things
// page are the ones he is seen in everywhere ("They'd become one", yes, HazePURPLEx, 2026-12-27).
export const looksHere = (world, you, date) => Object.assign(agesIn(world, date), { on: you && world?.character ? wornInScenes(world.character) : null, him: () => (you && world?.character ? himAsSaid(world.character, you, date) : null) });
// What the maker is asked to keep: { id, value }. His card there, by his name in this game, or a new one. The small picture on it and his
// face (page/folk.js) are of the old figure, so they go, unless the picture is a photo of his own.
export const matchedFigure = (character, { made = [], you = "", at = 0, date = "" } = {}) => {
  // (Where he has made nobody of himself yet, what the page doesn't say stays as he is seen now.)
  const now = hereNow({ made, you, lives: () => null, ageOf: Object.assign(() => null, { him: () => himAsSaid(character, you, date) }) }).him; if (!now) return null;
  const card = made.find((one) => one.id === now.id); let was = {}; try { was = typeof card?.what === "string" ? JSON.parse(card.what) : card?.what || {}; } catch { /* a new one */ }
  const what = { ...was, who: "him", name: now.name, npc: now.npc, ...figureOf(character, now), face: undefined };
  return { id: now.id || `p${at.toString(36)}`, value: { name: now.name, at, picture: was.own ? card.picture || "" : "", what: JSON.stringify(what) } };
};
// Pressed. Throws where the maker can't be reached: nothing is changed then.
export const matchMyFigure = async (character, you, date = "") => {
  await madeLists.load("people");
  const one = matchedFigure(character, { made: madeLists.now("people") || [], you, at: Date.now(), date });
  if (one) await madeLists.keep("people", one.id, one.value);
};
