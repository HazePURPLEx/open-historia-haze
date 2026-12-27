/*! Open Historia — the scene maker got ready while he plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The maker takes seconds to open: its files, the room, the people, and what draws them. All of that but who is in the scene is the same every time, so it is made
// beforehand (SceneMaker/js/main.js getReady), out of sight, a piece at a time, and only while he leaves the mouse and the keys alone. It takes memory for as long as
// it waits, so it is only done for somebody who uses the maker, on a machine that can spare it, and it is given back when he leaves his game.
import { isConstrainedDevice } from "../../runtime/deviceProfile.js";
import { madeLists } from "../../runtime/makerKeep.js";
import { roomsReady } from "./sceneRooms.js";

export const MAKER_BASE = "/scene-maker/assets/";
const USED = "oh_maker_used", FIRST = 20_000, AGAIN = 15_000, STILL = 3_000;
const TOUCHES = ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"];

/** Whether this is worth doing: he has opened the maker here before, or has people or scenes of his own in it. */
export const usesMaker = async ({ storage = globalThis.localStorage, lists = madeLists } = {}) => {
  try { if (storage?.getItem(USED)) return true; } catch { /* storage blocked: by what he has made, then */ }
  for (const list of ["people", "scenes"]) if ((lists.now(list) || await lists.load(list).catch(() => [])).length) return true;
  return false;
};

/** Gives a promise of the next moment nobody has touched anything for `still` ms and the page is in sight. */
export const createQuiet = ({ target = globalThis, still = STILL, page = globalThis.document, now = () => performance.now(), wait = (f, ms) => setTimeout(f, ms), idle = globalThis.requestIdleCallback ? (f) => globalThis.requestIdleCallback(f, { timeout: 1000 }) : (f) => setTimeout(f, 30) } = {}) => {
  let last = now(), gone = false; const touched = () => { last = now(); }; for (const kind of TOUCHES) target.addEventListener(kind, touched, { passive: true, capture: true });
  const quiet = () => new Promise((done) => { const look = () => { if (gone) return; const left = still - (now() - last); if (left > 0) wait(look, left + 20); else if (page?.visibilityState === "hidden") wait(look, 1000); else idle(done); }; look(); });
  return { quiet, stop: () => { gone = true; for (const kind of TOUCHES) target.removeEventListener(kind, touched, { capture: true }); } };
};

// How many windows of the maker are open: nothing is got ready beside one.
let open = 0, rooms = 0, soon = null;
/** A picture of a scene is on the screen, a room of its own in memory: nothing is begun beside it, and what is on its way waits till it is shut (what is there already stays: he may open the maker from it). */
export const sceneOpened = () => { rooms += 1; return () => { rooms -= 1; if (!rooms) soon?.(AGAIN); }; };
export const makerOpened = () => { open += 1; try { globalThis.localStorage?.setItem(USED, "1"); } catch { /* storage blocked */ } return () => { open -= 1; soon?.(AGAIN); }; };

/** While a game is on the screen. Gives what stops it and gives the memory back. */
export const keepMakerReady = ({ bring = async () => { await roomsReady(); return import("../../SceneMaker/js/main.js"); }, uses = usesMaker, poor = isConstrainedDevice, first = FIRST, wait = 1000, watch = createQuiet } = {}) => {
  if (poor()) return () => {};
  let gone = false, timer = 0, maker = null; const { quiet, stop } = watch(), breathe = async () => { do { if (rooms) await new Promise((done) => setTimeout(done, wait)); else await quiet(); } while (rooms && !gone); };
  const go = async () => { try { if (!await uses()) return; await quiet(); if (gone || open || rooms) return; maker = await bring(); await quiet(); if (gone || open || rooms) return; await maker.getReady({ base: MAKER_BASE, breathe }); } catch (error) { console.warn("The scene maker couldn't be got ready beforehand.", error); } };
  const again = soon = (ms) => { clearTimeout(timer); if (!gone) timer = setTimeout(() => void go(), ms); }; again(first);
  return () => { gone = true; clearTimeout(timer); stop(); if (soon === again) soon = null; maker?.letGo(); };
};
