/*! Open Historia — the page that plays a long evening in space, to see what is held © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: run.mjs makes one page of it. It flies as fly/Flight.jsx does (createFly, land/inGame.js createDown) and opens the star map (zoom/sky.js) and a station (stations/inside.js) between.
import * as THREE from "three";
import { OWN_SHIPS } from "../../../src/runtime/space/age/ownShips.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { createDown } from "../../../src/Game/Space/land/inGame.js";
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { skyAhead } from "../../../src/Game/Space/walk/skySkins.js";
import { createZoom } from "../../../src/Game/Space/zoom/zoomView.js";
import { earthMaps } from "../../../src/Game/Space/zoom/earthMaps.js";
import { AGES } from "../walk-test/cast.js";

const ship = Object.keys(OWN_SHIPS)[0], W = 320, H = 180, ballAt = (lng, lat) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); }, rest = (ms = 0) => new Promise((go) => { setTimeout(go, ms); });
let fly = null, down = null, canvas = null, town = null;
const seat = () => { canvas = document.createElement("canvas"); document.body.append(canvas); };
const placed = ({ place, bars, lng, lat, home = "", dock = "" }) => placeToFly({ place, bars, home, over: "base", marks: [{ key: "base", name: "Base", lng, lat }, ...(dock ? [{ key: "dock", name: "Station", lng: lng + 12, lat, dock: true, size: dock }] : [])] });
/** To a world, in the ship he sits in or a new one, down to its ground, out for a walk, and up again. Gives how long each part took, in milliseconds. */
const visit = async (world) => {
  const said = (what) => { if (window.tells) console.log(`tells ${Math.round(performance.now())} ${what}`); };
  town = world.town ? cityOf({ ...AGES[2066], bars: world.bars }) : null; const t0 = performance.now(), made = await placed(world), tm = performance.now(); await skyAhead(made, 24); const t1 = performance.now();
  if (!fly) { seat(); await foundReady([ship]); down = createDown({ canvas, city: () => ({ city: town, seed: 0, near: "" }), folk: "scene-maker/assets/", start: () => new Worker("ground-worker.js", { type: "module" }) }); const under = down.dress(made); fly = createFly(canvas, { place: made, craft: craftOf(ship), calm: false }); down.arrive(fly, craftOf(ship), under); fly.size(W, H, 1); down.size(W, H, 1); fly.begin(); }
  else { const under = down.dress(made); await fly.arrive(made); down.arrive(fly, craftOf(ship), under); down.size(W, H, 1); }
  said("in space"); const t2 = performance.now(), it = { maps: tm - t0, sky: t1 - tm, space: t2 - t1 }, ball = made.balls[0]; for (let n = 0; n < 3; n += 1) { down.frame(0.03, {}, { x: 0, y: 0 }); await rest(); } it.first = performance.now() - t2; if (world.only) return it;
  // (Straight down at the place of his, as soon as its ground is made.)
  said("pictures"); const t3 = performance.now(), up = ballAt(world.lng, world.lat); let its = 0; while (!down.on && its < 3000) { its += 1; fly.state.at.copy(up).multiplyScalar(ball.r + (down.landing?.ready ? ball.low * 0.9 : ball.low + 30)); fly.state.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(up, new THREE.Vector3(), new THREE.Vector3(0, 1, 0.01))); fly.state.way.copy(up).multiplyScalar(down.landing?.ready ? -3 : 0); if (down.landing && !down.landing.ready) down.landing.prepare(30); down.frame(0.03, { ahead: Boolean(down.landing?.ready) }, { x: 0, y: 0 }); await rest(); } it.ground = performance.now() - t3; if (!down.on) throw new Error(`never came down at ${world.place}: ${JSON.stringify({ n: its, ready: down.landing?.ready, low: fly.state.low, high: fly.state.at.length() - ball.r, ball: ball.low, busy: down.busy })}`);
  said("down"); const { landing } = down, t4 = performance.now(); for (let n = 0; n < 60 && landing.state.stage !== "landed"; n += 1) { const w = n * 2.4, r = 0.00022 * Math.sqrt(n); landing.stand({ lng: world.lng + 0.02 + r * Math.cos(w), lat: world.lat + r * Math.sin(w), turn: 0 }); }
  down.frame(0.03, {}, { x: 0, y: 0 }); it.out = down.press(); for (let n = 0; n < 8; n += 1) down.frame(0.05, { ahead: true }, { x: 0, y: 0 }); if (landing.open?.round && landing.walker) for (let n = 0; n < 120; n += 1) { const { me } = landing.walker; landing.open.round({ x: me.x, y: me.y + 1.7, z: me.z }, 2, 40); await rest(3); } said("round"); down.frame(0.03, {}, { x: 0, y: 0 }); it.walk = performance.now() - t4; it.gl = window.gl.now(); down.up(); down.frame(0.03, {}, { x: 0, y: 0 }); return it;
};
/** He leaves the seat for the maps: as Flight.jsx puts it all away. */
const leave = async () => { down?.dispose(); fly?.dispose(); canvas?.remove(); down = fly = canvas = town = null; await rest(50); };
/** The star map: opened once, and then from world to world, as long as he likes. */
let zoom = null, box = null; const open = async () => { const t0 = performance.now(); let ready = false; box = document.createElement("div"); box.style.cssText = `position:relative;width:${W}px;height:${H}px`; document.body.append(box); zoom = createZoom(box, { earthMaps, onReady: () => { ready = true; } }); zoom.start(); for (let n = 0; n < 900 && !ready; n += 1) await rest(20); return { open: performance.now() - t0, ready }; };
const look = async (place) => { const t0 = performance.now(); zoom.to({ level: 1, place }); for (let n = 0; n < 200; n += 1) { await rest(20); const { world, fly: flies, dressed, worlds } = zoom.at(); if (!flies && world?.place === place && dressed >= worlds.length) break; } const { dressed, worlds } = zoom.at(); return { took: performance.now() - t0, dressed: `${dressed} of ${worlds.length}` }; };
const shut = async () => { zoom?.destroy(); box?.remove(); zoom = box = null; await rest(50); };
window.evening = { visit, leave, open, look, shut, THREE, get fly() { return fly; }, get down() { return down; } };
