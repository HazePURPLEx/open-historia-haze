/*! Open Historia — how somebody is described, as choices, and the first look it gives them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Somebody he has made no look for is drawn from their name, age and country alone (SceneMaker/js/people/newcomer.js). On the Edit of their page
// he can say more: height, build, eyes, hair and its colour, from the same lists as his own page (appearance.js). Kept on their card:
//   circle.people[].figure  { height, build, eyes, hair, hairColour }, each only where he chose it
// It is for how they are drawn and nothing else: the AI is never told of it, no line of the AI's sets it, and a look he has saved for them is left
// alone. Nothing is read from the words of their appearance. Pure.
import { WARDROBE, SHAPES } from "../SceneMaker/js/people/names.js";
import { chosenOn } from "../SceneMaker/js/people/newcomer.js";
import { BUILDS, CHOICES, HEIGHT } from "./appearance.js";

const rowsOf = (who) => WARDROBE[who].hair.map(({ key, label }) => ({ key, label }));
export const HAIR = Object.freeze({ her: rowsOf("her"), him: rowsOf("him") });
export const FIGURE_LISTS = Object.freeze({ build: BUILDS, eyes: CHOICES.eyes, hairColour: CHOICES.hairColour });
const has = (rows, key) => rows.some((one) => one.key === key);

// What a card keeps: only what is on the lists, null where nothing is chosen.
export const normalizeFigure = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const out = {}, height = Math.round(Number(raw.height));
  if (height >= HEIGHT.min && height <= HEIGHT.max) out.height = height;
  for (const [field, rows] of Object.entries(FIGURE_LISTS)) if (has(rows, raw[field])) out[field] = raw[field];
  if (has(HAIR.her, raw.hair) || has(HAIR.him, raw.hair)) out.hair = raw.hair;
  return Object.keys(out).length ? out : null;
};

// The maker's own sliders, -1 to 1.
export const BUILD_SHAPES = Object.freeze({
  him: { slim: { muscle: -0.5, weight: -0.4 }, lean: { muscle: 0, weight: -0.2 }, athletic: { muscle: 0.3, weight: -0.05 }, muscular: { muscle: 0.6, weight: 0.05 }, big: { muscle: 0.8, weight: 0.5 } },
  her: { slim: { muscle: -0.3, weight: -0.4 }, lean: { muscle: 0, weight: -0.2 }, athletic: { muscle: 0.3, weight: -0.05 }, muscular: { muscle: 0.55, weight: 0.05 }, big: { muscle: 0.1, weight: 0.6 } },
});
// The look they begin with, with what he chose on it; the very same where he chose nothing. (A hair the other list has is passed over.)
export const firstLook = (made, figure, who) => {
  const said = normalizeFigure(figure);
  if (!made || !said) return made;
  const shape = { ...made.shape }, look = { ...made.look }, tall = SHAPES.find((one) => one.key === "height" && one.who === who);
  if (said.height) shape.height = Math.min(tall.max, Math.max(tall.min, said.height));
  // (The stomach goes with the weight, as it does for anybody.)
  if (said.build) { const { muscle, weight } = BUILD_SHAPES[who][said.build]; Object.assign(shape, { muscle, weight, stomach: Math.round(weight * 30) / 100 }); }
  if (said.eyes) look.eyes = said.eyes;
  if (said.hairColour) look.hairColour = said.hairColour;
  if (said.hair && has(HAIR[who], said.hair)) look.hair = said.hair;
  // (On one of his whole heads the eyes are the head's own till others are put on it.)
  return { shape, look: said.eyes ? chosenOn(look, { eyes: said.eyes }) : look };
};
