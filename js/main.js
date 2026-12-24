// Puts the four parts together: the place, the people, the movement and the page. In his game this is the one thing that is called:
//   const maker = await openMaker(element, { base, ask, reach });   …   maker.dispose();
import { createMover, ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, blankPose, blankAnimation, copyPose, mend, mendAnimation } from "./move/move.js";
import { createLoading, startPage } from "./page/page.js";
import { loadPeople, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE } from "./people/people.js";
import { createStage } from "./stage/stage.js";

export const lists = { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE, blankPose, blankAnimation, copyPose, mend, mendAnimation };
const weak = () => (globalThis.navigator?.deviceMemory || 8) < 4 || (globalThis.navigator?.hardwareConcurrency || 8) < 4;

export const openMaker = async (root, { base = "assets/", ask = null, reach, light = weak(), quality = "auto" } = {}) => {
  let canvas = root.querySelector("canvas"); if (!canvas) { canvas = document.createElement("canvas"); root.prepend(canvas); }
  const loading = createLoading(root); let stage = null, cast = null, mover = null, page = null;
  const dispose = () => { page?.dispose(); mover?.dispose(); cast?.dispose(); stage?.dispose(); page = mover = cast = stage = null; };
  try {
    const part = { room: 0, people: 0 }, tell = () => loading.at(part.room * .4 + part.people * .6, part.people < 1 ? "Getting everybody dressed" : "Nearly there");
    loading.at(.02, "Getting the room ready");
    [stage, cast] = await Promise.all([createStage(canvas, { base, quality }).then((s) => { part.room = 1; tell(); return s; }), loadPeople({ light, onProgress: (k) => { part.people = k; tell(); } })]);
    const people = { him: cast.create("him"), her: cast.create("her") }; for (const who of ["him", "her"]) stage.setPerson(who, people[who]);
    mover = createMover({ ground: stage.ground, places: () => stage.places }); mover.attach("him", people.him); mover.attach("her", people.her);
    page = startPage({ root, canvas, stage, people, mover, lists, ask, ...(reach ? { reach } : {}) }); loading.done();
  } catch (e) { console.error(e); dispose(); loading.failed(/webgl/i.test(String(e?.message)) ? "This browser can't show 3D. Try Chrome, Edge or Safari." : "Something didn't load. Check your connection and try again.", () => location.reload()); return null; }
  return { dispose, stage, mover, get people() { return cast; }, page };
};
