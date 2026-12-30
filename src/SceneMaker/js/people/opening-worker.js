// What people are made of, opened away from the page (opening.js). Several at a time, as they come.
import { JOBS, memoryOf } from "./opened.js";
globalThis.onmessage = async ({ data: { id, job, at, with: rest } }) => {
  let bytes = 0; try { const made = await JOBS[job](at, (n) => { bytes += n; }, ...rest); globalThis.postMessage({ id, made, bytes }, [...memoryOf(made)]); } catch (e) { globalThis.postMessage({ id, error: String(e?.message || e) }); }
};
