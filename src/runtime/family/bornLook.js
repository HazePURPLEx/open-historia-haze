/*! Open Historia — how somebody looks whose parents the game knows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Children who looked like neither of their parents (HazePURPLEx, 2026-12-30). A face nobody has chosen came from a name alone, whoever the parents were. Now it comes from both of them, humans and any
// other race alike (SceneMaker/js/people/takesAfter.js), as the family tree has them, so a secret child takes after his or her real father. Nothing is kept for it: the same parents always give the same child.
//   Whoever he has made a look for, whoever comes with the game with one, he himself, and whoever he is or was with, keep the face they have.
//   Somebody of whom only a child's look is settled (his own parents, a partner's) is of that child's family of faces.
// Nothing of it is told to the AI. Pure.
import { CAST } from "../../SceneMaker/js/page/cast.js";
import { WHOLE_HEADS } from "../../SceneMaker/js/people/heads-list.js";
import { newcomer } from "../../SceneMaker/js/people/newcomer.js";
import { EYE_COLOURS, HAIR_COLOURS } from "../../SceneMaker/js/people/names.js";
import { eyesOf, familyLike, hairOf, human, skinOf, takesAfter } from "../../SceneMaker/js/people/takesAfter.js";
import { KINDS } from "../../SceneMaker/js/parts/kinds.js";
import { himAsSaid } from "../figureMatch.js";
import { firstLook } from "../firstLook.js";
import { HUMAN, raceOf } from "../raceTags.js";
import { agesIn, madeFor, ownLook } from "../sceneMoves.js";
import { YOU, childrenIn, familyOf, parentsIn, partnersIn } from "./tree.js";

const list = (value) => (Array.isArray(value) ? value : []), fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const GROWN = 25, FAR = 4;
// (The tree of a game as it is now is worked out once.)
const trees = new WeakMap();
export const treeOf = (world, date) => { const was = trees.get(world); if (was?.date === date) return was.tree; const tree = familyOf(world, date, world?.character?.name || ""); trees.set(world, { date, tree }); return tree; };
/** Whose child somebody is by blood: their keys in the tree. */
export const bloodOf = (tree, key) => { const one = tree.people.get(key); return !one || one.adopted ? [] : parentsIn(tree, key).filter((parent) => parent !== one.step); };

// How everybody of the tree is seen, each worked out once: look(key, as) -> { who, name, shape, look, human }.
const looksIn = (world, date, made, tree) => {
  const ages = agesIn(world, date), mine = new Set(partnersIn(tree, YOU).map((two) => two.with)), done = new Map(), busy = new Set();
  const ready = (name, who) => CAST.find((c) => c.who === who && fold(name) && fold(c.npc || c.name) === fold(name));
  const saved = (key, who) => { const { name } = tree.people.get(key); if (key === YOU) return ownLook(made, name, { him: () => himAsSaid(world.character || {}, name, date) }); return madeFor(made, name, who) || ready(name, who) || null; };
  const sexOf = (key, or) => { if (key === YOU) return "him"; const { name, sex, card } = tree.people.get(key); return { girl: "her", boy: "him" }[sex] || ["her", "him"].find((who) => madeFor(made, name, who) || ready(name, who)) || card?.drawn || or; };
  const settled = (key) => key === YOU || mine.has(key) || Boolean(saved(key, sexOf(key, "her")));
  const look = (key, or = "her", deep = 0) => {
    const who = sexOf(key, or), at = `${key} ${who}`; if (done.has(at)) return done.get(at);
    const one = tree.people.get(key), { name } = one, own = saved(key, who), said = ages(name), age = said >= 18 ? said : GROWN; let its = own;
    if (!its && !busy.has(at)) {
      busy.add(at);
      if (!mine.has(key) && deep < FAR && bloodOf(tree, key).length) its = child(key, who, { age, deep });
      if (!its && !mine.has(key)) { const kid = childrenIn(tree, key).find((each) => bloodOf(tree, each).includes(key) && settled(each)); if (kid && deep < FAR) its = newcomer(who, name, { age, family: familyLike(look(kid, "her", deep + 1)) }); }
      busy.delete(at);
    }
    its ||= newcomer(who, name, { age, from: ages.from(name) }); if (!own) its = firstLook(its, ages.figure(name), who);
    const out = { who, name, shape: its.shape || {}, look: its.look || {}, human: key === YOU || raceOf(one.card)?.id === HUMAN.id }; if (!busy.size) done.set(at, out); return out;
  };
  // Both parents, the mother first. Where only one is known, the other is taken to be of the same family of faces.
  const pair = (key, deep) => {
    const blood = bloodOf(tree, key), first = blood.map((parent, at) => look(parent, at ? "him" : "her", deep + 1)); if (!first.length) return null;
    if (first.length < 2) { const who = first[0].who === "her" ? "him" : "her", name = `${first[0].name || tree.people.get(key).name}'s other`; first.push({ who, name, human: true, ...newcomer(who, name, { age: 35, family: familyLike(first[0]) }) }); blood.push(""); }
    const order = first[0].who === "him" && first[1].who === "her" ? [1, 0] : [0, 1], over = order.map((at) => (blood[at] ? bloodOf(tree, blood[at]).map((parent, n) => look(parent, n ? "him" : "her", deep + 2)) : [])); return { mother: first[order[0]], father: first[order[1]], over };
  };
  const child = (key, who, { age = GROWN, deep = 0 } = {}) => { const { name, record } = tree.people.get(key), both = pair(key, deep); return both && takesAfter(who, record?.life?.seed || record?.id || name, { name: name || "a child", age, ...both }); };
  return { look, child, settled, sexOf };
};

/** How somebody is seen for whom nobody has made a look, where their family settles it: { shape, look }; null where it doesn't, and their name gives it as before. */
export const bornLook = (world, date, made, who, name) => {
  const tree = treeOf(world, date), key = tree.key(name); if (!key || key === YOU) return null;
  const looks = looksIn(world, date, list(made), tree), age = agesIn(world, date)(name); if (looks.settled(key) || (Number.isFinite(age) && age !== null && age < 18)) return null;
  if (!bloodOf(tree, key).length && !childrenIn(tree, key).some((kid) => bloodOf(tree, kid).includes(key) && looks.settled(kid))) return null;
  const { shape, look } = looks.look(key, who); return { shape, look };
};

const HUES = [[20, "Red"], [45, "Orange"], [70, "Golden"], [105, "Yellow"], [165, "Green"], [200, "Teal"], [262, "Blue"], [310, "Purple"], [350, "Pink"], [361, "Red"]];
const nearest = (rows, hex) => { const n = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), to = n(hex); return rows.map((row) => [n(row.hex).reduce((sum, v, i) => sum + (v - to[i]) ** 2, 0), row]).sort((a, b) => a[0] - b[0])[0]; };
// A colour in a word: one of the list's where it is near one, else by its hue.
const wordFor = (rows, value) => {
  const row = rows.find((each) => each.key === value); if (row) return row.label; if (!/^#[0-9a-f]{6}$/i.test(value || "")) return ""; if (rows.length) { const [far, near] = nearest(rows, value); if (far < 2500) return near.label; }
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)), most = Math.max(r, g, b), wide = most - Math.min(r, g, b); if (wide < 18) return most > 200 ? "White" : most < 60 ? "Black" : "Grey";
  const hue = ((most === r ? (g - b) / wide : most === g ? 2 + (b - r) / wide : 4 + (r - g) / wide) * 60 + 360) % 360; return HUES.find(([to]) => hue < to)[1];
};
// (The skins of the heads are darker than the list's own of the same name: measured on all of them.)
const LIGHTS = [[180, "Pale"], [135, "Fair"], [112, "Light brown"], [88, "Brown"], [62, "Dark brown"], [0, "Very dark"]];
const skinWord = (hex) => { if (!human(hex)) return wordFor([], hex); const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), light = r * .3 + g * .59 + b * .11; return LIGHTS.find(([from]) => light >= from)[1]; };
/** What somebody has from their parents, in a few words, "" where the game doesn't know them: "Olive skin, black hair, green eyes, horn". */
export const traitsOf = (world, date, made, key) => {
  const tree = treeOf(world, date), one = tree.people.get(key); if (!one || one.coming || key === YOU || !bloodOf(tree, key).length) return "";
  const looks = looksIn(world, date, list(made), tree), its = looks.look(key, looks.sexOf(key, "her")), hair = hairOf({ ...its, human: false }) || its.look.hairColour;
  const said = [`${skinWord(skinOf(its))} skin`, `${wordFor(HAIR_COLOURS, hair).toLowerCase()} hair`, `${wordFor(EYE_COLOURS, eyesOf(its)).toLowerCase()} eyes`, ...new Set(list(its.look.extras).map((r) => KINDS.find((k) => k.key === r.kind && k.key !== "drawn")?.label.toLowerCase().replace(/$/, r.both ? "s" : "")).filter(Boolean))].filter((words) => !words.startsWith(" "));
  if (its.look.heads?.[its.look.head]?.mix?.skin || WHOLE_HEADS.find((h) => h.key === its.look.head)?.scaly) said.push("scales");
  return said.join(", ");
};

/** What somebody is by their parents, where one of them isn't human: [{ name, colour, id, part }], the largest part first; null where their own card says it, or everybody is human. */
export const racesOf = (tree, key, own = [], deep = 0) => {
  const one = tree.people.get(key), card = one?.card, said = card?.species || card?.human === false, blood = one && deep < 6 ? bloodOf(tree, key) : [];
  if (said) return [{ ...(raceOf(card, own) || { id: "", name: "Not human", colour: "#8a8f96" }), part: 1 }]; if (key === YOU || !blood.length) return [{ ...HUMAN, part: 1 }];
  const parts = new Map(), add = (row, part) => { const was = parts.get(row.name); parts.set(row.name, { ...row, part: (was?.part || 0) + part }); };
  for (const parent of blood) for (const row of racesOf(tree, parent, own, deep + 1)) add(row, row.part / 2); if (blood.length < 2) add(HUMAN, .5);
  return [...parts.values()].sort((a, b) => b.part - a.part);
};
const PART = [[.95, ""], [.7, "mostly "], [.4, "half "], [.2, "a quarter "], [0, "a little "]];
const partSaid = (races) => { const words = races.map(({ name, part }) => `${PART.find(([from]) => part >= from)[1]}${name}`).join(", "); return words.slice(0, 1).toUpperCase() + words.slice(1); };
/** "Half Liss, half Human"; "" for whoever is one thing only. */
export const mixedSaid = (races) => (races.length < 2 ? "" : partSaid(races));
/** The same without what of them is human, for the tag after a name: "Half Liss"; "" for a human. */
export const otherSaid = (races) => partSaid(races.filter((race) => race.id !== HUMAN.id));
