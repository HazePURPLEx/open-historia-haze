// Faces put together away from the page (mixing.js), one at a time, in the order they came. What it has opened stays here (Mixer keeps the last few heads).
import { Mixer } from "./mixed.js";
import { bitmapOf } from "./data.js"; import { mouthed } from "./opened.js";
const mixers = new Map(); let turn = Promise.resolve(), bytes = 0;
const make = async ({ id, at, who, key, mix }) => {
  try { let mixer = mixers.get(at); if (!mixer) mixers.set(at, mixer = new Mixer(at, (n) => { bytes += n; }, true)); bytes = 0; const { data, colour, slopes } = await mixer.open(who, key, mix), pictures = await Promise.all([colour, slopes].map(bitmapOf));
    globalThis.postMessage({ id, made: { ...mouthed(data), colour: pictures[0], slopes: pictures[1] }, bytes }, pictures); } catch (e) { globalThis.postMessage({ id, error: String(e?.message || e) }); }
};
globalThis.onmessage = ({ data }) => { turn = turn.then(() => make(data)); };
