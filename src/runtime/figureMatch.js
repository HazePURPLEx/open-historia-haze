/*! Open Historia — the scene maker's figure of him, made to match You, Body and looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "2) Yes but for just the player he can edit it himself" (HazePURPLEx, 2026-12-25). For him alone and only by the button
// (GameUI/you/BodyAndLooks.jsx). It sets what he has set on the page; every other slider, his clothes and their colours stay as he has them.
import { DEFAULT_LOOK, SHAPES } from "../SceneMaker/js/people/names.js";
import { appearanceOf, CHOICES } from "./appearance.js";
import { madeLists } from "./makerKeep.js";
import { hereNow } from "./sceneMoves.js";

const TALL = SHAPES.find((one) => one.key === "height" && one.who === "him");
export const FIGURE_HEIGHT = Object.freeze({ min: TALL.min, max: TALL.max });
// (The maker's own sliders, -1 to 1; abs and the beard from 0.)
const BUILD = { slim: { muscle: -0.5, weight: -0.4 }, lean: { muscle: 0, weight: -0.2 }, athletic: { muscle: 0.3, weight: -0.05 }, muscular: { muscle: 0.6, weight: 0.05 }, big: { muscle: 0.8, weight: 0.5 } };
const ABS = { soft: 0, some: 0.3, defined: 0.65, very: 1 };
const BEARD = { none: 0, stubble: 0.45, short: 0.65, full: 1 };
const known = (field, value) => CHOICES[field].some((one) => one.key === value);

// { shape, look } with what he has set on it. A word of the story's own that the maker has no such thing for is passed over.
export const figureOf = (character, { shape = {}, look = {} } = {}) => {
  const a = appearanceOf(character), nextShape = { ...shape }, nextLook = { ...DEFAULT_LOOK.him, ...look };
  if (a.height) nextShape.height = Math.min(TALL.max, Math.max(TALL.min, a.height));
  Object.assign(nextShape, BUILD[a.build] || {});
  if (a.defined in ABS) nextShape.abs = ABS[a.defined];
  for (const field of ["eyes", "hair", "hairColour", "skin"]) if (a[field] && known(field, a[field])) nextLook[field] = a[field];
  if (a.face && known("face", a.face)) nextLook.face = a.face === "classic" ? "" : a.face;
  if (a.beard in BEARD) nextLook.beard = BEARD[a.beard];
  return { shape: nextShape, look: nextLook };
};
// What the maker is asked to keep: { id, value }. His card there, by his name in this game, or a new one. The small picture on it and his
// face (page/folk.js) are of the old figure, so they go, unless the picture is a photo of his own.
export const matchedFigure = (character, { made = [], you = "", at = 0 } = {}) => {
  const now = hereNow({ made, you }).him; if (!now) return null;
  const card = made.find((one) => one.id === now.id); let was = {}; try { was = typeof card?.what === "string" ? JSON.parse(card.what) : card?.what || {}; } catch { /* a new one */ }
  const what = { ...was, who: "him", name: now.name, npc: now.npc, ...figureOf(character, now), face: undefined };
  return { id: now.id || `p${at.toString(36)}`, value: { name: now.name, at, picture: was.own ? card.picture || "" : "", what: JSON.stringify(what) } };
};
// Pressed. Throws where the maker can't be reached: nothing is changed then.
export const matchMyFigure = async (character, you) => {
  await madeLists.load("people");
  const one = matchedFigure(character, { made: madeLists.now("people") || [], you, at: Date.now() });
  if (one) await madeLists.keep("people", one.id, one.value);
};
