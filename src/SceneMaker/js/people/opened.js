// What people are made of, opened and worked out as far as it can be before anybody is there: the two bodies with their hands, their faces' movements and what clothes are tied to; the pictures of their skin; a head with its mouth.
// All of it is the same for everybody, takes no three.js and no page, so it is done beside the game (opening.js). Pure but for fetching.
import { openPack, openQuads, openRims, withFaces } from "./data.js"; import { facesOf, lining } from "./expressions.js"; import { Figure, groundOf } from "./figure.js"; import { handsOf, longer } from "./hands.js"; import { lowLashes } from "./lids.js"; import { fitHead } from "./fit.js"; import { laid } from "./head-shape.js"; import { withMouth } from "./mouth.js"; import { besideNeck, shorter } from "./nape.js";

/** A body: `who`.bin with its later sliders (without them it is as it always was). */
const bodyOf = async (at, who, onBytes) => {
  const [body, ...faces] = await Promise.all([openPack(`${at}${who}.bin`, onBytes), openPack(`${at}${who}.faces.bin`, onBytes).catch(() => null), openPack(`${at}${who}.faces-hand.bin`, onBytes).catch(() => null)]), data = longer(shorter(faces.reduce(withFaces, body)), who); data.sw = besideNeck(data, data); return data;
};
/** The same, with all that is found once for everybody who has it. `fine`: with the hands that are drawn (hands.js). */
export const openBody = async (at, who, onBytes, fine = true) => {
  const data = await bodyOf(at, who, onBytes), figure = new Figure(data); groundOf(figure); facesOf(data, figure.tri); lining(data); data.lowLash = lowLashes(data); if (fine) handsOf(data, who); if (who === "her") delete data.more;   // (only a beard goes by those again)
  return data;
};
/** A head as it was made: what is in its file, where its eyes and lips are, and a mouth that opens where it has one (`mouth`). */
export const openShape = async (at, key, onBytes) => { const [data, edges] = await Promise.all([openPack(`${at}${key}.head.bin`, onBytes), openRims(at, key, onBytes)]); return mouthed({ ...data, ...edges }); };
/** { data, mouth }: with a mouth in it, where it can have one. */
export const mouthed = (data) => { const H = data.rims ? withMouth(data) : null; return { data: H ?? data, mouth: Boolean(H) }; };

/** What some of our face's sliders (`ends`) do to a head (head-shape.js `laid`), on a body as everybody begins with. That body is kept. */
const plain = new Map();
const layShape = async (at, who, H, mixed, ends, over) => { if (!plain.has(who)) { const coming = bodyOf(at, who).then((data) => new Figure(data)); plain.set(who, coming); coming.catch(() => plain.delete(who)); } const f = await plain.get(who), B = f.data.meta.bones.indexOf("head") * 6; return laid(f.data, H, over ? { pos: H.pos } : fitHead(f, { data: H, mixed }), Array.from(f.joints.subarray(B, B + 3)), ends, over); };

/** What can be asked for, each with the place of the files first and who counts the bytes last. */
export const JOBS = { body: (at, onBytes, who, fine) => openBody(at, who, onBytes, fine), shape: (at, onBytes, key) => openShape(at, key, onBytes), laid: (at, _, ...with_) => layShape(at, ...with_), quads: (at, onBytes, name) => openQuads(at + name, onBytes) };
/** The memory of everything in it, to be handed over and not copied. */
export const memoryOf = (what, all = new Set()) => { if (ArrayBuffer.isView(what)) all.add(what.buffer); else if (what && typeof what === "object") for (const v of what instanceof Map ? what.values() : Object.values(what)) memoryOf(v, all); return all; };
