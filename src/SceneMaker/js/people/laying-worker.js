// The laying of hair, away from the page (laying.js). One at a time, in the order they came; one that is no longer wanted is left where it is.
import { laying } from "./laying.js";
const queue = [], dropped = new Set(); let busy = false; const channel = new MessageChannel(), breath = () => new Promise((r) => { channel.port1.onmessage = r; channel.port2.postMessage(0); });
const go = async () => {
  busy = true;
  while (queue.length) {
    const { id, work } = queue.shift(); if (dropped.delete(id)) continue;
    try { const todo = laying(work); let r, from = performance.now(); do { r = todo.next(); if (!r.done && performance.now() - from > 25) { await breath(); from = performance.now(); if (dropped.has(id)) break; } } while (!r.done);
      if (r.done) postMessage({ id, hair: work.hair, rests: work.rests, bones: r.value }, [work.hair.buffer, work.rests.buffer]); } catch (e) { postMessage({ id, error: String(e?.message || e) }); }
    dropped.delete(id);
  }
  busy = false;
};
onmessage = ({ data }) => { if (data.drop) { const at = queue.findIndex((q) => q.id === data.drop); if (at >= 0) queue.splice(at, 1); else if (busy) dropped.add(data.drop); return; } queue.push(data); if (!busy) go(); };
