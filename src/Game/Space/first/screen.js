/*! Open Historia — first person: what the scanner in his hand shows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A round map with him in the middle, turning as he turns. It is drawn some ten times a second and only while he holds it, so it costs next to nothing.
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { GLASS } from "../arms/scanner.js";

const W = 448, H = 320, EVERY = 0.1, INK = "#ffc873", DIM = "#8a6431", DARK = "#150e07", ROUND = [158, 160, 132];
/** How many metres the edge of the map is away, for what lies `far` off. */
export const rangeFor = (far) => [25, 50, 100, 250, 500, 1000, 2500].find((v) => v >= far) || 5000;
export const createScreen = () => {
  const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const ink = canvas.getContext("2d"), map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 4; map.generateMipmaps = true;
  const mesh = new Mesh(new PlaneGeometry(GLASS.wide / 1000, GLASS.tall / 1000), new MeshBasicMaterial({ map, toneMapped: false })); mesh.frustumCulled = false; mesh.rotation.x = -GLASS.lean; const s = Math.sin(GLASS.lean), c = Math.cos(GLASS.lean), out = 0.6; mesh.position.set(0, (GLASS.at[1] + out * s) / 1000, (-GLASS.at[2] + out * c) / 1000);
  let wait = 0, seconds = 0, range = 500;
  const text = (words, x, y, size, tint = INK, align = "left") => { ink.fillStyle = tint; ink.textAlign = align; ink.font = `600 ${size}px Figtree, "Segoe UI", sans-serif`; ink.fillText(words, x, y); };
  const lines = (words, wide, size) => { ink.font = `600 ${size}px Figtree, "Segoe UI", sans-serif`; const all = [""]; for (const word of words.split(" ")) { const next = `${all.at(-1)} ${word}`.trim(); if (ink.measureText(next).width > wide && all.at(-1)) all.push(word); else all[all.length - 1] = next; } return all.slice(0, 3); };
  const draw = ({ marks, from, turn, blind, blindSays }) => {
    const [x0, y0, r0] = ROUND; ink.fillStyle = DARK; ink.fillRect(0, 0, W, H);
    if (blind) { for (let n = 0; n < 1500; n += 1) { ink.fillStyle = Math.random() < 0.4 ? INK : DIM; ink.globalAlpha = Math.random() * 0.7; ink.fillRect(Math.random() * W, Math.random() * H, 3 + Math.random() * 9, 2); } ink.globalAlpha = 1; ink.fillStyle = DARK; ink.fillRect(90, 126, W - 180, 68); text(blindSays, W / 2, 171, 32, INK, "center"); map.needsUpdate = true; return; }
    const list = marks.map((one) => ({ ...one, far: Math.hypot(one.x - from.x, one.z - from.z) })).sort((a, b) => a.far - b.far), ahead = list.map((one) => { const a = Math.atan2(one.x - from.x, -(one.z - from.z)) - turn; return { ...one, a: Math.atan2(Math.sin(a), Math.cos(a)) }; }); range = rangeFor(list.at(-1)?.far || 100);
    ink.lineWidth = 2; ink.strokeStyle = DIM; for (const k of [1 / 3, 2 / 3, 1]) { ink.beginPath(); ink.arc(x0, y0, r0 * k, 0, 7); ink.stroke(); } ink.beginPath(); for (let n = 0; n < 24; n += 1) { const a = (n / 24) * Math.PI * 2 - turn, k = n % 6 ? 6 : 13; ink.moveTo(x0 + Math.sin(a) * r0, y0 - Math.cos(a) * r0); ink.lineTo(x0 + Math.sin(a) * (r0 - k), y0 - Math.cos(a) * (r0 - k)); } ink.stroke();
    const sweep = seconds * 1.7; for (let n = 0; n < 16; n += 1) { ink.globalAlpha = 0.34 * (1 - n / 16) ** 1.6; ink.fillStyle = INK; ink.beginPath(); ink.moveTo(x0, y0); ink.arc(x0, y0, r0, sweep - (n + 1) * 0.06 - Math.PI / 2, sweep - n * 0.06 - Math.PI / 2); ink.fill(); } ink.globalAlpha = 1;
    for (const one of ahead) { const k = Math.min(1, one.far / range) * r0, x = x0 + Math.sin(one.a) * k, y = y0 - Math.cos(one.a) * k, since = (((sweep - one.a) % 6.2832) + 6.2832) % 6.2832, big = 8 + 5 * Math.exp(-since * 2.2); ink.fillStyle = INK; ink.beginPath(); ink.moveTo(x, y - big); ink.lineTo(x + big, y); ink.lineTo(x, y + big); ink.lineTo(x - big, y); ink.fill(); }
    ink.fillStyle = "#fff"; ink.beginPath(); ink.moveTo(x0, y0 - 13); ink.lineTo(x0 + 9, y0 + 9); ink.lineTo(x0, y0 + 4); ink.lineTo(x0 - 9, y0 + 9); ink.fill();
    // Beside it: what he faces most nearly, and how far off it is.
    const one = ahead.reduce((best, each) => (!best || Math.abs(each.a) < Math.abs(best.a) ? each : best), null); if (one && Math.abs(one.a) < 0.5) { const said = lines(one.name, 130, 23); said.forEach((line, n) => text(line, 306, 62 + n * 27, 23)); text(`${Math.round(one.far)} m`, 306, 62 + said.length * 27 + 22, 40, "#fff"); } text(`${range} m`, 306, 290, 21, DIM); map.needsUpdate = true;
  };
  return { mesh, /** `seen`: face.js's state: { marks, from, turn, blind, blindSays }. */ step(dt, seen) { seconds += dt; wait -= dt; if (wait > 0) return; wait = EVERY; draw(seen); }, now(seen) { wait = 0; this.step(0, seen); }, dispose() { map.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); mesh.removeFromParent(); } };
};
