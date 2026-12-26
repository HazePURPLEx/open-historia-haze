// Puts the four parts together: the place, the people, the movement and the page. In his game this is the one thing that is called:
//   const maker = await openMaker(element, { base, ask, you, known, here, only, reach, back, real, portrait });   …   maker.dispose();
import { createCrew } from "./crew.js";
import { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, blankPose, blankAnimation, copyPose, mend, mendAnimation } from "./move/move.js";
import { createLoading, startPage } from "./page/page.js";
import { loadPeople, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE, HEADS, WHOLE_HEADS, BEAUTY, SCARS } from "./people/people.js";
import { KINDS as EXTRAS, MOST as EXTRAS_MOST, FREE_MOST, SLIDERS as EXTRA_SLIDERS, SPOTS as EXTRA_SPOTS, mendAll as mendExtras, soundTo as placeFrom, staysApart } from "./parts/parts.js";
import { mendPieces, PIECES, PIECES_MOST, PIECE_SLIDERS } from "./parts/pieces.js";
import { loadInside } from "./people/inside.js";
import { createStage } from "./stage/stage.js";

export const lists = { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE, HEADS, WHOLE_HEADS, BEAUTY, SCARS, blankPose, blankAnimation, copyPose, mend, mendAnimation, EXTRAS, EXTRAS_MOST, FREE_MOST, EXTRA_SLIDERS, EXTRA_SPOTS, mendExtras, placeFrom, staysApart, PIECES, PIECES_MOST, PIECE_SLIDERS, mendPieces };
const weak = () => (globalThis.navigator?.deviceMemory || 8) < 4 || (globalThis.navigator?.hardwareConcurrency || 8) < 4;

export const openMaker = async (root, { base = "assets/", ask = null, you = "", known = [], here = null, only = "", wearing = null, reach, back = null, photos = null, real = () => null, portrait = null, light = weak(), quality = "auto" } = {}) => {
  let canvas = root.querySelector("canvas"); if (!canvas) { canvas = document.createElement("canvas"); root.prepend(canvas); }
  const loading = createLoading(root); let stage = null, cast = null, crew = null, page = null;
  const dispose = () => { page?.dispose(); crew?.dispose(); cast?.dispose(); stage?.dispose(); page = crew = cast = stage = null; };
  try {
    const part = { room: 0, people: 0 }, tell = () => loading.at(part.room * .4 + part.people * .6, part.people < 1 ? "Getting everybody dressed" : "Nearly there");
    loading.at(.02, "Getting the room ready");
    [stage, cast] = await Promise.all([createStage(canvas, { base, quality }).then((s) => { part.room = 1; tell(); return s; }), loadPeople({ light, base, onProgress: (k) => { part.people = k; tell(); } })]);
    crew = createCrew({ cast, stage, insides: () => loadInside({ base }) }); await stage.ready();   // (what draws them is made ready while the bar still shows, not in one long stop after it)
    page = startPage({ root, canvas, stage, crew, base, lists, ask, you, known, here, only, wearing, back, photos, real, portrait, xray: only !== "portrait", ...(reach ? { reach } : {}) }); loading.done(); setTimeout(() => stage?.getOthersReady(cast.textures), 600);
  } catch (e) { console.error(e); dispose(); loading.failed(/webgl/i.test(String(e?.message)) ? "This browser can't show 3D. Try Chrome, Edge or Safari." : "Something didn't load. Check your connection and try again.", () => location.reload()); return null; }
  return { dispose, stage, get mover() { return crew?.mover; }, crew, get people() { return cast; }, page };
};
