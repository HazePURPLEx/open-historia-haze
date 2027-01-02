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
import { resolveStockCountryCode } from "./polityIdentity.js";
import { answering } from "../SceneMaker/js/page/words.js";
import { moveAlone, soundScene, wearsNow } from "../SceneMaker/js/page/scene.js";
import { ownSmall } from "../SceneMaker/js/small/own.js";
import { CAST } from "../SceneMaker/js/page/cast.js";
import { headed, newcomers, nobodyYet } from "../SceneMaker/js/people/newcomer.js";
import { bornLook } from "./family/bornLook.js";
import { ageNow, ageOn, childByCard } from "./ages.js";
import { firstLook } from "./firstLook.js";
import { realPolitician } from "./inPower/index.js";
import { moveKindOf } from "./sceneDrive.js";

const clean = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
export const SHOWN = Object.freeze(["mood", "close", "after"]);
export const showsThem = (step) => SHOWN.includes(step);
const SAID_MOST = 240;

// A move of an ordinary scene is anybody's to play, but whoever truly lived stays in the scene it was made in: here it is only the movement (`lives`: by name).
const withoutThem = (move, lives) => { const pairs = [move.people, ...Object.values(move.more || {}).map((pair) => pair?.people)]; for (const pair of pairs) for (const who of ["him", "her"]) if (pair?.[who] && (lives(pair[who].npc) || lives(pair[who].name))) pair[who] = { shape: {}, look: {} }; return move; };
// Every move in the scenes he has kept, the newest scene first: { id, name, words, what, place, play() }, `play` with all it needs to be shown.
export const movesFrom = (kept, lives = realPolitician) => (Array.isArray(kept) ? kept : []).flatMap((one) => {
  let scene = null; try { scene = soundScene(typeof one?.what === "string" ? JSON.parse(one.what) : one?.what); } catch { return []; }
  // (One of the small pictures made his own stands in for the ready one, below: it is a move of its own only once he gives it words.)
  return !scene ? [] : scene.moves.map((move, at) => scene.small && !move.words.length ? null : ({ id: `${clean(one.id, 60)}:${at}`, name: clean(move.name, 60), words: move.words, what: clean(move.what), place: scene.place, play: () => withoutThem(moveAlone(scene, at), lives) })).filter(Boolean);
});
// The move that answers to what he typed: null where it is one of the screen's own, or nothing he has made.
export const moveFor = (typed, moves) => (["move"].includes(moveKindOf(typed)) ? answering(typed, moves)[0] || null : null);
// What the story is told he does: its name and his line. ("Slow dance: they dance close by the window, hardly moving.")
export const saidFor = (move) => clean(move?.what && fold(move.what) !== fold(move.name) ? `${move.name}: ${move.what}` : move?.name, SAID_MOST);
// Somebody he has made for one of the people in his game, by the exact name he gave them there (`npc`): { shape, look }, or null.
export const madeFor = (people, name, who) => {
  for (const one of Array.isArray(people) ? people : []) { let made = null; try { made = typeof one?.what === "string" ? JSON.parse(one.what) : one?.what; } catch { continue; } if (made?.who === who && fold(made.npc) && fold(made.npc) === fold(name)) return headed(who, { shape: made.shape || {}, look: made.look || {} }, clean(made.npc, 80)); }
  return null;
};
// With more women there than one: how each of the others looks, by the order they are in. Whoever he has made nobody for has a look of her own, made from her name
// (people/newcomer.js), so she is the same every time and no two in a scene are alike.
const MOST = 5, rows = (value) => (Array.isArray(value) ? value : []);
// How old somebody is in his game, from their card: a function of the name, null where it isn't known.
// With it, `figure`: how he has described them on their card (firstLook.js), null where he has not; and `from`: the country their family is from, as its three letters, "" where no card says.
export const agesIn = (world, date) => { const card = (name) => { const cards = (Array.isArray(world?.circle?.people) ? world.circle.people : []).filter((one) => fold(one?.name) && fold(one.name) === fold(name)); return cards.length === 1 ? cards[0] : null; }; return Object.assign((name) => { const one = card(name); return one ? ageNow(one, date) : null; }, { from: (name) => countryCode(card(name)?.origin), figure: (name) => { const one = card(name), age = one ? ageOn(one.born, date) : null; return one && !childByCard(one) && !(age !== null && age < 18) ? one.figure || null : null; }, born: (made, who, name) => (world ? bornLook(world, date, made, who, name) : null) }); };
// And `born(made, who, name)`: how somebody looks whose parents the game knows (family/bornLook.js), null where only their name gives it.
// (The parts of the United Kingdom, and two short names, aren't countries on the game's own list.)
const ALSO = { england: "GBR", scotland: "GBR", wales: "GBR", "northern ireland": "GBR", uk: "GBR", britain: "GBR", us: "USA", america: "USA" };
const countryCode = (value) => (clean(value, 60) ? resolveStockCountryCode(clean(value, 60)) || ALSO[fold(value)] || "" : "");
const isNamed = (person, name) => Boolean(fold(name)) && fold(person?.npc || person?.name) === fold(name);
const readyFor = (name, who) => { const one = CAST.find((c) => c.who === who && isNamed(c, name)); return one ? { shape: one.shape, look: one.look } : null; };
const inMove = (shown, name, who) => { const one = [shown?.people, ...Object.values(shown?.more || {}).map((pair) => pair?.people)].map((pair) => pair?.[who]).find((person) => isNamed(person, name)); return one ? headed(who, { shape: one.shape || {}, look: one.look || {} }, clean(name, 80)) : null; };
// How each of these women looks: as he has made her; else as she is in this very move, if she is the one it was made with; else as she comes with the game;
// else the look that goes with her name. These two with what he chose on her card. Never as somebody else.
export const looksOf = (people, names, shown = null, ageOf = null) => { const list = (Array.isArray(names) ? names : []).slice(0, MOST), own = newcomers("her", list.map((name) => clean(name, 80)), ageOf); return list.map((name, at) => madeFor(people, name, "her") || inMove(shown, name, "her") || firstLook(readyFor(name, "her") || ageOf?.born?.(people, "her", name) || own[at], ageOf?.figure?.(name), "her")); };
export const othersFor = (people, names) => looksOf(people, names);
// Him: as he has made himself, else (`said`) as his own page says; and in what he has on in his game, wherever that is known (`ageOf`: figureMatch.js looksHere).
export const ownLook = (people, you, ageOf = null, { said = true } = {}) => {
  const made = madeFor(people, you, "him"), one = made || (said && ageOf?.him?.()) || null; if (!one) return null;
  const marks = made ? rows(people).map((each) => { try { return typeof each?.what === "string" ? JSON.parse(each.what) : each?.what; } catch { return null; } }).find((what) => what?.who === "him" && fold(what.npc) === fold(you)) : null;
  return { ...one, look: wearsNow(one.look, ageOf?.on, marks?.worn) };
};
// The man is whoever he plays (`you`): as he has made him; else the man of the move, unless that is somebody else, or was never given a look.
// (`ageOf.him`, figureMatch.js: as his own page says, where he has made nobody of himself.)
const hisLook = (people, you, shown = null, ageOf = null) => { const there = shown?.people?.him; return ownLook(people, you, ageOf, { said: false }) || inMove(shown, you, "him") || (there && !there.npc && !there.name && !nobodyYet(there) ? headed("him", { shape: there.shape || {}, look: there.look || {} }) : null) || readyFor(you, "him") || (you && ownLook([], you, ageOf)) || null; };
// A move as it is played in a scene: only the movement is the move's; who is seen is whoever is there. `names`: her he is with first, then the others.
export const playedBy = (move, { made = [], you = "", names = [], ageOf = null } = {}) => { const shown = move.play(), [her, ...others] = looksOf(made, names, shown, ageOf); return { ...shown, people: { him: hisLook(made, you, shown, ageOf) || { shape: {}, look: {} }, her: her || shown.people?.her }, others }; };
// Whom the pictures of the scene screen may show, and the scene maker opened from it: everybody but the real politicians of Power, who are in ordinary scenes only (SceneMaker/js/page/ordinary.js).
export const drawable = (names) => (Array.isArray(names) ? names : []).filter((name) => !realPolitician(name));
// Whoever is in the scene, for the scene maker to begin with: { him, her: [...] }, each with their name, who they are in his game, and how they look.
export const hereNow = ({ made = [], you: called = "", names: all = [], ageOf = null } = {}) => {
  const names = drawable(all), you = realPolitician(called) ? "" : called;
  const card = (name, who) => { for (const one of Array.isArray(made) ? made : []) { let what = null; try { what = typeof one?.what === "string" ? JSON.parse(one.what) : one?.what; } catch { continue; } if (what?.who === who && fold(what.npc) && fold(what.npc) === fold(name)) return { id: one.id, name: clean(one.name, 60) }; } return null; };
  const one = (name, who, look) => { const saved = card(name, who); return JSON.parse(JSON.stringify({ name: saved?.name || clean(name, 60), npc: clean(name, 80), ...(saved?.id ? { id: saved.id } : {}), shape: look?.shape || {}, look: look?.look || {} })); };
  const looks = looksOf(made, names, null, ageOf); return { him: clean(you) ? one(you, "him", hisLook(made, you, null, ageOf)) : null, her: all.length && !names.length ? [{ away: true }] : looks.map((look, at) => one(names[at], "her", look)) };
};
// A move as it is shown with these two, and whoever else is there: in whatever they were made to look like, where he has made them.
export const shownWith = (move, { him = null, her = null, others = [] } = {}) => { const shown = move.play(); return { ...shown, people: { him: him || shown.people?.him, her: her || shown.people?.her }, others }; };
// The small picture (smallScenes.js pictureFor) as he has made it himself, { id, name, shown }, or null while the ready one stands: "make sure these get added to
// the custom scenes so player can edit the animation as required" (HazePURPLEx, 2026-12-24). In bed they wear what the scene has them in, whoever they look like.
const READ = new WeakMap(); // (read once for each list of them)
export const ownPicture = (kept, picture, { him = null, her = null, made = [], you = "", name = "", ageOf = null } = {}) => {
  if (!Array.isArray(kept)) return null;
  if (!READ.has(kept)) READ.set(kept, kept.map((one) => { try { return typeof one?.what === "string" ? { ...one, what: JSON.parse(one.what) } : one; } catch { return null; } }).filter(Boolean));
  const own = ownSmall(READ.get(kept), picture), scene = own ? soundScene(own.what) : null; if (!scene) return null;
  const move = withoutThem(moveAlone(scene, 0), realPolitician), asThere = (made, there) => (!made ? null : scene.covers ? { ...made, look: { ...made.look, wear: { ...made.look?.wear, over: "none", ...there?.look?.wear } } } : made);
  him ||= you ? hisLook(made, you, move, ageOf) : null; her ||= name ? looksOf(made, [name], move, ageOf)[0] : null;
  return { id: `own-${clean(own.id, 60)}-${Number(own.at) || 0}`, name: clean(scene.name || own.name, 60), shown: shownWith({ play: () => move }, { him: asThere(him, move.people?.him), her: asThere(her, move.people?.her) }) };
};
