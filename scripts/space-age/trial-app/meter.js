/*! Open Historia — the trial app for the made worlds: how smoothly the way down from space runs on this computer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only in the trial app: first.cjs puts it into the page, the game knows nothing of it. The way down is drawn by a worker (made/travel/descentWorker.js), and after the clouds by the page: it takes the time of every
// picture of both, and ten seconds after he stands in the city it shows what came out and tells it to first.cjs, which writes it into a file beside the program.
(() => {
  if (window.fateMeter) return; window.fateMeter = true;
  const Own = window.Worker, STANDS = 10000, SHOWN = 60000, BEFORE = 45000; let run = null;
  // (The flight before it too, its last three quarters of a minute: meanwhile the city is being made.)
  const flown = []; let last = 0; const flies = (now) => { requestAnimationFrame(flies); if (last && !run) { flown.push([now, now - last]); while (now - flown[0][0] > BEFORE) flown.shift(); } last = now; }; requestAnimationFrame(flies);
  const of = (times) => { if (times.length < 2) return null; const all = times.reduce((sum, each) => sum + each, 0), sorted = [...times].sort((a, b) => a - b), at = (share) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]; return { a: Math.round((times.length / all) * 1000), slow: Math.round(1000 / at(0.99)), most: Math.round(sorted.at(-1)), stops: times.filter((each) => each > 100).length, s: Math.round(all / 1000) }; };
  const line = (name, one) => (one ? `${name}: ${one.a} pictures a second for ${one.s} s, the slowest hundredth ${one.slow} a second, longest stop ${one.most} ms, ${one.stops} stops over 100 ms` : `${name}: nothing measured`);
  const card = () => { const gl = document.createElement("canvas").getContext("webgl2"), says = gl?.getExtension("WEBGL_debug_renderer_info"), name = says ? gl.getParameter(says.UNMASKED_RENDERER_WEBGL) : "unknown"; gl?.getExtension("WEBGL_lose_context")?.loseContext(); return name; };
  const shows = () => {
    const { at, beside, page, before } = run, secs = (from, to) => (at[from] && at[to] ? `${((at[to] - at[from]) / 1000).toFixed(1)} s` : "not known"), text = [
      "THE WAY DOWN ON THIS COMPUTER", line("Flying before it", of(before)), line("Dive, glow and clouds", of(beside)), `Waiting inside the clouds: ${secs("closed", "white")}`, line("The city comes nearer, landing", of(page.lands)), line("Standing in the city", of(page.walk)), `Graphics card: ${card()}`, `Window: ${window.innerWidth} x ${window.innerHeight}, ${window.devicePixelRatio} to one`,
    ].join("\n"); run = null; console.log(`[fate-meter]${text}`);
    const box = document.createElement("pre"); box.textContent = `${text}\n\nA picture of this is all that is needed. It goes away by itself.`; Object.assign(box.style, { position: "fixed", left: "24px", top: "24px", zIndex: "20000", margin: "0", padding: "18px 22px", maxWidth: "min(720px, 90vw)", whiteSpace: "pre-wrap", pointerEvents: "none", background: "#0c1a20", border: "1px solid #4fb3a5", color: "#e8f4f1", font: "15px/1.6 system-ui, sans-serif" }); document.body.append(box); setTimeout(() => box.remove(), SHOWN);
  };
  const watches = (now) => {
    if (!run) return; requestAnimationFrame(watches); const took = now - run.last; run.last = now; if (!run.at.opens) return; const stage = document.querySelector(".oh-city")?.dataset.stage;
    if (stage === "walk") { run.at.walk ||= now; if (now - run.at.walk > STANDS) { shows(); return; } run.page.walk.push(took); } else if (now > run.at.opens) run.page.lands.push(took);
  };
  window.Worker = class extends Own {
    constructor(url, how) {
      super(url, how); if (!/descentWorker/.test(String(url))) return; const mine = (run = { at: {}, before: flown.splice(0).map(([, took]) => took), beside: [], page: { lands: [], walk: [] }, last: performance.now() }), says = super.postMessage.bind(this); requestAnimationFrame(watches); says({ counts: true });
      this.addEventListener("message", ({ data }) => { if (typeof data === "string") mine.at[data] = performance.now(); if (data === "over") says({ counts: "tell" }); if (data?.times) mine.beside = data.times; });
      this.postMessage = (told, ...more) => { for (const key of ["goes", "ends", "opens"]) if (told?.[key]) mine.at[key] = performance.now(); says(told, ...more); };
    }
  };
})();
