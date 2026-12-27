/*! Open Historia — one world from space, as its four numbers have it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ball fills what it is given; he turns it by dragging, comes nearer with the wheel, and it turns by itself, slowly, while he leaves it alone.
//   place · bars { air, warmth, water, life }, 0 to 1 · towns [{ id, name, lng, lat, people, theirs: gone its own way }] · sea: what he called it
//   inPage: it stands in a page that scrolls, so the wheel is the page's · mirrors, comets: whether they are at work there now · onSlow: it is drawn without the graphics card
// Over it, on a canvas of its own: the mirrors going round, the comets coming down, and the names.
import React, { useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { ballOf } from "../globes.js";
import { clamp, onBall, rimOf, townOf, worldLook } from "./worldLook.js";
import { loadMaps } from "./worldMaps.js";
import { worldSkin } from "./worldSkin.js";
import "./globe.css";

const START = Object.freeze({ lon: -0.75, tilt: 0.2, near: 1 }), SPIN = 0.03, SCALES = [0.4, 0.6, 0.8, 1, 1.5, 2], SLOW_MS = 26, QUICK_MS = 9;
// Where the first sea is, for its name: the northern lowland of Mars; elsewhere the middle of the lowest ground.
const SEA_AT = new Map([["mars", { lng: -35, lat: 52 }]]);
const seaSpot = (place, maps) => { if (!SEA_AT.has(place)) { const { w, h, data } = maps.heights; let best = 0, low = 1e9; for (let y = Math.floor(h * 0.2); y < h * 0.8; y += 4) for (let x = 0; x < w; x += 4) { const at = (y * w + x) * 4, one = data[at] * 16 + data[at + 1] / 17; if (one < low) { low = one; best = y * w + x; } } SEA_AT.set(place, { lng: ((best % w) / w) * 360 - 180, lat: 90 - (Math.floor(best / w) / h) * 180 }); } return SEA_AT.get(place); };
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const MIRRORS = 22, COMET_S = 7;

// The mirrors: a ring of small bright points, dimmer behind and gone where the world hides them.
const drawMirrors = (g, R, t, dots) => {
  for (let n = 0; n < MIRRORS; n += 1) {
    const a = (n / MIRRORS) * Math.PI * 2 + t * 0.06, x = Math.cos(a) * 1.24, z = Math.sin(a) * 1.24, y = z * -0.36 + x * 0.16; if (z < 0 && Math.hypot(x, y) < 1.005) continue;
    const bright = 0.3 + 0.7 * Math.max(0, Math.sin(a * 2 + n)) ** 2, s = dots * (z < 0 ? 1.5 : 2.4);
    g.globalAlpha = bright * (z < 0 ? 0.55 : 1); g.fillStyle = "#fff3d2"; g.beginPath(); g.moveTo(x * R + s * 1.8, y * R); g.lineTo(x * R, y * R + s * 0.7); g.lineTo(x * R - s * 1.8, y * R); g.lineTo(x * R, y * R - s * 0.7); g.fill();
  }
  g.globalAlpha = 1;
};
// A comet: it comes in along a bend, brightens, and leaves a cloud where it came down. Never a flash.
const drawComet = (g, R, t, dots) => {
  const turn = Math.floor(t / COMET_S), part = (t % COMET_S) / COMET_S, a = hash(turn) * Math.PI * 2, d = 0.25 + hash(turn + 0.5) * 0.45, to = [Math.cos(a) * d, Math.sin(a) * d], from = [Math.cos(a - 0.9) * 2.1, Math.sin(a - 0.9) * 2.1], bend = [Math.cos(a - 0.35) * 1.35, Math.sin(a - 0.35) * 1.35];
  const at = (u) => [0, 1].map((n) => ((1 - u) ** 2 * from[n] + 2 * u * (1 - u) * bend[n] + u * u * to[n]) * R);
  if (part < 0.62) {
    const head = (part / 0.62) ** 1.6; g.lineCap = "round";
    for (let n = 16; n > 0; n -= 1) { const u = head - n * 0.011; if (u < 0) continue; const [x, y] = at(u), [x2, y2] = at(u + 0.012); g.globalAlpha = (1 - n / 17) ** 2 * 0.8; g.strokeStyle = "#dff0ff"; g.lineWidth = dots * 2.6 * (1 - n / 18); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
    const [x, y] = at(head); g.globalAlpha = 0.95; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, dots * 1.7, 0, 7); g.fill();
  } else {
    const gone = (part - 0.62) / 0.38; g.fillStyle = "#f3f7fb";
    for (let n = 0; n < 7; n += 1) { const b = hash(turn * 9 + n) * 6.28, far = hash(turn * 9 + n + 0.3) * R * 0.05 * gone; g.globalAlpha = 0.3 * Math.min(1, gone * 6) * (1 - gone) ** 1.3; g.beginPath(); g.arc(to[0] * R + Math.cos(b) * far, to[1] * R + Math.sin(b) * far * 0.7, R * (0.012 + 0.035 * gone), 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
};
const drawNames = (g, R, look, { towns, sea, seaAt }, ratio) => {
  g.textBaseline = "middle"; g.lineJoin = "round";
  const write = (text, x, y, colour, font) => { g.font = font; g.lineWidth = 3.5 * ratio; g.strokeStyle = "rgba(8, 12, 18, .72)"; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); };
  if (sea && seaAt) { const { x, y, z } = onBall(seaAt.lng, seaAt.lat, look.lon, look.tilt); if (z > 0.25) { g.textAlign = "center"; g.globalAlpha = clamp((z - 0.25) * 5, 0, 1); write(sea, x * R, -y * R, "#d7ecf8", `italic 600 ${15 * ratio}px Figtree, system-ui, sans-serif`); } }
  g.textAlign = "left";
  for (const one of towns) { const { x, y, z } = onBall(one.lng, one.lat, look.lon, look.tilt); if (z < 0.08) continue; g.globalAlpha = clamp((z - 0.08) * 6, 0, 1); g.fillStyle = one.theirs ? "#6bccbd" : "#e9b85c"; g.strokeStyle = "rgba(8, 12, 18, .8)"; g.lineWidth = 2 * ratio; g.beginPath(); g.arc(x * R, -y * R, 4 * ratio, 0, 7); g.stroke(); g.fill(); write(one.name, x * R + 9 * ratio, -y * R, "#f4f1ea", `600 ${13 * ratio}px Figtree, system-ui, sans-serif`); }
  g.globalAlpha = 1;
};

export function WorldView({ place = "mars", bars, towns = [], sea = "", mirrors = false, comets = false, label = "The world from space", inPage = false, onReady }) {
  const box = useRef(null), ball = useRef(null), over = useRef(null), latest = useRef(null), asked = useRef(null), told = useRef(onReady), [ready, setReady] = useState(""), [plain, setPlain] = useState(false);
  useEffect(() => { told.current = onReady; });
  useEffect(() => { latest.current = { bars, towns, sea, mirrors, comets }; asked.current?.(); }, [bars, towns, sea, mirrors, comets]);
  useEffect(() => {
    let gone = false, globe = null, maps = null, raf = 0, last = 0, changed = true, held = false, calm = 0, scale = 3, times = [], t = 0, skin = null, seaAt = null; const look = { ...START }, still = () => reduceMotionEnabled(), canvas = ball.current, own = over.current, g = own.getContext("2d");
    // (A small one is drawn at twice its size, or its shores would crawl.)
    const size = () => { const { width, height } = box.current.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), fine = globe ? Math.min(Math.min(width, height) < 560 ? 2 : dpr, SCALES[scale]) : 1; for (const [one, k] of [[canvas, fine], [own, dpr]]) { const w = Math.max(1, Math.round(width * k)), h = Math.max(1, Math.round(height * k)); if (one.width !== w || one.height !== h) { one.width = w; one.height = h; } } changed = true; ask(); };
    const draw = () => {
      const now = latest.current, W = canvas.width, H = canvas.height, R = Math.min(W, H) * 0.4 * look.near, what = worldLook(place, now.bars);
      if (globe) globe.draw({ ...what, R, x: W / 2, y: H / 2, lon: look.lon, tilt: look.tilt, drift: t * 0.0012, towns: now.towns.filter((one) => one.people !== 0).map((one) => townOf(one, one.people)) });
      else {
        const key = JSON.stringify(now.bars); if (skin?.key !== key) skin = { key, it: worldSkin(maps, place, now.bars) };
        const r = Math.min(R, 420), made = ballOf(skin.it, r, { sun: [-0.62, 0.34, 0.71], spin: look.lon / (Math.PI * 2), air: rimOf(now.bars) }), g2 = canvas.getContext("2d"), part = document.createElement("canvas"); part.width = made.size; part.height = made.size; part.getContext("2d").putImageData(new ImageData(made.data, made.size, made.size), 0, 0);
        g2.clearRect(0, 0, W, H); g2.drawImage(part, W / 2 - (made.size * R) / r / 2, H / 2 - (made.size * R) / r / 2, (made.size * R) / r, (made.size * R) / r);
      }
      const k = own.width / W, ratio = own.width / box.current.clientWidth, big = R * k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, own.width, own.height); g.translate(own.width / 2, own.height / 2);
      if (now.mirrors) drawMirrors(g, big, t, ratio); if (now.comets && !still()) drawComet(g, big, t, ratio); drawNames(g, big, { lon: look.lon, tilt: globe ? look.tilt : 0.175 }, { towns: now.towns, sea: now.bars.water > 0.2 ? now.sea : "", seaAt }, ratio);
    };
    const step = (now) => {
      raf = 0; if (gone || !maps) return; const ms = last ? now - last : 0, moving = !still() && !held && globe; last = now;
      if (moving) { t += Math.min(0.1, ms / 1000); look.lon -= SPIN * Math.min(0.1, ms / 1000); }
      // (As fine as the computer can keep smooth: a step down when it is slow, up again after a good while of quick ones.)
      if (globe && ms > 0 && ms < 1500 && moving) { times.push(ms); if (times.length >= 12) { const mid = times.sort((a, b) => a - b)[6]; times = []; if (mid > SLOW_MS && scale > 0) { scale = Math.max(0, scale - (mid > 90 ? 3 : 1)); calm = -1e9; size(); } else if (mid < 18 && (calm += 1) > 6 && scale < SCALES.length - 1 && mid > QUICK_MS - 9) { scale += 1; calm = 0; size(); } } }
      if (moving || changed) { changed = false; draw(); } if (moving) ask();
    };
    const ask = () => { if (!raf && !gone && maps && !document.hidden) raf = requestAnimationFrame(step); };
    asked.current = () => { changed = true; ask(); };
    const plainly = (why) => { console.warn("The world is drawn without the graphics card.", why); globe = null; if (!gone) setPlain(true); };
    let from = null; const down = (event) => { held = true; from = { x: event.clientX, y: event.clientY, lon: look.lon, tilt: look.tilt }; own.setPointerCapture?.(event.pointerId); }, move = (event) => { if (!from) return; const R = Math.min(own.clientWidth, own.clientHeight) * 0.4 * look.near; look.lon = from.lon - (event.clientX - from.x) / R; look.tilt = clamp(from.tilt + (event.clientY - from.y) / R, -1.3, 1.3); asked.current(); }, up = () => { from = null; held = false; last = 0; ask(); };
    const wheel = (event) => { event.preventDefault(); look.near = clamp(look.near * Math.exp(-event.deltaY * 0.0012), 0.7, 3.2); asked.current(); };
    const press = (event) => { const by = { ArrowLeft: ["lon", -0.15], ArrowRight: ["lon", 0.15], ArrowUp: ["tilt", 0.12], ArrowDown: ["tilt", -0.12] }[event.key]; if (by) look[by[0]] = by[0] === "tilt" ? clamp(look.tilt + by[1], -1.3, 1.3) : look.lon + by[1]; else if (event.key === "+" || event.key === "=") look.near = Math.min(3.2, look.near * 1.15); else if (event.key === "-") look.near = Math.max(0.7, look.near / 1.15); else return; event.preventDefault(); asked.current(); };
    const lost = (event) => { event.preventDefault(); plainly("the graphics card let go of it"); }, seen = () => { last = 0; changed = true; ask(); };
    const heard = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["keydown", press]]; for (const [name, f] of heard) own.addEventListener(name, f); if (!inPage) own.addEventListener("wheel", wheel, { passive: false }); canvas.addEventListener("webglcontextlost", lost); document.addEventListener("visibilitychange", seen); const watch = new ResizeObserver(size); watch.observe(box.current);
    void (async () => {
      try {
        const [all, { createGlobe }] = await Promise.all([loadMaps(place), import("./globeGl.js")]); if (gone) return;
        if (!plain) try { globe = createGlobe(canvas); globe.wear(all); } catch (error) { plainly(error); return; }
        if (Math.min(box.current.clientWidth, box.current.clientHeight) < 560) scale = SCALES.length - 1; maps = all; seaAt = seaSpot(place, all); size(); setReady(place); told.current?.();
      } catch (error) { console.warn("The maps of this world couldn't be read.", error); if (!gone) setReady("none"); }
    })();
    return () => { gone = true; cancelAnimationFrame(raf); watch.disconnect(); asked.current = null; for (const [name, f] of heard) own.removeEventListener(name, f); own.removeEventListener("wheel", wheel); canvas.removeEventListener("webglcontextlost", lost); document.removeEventListener("visibilitychange", seen); globe?.destroy(); };
  }, [place, plain, inPage]);
  return <div className="oh-world" ref={box}>
    {/* (A key: a canvas that has given its 3D back can't be drawn on again.) */}
    <canvas key={`${place}:${plain}`} ref={ball} aria-hidden="true" />
    <canvas ref={over} role="img" aria-label={label} tabIndex={0} style={inPage ? { touchAction: "pan-y" } : undefined} />
    {!ready && <p role="status">Flying out to it</p>}{ready === "none" && <p role="alert">Its maps couldn&apos;t be read. Close this and open it again.</p>}
  </div>;
}
export default WorldView;
