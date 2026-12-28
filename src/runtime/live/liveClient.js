/*! Open Historia — asking the worker that works out the days ahead © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// openChain() → { ask(what, message), close() }: one worker for as long as time runs (liveWorker.js, liveChain.js).
export const openChain = () => {
  const worker = new Worker(new URL("./liveWorker.js", import.meta.url), { type: "module", name: "openhistoria-live-time" }), waiting = new Map();
  let sent = 0, broken = null;
  const fail = (reason) => { broken = new Error(reason); for (const { reject } of waiting.values()) reject(broken); waiting.clear(); };
  worker.onmessage = ({ data: { id, answer, error } }) => { const one = waiting.get(id); if (!one) return; waiting.delete(id); if (error) one.reject(new Error(error)); else one.resolve(answer); };
  worker.onerror = (event) => { event?.preventDefault?.(); fail(String(event?.message || "Time could not be worked out.")); };
  worker.onmessageerror = () => fail("Time could not be worked out.");
  return {
    ask: (what, message = {}) => new Promise((resolve, reject) => { if (broken) { reject(broken); return; } sent += 1; waiting.set(sent, { resolve, reject }); try { worker.postMessage({ id: sent, what, message }); } catch (error) { waiting.delete(sent); reject(error); } }),
    close: () => { worker.terminate(); fail("Time was stopped."); },
  };
};
