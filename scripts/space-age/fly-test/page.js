/*! Open Historia — the test page for flying your own ship: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one small page of it, to try the flying. The ship, the Earth and the shooting are src/Game/Space/fly.
import { SHIPS } from "../../../src/Game/Space/fly/flight.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";

const $ = (id) => document.getElementById(id), space = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", RED = "#ff7a5c", INK = "#f1f4f6";
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, held = {}, pointer = { x: 0, y: 0 }, number = new Intl.NumberFormat("en-GB");
let fly = null, flying = false, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0;

const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const onShips = () => { for (const one of $("ships").children) one.setAttribute("aria-pressed", String(one.dataset.ship === fly.state.ship)); };
const setFlying = (now) => { flying = now; letGo(); pointer.x = 0; pointer.y = 0; document.body.classList.toggle("flying", now); $("pick").hidden = now; $("flight").hidden = !now; pen.clearRect(0, 0, over.width, over.height); if (now) { fly.begin(); document.activeElement?.blur(); } else $("fly").focus(); };

// What is marked over the picture: where he aims, the drones, and the way to what he can't see.
const arrow = ([x, y], said, tint) => { const w = window.innerWidth, h = window.innerHeight, far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, k = Math.min((w / 2 - 60) / Math.abs(dx || 1e-6), (h / 2 - 110) / Math.abs(dy || 1e-6)), px = w / 2 + dx * k, py = h / 2 + dy * k; pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); pen.fillText(said, px - dx * 26, py - dy * 22 + 5); };
const mark = ({ marks, home, ready }) => {
  const w = window.innerWidth, h = window.innerHeight; pen.clearRect(0, 0, w, h); pen.font = "600 14px Figtree, system-ui, sans-serif"; pen.textAlign = "center"; let seen = false;
  for (const one of marks) {
    if (!one.front || one.hidden) continue; const r = Math.max(9, one.wide * 1.15), on = one.x > 0 && one.x < w && one.y > 0 && one.y < h; if (one.kind === "drone" && on) seen = true;
    pen.strokeStyle = one.aimed ? GOLD : RED; pen.lineWidth = one.aimed ? 2 : 1.25; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.45); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.45, one.y + b * r); } pen.stroke();
    if (one.kind === "drone" || one.aimed) { pen.fillStyle = one.aimed ? GOLD : RED; pen.fillText(`${number.format(Math.round(one.far / 10) * 10)} km`, one.x, one.y + r + 18); }
  }
  const nearest = marks.filter((one) => one.kind === "drone").sort((a, b) => a.far - b.far)[0]; if (!seen && nearest) arrow(nearest.to, "Drone", RED); if (!home.seen) arrow(home.to, "Earth", INK);
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, on = marks.some((one) => one.aimed && one.front && !one.hidden); pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; ring(); pen.strokeStyle = on ? GOLD : INK; pen.lineWidth = 1.75; ring(); pen.fillStyle = on ? GOLD : INK; pen.beginPath(); pen.arc(x, y, 1.75, 0, Math.PI * 2); pen.fill();
  // (The big gun takes a second to load again: the ring round the pointer fills as it does.)
  if (fly.state.ship === "anvil" && ready < 1) { pen.strokeStyle = "#8fbfff"; pen.lineWidth = 3; pen.beginPath(); pen.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + ready * Math.PI * 2); pen.stroke(); }
};
const write = ({ speed, high, over, low, hits }) => { $("speed").textContent = `Speed ${number.format(Math.round(speed))} km a second · ${number.format(Math.round(high / 10) * 10)} km above ${over}`; $("hits").textContent = `Drones shot down: ${hits.drone} · Asteroids broken: ${hits.rock}`; $("low").hidden = !low; };

const turn = (now) => {
  requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now;
  if (flying) { const told = fly.frame(dt, held, pointer); mark(told); write(told); } else fly.show(dt);
  // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.
  if (real < 0.5) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
};

const start = async () => {
  window.flown = () => fly;
  try {
    // (Another world than the Earth: its key after a #, as "#mars", and with four numbers how green it is, "#mars::80,90,80,70".)
    const [key = "", bars = ""] = decodeURIComponent(location.hash.slice(1)).split("::"), place = await placeToFly({ place: key || "earth", bars: barsNow(bars ? bars.split(",").map(Number) : asFound(key)), towns: await fetch("earth/towns.json").then((answer) => answer.json()) });
    fly = createFly(space, { place, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  } catch (error) { console.error(error); $("said").textContent = "The picture could not be started. It needs a browser with 3D graphics (WebGL 2) turned on."; return; }
  for (const [key, one] of Object.entries(SHIPS)) { const button = document.createElement("button"); button.type = "button"; button.dataset.ship = key; for (const [tag, said] of [["b", one.name], ["span", one.what], ["span", one.gun]]) { const line = document.createElement(tag); line.textContent = said; button.append(line); } button.addEventListener("click", () => { fly.choose(craftOf(key)); onShips(); }); $("ships").append(button); }
  onShips(); size(); $("wait").hidden = true; $("pick").hidden = false; $("fly").focus();
  $("fly").addEventListener("click", () => setFlying(true)); $("back").addEventListener("click", () => { fly.home(); setFlying(false); });
  window.addEventListener("resize", size); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => { if (flying && KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; });
  // (With the mouse off the picture the ship flies straight on.)
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  space.addEventListener("pointerdown", (event) => { if (flying && event.button === 0) { held.fire = true; window.focus(); } }); window.addEventListener("pointerup", (event) => { if (event.button === 0) held.fire = false; });
  before = performance.now(); requestAnimationFrame(turn);
};
start();
