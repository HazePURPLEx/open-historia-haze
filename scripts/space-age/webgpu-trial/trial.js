/*! Open Historia — what every page of the test app has: walking, places, changing the way of drawing, and what a picture costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `window.trial` is what the app round it (app/panel.js) asks.
import { Vector3 } from "three";

const rest = (ms = 0) => new Promise((go) => { setTimeout(go, ms); });
/** Clocks for one renderer. `gl`: its WebGL context, or null for WebGPU. */
export const clockOf = ({ renderer, gl, GPUTimer = null }) => {
  // What a picture costs the graphics card: asked of the card itself, and answered a few pictures later.
  const card = []; let timer = null, open = false, busy = 0; const ext = gl?.getExtension("EXT_disjoint_timer_query_webgl2"), asks = []; if (!gl && renderer.hasFeature("timestamp-query")) timer = new GPUTimer(renderer);
  const begin = () => { if (!gl) { if (timer && busy < 3) { timer.begin(); open = true; } } else if (ext && asks.length < 4) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); asks.push(q); open = true; } };
  const end = () => { if (open) { open = false; if (!gl) { busy += 1; timer.end().then((r) => { busy -= 1; if (r?.delta > 0) card.push(r.delta); }, () => { busy -= 1; }); } else gl.endQuery(ext.TIME_ELAPSED_EXT); } if (ext) while (asks.length && gl.getQueryParameter(asks[0], gl.QUERY_RESULT_AVAILABLE)) { const q = asks.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) card.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); } };
  // No more than two pictures are on their way to the card at once, the same for both: else one that is slow would be asked for more than it can draw.
  const under = []; let queued = 0; const full = () => { if (gl) { while (under.length && gl.getSyncParameter(under[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(under.shift()); queued = under.length; } return queued >= 2; }, sent = () => { if (gl) { under.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); } else { queued += 1; renderer.backend.device.queue.onSubmittedWorkDone().then(() => { queued -= 1; }); } };
  const done = () => (!gl ? renderer.backend.device.queue.onSubmittedWorkDone() : new Promise((go) => { gl.finish(); const p = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); go(); }));
  return { card, begin, end, full, sent, done };
};

/** `ways`: { id: { name, says } }; `views`: [{ name, at, to, fov }]; `make(way, him)`: gives { canvas, size, draw, card, full, sent, done, name, calls, lost, dispose }. */
export const startTrial = ({ name, ways, views, make }) => {
const asked = new URLSearchParams(location.search), host = document.getElementById("play"), him = { eye: new Vector3(), turn: 0, tilt: 0, fov: 58, moment: 16 }; let own = null, view = 0, stopped = asked.has("still"); const dots = asked.has("still") ? 1 : devicePixelRatio;
const stand = (n) => { const v = views[n]; view = n; him.eye.set(...v.at); const d = new Vector3(...v.to).sub(him.eye).normalize(); him.turn = Math.atan2(-d.x, -d.z); him.tilt = Math.asin(d.y); him.fov = v.fov; };
const fit = () => { if (own) own.size(innerWidth, innerHeight, dots); };
let changing = null; const frames = [], work = [];
/** Goes over to another way of drawing, and says how long that took: until its first whole picture was there. */
const use = async (way) => {
  if (changing) await changing; if (own?.way === way) return null; let free; changing = new Promise((go) => { free = go; });
  try { const from = performance.now(); own?.dispose(); own = null; await rest(20); const next = await make(way, him); next.size(innerWidth, innerHeight, dots); const made = performance.now(); next.draw(); await next.done(); next.draw(); await next.done(); host.append(next.canvas); own = next; own.took = { build: Math.round(made - from), all: Math.round(performance.now() - from) }; frames.length = work.length = 0; own.card.length = 0; skip = 2; return own.took; } finally { changing = null; free(); }
};
const middle = (list, part = 0.5) => { if (!list.length) return null; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * part))]; };
const cost = (last = 90) => { const f = frames.slice(-last), c = own?.card.slice(-last) || []; const sum = f.reduce((s, v) => s + v, 0); return own && { way: own.way, perSecond: sum ? Math.round(1000 * f.length / sum) : null, slowest: middle(f, 0.99), card: middle(c), work: middle(work.slice(-last)), pictures: f.length, ...own.calls(), size: `${own.canvas.width} x ${own.canvas.height}`, took: own.took, name: own.name }; };

// Walking about: W A S D, the mouse, Q and E down and up, Shift is faster.
const keys = new Set(); let pulled = null; addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey) return; keys.add(e.code); }); addEventListener("keyup", (e) => keys.delete(e.code)); addEventListener("blur", () => keys.clear());
host.addEventListener("pointerdown", (e) => { pulled = [e.clientX, e.clientY]; host.setPointerCapture(e.pointerId); }); host.addEventListener("pointermove", (e) => { if (!pulled) return; him.turn += (e.clientX - pulled[0]) * 0.0032; him.tilt = Math.max(-1.4, Math.min(1.4, him.tilt + (e.clientY - pulled[1]) * 0.0032)); pulled = [e.clientX, e.clientY]; }); host.addEventListener("pointerup", () => { pulled = null; });
const go = (dt) => { const f = (keys.has("KeyW") || keys.has("ArrowUp")) - (keys.has("KeyS") || keys.has("ArrowDown")), s = (keys.has("KeyD") || keys.has("ArrowRight")) - (keys.has("KeyA") || keys.has("ArrowLeft")), u = keys.has("KeyE") - keys.has("KeyQ"); if (!f && !s && !u) return; const k = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 26 : 6) * dt; him.eye.x += (-Math.sin(him.turn) * Math.cos(him.tilt) * f + Math.cos(him.turn) * s) * k; him.eye.z += (-Math.cos(him.turn) * Math.cos(him.tilt) * f - Math.sin(him.turn) * s) * k; him.eye.y = Math.max(0.6, Math.min(240, him.eye.y + (Math.sin(him.tilt) * f + u) * k)); };

let last = 0, failed = "", skip = 2; const step = (now) => { requestAnimationFrame(step); if (!own || changing || stopped) { last = now; return; } if (own.full()) return; const dt = Math.min(0.1, (now - last) / 1000), whole = now - last; last = now; go(dt); him.moment += dt; const t = performance.now(); try { own.draw(); own.sent(); } catch (error) { failed = String(error?.message || error); console.error(error); stopped = true; return; } work.push(performance.now() - t); if (skip > 0) skip -= 1; else frames.push(whole); if (frames.length > 20000) frames.splice(0, 10000); if (work.length > 20000) work.splice(0, 10000); if (own.card.length > 20000) own.card.splice(0, 10000); };
/** Each way in each place, one after another: `long` milliseconds each, after a short time to settle. */
const measure = async ({ which = Object.keys(ways), places = views.map((_, n) => n).slice(0, 3), long = 5000, tell = () => {} } = {}) => { const rows = []; for (const way of which) { try { tell(ways[way].name); await use(way); } catch (error) { rows.push({ way, error: String(error?.message || error) }); continue; } for (const v of places) { stand(v); him.moment = 16; tell(`${ways[way].name}, ${views[v].name}`); await rest(1200); await own.done(); frames.length = work.length = 0; own.card.length = 0; const t0 = performance.now(); await rest(long); const many = frames.length; await own.done(); const all = performance.now() - t0; rows.push({ view: views[v].name, ...cost(1e9), perSecond: Math.round((1000 * many) / all) || Number(((1000 * many) / all).toFixed(1)) }); } } return rows; };
window.trial = { name, ways: Object.entries(ways).map(([id, w]) => ({ id, name: w.name, says: w.says })), views: views.map((v) => v.name), use, stand, cost, measure, get way() { return own?.way; }, get failed() { return failed || own?.lost[0] || ""; }, get view() { return view; }, still(on = true) { stopped = on; }, at(s) { him.moment = s; }, async once() { own.draw(); await own.done(); }, look(e, to, f) { him.eye.set(...e); const d = new Vector3(...to).sub(him.eye).normalize(); him.turn = Math.atan2(-d.x, -d.z); him.tilt = Math.asin(d.y); him.fov = f ?? him.fov; } };
addEventListener("resize", fit); stand(0); requestAnimationFrame(step);
};
