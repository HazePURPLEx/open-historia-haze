// A child who takes after both parents: their face, skin, eyes, hair, height, and horns, tails and the like. The same child of the same two always comes out the same, and their brothers and sisters differ. Pure: no AI, no three.js.
//   takesAfter("her" | "him", seed, { name, age, mother, father, over }) -> { shape, look }
// A parent is { who, shape, look, human, name } as they are seen; `over`: [the mother's parents, the father's parents], where they are known.
// Clothes, hair style and build come from the child's own name, as anybody's do (newcomer.js). Hair dyed a colour no human has isn't passed on by a human.
import { WHOLE_HEADS } from "./heads-list.js"; import { chance } from "./anybody.js"; import { yearsOf } from "./anyhead.js"; import { newcomer } from "./newcomer.js"; import { FEATURES, canMix, mixOf } from "./mixes.js"; import { EYE_COLOURS, FAMILIES, HAIR_COLOURS, SHAPES, SKINS } from "./names.js";

const OLD = 45, NEARLY = 6, headOf = (key) => WHOLE_HEADS.find((h) => h.key === key), list = (value) => (Array.isArray(value) ? value : []), isHex = (v) => /^#[0-9a-f]{6}$/i.test(v || "");
const hexIn = (rows, value) => (isHex(value) ? value.toLowerCase() : rows.find((one) => one.key === value)?.hex || "");
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), line = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), curve = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
// (OKLab: halfway between two colours is halfway to the eye too.)
const toLab = (hex) => { const [r, g, b] = rgb(hex).map(line), [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const toHex = ([L, a, b]) => { const [l, m, s] = [L + .3963377774 * a + .2158037573 * b, L - .1055613458 * a - .0638541728 * b, L - .0894841775 * a - 1.291485548 * b].map((v) => v ** 3); return `#${[4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map((v) => Math.round(Math.min(1, Math.max(0, curve(Math.max(0, v)))) * 255).toString(16).padStart(2, "0")).join("")}`; };
/** A colour between two, `at` of the way to the second. (Blue and a human's skin would be grey halfway: where they are that far apart it is the nearer one's colour, softer and as light as between them.) */
export const between = (one, two, at) => {
  const a = toLab(one), b = toLab(two), [much, more] = [a, b].map(([, x, y]) => Math.hypot(x, y)), mid = a.map((v, i) => v + (b[i] - v) * at); if (much < .02 || more < .02 || (a[1] * b[1] + a[2] * b[2]) / (much * more) > .5) return toHex(mid);
  const [near, its] = at < .5 ? [a, much] : [b, more], soft = (much + (more - much) * at) * .85; return toHex([mid[0], near[1] / its * soft, near[2] / its * soft]);
};
const lightOf = (hex) => toLab(hex)[0], apart = (a, b) => { const p = toLab(a), q = toLab(b); return Math.hypot(...p.map((v, i) => v - q[i])); };

/** The skin somebody is seen in, as a colour. */
export const skinOf = ({ look = {} }) => { const head = headOf(look.head), on = look.heads?.[look.head] || {}, chosen = hexIn(SKINS, on.skin); if (chosen) return chosen; if (head?.scaly) return head.scaly[0]; if (head?.skins?.length) return [...head.skins].sort((a, b) => lightOf(a) - lightOf(b))[Math.floor(head.skins.length / 2)]; return hexIn(SKINS, look.skin) || hexIn(SKINS, "fair"); };
/** Their eyes, by the list's own word or a colour of their own. (A head that isn't of the first family, and whose eyes nobody chose, was made with dark ones.) */
export const eyesOf = ({ look = {} }) => { const on = look.heads?.[look.head] || {}, whose = headOf(on.mix?.eyes || look.head); return on.eyes || (whose?.irises ? whose.irises[0] : whose?.family && whose.family !== "white" ? "darkbrown" : look.eyes || "brown"); };
// What hair they would have if they did nothing to it: none for grey hair, or for a human in a colour no human has.
/** Whether a human has such a colour, of hair or skin. */
export const human = (hex) => { const [, a, b] = toLab(hex), hue = Math.atan2(b, a) * 180 / Math.PI, much = Math.hypot(a, b); return much < .02 ? lightOf(hex) < .4 : hue > 20 && hue < 100 && much < .13; };
export const hairOf = ({ look = {}, human: isHuman = true }) => { const { hairColour: key } = look, hex = hexIn(HAIR_COLOURS, key); return !hex || key === "grey" || (isHuman && !human(hex)) ? "" : key; };

/** The family of faces somebody is of. (A head that can be of two is of the one whose skin it is seen in.) */
export const familyLike = (one) => {
  const head = headOf(one.look?.head), near = (skins) => Math.min(...list(skins).map((s) => apart(skinOf(one), hexIn(SKINS, s) || s)), 9); if (head?.family) return [[head.family, near(head.skins)], ...Object.entries(head.also || {}).map(([f, skins]) => [f, near(skins)])].sort((a, b) => a[1] - b[1])[0][0];
  const skin = skinOf(one), far = (f) => Math.min(...f.skins.map((key) => apart(skin, hexIn(SKINS, key)))); return [...FAMILIES].filter((f) => f.skins.length).sort((a, b) => far(a) - far(b))[0].key;
};
// Whose head and features one side of the family gives a daughter or a son. Men's and women's heads can't share parts, so a parent of the other sex gives those of somebody of their family, always the same one; and nobody young has the face of somebody old.
const sideOf = (who, parent, age) => {
  const key = parent.look?.head, head = headOf(key);
  if (head?.who === who && (head.mixes || head.family) && !(yearsOf(head) >= OLD && age < yearsOf(head) - NEARLY)) return { head: key, mix: parent.look.heads?.[key]?.mix || {} };
  // (A head of another family that can pass for theirs is passed over: with a child's own skin on it, it no longer does.)
  const family = familyLike(parent), one = (n) => newcomer(who, `${parent.name || "somebody"}'s side${n ? ` ${n}` : ""}`, { age: Math.min(age, 40), family }).look; let look = one(0); for (let n = 1; n < 12 && headOf(look.head)?.family !== family; n += 1) look = one(n); return { head: look.head, mix: look.heads?.[look.head]?.mix || {} };
};
const giverOf = (side, part) => side.mix[part] || side.head;
// The scales of somebody whose skin is no human's: whose they are, or "".
const scalesOf = ({ look = {} }) => { const key = look.heads?.[look.head]?.mix?.skin || look.head; return headOf(key)?.scaly ? key : ""; };

// Dark shows over light. Everybody carries two and gives one: the one that shows, and one that may not. What doesn't show is a lighter one of their own parents'; where nobody knows those, it may be the lighter one of the other side, if people of their family of faces have it at all (`may`), so that nothing turns up that isn't in the family.
const coloursOf = (go, rows, [mine, yours], over, may) => {
  const dark = (key) => lightOf(hexIn(rows, key)), lightest = (keys) => keys.filter(Boolean).sort((a, b) => dark(b) - dark(a))[0] || "";
  if (!mine || !yours) return [mine || yours, mine ? 0 : 1];
  const give = (own, other, known, can) => { const coin = go(), luck = go(), hidden = known.length ? lightest(known) : luck < .5 && can(other) ? other : own; return coin < .5 || !hidden || dark(hidden) <= dark(own) ? own : hidden; };
  const from = [give(mine, yours, over[0], may[0]), give(yours, mine, over[1], may[1])], at = dark(from[0]) <= dark(from[1]) ? 0 : 1, shows = from[at];
  return [shows, shows === mine ? 0 : shows === yours ? 1 : at];
};
// Horns, ears, tails, wings: of one parent, as they are, smaller, or not at all; of both, always. (What was drawn by hand on one body fits no other.)
const partsOf = (go, mother, father) => {
  const own = (one) => list(one.look?.extras).filter((r) => r?.kind && r.kind !== "free" && !r.to?.on), a = own(mother), b = own(father), out = [];
  for (const r of [...a, ...b.filter((r) => !a.some((x) => x.kind === r.kind))]) {
    const both = a.some((x) => x.kind === r.kind) && b.some((x) => x.kind === r.kind), much = go(), sway = .85 + go() * .3, { to: _to, ...rest } = both && go() < .5 ? b.find((x) => x.kind === r.kind) : r;
    if (both || much < .4) out.push({ ...rest, size: (Number(rest.size) || 1) * sway }); else if (much < .75) out.push({ ...rest, size: (Number(rest.size) || 1) * .5 * sway });
  }
  return out.map((r, at) => ({ ...r, id: `born${at + 1}`, size: Math.round(Math.max(.3, Math.min(3, r.size)) * 100) / 100 }));
};
const range = (who) => SHAPES.find((s) => s.key === "height" && s.who === who), clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), TALLER = 13;

export const takesAfter = (who, seed, { name = seed, age = 25, mother, father, over = [[], []] }) => {
  const go = chance(`takes after ${seed}`), both = [mother, father], sides = both.map((one) => sideOf(who, one, age)), coin = () => (go() < .5 ? 0 : 1);
  const base = coin(), head = headOf(sides[base].head), family = familyLike(both[base]), own = newcomer(who, name, { age, family }), was = own.look.heads?.[own.look.head] || {};
  // Eyes first: whoever they come from gives their shape with their colour.
  const known = (read) => over.map((parents) => list(parents).map(read).filter(Boolean)), may = (what) => both.map((one) => (key) => one.human === false || Boolean(FAMILIES.find((f) => f.key === familyLike(one))?.[what].includes(key)));
  const [eyes, eyesFrom] = coloursOf(go, EYE_COLOURS, both.map(eyesOf), known(eyesOf), may("eyes")), [hair] = coloursOf(go, HAIR_COLOURS, both.map(hairOf), known(hairOf), may("hair"));
  const from = Object.fromEntries([...FEATURES, "ears"].map((part) => [part, part === "eyes" ? eyesFrom : coin()])); if (FEATURES.every((part) => from[part] === base)) from[go() < .5 ? "nose" : "mouth"] = 1 - base;
  const mix = {}; for (const [part, side] of Object.entries(from)) { const key = giverOf(sides[side], part); if (key !== head.key && canMix(who, key, part)) mix[part] = key; }
  // Scales of one parent are there three times in four, of both always.
  const scales = both.map(scalesOf), scaly = scales.filter(Boolean).length, hasScales = scaly === 2 || (scaly === 1 && go() < .75); if (hasScales && !(head.scaly && head.key === scales[base])) mix.skin = scales[base] || scales[1 - base];
  const at = .5 + (go() + go() - 1) * .3, on = { ...(was.shape ? { shape: was.shape } : {}), ...(was.beard && !head.beard ? { beard: was.beard } : {}), eyes, skin: between(skinOf(mother), skinOf(father), at) }, mixed = mixOf(head.key, mix); if (mixed) on.mix = mixed;
  const look = { ...own.look, head: head.key, eyes, heads: { [head.key]: on } }; if (hair) look.hairColour = hair; const parts = partsOf(go, mother, father); if (parts.length) look.extras = parts;
  if (lightOf(hexIn(HAIR_COLOURS, look.hairColour) || "#000000") > .52) on.brows = .75; else if (who === "him" && was.brows) on.brows = Math.min(.6, was.brows);
  // Height halfway between them, as it goes between a man and a woman, and a little luck; their weight half their own and half their parents'.
  const tall = (one) => (Number(one.shape?.height) || (one.who === "him" ? 178 : 166)) + (one.who === who ? 0 : who === "him" ? TALLER : -TALLER), { min, max } = range(who);
  const shape = { ...own.shape, height: Math.round(clamp((tall(mother) + tall(father)) / 2 + (go() + go() - 1) * 9, min, max)), weight: Math.round(((own.shape.weight || 0) / 2 + ((Number(mother.shape?.weight) || 0) + (Number(father.shape?.weight) || 0)) / 4) * 100) / 100 };
  return { shape, look };
};
