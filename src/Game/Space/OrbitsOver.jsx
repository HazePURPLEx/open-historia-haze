/*! Open Historia — his satellites passing over the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a launch carried goes on from the top of its climb, a small light with a short trail and a ring round it, and is gone in a few seconds: nothing
// goes round on this map for ever ("the animation keeps playing", HazePURPLEx, 2026-12-24). What is up there is on the Space screen and the globe.
// Nothing under it is covered, and nothing takes a press.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { LAUNCH_REACHED_ORBIT_EVENT } from "../Map/strikeScene.js";
import { placeOf, WORLD_KM } from "../PoliticalMap/geometry.js";
import { turnsOf } from "../PoliticalMap/round.js";
import { groundUnder, trackFrom } from "./groundTrack.js";
import { skyOf } from "./spaceView.js";

const MOST = 18, STEP_MS = 80, ROUND_S = 95, TRAIL = 14, RING_MS = 5000, FRESH_S = 12;
// (Where each that went up while the page is open began: kept while he looks at another map.)
const began = new Map();
const stillGoing = () => [...began.values()].some(({ at }) => performance.now() - at < FRESH_S * 1000);

// `view()`: the map's own, { x, y, k, width, height, ratio }, x and y the middle of it. `shown`: whether the map is as he plays on it, and not a film or another layer.
export function OrbitsOver({ world, player, date, view, shown }) {
  const canvas = useRef(null), up = useMemo(() => (world && date ? skyOf(world, player, date).satellites.slice(-MOST).map(({ id }) => id) : []), [world, player, date]), latest = useRef({ up, view });
  const [flying, setFlying] = useState(() => stillGoing());
  useEffect(() => { latest.current = { up, view }; });
  useEffect(() => {
    const reached = (event) => { const { id, top: from } = event?.detail || {}; if (!String(id).startsWith("his-launch:") || !Array.isArray(from)) return; const craft = normalizeSpace(world?.hisSpace).craft.find((one) => `his-launch:${one.id}` === id); if (craft?.kind !== "satellites") return; began.set(`${craft.id}:0`, { at: performance.now(), track: trackFrom(`${craft.id}:0`, from[0], from[1]) }); setFlying(true); };
    window.addEventListener(LAUNCH_REACHED_ORBIT_EVENT, reached);
    return () => window.removeEventListener(LAUNCH_REACHED_ORBIT_EVENT, reached);
  }, [world]);
  const any = shown && flying && up.length > 0;
  useEffect(() => {
    if (!any) return undefined;
    const own = canvas.current, g = own.getContext("2d");
    const draw = () => {
      if (!stillGoing()) { setFlying(false); return; }
      const map = latest.current.view();
      if (!map || document.hidden) return;
      const wide = Math.round(map.width * map.ratio), high = Math.round(map.height * map.ratio), now = performance.now(), still = reduceMotionEnabled();
      if (own.width !== wide || own.height !== high) { own.width = wide; own.height = high; }
      g.setTransform(map.ratio, 0, 0, map.ratio, 0, 0); g.clearRect(0, 0, map.width, map.height);
      // (On every turn of the world he sees: PoliticalMap/round.js.)
      for (const see of turnsOf(map, { past: 60 })) for (const id of latest.current.up) {
        const fresh = began.get(id), age = fresh ? (now - fresh.at) / 1000 : 0, fade = fresh && age < FRESH_S ? Math.min(1, (FRESH_S - age) / 4) : 0;
        if (!fade) continue;
        // (It gathers speed as it goes up into its circle, and trails no further back than where it left its rocket.)
        const track = fresh.track, turn = ((still ? 0 : age < 10 ? (age * age) / 20 : age - 5) / ROUND_S) * Math.PI * 2, at = (back) => { const spot = groundUnder(track, Math.max(0, turn - back * 0.035)), [x, y] = placeOf(spot.lng, spot.lat); return [see.width / 2 + (x - see.x) * see.k, see.height / 2 + (y - see.y) * see.k]; }, [x, y] = at(0), round = WORLD_KM * see.k;
        if (x < -60 || y < -60 || x > see.width + 60 || y > see.height + 60) continue;
        let [px, py] = [x, y];
        for (let back = 1; back <= TRAIL; back += 1) { const [ax, ty] = at(back), tx = ax + Math.round((px - ax) / round) * round; if (Math.abs(tx - px) < 200) { g.strokeStyle = `rgba(214,165,75,${0.5 * fade * (1 - back / TRAIL)})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty); g.stroke(); } [px, py] = [tx, ty]; }
        if (now - fresh.at < RING_MS && !still) for (const start of [0, 0.5]) { const t = (((now - fresh.at) / RING_MS) * 3 + start) % 1; g.strokeStyle = `rgba(214,165,75,${(1 - t) * (1 - (now - fresh.at) / RING_MS)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5 + t * 26, 0, Math.PI * 2); g.stroke(); }
        g.globalAlpha = fade; g.fillStyle = "rgba(214,165,75,.22)"; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = "#6f94c4"; g.fillRect(x - 5, y - 0.9, 3.4, 1.8); g.fillRect(x + 1.6, y - 0.9, 3.4, 1.8); g.fillStyle = "#fff3da"; g.beginPath(); g.arc(x, y, 1.7, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      }
    };
    draw();
    const timer = window.setInterval(draw, reduceMotionEnabled() ? 400 : STEP_MS);
    return () => window.clearInterval(timer);
  }, [any]);
  return any ? <canvas ref={canvas} className="oh-flat-sky" aria-hidden="true" /> : null;
}
