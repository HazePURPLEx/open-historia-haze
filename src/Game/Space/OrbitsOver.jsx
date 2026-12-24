/*! Open Historia — his satellites passing over the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A launch on the map he plays on used to end in a flash, and nothing it carried was ever seen again there: only the globe drew what is in orbit. Here each
// passes over the ground as a satellite does, up and down between two latitudes and round again, a small light with a short trail; and one that has
// just gone up goes on from the top of its climb, with a ring round it. Nothing under it is covered, and nothing takes a press.
import React, { useEffect, useMemo, useRef } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { LAUNCH_REACHED_ORBIT_EVENT } from "../Map/strikeScene.js";
import { placeOf } from "../PoliticalMap/geometry.js";
import { groundUnder, trackOf, trackFrom } from "./groundTrack.js";
import { skyOf } from "./spaceView.js";

const MOST = 18, STEP_MS = 80, ROUND_S = 95, TRAIL = 14, RING_MS = 5000, FRESH_S = 26;
// (Where each that went up while the page is open began: kept while he looks at another map.)
const began = new Map();

// `view()`: the map's own, { x, y, k, width, height, ratio }, x and y the middle of it. `shown`: whether the map is as he plays on it, and not a film or another layer.
export function OrbitsOver({ world, player, date, view, shown }) {
  const canvas = useRef(null), up = useMemo(() => (world && date ? skyOf(world, player, date).satellites.slice(-MOST).map(({ id }) => id) : []), [world, player, date]), latest = useRef({ up, view });
  useEffect(() => { latest.current = { up, view }; });
  useEffect(() => {
    const reached = (event) => { const { id, top: from } = event?.detail || {}; if (!String(id).startsWith("his-launch:") || !Array.isArray(from)) return; const craft = normalizeSpace(world?.hisSpace).craft.find((one) => `his-launch:${one.id}` === id); if (craft?.kind === "satellites") began.set(`${craft.id}:0`, { at: performance.now(), track: trackFrom(`${craft.id}:0`, from[0], from[1]) }); };
    window.addEventListener(LAUNCH_REACHED_ORBIT_EVENT, reached);
    return () => window.removeEventListener(LAUNCH_REACHED_ORBIT_EVENT, reached);
  }, [world]);
  const any = shown && up.length > 0;
  useEffect(() => {
    if (!any) return undefined;
    const own = canvas.current, g = own.getContext("2d");
    const draw = () => {
      const see = latest.current.view();
      if (!see || document.hidden) return;
      const wide = Math.round(see.width * see.ratio), high = Math.round(see.height * see.ratio), now = performance.now(), still = reduceMotionEnabled();
      if (own.width !== wide || own.height !== high) { own.width = wide; own.height = high; }
      g.setTransform(see.ratio, 0, 0, see.ratio, 0, 0); g.clearRect(0, 0, see.width, see.height);
      // (Seen from far off; from close by he is looking at the ground, and only one that has just gone up is drawn.)
      const far = Math.max(0, Math.min(1, (0.4 - see.k) / 0.18));
      for (const id of latest.current.up) {
        const fresh = began.get(id), age = fresh ? (now - fresh.at) / 1000 : 0, fade = Math.max(far, fresh && age < FRESH_S ? Math.min(1, (FRESH_S - age) / 4) : 0);
        if (!fade) continue;
        // (It gathers speed as it goes up into its circle.)
        const track = fresh?.track || trackOf(id), turn = ((still ? 0 : fresh ? (age < 10 ? (age * age) / 20 : age - 5) : now / 1000) / ROUND_S) * Math.PI * 2, at = (back) => { const spot = groundUnder(track, turn - back * 0.035), [x, y] = placeOf(spot.lng, spot.lat); return [see.width / 2 + (x - see.x) * see.k, see.height / 2 + (y - see.y) * see.k]; }, [x, y] = at(0);
        if (x < -60 || y < -60 || x > see.width + 60 || y > see.height + 60) continue;
        let [px, py] = [x, y];
        for (let back = 1; back <= TRAIL; back += 1) { const [tx, ty] = at(back); if (Math.abs(tx - px) < 200) { g.strokeStyle = `rgba(214,165,75,${0.5 * fade * (1 - back / TRAIL)})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty); g.stroke(); } [px, py] = [tx, ty]; }
        if (fresh && now - fresh.at < RING_MS && !still) for (const start of [0, 0.5]) { const t = (((now - fresh.at) / RING_MS) * 3 + start) % 1; g.strokeStyle = `rgba(214,165,75,${(1 - t) * (1 - (now - fresh.at) / RING_MS)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5 + t * 26, 0, Math.PI * 2); g.stroke(); }
        g.globalAlpha = fade; g.fillStyle = "rgba(214,165,75,.22)"; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = "#6f94c4"; g.fillRect(x - 5, y - 0.9, 3.4, 1.8); g.fillRect(x + 1.6, y - 0.9, 3.4, 1.8); g.fillStyle = "#fff3da"; g.beginPath(); g.arc(x, y, 1.7, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      }
    };
    draw();
    const timer = window.setInterval(draw, reduceMotionEnabled() ? 400 : STEP_MS);
    return () => window.clearInterval(timer);
  }, [any]);
  return any ? <canvas ref={canvas} className="oh-flat-sky" aria-hidden="true" /> : null;
}
