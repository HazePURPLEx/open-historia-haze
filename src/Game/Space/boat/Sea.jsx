/*! Open Historia — going from island to island on the Liss' world in one of their boats © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Stands in place of made/doings/CityWalk.jsx and takes the same, but for `city`: here it is `first`, the key of the place he comes down to (made/planet/list.js), and `options` is asked for each place anew; `without`: keys of places one can't sail to from here.
// Out on the sea his map also lists the other islands. He picks one, the boat rushes across (crossing.js), the place he leaves is put away and the other is made meanwhile, and he comes to it at the wheel. Nothing of it is written into the save.
import React, { useCallback, useEffect, useRef, useState } from "react";
import CityWalk from "../made/doings/CityWalk.jsx";
import { fetchPlace, placesFrom, PRISONS } from "../made/planet/list.js";
import { heldOn } from "../../../runtime/space/age/held.js";
import { createHum } from "./hum.js";
import "./sea.css";

const LEAST = 9000, wait = (ms) => new Promise((go) => { window.setTimeout(go, ms); }), SIDES = { KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" }, sizeNow = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)];
const beside = () => new Worker(new URL("./crossingWorker.js", import.meta.url), { type: "module" });

/** The crossing on `canvas`: beside the page, or in it where that can't be. `tell("ready" | "over")`. */
const begins = (canvas, { hour, graphics, base, calm, crossing: { worker = beside, land = "" } = {} }, tell) => {
  const [w, h, ratio] = sizeNow(), how = { hour, base: new URL(base || "/", window.location.href).href, calm, graphics: ["low", "light"].includes(graphics) ? "low" : "medium" }; let own = null, sea = null, gone = false, frame = 0, held = {}, goes = false;
  if (canvas.transferControlToOffscreen && typeof Worker !== "undefined") {
    const off = canvas.transferControlToOffscreen(); own = worker(); own.onmessage = ({ data }) => { if (gone) return; if (data?.wrong) { console.error("[crossing]", data.wrong); tell("wrong"); } else tell(data); }; own.onerror = (error) => { console.error("[crossing]", error.message); if (!gone) tell("wrong"); }; own.postMessage({ start: { ...how, canvas: off, w, h, ratio }, land }, [off]);
    return { size: () => own.postMessage({ size: sizeNow() }), held: (to) => own.postMessage({ held: to }), goes: () => own.postMessage({ goes: true }), ends: () => own.postMessage({ ends: true }), dispose() { gone = true; own.postMessage({ stop: true }); } };
  }
  void import("./crossing.js").then(async ({ createCrossing }) => { if (gone) return; sea = createCrossing({ ...how, canvas, ...(land ? { worker: () => new Worker(land, { type: "module" }) } : {}) }); sea.size(w, h, ratio); await sea.ready(); if (gone) return; let last = performance.now(), told = false; const turn = (now) => { if (gone) return; frame = requestAnimationFrame(turn); const dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now; if (!goes) return; sea.step(dt, held); sea.draw(dt); if (sea.over && !told) { told = true; tell("over"); } }; frame = requestAnimationFrame(turn); tell("ready"); }).catch((error) => { console.error("[crossing]", error); if (!gone) tell("wrong"); });
  return { size: () => sea?.size(...sizeNow()), held: (to) => { held = to; }, goes: () => { goes = true; }, ends: () => sea?.ends(), dispose() { gone = true; cancelAnimationFrame(frame); sea?.dispose(); } };
};

/** How far it still is: it runs down fast at first and waits for the other place near the end. */
function Left({ km, ends }) {
  const [left, setLeft] = useState(km), at = useRef({ from: 0, last: km }); useEffect(() => { let frame = 0; const began = performance.now(); at.current.from = at.current.last; const turn = (now) => { frame = requestAnimationFrame(turn); const t = (now - began) / 1000, to = ends ? Math.max(0, at.current.from * (1 - t / 2.6)) : km * (0.05 + 0.95 * Math.exp(-t / 10)); if (at.current.last - to > km / 400 || to === 0) { at.current.last = to; setLeft(to); } }; frame = requestAnimationFrame(turn); return () => cancelAnimationFrame(frame); }, [km, ends]);
  return <span>{`${(Math.round(left / 10) * 10).toLocaleString("en-GB")} km`}</span>;
}

/** `first`: where he begins; `options(key)`: made/doings/CityWalk.jsx's, for that place; `load(key)`: gives the place; the rest goes on to it. */
export default function Sea({ first: comes = "capital", options, without = [], load = fetchPlace, onReady = null, still = false, ...rest }) {
  // (Whoever sits in a prison of theirs is there and nowhere else.)
  const [first] = useState(() => PRISONS[heldOn(rest.world, rest.when?.date || "")?.people] || comes);
  const [here, setHere] = useState(null), [trip, setTrip] = useState(null), [canvas, setCanvas] = useState(0), [veil, setVeil] = useState(false), ref = useRef(null), sea = useRef(null), now = useRef({}), walk = useRef(null), hum = useRef(null), gone = useRef(false);
  useEffect(() => { gone.current = false; void Promise.resolve(load(first)).then((got) => { if (got && !gone.current) setHere({ key: first, city: got.default, sails: false }); }); return () => { gone.current = true; sea.current?.dispose(); sea.current = null; hum.current?.dispose(); hum.current = null; }; }, [first, load]);
  // It is made ready while he reads the map, so that it can begin at once.
  useEffect(() => { if (!canvas || !ref.current || sea.current) return; const { hour, graphics, base, crossing } = options(now.current.key); now.current.got = {}; const steps = now.current.got; for (const key of ["ready", "over"]) steps[key] = new Promise((go) => { steps[`${key}Is`] = go; }); sea.current = begins(ref.current, { hour, graphics, base, crossing, calm: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches }, (what) => { if (what === "wrong") { steps.wrong = true; steps.readyIs(); steps.overIs(); } else steps[`${what}Is`](); }); }, [canvas, options]);
  const opens = useCallback(() => { if (!sea.current) setCanvas((n) => n || Date.now()); }, []), puts = useCallback(() => { sea.current?.dispose(); sea.current = null; setCanvas(0); }, []);
  useEffect(() => { now.current.key = here?.key || first; }, [here, first]);
  useEffect(() => { if (!trip) return undefined; const held = {}, on = (e) => { const side = SIDES[e.code]; if (!side || Boolean(held[side]) === (e.type === "keydown")) return; held[side] = e.type === "keydown"; sea.current?.held({ ...held }); }, size = () => sea.current?.size(); window.addEventListener("keydown", on); window.addEventListener("keyup", on); window.addEventListener("resize", size); return () => { window.removeEventListener("keydown", on); window.removeEventListener("keyup", on); window.removeEventListener("resize", size); }; }, [trip]);

  const go = async (row) => {
    if (now.current.trip) return; now.current.trip = true; const from = here.key; opens(); setVeil(true); hum.current ||= createHum(); hum.current.start(); hum.current.at({ speed: 34, power: 1, lift: 1, turn: 0 }); const [got] = await Promise.all([Promise.resolve(load(row.key)).catch((error) => { console.error("[sea]", error); return null; }), wait(650)]); if (gone.current) return;
    // (It couldn't be fetched: he stays where he is.)
    if (!got) { setVeil(false); puts(); hum.current.stop(); now.current.trip = false; return; }
    await now.current.got.ready; if (gone.current) return; const began = performance.now(), came = new Promise((is) => { now.current.came = is; }); setTrip({ ...row, from, ends: false }); setHere(null); sea.current.goes(); await wait(80); setVeil(false); await wait(700); if (gone.current) return;
    setHere({ key: row.key, city: got.default, sails: true }); await came; await wait(Math.max(0, LEAST - (performance.now() - began))); if (gone.current) return; setTrip((was) => ({ ...was, ends: true })); sea.current.ends(); await now.current.got.over; if (gone.current) return;
    setVeil("now"); hum.current.gate(); hum.current.stop(); await wait(60); puts(); setTrip(null); walk.current?.boats?.arrives(); now.current.trip = false; await wait(120); setVeil(false);
  };
  // Taken into a prison, or out of it again: behind the dark, with nothing of a crossing.
  const jumps = async (key, start = null) => { if (now.current.trip) return; now.current.trip = true; setVeil(true); const [got] = await Promise.all([Promise.resolve(load(key)).catch((error) => { console.error("[sea]", error); return null; }), wait(650)]); if (gone.current) return; if (got) { setHere(null); await wait(80); if (gone.current) return; setHere({ key, city: got.default, sails: false, start }); } now.current.trip = false; setVeil(false); };
  const latest = useRef(go); useEffect(() => { latest.current = go; });
  const places = here && placesFrom(here.key).filter((one) => one.built && !without.includes(one.key)), roads = here && { places, opens, closes: () => { if (!now.current.trip) puts(); }, go: (key) => void latest.current(places.find((one) => one.key === key)) };
  return <>{here && <CityWalk key={here.key} {...rest} still={still} city={here.city} options={here.start ? { ...options(here.key), start: here.start } : options(here.key)} onPlace={(key, start) => void jumps(key, start)} sea={roads} sails={here.sails} onReady={(it) => { walk.current = it; now.current.came?.(); onReady?.(it, here.key); }} onWrong={() => now.current.came?.()} />}
    {canvas > 0 && <div className="oh-sea" data-mode={rest.mode} data-on={trip ? "" : undefined}><canvas key={canvas} ref={ref} />{trip && <div className="oh-sea-way"><b data-no-translate="">{trip.name}</b><Left km={trip.km} ends={trip.ends} /><i data-ends={trip.ends || undefined} /><small><kbd>A</kbd><kbd>D</kbd> steer</small></div>}</div>}
    <div className="oh-sea-veil" data-mode={rest.mode} data-on={veil ? "" : undefined} data-now={veil === "now" || undefined} /></>;
}
