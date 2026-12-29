/*! Open Historia — the lights of a city by night, as they are seen from the air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The street lamps stand along the streets of the map, cars drive on the great roads with white lights before and red ones behind, and the highest towers have a red light on top for whoever flies.
import { BufferAttribute, BufferGeometry, Group, Points, ShaderMaterial } from "three";
import { hash } from "../ground/land.js";
import { ADDED } from "../works/real/kit.js";
import { onDeck } from "./bridges.js";
import { areaOf, isDriven, middleOf, ROADS } from "./pieces.js";
import { footOf, lot } from "./houses.js";

const WARM = [255, 158, 72], PALE = [255, 214, 158], WHITE = [235, 240, 255], RED = [255, 26, 12], GREAT = new Set(["motorway", "trunk", "primary", "secondary"]);
/** All the lights of a piece: { middle, position, tint }, or null. `ground(x, z)`: how high it lies; `decks`: bridges.js decksOf. */
export const lightsOf = (piece, { i, j, wide, radius, ground, decks = new Map() }) => {
  const b = lot(), put = (x, z, up, c, much, deck = -Infinity) => { if (x < 0 || z < 0 || x >= wide || z >= wide) return; const y = Number.isFinite(deck) ? deck : ground(x, z); if (Number.isFinite(y)) b.point(x, y + up, z, 0, 1, 0, c.map((v) => v * much), 0, 0, 0, 0); };
  for (const its of piece.roads) {
    const { kind, one, line, bridge } = its; if (!isDriven(kind)) continue; const rows = decks.get(its)?.rows; const great = GREAT.has(kind), step = great ? 34 : 46, half = ROADS[kind][one ? "one" : "wide"] / 2, pale = hash(Math.round(line[0]), Math.round(line[1]), 71) < 0.3; let left = step * 0.5, gone = 0;
    for (let n = 2; n < line.length; n += 2) { const x0 = line[n - 2], z0 = line[n - 1], dx = line[n] - x0, dz = line[n + 1] - z0, long = Math.hypot(dx, dz); if (long < 0.05) continue; for (let s = left; s < long; s += step) { const x = x0 + (dx * s) / long, z = z0 + (dz * s) / long, id = Math.round(x * 3 + z * 11), side = gone++ % 2 ? 1 : -1, deck = rows ? onDeck(rows, x, z) : -Infinity, on = Number.isFinite(deck); put(x - (dz / long) * half * side, z + (dx / long) * half * side, bridge && !on ? 16 : 8, pale ? PALE : WARM, (great ? 1 : 0.72) * (0.8 + 0.2 * hash(id, 1, 72)), deck);
      if (great && hash(id, 2, 72) < 0.75) { const way = hash(id, 3, 72) < 0.5 ? 1 : -1, off = one ? 0 : half * 0.45 * way, t = (hash(id, 4, 72) - 0.5) * step; put(x + (dx / long) * t - (dz / long) * off, z + (dz / long) * t + (dx / long) * off, bridge && !on ? 9 : 1.2, way > 0 ? WHITE : RED, 0.55, deck); } } left = (((left - long) % step) + step) % step; }
  }
  for (const { high, low, rings } of piece.houses) if (high > 105 && low < 60 && Math.abs(areaOf(rings[0])) > 150) { const [x, z] = middleOf(rings[0]), foot = footOf(rings[0], ground); if (Number.isFinite(foot)) put(x, z, foot + high + 5 - ground(x, z), RED, 1); }
  if (!b.points) return null; const { middle, position, tint } = b.done(i, j, wide, radius); return { middle, position, tint };
};

/** How they are drawn: `piece(lights)` gives { mesh, middle } as scene.js keeps them; `much(v)`: how dark the evening is, 0 to 1. (From up there a lamp is smaller than one point of the picture: it stays that small, and gets fainter the further off it is.) */
export const createGlows = () => {
  const group = new Group(), uniforms = { much: { value: 0 }, dots: { value: 1000 } }, material = new ShaderMaterial({ ...ADDED, uniforms, vertexShader: "attribute vec4 tint;uniform float much,dots;varying vec3 c;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float l=length(p.xyz),wide=7.*dots/l,s=clamp(wide,1.7,26.);c=tint.rgb*tint.rgb*much*min(1.,.10+wide*.42)*exp(-l*.00005)*2.2;gl_PointSize=s;gl_Position=projectionMatrix*p;gl_Position.z-=.00002*gl_Position.w;}", fragmentShader: "varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(exp(-d*d*5.)*.5+smoothstep(.6,.1,d)*.6),0.);}" });
  return {
    group, much(v) { group.visible = v > 0.01; uniforms.much.value = v; if (typeof window !== "undefined") uniforms.dots.value = window.innerHeight * Math.min(1.5, window.devicePixelRatio || 1); },
    piece({ middle, position, tint }) { const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(position, 3)); shape.setAttribute("tint", new BufferAttribute(tint, 4, true)); shape.computeBoundingSphere(); const mesh = new Points(shape, material); mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.renderOrder = 10; group.add(mesh); return { mesh, middle }; },
    dispose() { material.dispose(); },
  };
};
