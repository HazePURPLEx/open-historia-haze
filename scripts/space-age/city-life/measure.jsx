/*! Open Historia — the page of the Liss' city: how fast it runs, shown while one walks, and parts of it left out one at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only on the trial page, never in the game. It listens in on what cityWalk.js does for every picture: how long the processor was at it, how long the graphics card (where the browser says so), which picture took longest and where he stood.
import React, { useEffect, useReducer } from "react";

const PARTS = ["F2", "F3", "F4", "F5"];
const browserOf = () => { const it = navigator.userAgent; return /Firefox\/(\d+)/.exec(it)?.slice(0, 2).join(" ").replace(/^.*\//, "Firefox ").replace(/ \d+$/, "") || (/Edg\/(\d+)/.test(it) ? `Edge ${RegExp.$1}` : /Chrome\/(\d+)/.test(it) ? `Chrome ${RegExp.$1}` : "Browser"); };
/** Listens in on a walk. Gives { said, parts, turn(id), tier(name), dispose }. */
export const listen = (walk) => {
  const { made } = walk, gl = made.renderer.getContext(), timer = gl.getExtension("EXT_disjoint_timer_query_webgl2"), asked = [], shown = [], stops = [], began = performance.now(); let worked = 0, card = null, last = 0, open = null, told = { triangles: 0, calls: 0 };
  const place = () => { const near = walk.places.all.map((one) => [Math.hypot(one.at[0] - walk.me.x, one.at[1] - walk.me.z), one.name]).sort((a, b) => a[0] - b[0])[0]; return `${walk.ride ? "in the train" : walk.inside() ? `inside ${near[1]}` : `${Math.round(near[0])} m from ${near[1]}`} (${Math.round(walk.me.x)}, ${Math.round(walk.me.z)})`; };
  const step = walk.step, draw = walk.draw, small = walk.small, show = walk.rooms.show, out = new Set();
  walk.step = (...a) => { const now = performance.now(); if (last) { const ms = now - last; shown.push([now, ms, worked]); while (shown.length && now - shown[0][0] > 1000) shown.shift(); if (ms > 50 && document.visibilityState === "visible") { stops.push({ at: (now - began) / 1000, ms, worked, where: place() }); } } last = now; worked = 0; step(...a); worked += performance.now() - now; };
  walk.draw = (...a) => {
    const now = performance.now(); if (timer && !open && asked.length < 6) { open = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, open); } told = draw(...a) || told; if (open) { gl.endQuery(timer.TIME_ELAPSED_EXT); asked.push(open); open = null; }
    while (asked.length && gl.getQueryParameter(asked[0], gl.QUERY_RESULT_AVAILABLE)) { const one = asked.shift(); if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(one, gl.QUERY_RESULT) / 1e6; card = card === null ? ms : card * 0.9 + ms * 0.1; } gl.deleteQuery(one); } worked += performance.now() - now; return told;
  };
  walk.small = (...a) => { if (out.has("map")) { a[0].getContext("2d").clearRect(0, 0, 4000, 4000); return; } const now = performance.now(); small(...a); worked += performance.now() - now; };
  const { crowd } = walk, crowdStep = crowd?.step, crowdShow = crowd?.show, parts = [["people", "People"], ["rooms", "Gun shop, restaurant and club"], ["traffic", "Trains and ships"], ["map", "Small map"]];
  const turn = (id) => { const goes = out.has(id); if (goes) out.delete(id); else out.add(id); if (id === "people" && crowd) { crowd.step = goes ? crowdStep : () => {}; crowd.show = goes ? crowdShow : () => {}; if (!goes) { crowd.figures.all(false); for (const { one } of crowd.near?.bodies || []) if (one) one.view.group.visible = false; } } if (id === "rooms") { walk.rooms.show = goes ? show : () => {}; if (!goes) for (const { it } of walk.rooms.all) if (it) it.group.visible = false; } if (id === "traffic") made.traffic(goes); };
  return {
    parts, out, stops, turn, get tier() { return made.tier || (made.high ? "maximum" : "low"); },
    said() { const n = shown.length, mean = (k) => (n ? shown.reduce((sum, one) => sum + one[k], 0) / n : 0); return { rate: n ? 1000 / mean(1) : 0, cpu: mean(2), card, worst: n ? Math.max(...shown.map((one) => one[1])) : 0, triangles: told.triangles, calls: told.calls, size: `${gl.drawingBufferWidth} x ${gl.drawingBufferHeight}`, browser: browserOf() }; },
  };
};
/** On the screen from the start; F7 puts it away. F2 to F5 leave out a part, F6 changes the graphics setting. */
export function Measure({ walk }) {
  const [, again] = useReducer((n) => n + 1, 0), [it] = React.useState(() => listen(walk)), [on, setOn] = React.useState(true), [busy, setBusy] = React.useState(false);
  useEffect(() => { const beat = setInterval(again, 400); return () => clearInterval(beat); }, []);
  useEffect(() => { const key = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "")) return; if (/^F[2-7]$/.test(e.code)) e.preventDefault(); if (e.code === "F7") setOn((was) => !was); const n = PARTS.indexOf(e.code); if (n >= 0) { it.turn(it.parts[n][0]); again(); } if (e.code === "F6" && !busy) { setBusy(true); setTimeout(async () => { walk.made.graphics({ maximum: "medium", medium: "low", low: "maximum" }[it.tier]); await walk.made.prepare(); setBusy(false); }, 60); } }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [it, walk, busy]);
  if (!on) return null; const said = it.said(), worst = [...it.stops].sort((a, b) => b.ms - a.ms)[0];
  return <aside className="measure"><b>{Math.round(said.rate)} pictures a second</b><p>Processor {said.cpu.toFixed(1)} ms, graphics card {said.card === null ? "not told by this browser" : `${said.card.toFixed(1)} ms`}</p><p>{said.browser}, {said.size}, {(said.triangles / 1e6).toFixed(1)} million triangles in {said.calls} pieces</p>
    <p>{it.stops.length} pictures took longer than 50 ms{worst ? `. The longest: ${Math.round(worst.ms)} ms after ${Math.round(worst.at)} s, processor ${Math.round(worst.worked)} ms, ${worst.where}` : ""}</p>{it.stops.length > 1 && <p>Last: {it.stops.slice(-3).map((one) => `${Math.round(one.ms)} ms at ${Math.round(one.at)} s`).join(", ")}</p>}
    <ul>{it.parts.map(([id, name], n) => <li key={id} data-out={it.out.has(id) || undefined}><kbd>{PARTS[n]}</kbd>{name}<i>{it.out.has(id) ? "off" : "on"}</i></li>)}<li><kbd>F6</kbd>Graphics<i>{busy ? "wait" : it.tier}</i></li><li><kbd>F7</kbd>Put this away</li></ul></aside>;
}
