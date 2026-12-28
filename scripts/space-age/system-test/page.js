/*! Open Historia — the test page for flying through the whole solar system: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one small page of it, to try it. The worlds and the hyperdrive are src/Game/Space/fly/system, the ship is src/Game/Space/fly.
import { createFly } from "../../../src/Game/Space/fly/scene.js";
import { drawWorlds, farSaid, wayWords } from "../../../src/Game/Space/fly/system/over.js";
import { createSystem } from "../../../src/Game/Space/fly/system/picture.js";
import { AGE_ENGINES } from "../../../src/runtime/space/orbits.js";

const $ = (id) => document.getElementById(id), space = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", RED = "#ff7a5c", INK = "#f1f4f6", DATE = "2045-06-07";
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, held = {}, pointer = { x: 0, y: 0 }, number = new Intl.NumberFormat("en-GB"), long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
let fly = null, place = null, flying = false, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, news = 0;

const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const setFlying = (now) => { flying = now; letGo(); pointer.x = 0; pointer.y = 0; document.body.classList.toggle("flying", now); $("pick").hidden = now; $("flight").hidden = !now; if (now) document.activeElement?.blur(); else { pen.clearRect(0, 0, over.width, over.height); $("fly").focus(); } };
const say = (what) => { $("news").textContent = what; $("news").hidden = false; news = 3.5; };
const big = (name) => name[0].toUpperCase() + name.slice(1);

const mark = ({ marks, system }) => {
  const w = window.innerWidth, h = window.innerHeight, x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h; pen.clearRect(0, 0, w, h); pen.textAlign = "center"; pen.font = "600 14px Figtree, system-ui, sans-serif";
  for (const one of marks) { if (!one.front || one.hidden) continue; const r = Math.max(9, one.wide * 1.15); pen.strokeStyle = one.aimed ? GOLD : RED; pen.lineWidth = one.aimed ? 2 : 1.25; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.45); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.45, one.y + b * r); } pen.stroke(); }
  drawWorlds(pen, system.worlds, pointer, { w, h });
  const aimed = marks.some((one) => one.aimed && one.front && !one.hidden); pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; ring(); pen.strokeStyle = aimed ? GOLD : INK; pen.lineWidth = 1.75; ring();
};
const write = ({ speed, high, over: near, system }) => {
  const day = new Date(Date.parse(`${DATE}T00:00:00Z`) + system.days * 864e5); $("date").textContent = `${long.format(day)}, ${day.toISOString().slice(11, 16)}`; const went = system.days - 0.5; $("passed").textContent = went < 1 ? "The day you set off" : `${Math.floor(went)} ${went < 2 ? "day" : "days"} since you set off`;
  $("speed").textContent = system.on ? wayWords({ quick: speed, high, over: near }) : `Speed ${number.format(Math.round(speed))} km a second · ${farSaid(high)} above ${near}`;
};

const turn = (now) => {
  requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now; if (!flying) return; picture(dt);
  // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.
  if (real < 0.5) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
};
const picture = (dt) => { const { drive } = place.system, was = drive.on, told = fly.frame(dt, held, pointer); if (was && !drive.on && drive.came) say(`${big(drive.came)}. The hyperdrive is off.`); if (news > 0) { news -= dt; if (news <= 0) $("news").hidden = true; } mark(told); write(told); return told; };
const choices = (box, rows, now, pick) => { for (const [key, [name, what]] of Object.entries(rows)) { const button = document.createElement("button"); button.type = "button"; button.setAttribute("aria-pressed", String(key === now)); for (const [tag, said] of [["b", name], ["span", what]]) { const line = document.createElement(tag); line.textContent = said; button.append(line); } button.addEventListener("click", () => { pick(key); for (const one of box.children) one.setAttribute("aria-pressed", String(one === button)); }); box.append(button); } };

const start = async () => {
  try {
    place = createSystem({ date: DATE, engine: "torch", towns: () => fetch("earth/towns.json").then((answer) => answer.json()) }); await place.first; await place.system.ready("moon"); fly = createFly(space, { place, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches }); size(); fly.frame(0, held, pointer);
  } catch (error) { console.error(error); $("said").textContent = "The picture could not be started. It needs a browser with 3D graphics (WebGL 2) turned on."; return; }
  const { drive } = place.system; window.flown = () => ({ fly, place, drive, picture, held, pointer, stop: () => { flying = false; } });
  choices($("engines"), { torch: [AGE_ENGINES.torch.label, "Mars in days, Neptune in weeks."], warp1: [AGE_ENGINES.warp1.label, "Ten times the speed of light: minutes and hours."] }, drive.engine, (key) => { drive.engine = key; });
  $("wait").hidden = true; $("pick").hidden = false; $("fly").focus(); place.system.fill().catch((error) => console.error(error));
  $("fly").addEventListener("click", () => setFlying(true)); $("back").addEventListener("click", () => setFlying(false)); window.addEventListener("resize", () => { size(); if (!flying) fly.frame(0, held, pointer); }); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => { if (!flying) return; if (event.code === "Space") { event.preventDefault(); if (event.repeat) return; if (drive.on) { drive.stop(); say("The hyperdrive is off."); } else { drive.start(); $("news").hidden = true; } return; } if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; });
  // (With the mouse off the picture the ship flies straight on.)
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  space.addEventListener("pointerdown", (event) => { if (flying && event.button === 0) { held.fire = true; window.focus(); } }); window.addEventListener("pointerup", (event) => { if (event.button === 0) held.fire = false; });
  before = performance.now(); requestAnimationFrame(turn);
};
start();
