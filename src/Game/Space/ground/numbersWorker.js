/*! Open Historia — a colony's ground worked out beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked by laidOut.js: { id, what } comes in, { id, numbers } goes back, handed over and not copied.
import { groundNumbers } from "./numbers.js";

globalThis.onmessage = ({ data: { id, what } }) => {
  try {
    const work = groundNumbers(what); let now = work.next(); while (!now.done) now = work.next();
    globalThis.postMessage({ id, numbers: now.value }, Object.values(now.value).filter((one) => ArrayBuffer.isView(one)).map((one) => one.buffer));
  } catch (error) { globalThis.postMessage({ id, problem: String(error?.message || error) }); }
};
