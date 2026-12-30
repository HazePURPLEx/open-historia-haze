// The laying of hair (drape.js) beside the page: for long hair it is a third of a second and more, and the page stood still for it or did it in bits between pictures. Here it goes to a worker, with all it needs
// copied as it is at that moment; where there is none (the tests, an old browser) or it breaks, the page does it itself, as it always did. Either way the same work and the same numbers.
import { atNape, draping, following, standing, turned } from "./drape.js";

/** What there is to do, in small steps. `hair` and `rests` are filled in; gives back the hair's new bones, and which way it runs and faces (`tan`, `nor`) where those are given: only then are its locks rounded over the shoulder. `on`: what it can lie on, [{ pos, nor }], or nothing (a close cut stays where it is, with its own bones); `skins`: whose bones it goes with, [{ pos, I, W }]; `nape`: the skin a close cut lies on, { skin: { pos, I, W }, top }, whose bones it then goes with (atNape).
 *  (Over a hood or a roll neck it goes with that from halfway up what is laid there: with her head turned, the hair on the far side went through it.) */
export function* laying({ hair, rests, on, top, skins, I, W, as, tris, head, plaited, tan, nor, nape }) {
  if (nape) { ({ I, W } = atNape(hair, nape.skin, I, W, nape.top)); yield; }
  if (!on.length) return { I, W }; const hung = hair.slice(), up = standing(on, top); yield* draping(hair, up.on, top, rests, up.high, tan ? tris : null);
  const bones = yield* following(hair, (top + up.high) / 2, skins, I, W, as, tris, head, plaited); yield; return tan ? Object.assign(bones, turned(tris, hung, hair, tan, nor)) : bones;
}

let worker = null, broken = false, last = 0; const waiting = new Map();
const failed = (e) => { broken = true; worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); for (const w of all) w.no(e); };
/** The worker, started ahead of the first hair there is for it. */
export const readyBeside = () => {
  if (worker || broken || typeof Worker === "undefined" || !globalThis.document) return worker;
  try { worker = new Worker(new URL("./laying-worker.js", import.meta.url), { type: "module", name: "openhistoria-hair" }); worker.onmessage = ({ data }) => { const w = waiting.get(data.id); if (!w) return; waiting.delete(data.id); if (data.error) w.no(new Error(data.error)); else w.yes(data); }; worker.onerror = worker.onmessageerror = (e) => failed(new Error(e?.message || "the worker for hair")); } catch (e) { failed(e); }
  return worker;
};
/** One laying there: { done: a promise of { hair, rests, bones }, drop() }, or null where the page has to do it. */
export const beside = (work) => {
  if (!readyBeside()) return null; const id = ++last, done = new Promise((yes, no) => waiting.set(id, { yes, no }));
  try { worker.postMessage({ id, work }); } catch (e) { waiting.delete(id); broken = true; return null; }
  return { done, drop: () => { if (waiting.delete(id)) worker?.postMessage({ drop: id }); } };
};
