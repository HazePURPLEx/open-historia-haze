/*! Open Historia — who he is at the start of a new life: the faces and hair to choose from, and how the choice is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The screen before a new game as one person (GameUI/choose/ChooseYou.jsx). It is a man for now; women come with scenarios of their own (HazePURPLEx, 2026-12-31).
// It shows some of the heads, those that suit a young man, each with hair that goes with it. Every other head, and everything else about him, is in the full Editor.
// What he chose is kept as anybody made in the Editor is: one of its people, by his name in the game (runtime/sceneMoves.js madeFor). So scenes, his
// Things page and "Edit how you look" all show the same man. The AI is told nothing of it. Pure.
import { HAIR_COLOURS, WARDROBE } from "../SceneMaker/js/people/names.js";
import { wearsNow } from "../SceneMaker/js/page/scene.js";
import { normalizeCharacter } from "./character.js";
import { wornInScenes } from "./figureClothes.js";
import { figureOf } from "./figureMatch.js";
import { canEditOwnLook } from "./lookAlone.js";

const face = (head, hair, hairColour) => Object.freeze({ head, hair, hairColour });
export const FACES = Object.freeze([
  face("man-25-white-1", "swept", "brown"), face("man-28-latino-1", "curly", "espresso"), face("man-31-black-329", "afro", "black"), face("man-25-east-asian-309", "short", "black"),
  face("man-25-white-60", "undercut", "darkblonde"), face("man-38-south-asian-290", "swept", "black"), face("man-30-black-1", "locs", "black"), face("man-29-latino-312", "manbun", "espresso"),
  face("man-33-white-291", "buzz", "espresso"), face("man-34-pacific-313", "tied", "black"), face("man-30-east-asian-1", "undercut", "black"), face("man-33-white-315", "crop", "ginger"),
  face("man-40-black-325", "buzz", "black"), face("man-36-white-327", "swept", "espresso"), face("man-36-east-asian-323", "mullet", "black"), face("man-28-east-asian-326", "fade", "black"),
]);
const labelled = (list, keys) => Object.freeze(keys.map((key) => list.find((one) => one.key === key)));
export const HAIRS = labelled(WARDROBE.him.hair, ["curly", "short", "swept", "crop", "fade", "undercut", "buzz", "afro", "waves", "tied", "locs", "manbun"]);
// (Raven is left out: on a dark screen it can't be told from black.)
export const COLOURS = labelled(HAIR_COLOURS, ["black", "espresso", "chestnut", "brown", "auburn", "ginger", "darkblonde", "honey", "blonde", "platinum", "grey"]);
export const FIRST = FACES[1];

/**
 * The life a scenario begins ({ sheet, date }), where the player can choose how he looks in it before it starts; null where he can't. It is asked as it is on
 * his own page in the game (lookAlone.js canEditOwnLook): his age has to be known there. A date of birth the scenario only asks for once the game has
 * begun (its start form, runtime/startForm.js) counts as the latest that form takes. `data`: the scenario's own (its world and game).
 */
export const lifeOf = (data) => {
  const sheet = normalizeCharacter(data?.world?.character), date = String(data?.game?.startDate || data?.game?.gameDate || "");
  const asked = (data?.world?.startForm?.fields || []).find((one) => one?.id === "born" && one.kind === "date" && one.required !== false);
  const born = sheet?.born || asked?.latest || "";
  return canEditOwnLook(born, date).ready ? { sheet: { ...sheet, born }, date } : null;
};

/** The next choice when another face is pressed: it comes with its own hair, till he has chosen hair or a colour himself. `his`: he has. */
export const withFace = (pick, next, his = false) => ({ ...pick, head: next.head, ...(his ? {} : { hair: next.hair, hairColour: next.hairColour }) });

/** { shape, look } of the man who is chosen. `sheet`: him as the scenario has him (runtime/character.js), whose height and build stay. `made`: himself out of the Editor, where he was in there: only what was chosen here since is put on him. */
export const figureChosen = ({ head, hair, hairColour }, { sheet = null, made = null } = {}) => {
  const from = made || figureOf(sheet, { look: { beard: 0 } });
  return { shape: { ...from.shape }, look: { ...from.look, head, hair, hairColour } };
};
/** The same, in what he has on in the scenario. `worn`: the mark of it on his card, where he picked other clothes over it in the Editor (SceneMaker/js/page/folk.js). */
export const dressedAs = (figure, sheet, worn = "") => (sheet ? { ...figure, look: wearsNow(figure.look, wornInScenes(sheet), worn) } : figure);

const read = (one) => { try { return typeof one?.what === "string" ? JSON.parse(one.what) : one?.what || null; } catch { return null; } };
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
/** His cards among the Editor's people (runtime/makerKeep.js "people") by that name, the newest first: [{ id, at, what }]. */
export const hisCards = (made, name) => (Array.isArray(made) ? made : []).map((one) => ({ id: one.id, name: one.name, picture: one.picture || "", at: Number(one.at) || 0, what: read(one) })).filter((one) => one.what?.who === "him" && fold(one.what.npc) && fold(one.what.npc) === fold(name)).sort((a, b) => b.at - a.at);
/**
 * What the Editor's people are asked to keep: [{ id, value }], his card first. A man of an earlier game with the same name isn't lost: he stays among
 * the Editor's people, under "<name>, before", and is no longer the one this name shows. The game he belongs to still finds him (runtime/madeThen.js). `ids`: cards made since this screen was opened, which are this very man.
 */
export const keptFor = ({ made = [], name = "", figure, ids = [], at = 0 }) => {
  const cards = hisCards(made, name), own = cards.find((one) => ids.includes(one.id)), called = String(name).replace(/\s+/g, " ").trim();
  const what = { ...own?.what, who: "him", name: called, npc: called, ...figure };
  // (The small picture on his card, and his face from it, are of him as he was saved: they go where he was changed since.)
  const same = Boolean(own) && JSON.stringify([own.what.shape, own.what.look]) === JSON.stringify([figure.shape, figure.look]); if (!same) delete what.face;
  return [
    { id: own?.id || `p${at.toString(36)}`, value: { name: called.slice(0, 60), at, picture: same ? own.picture : "", what: JSON.stringify(what) } },
    ...cards.filter((one) => one !== own).map((one) => { const before = `${String(one.name || called).slice(0, 50)}, before`; return { id: one.id, value: { name: before, at: one.at, picture: one.picture, what: JSON.stringify({ ...one.what, name: before, npc: "", was: one.what.npc, until: at }) } }; }),
  ];
};
