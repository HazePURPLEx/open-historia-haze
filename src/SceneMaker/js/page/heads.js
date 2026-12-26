// His own whole heads (look.head, people/heads.js) in the editor: which can be picked, and what of a look does nothing while one is on, so that it isn't shown.
// What was chosen for our own face stays in the look, and is all there again with "Our own". Pure.
import { soundHead } from "../people/heads.js"; import { LOOKS_LIKE } from "../move/face.js";

export const headsFor = (heads, who) => (heads || []).filter((h) => h.who === who);
/** Puts a head on a look, or takes it off (""). */
export const putHead = (look, who, key) => { const head = soundHead(who, key); if (head) look.head = head; else delete look.head; return look; };
// Parts of the body, kinds of clothes and accessories (tools.js) that are the head's own.
export const HIDDEN = { areas: ["Eyes", "Nose", "Mouth", "Cheeks, jaw and chin"], kinds: ["hair"], more: ["hat"] };
/** A face that such a head can make: it smiles and shuts its eyes, and nothing else. */
export const canMake = (key) => { const f = LOOKS_LIKE[key] || {}; return key === "calm" || ["smile", "smirk", "blink", "blinkL", "blinkR"].some((k) => f[k] > .1); };
export const headWords = (W) => ({ face: `${W.His} hair, eyes, skin colour and make-up are part of this head, so there's nothing to set for them here. Choose Our own to have all of that back.`, clothes: `Hair, skin colour, eyes, make-up and hats can't be changed with this head on. For that, choose Our own under Body, Face.`, shape: `This head keeps its own shape. The rest of ${W.him} can be shaped.`, missing: `This head couldn't be opened, so ${W.He.toLowerCase()} has our own face for now. Your choice is kept.`, made: `${W.His} head stays the one you chose.` });
