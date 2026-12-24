/*! Open Historia — his own moves on the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "if they write dance - there custom animation plays and then the AI nerrates a dance" (HazePURPLEx, 2026-12-23), and "you dont need to
// link anything, i'd rather just let the player do it". What he makes in the scene maker (src/SceneMaker) is kept with the words that set
// it off and one line saying what it is; here is which of them answers to what he typed, and what the story is told of it.
//
// A move answers to its own words typed exactly (capitals, spaces and the stop at the end don't matter), or to its button: never to part of
// a sentence. What the screen's own buttons say comes first ("Stop", "Slow down": sceneDrive.js), so nothing he makes can take their place.
// It is one move like any he types: one request, as it always was, with his line in place of what he would have written.
//
// The two of them are shown while the night is being talked, danced, kissed and held, and afterwards. When it goes further the picture goes to
// the window and the story carries it, as it does today (`showsThem`). Pure.
import { answering } from "../SceneMaker/js/page/words.js";
import { moveAlone, soundScene } from "../SceneMaker/js/page/scene.js";
import { ownSmall } from "../SceneMaker/js/small/own.js";
import { moveKindOf } from "./sceneDrive.js";

const clean = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
export const SHOWN = Object.freeze(["mood", "close", "after"]);
export const showsThem = (step) => SHOWN.includes(step);
const SAID_MOST = 240;

// Every move in the scenes he has kept, the newest scene first: { id, name, words, what, place, play() }, `play` with all it needs to be shown.
export const movesFrom = (kept) => (Array.isArray(kept) ? kept : []).flatMap((one) => {
  let scene = null; try { scene = soundScene(typeof one?.what === "string" ? JSON.parse(one.what) : one?.what); } catch { return []; }
  // (One of the small pictures made his own stands in for the ready one, below: it is a move of its own only once he gives it words.)
  return !scene ? [] : scene.moves.map((move, at) => scene.small && !move.words.length ? null : ({ id: `${clean(one.id, 60)}:${at}`, name: clean(move.name, 60), words: move.words, what: clean(move.what), place: scene.place, play: () => moveAlone(scene, at) })).filter(Boolean);
});
// The move that answers to what he typed: null where it is one of the screen's own, or nothing he has made.
export const moveFor = (typed, moves) => (["move"].includes(moveKindOf(typed)) ? answering(typed, moves)[0] || null : null);
// What the story is told he does: its name and his line. ("Slow dance: they dance close by the window, hardly moving.")
export const saidFor = (move) => clean(move?.what && fold(move.what) !== fold(move.name) ? `${move.name}: ${move.what}` : move?.name, SAID_MOST);
// Somebody he has made for one of the people in his game, by the exact name he gave them there (`npc`): { shape, look }, or null.
export const madeFor = (people, name, who) => {
  for (const one of Array.isArray(people) ? people : []) { let made = null; try { made = typeof one?.what === "string" ? JSON.parse(one.what) : one?.what; } catch { continue; } if (made?.who === who && fold(made.npc) && fold(made.npc) === fold(name)) return { shape: made.shape || {}, look: made.look || {} }; }
  return null;
};
// With more women there than one: how each of the others looks, by the order they are in. Whoever he has made nobody for gets an ordinary look of her own, so that no two are the same.
const wears = (top, colour, bottom, skirt) => ({ wear: { onepiece: "none", top, bottom }, colours: { top: colour, bottom: skirt } });
const PLAIN = Object.freeze([{ hair: "bob", hairColour: "black", ...wears("shirt", "white", "skirt", "navy") }, { hair: "wavy", hairColour: "blonde", ...wears("jumper", "rose", "jeans", "denim") }, { hair: "curls", hairColour: "auburn", ...wears("tee", "teal", "trousers", "charcoal") }, { hair: "ponytail", hairColour: "espresso", ...wears("vest", "wine", "jeans", "indigo") }, { hair: "bun", hairColour: "honey", ...wears("shirt", "sage", "trousers", "black") }]);
export const othersFor = (people, names) => (Array.isArray(names) ? names : []).slice(0, PLAIN.length).map((name, at) => madeFor(people, name, "her") || { shape: {}, look: PLAIN[at] });
// A move as it is shown with these two, and whoever else is there: in whatever they were made to look like, where he has made them.
export const shownWith = (move, { him = null, her = null, others = [] } = {}) => { const shown = move.play(); return { ...shown, people: { him: him || shown.people?.him, her: her || shown.people?.her }, others }; };
// The small picture (smallScenes.js pictureFor) as he has made it himself, { id, name, shown }, or null while the ready one stands: "make sure these get added to
// the custom scenes so player can edit the animation as required" (HazePURPLEx, 2026-12-24). In bed they wear what the scene has them in, whoever they look like.
const READ = new WeakMap(); // (read once for each list of them)
export const ownPicture = (kept, picture, { him = null, her = null } = {}) => {
  if (!Array.isArray(kept)) return null;
  if (!READ.has(kept)) READ.set(kept, kept.map((one) => { try { return typeof one?.what === "string" ? { ...one, what: JSON.parse(one.what) } : one; } catch { return null; } }).filter(Boolean));
  const own = ownSmall(READ.get(kept), picture), scene = own ? soundScene(own.what) : null; if (!scene) return null;
  const move = moveAlone(scene, 0), asThere = (made, there) => (!made ? null : scene.covers ? { ...made, look: { ...made.look, wear: { ...made.look?.wear, ...there?.look?.wear } } } : made);
  return { id: `own-${clean(own.id, 60)}-${Number(own.at) || 0}`, name: clean(scene.name || own.name, 60), shown: shownWith({ play: () => move }, { him: asThere(him, move.people?.him), her: asThere(her, move.people?.her) }) };
};
