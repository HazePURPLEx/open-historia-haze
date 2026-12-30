// Puts the four parts together: the place, the people, the movement and the page. In his game this is the one thing that is called:
//   const maker = await openMaker(element, { base, ask, you, known, portraits, races, here, only, reach, back, real, portrait });   …   maker.dispose();
import { mostOf } from "../../runtime/rules/numbers.js";
import { createCrew, firstTwo } from "./crew.js";
import { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, blankPose, blankAnimation, copyPose, mend, mendAnimation } from "./move/move.js";
import { createLoading, startPage } from "./page/page.js";
import { loadPeople, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE, WHOLE_HEADS } from "./people/people.js";
import { KINDS as EXTRAS, SLIDERS as EXTRA_SLIDERS, SPOTS as EXTRA_SPOTS, mendAll as mendExtras, soundTo as placeFrom, staysApart } from "./parts/parts.js";
import { mendPieces, PIECES, PIECE_SLIDERS } from "./parts/pieces.js";
import { loadInside } from "./people/inside.js";
import { createStage } from "./stage/stage.js";

export const lists = { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE, WHOLE_HEADS, blankPose, blankAnimation, copyPose, mend, mendAnimation, EXTRAS, get EXTRAS_MOST() { return mostOf("m-parts"); }, get FREE_MOST() { return mostOf("m-drawn"); }, get PIECES_MOST() { return mostOf("m-moved"); }, EXTRA_SLIDERS, EXTRA_SPOTS, mendExtras, placeFrom, staysApart, PIECES, PIECE_SLIDERS, mendPieces };
const weak = () => (globalThis.navigator?.deviceMemory || 8) < 4 || (globalThis.navigator?.hardwareConcurrency || 8) < 4;


// --- Got ready beforehand ------------------------------------------------------------------------------------------------------------------------
// The room, the people and what draws them, as openMaker begins with, but on a canvas nobody sees: made while he does something else, a piece at a time with
// `breathe()` waited for between the pieces, and handed to the next openMaker, which then has little left to do. One is kept at most; nobody is dressed in it and nothing is drawn.
let kept = null; const lost = (one) => { if (kept === one) kept = null; one.gone = true; one.crew?.dispose(); one.cast?.dispose(); one.stage?.dispose(); one.crew = one.cast = one.stage = null; };
/** Begins it, if there is none. `breathe`: gives a promise of the next quiet moment. Gives a promise of whether it is there. */
export const getReady = ({ base = "assets/", breathe = () => new Promise((done) => setTimeout(done, 50)), quality = "auto" } = {}) => {
  if (kept) return kept.done; if (weak()) return Promise.resolve(false);
  const one = kept = { base, quality, canvas: document.createElement("canvas"), stage: null, cast: null, crew: null, gone: false, hurry: false, there: false, told: null, k: 0 }, tell = (k) => { one.k = k; one.told?.(k); };
  const next = async () => { if (!one.hurry) await Promise.race([breathe(), new Promise((done) => { one.now = done; })]); if (one.gone) throw new Error("not wanted any more"); };
  one.canvas.addEventListener("webglcontextlost", () => { if (kept === one) lost(one); }, { once: true });   // (the browser took its memory back while it waited)
  one.done = (async () => {
    one.stage = await createStage(one.canvas, { base, quality }); tell(.4); await next(); one.cast = await loadPeople({ base, onProgress: (k) => tell(.4 + k * .4) }); await next();
    const first = await firstTwo(one.cast); await next(); one.crew = createCrew({ first, cast: one.cast, stage: one.stage, insides: () => loadInside({ base }) }); tell(.9); await next(); await one.stage.ready(); if (one.gone) throw new Error("not wanted any more"); one.there = true; return true;
  })().catch((e) => { if (!one.gone) console.warn("The scene maker couldn't be got ready beforehand.", e); lost(one); return false; });
  return one.done;
};
/** Gives back what was got ready and not used. */
export const letGo = () => { if (kept) lost(kept); };
// What was got ready, taken over: as it is, or, where it is still on its way, as soon as it can be.
const taken = async ({ base, light, quality }, tell) => { const one = kept; if (!one || light || one.base !== base || one.quality !== quality) return null; one.hurry = true; one.now?.(); one.told = tell; tell(one.k); if (!(await one.done) || one.gone) return null; if (kept === one) kept = null; return one; };

// Whoever was dressed while it waited isn't who it is opened for: they are unseen (`standsIn`) till the page has dressed them, or a stranger stood there under somebody's name while hers were still loading.
export const unseen = (crew) => { for (const c of crew.all()) for (const who of Object.values(c.people)) { who.standsIn = true; who.root.visible = false; } };

export const openMaker = async (root, { base = "assets/", ask = null, you = "", known = [], portraits = [], races = [], here = null, only = "", wearing = null, reach, back = null, photos = null, real = () => null, barred = () => "", portrait = null, light = weak(), quality = "auto" } = {}) => {
  const loading = createLoading(root); let stage = null, cast = null, crew = null, page = null;
  const dispose = () => { page?.dispose(); crew?.dispose(); cast?.dispose(); stage?.dispose(); page = crew = cast = stage = null; };
  try {
    const part = { room: 0, people: 0 }, tell = () => loading.at(part.room * .4 + part.people * .6, part.people < 1 ? "Getting everybody dressed" : "Nearly there");
    loading.at(.02, "Getting the room ready");
    const before = await taken({ base, light, quality }, (k) => loading.at(k, "Nearly there")); let canvas = root.querySelector("canvas"); if (before) { canvas?.remove(); ({ canvas, stage, cast, crew } = before); root.prepend(canvas); unseen(crew); } else {
      if (!canvas) { canvas = document.createElement("canvas"); root.prepend(canvas); }
      [stage, cast] = await Promise.all([createStage(canvas, { base, quality }).then((s) => { part.room = 1; tell(); return s; }), loadPeople({ light, base, onProgress: (k) => { part.people = k; tell(); } })]);
      crew = createCrew({ first: await firstTwo(cast), cast, stage, insides: () => loadInside({ base }) }); await stage.ready(); }   // (what draws them is made ready while the bar still shows, not in one long stop after it)
    page = startPage({ root, canvas, stage, crew, base, lists, ask, you, known, portraits, races, here, only, wearing, back, photos, real, barred, portrait, xray: only !== "portrait", ...(reach ? { reach, use: reach } : {}) }); loading.done(); setTimeout(() => stage?.getOthersReady(cast.textures), 600);
  } catch (e) { console.error(e); dispose(); loading.failed(/webgl/i.test(String(e?.message)) ? "This browser can't show 3D. Try Chrome, Edge or Safari." : "Something didn't load. Check your connection and try again.", () => location.reload()); return null; }
  return { dispose, stage, get mover() { return crew?.mover; }, crew, get people() { return cast; }, page };
};
