// His own whole heads (look.head, people/heads.js) in the editor: which can be picked, and what of a look does nothing while one is on, so that it isn't shown.
// What was chosen for our own face stays in the look, and is all there again with "Our own". Pure.
import { soundHead } from "../people/heads.js"; import { LOOKS_LIKE } from "../move/face.js"; import { beardWhole, canMix, mixOf } from "../people/mixed.js";

export const headsFor = (heads, who) => (heads || []).filter((h) => h.who === who);
/** Puts a head on a look, or takes it off (""). */
export const putHead = (look, who, key) => { const head = soundHead(who, key); if (head) look.head = head; else delete look.head; return look; };
/** Does this work on her with that head on? (`head`: its line in WHOLE_HEADS, or null for our own face, on which everything works.)
    `hair` on a bald one; else what its line says it `does`: face (the face's sliders, but for those in `not`), start (the face to start from), shape (by hand), skin, eyes, beard, makeup, marks. (Hats go on every head.) */
export const can = (head, what) => !head || (what === "hair" ? Boolean(head.bald) : (head.does || []).includes(what));
export const moves = (head, slider) => !head || slider.group !== "Face" || (can(head, "face") && !(head.not || []).includes(slider.key));
// What is set on a head is kept by itself, for each of them: look.heads = { hazel: { shape: { noseLength: .4 }, skin, eyes, … } }. What isn't there is as the head was made, and what was
// set for our own face (shape, look.skin …) is never touched by it.
export const onHead = (look, head) => (head && look?.heads?.[head.key]) || {};
/** Writes there with `f(record)`; what is left empty is taken out again. */
export const setOnHead = (look, head, f) => {
  const was = onHead(look, head), rec = { ...was, shape: { ...was.shape } }; f(rec); for (const k of Object.keys(rec)) if (rec[k] === undefined || rec[k] === "" || (rec[k] && typeof rec[k] === "object" && !Object.keys(rec[k]).length)) delete rec[k];
  const all = { ...look.heads, [head.key]: rec }; if (!Object.keys(rec).length) delete all[head.key]; if (Object.keys(all).length) look.heads = all; else delete look.heads; return look;
};
/** The heads whose eyes, nose, mouth and jaw can go on this one: none, for one that can't be mixed. */
export const mixesWith = (heads, head) => (head && canMix(head.who, head.key) ? headsFor(heads, head.who).filter((h) => h.key !== head.key && canMix(head.who, h.key)) : []);
/** What of this head is another's: { nose: "hazel" }, or {}. */
export const mixOn = (look, head) => (head && mixOf(head.key, onHead(look, head).mix)) || {};
/** Another's `part` on it, or her own again (""). */
export const setMix = (look, head, part, key) => setOnHead(look, head, (r) => { r.mix = { ...mixOn(look, head), [part]: key }; if (!key) delete r.mix[part]; if (part === "mouth" || part === "jaw") r.mix = beardWhole(head.key, r.mix, part); });
/** Somebody described anew ({ shape, look }) with this head on: what it can do of that, on the head. */
export const describedOn = (look, head, got, shapes) => setOnHead(look, head, (rec) => {
  if (can(head, "face")) rec.shape = Object.fromEntries(shapes.filter((s) => s.group === "Face" && moves(head, s) && typeof got.shape?.[s.key] === "number" && got.shape[s.key] !== s.default).map((s) => [s.key, got.shape[s.key]])); for (const k of ["skin", "eyes", "beard", "makeup"]) if (can(head, k) && got.look?.[k] !== undefined) rec[k] = got.look[k];
});
const said = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0] || ""), big = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** A face that such a head can make: it smiles and shuts its eyes, and nothing else. */
export const canMake = (key) => { const f = LOOKS_LIKE[key] || {}; return key === "calm" || ["smile", "smirk", "blink", "blinkL", "blinkR"].some((k) => f[k] > .1); };
const NAMES = [["hair", "hair"], ["skin", "skin colour"], ["eyes", "eye colour"], ["beard", "beard"], ["makeup", "make-up"], ["marks", "marks"]];
export const headWords = (W, head) => {
  const not = (more) => NAMES.filter(([k]) => (k !== "beard" || W.him === "him") && !can(head, k) && (more || k !== "marks")).map(([, l]) => l), own = [...(can(head, "face") ? [] : ["face"]), ...not()], off = not(true);
  return { face: own.length ? `${W.His} ${said(own)} ${own.length > 1 ? "are" : "is"} part of this head, so there's nothing to set for ${own.length > 1 ? "them" : "it"} here. Choose Our own to have ${own.length > 1 ? "all of that" : "it"} back.` : "", skin: off.length ? `${big(said(off))} can't be changed with this head on. For that, choose Our own under Body, Face.` : "",
    shape: `This head keeps its own shape. The rest of ${W.him} can be shaped.`, missing: `This head couldn't be opened, so ${W.He.toLowerCase()} has our own face for now. Your choice is kept.`, unmixed: `This mix couldn't be opened, so ${W.his} features are ${W.his} own for now. Your choice is kept.`, beard: "A beard goes on whole: choose it for the mouth or the jaw and the other comes with it.", made: `${W.His} head stays the one you chose.` };
};
