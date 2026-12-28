/*! Open Historia — the test page for flying through the whole solar system: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one small page of it, to try it. The worlds and the hyperdrive are src/Game/Space/fly/system, the ship is src/Game/Space/fly.
import { createFly } from "../../../src/Game/Space/fly/scene.js";
import { createSystem } from "../../../src/Game/Space/fly/system/picture.js";
import { AGE_ENGINES } from "../../../src/runtime/space/orbits.js";

const $ = (id) => document.getElementById(id), space = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", RED = "#ff7a5c", INK = "#f1f4f6", SOFT = "#b4bec8", DATE = "2045-06-07";
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, held = {}, pointer = { x: 0, y: 0 }, number = new Intl.NumberFormat("en-GB"), long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const RULES = { way: ["As long as the way takes", "The days your engine needs for that distance, as trips take now. A faster engine means fewer days."], clock: ["A day every second", "While the hyperdrive is on, whatever your engine."], none: ["No days", "You are there the same hour."] };
let fly = null, place = null, flying = false, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, news = 0;

const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const setFlying = (now) => { flying = now; letGo(); pointer.x = 0; pointer.y = 0; document.body.classList.toggle("flying", now); $("pick").hidden = now; $("flight").hidden = !now; if (now) document.activeElement?.blur(); else { pen.clearRect(0, 0, over.width, over.height); $("fly").focus(); } };
const say = (what) => { $("news").textContent = what; $("news").hidden = false; news = 3.5; };
const km = (far) => (far >= 1e9 ? `${(far / 1e9).toFixed(2)} billion km` : far >= 1e7 ? `${Math.round(far / 1e6)} million km` : far >= 1e6 ? `${(far / 1e6).toFixed(1)} million km` : `${number.format(far >= 1e4 ? Math.round(far / 1e3) * 1e3 : Math.round(far / 10) * 10)} km`);
const days = (many) => (many >= 1.5 ? `${Math.round(many)} days` : many > 1 / 24 ? `${Math.max(1, Math.round(many * 24))} hours` : "minutes");
const big = (name) => name[0].toUpperCase() + name.slice(1);

const mark = ({ marks, system }) => {
  const w = window.innerWidth, h = window.innerHeight, x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h; pen.clearRect(0, 0, w, h); pen.textAlign = "center"; pen.font = "600 14px Figtree, system-ui, sans-serif";
  for (const one of marks) { if (!one.front || one.hidden) continue; const r = Math.max(9, one.wide * 1.15); pen.strokeStyle = one.aimed ? GOLD : RED; pen.lineWidth = one.aimed ? 2 : 1.25; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.45); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.45, one.y + b * r); } pen.stroke(); }
  // The worlds he can see: the name and how far, under each that has room for it. The one he points at comes first, and in gold.
  const moon = (key) => ["moon", "callisto", "titan", "titania", "triton"].includes(key), seen = system.worlds.filter((one) => !(moon(one.key) && one.high > 3e7) && one.front && !one.hidden && one.x > -one.wide && one.x < w + one.wide && one.y > -one.wide && one.y < h + one.wide), off = (one) => Math.max(0, Math.hypot(one.x - x, one.y - y) - one.wide), on = seen.filter((one) => off(one) < 26).sort((a, b) => off(a) - off(b) || a.high - b.high)[0], taken = [];
  for (const one of [...seen].sort((a, b) => (b === on) - (a === on) || moon(a.key) - moon(b.key) || a.high - b.high)) {
    if (one.wide > h * 0.45) continue;
    const side = one === on && one.wide < h * 0.3, lines = one === on && system.rule === "way" ? [big(one.name), km(one.high), `${days(one.days)} from here`] : [big(one.name), km(one.high)], r = Math.max(7, one.wide), wide = 62, top = side ? one.y - 34 : one.y + r + 6, mid = side ? one.x + Math.max(24, r + 10) : one.x, box = [side ? mid : mid - wide, top, side ? mid + 2 * wide : mid + wide, top + lines.length * 17]; if (top + lines.length * 17 > h - 70 || taken.some(([a, b, c, d]) => box[0] < c && box[2] > a && box[1] < d && box[3] > b)) continue; taken.push(box);
    if (one.wide < 7) { pen.strokeStyle = one === on ? GOLD : "rgb(180 190 200 / 55%)"; pen.lineWidth = 1.25; pen.beginPath(); pen.arc(one.x, one.y, one === on ? 12 : 9, 0, Math.PI * 2); pen.stroke(); }
    pen.textAlign = side ? "left" : "center"; lines.forEach((line, n) => { const down = top + 17 * (n + 1); pen.strokeStyle = "rgb(0 0 0 / 70%)"; pen.lineWidth = 3; pen.strokeText(line, mid, down); pen.fillStyle = one === on ? GOLD : n ? SOFT : INK; pen.fillText(line, mid, down); });
  }
  const aimed = marks.some((one) => one.aimed && one.front && !one.hidden); pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; ring(); pen.strokeStyle = aimed ? GOLD : INK; pen.lineWidth = 1.75; ring();
};
const write = ({ speed, high, over: near, system }) => {
  const day = new Date(Date.parse(`${DATE}T00:00:00Z`) + system.days * 864e5); $("date").textContent = `${long.format(day)}, ${day.toISOString().slice(11, 16)}`; const went = system.days - 0.5; $("passed").textContent = went < 1 ? "The day you set off" : `${Math.floor(went)} ${went < 2 ? "day" : "days"} since you set off`;
  $("speed").textContent = system.on ? `Hyperdrive · ${km(speed)} a second · ${km(high)} from ${near}` : `Speed ${number.format(Math.round(speed))} km a second · ${km(high)} above ${near}`;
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
    place = createSystem({ date: DATE, engine: "torch", towns: await fetch("earth/towns.json").then((answer) => answer.json()) }); await place.first; fly = createFly(space, { place, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches }); size(); fly.frame(0, held, pointer);
  } catch (error) { console.error(error); $("said").textContent = "The picture could not be started. It needs a browser with 3D graphics (WebGL 2) turned on."; return; }
  const { drive } = place.system; window.flown = () => ({ fly, place, drive, picture, held, pointer, stop: () => { flying = false; } });
  choices($("rules"), RULES, drive.rule, (key) => { drive.rule = key; }); choices($("engines"), { torch: [AGE_ENGINES.torch.label, "Mars in days, Neptune in weeks."], warp1: [AGE_ENGINES.warp1.label, "Ten times the speed of light: minutes and hours."] }, drive.engine, (key) => { drive.engine = key; });
  $("wait").hidden = true; $("pick").hidden = false; $("fly").focus(); place.rest().catch((error) => console.error(error));
  $("fly").addEventListener("click", () => setFlying(true)); $("back").addEventListener("click", () => setFlying(false)); window.addEventListener("resize", () => { size(); if (!flying) fly.frame(0, held, pointer); }); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => { if (!flying) return; if (event.code === "Space") { event.preventDefault(); if (event.repeat) return; if (drive.on) { drive.stop(); say("The hyperdrive is off."); } else { drive.start(); $("news").hidden = true; } return; } if (KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; });
  // (With the mouse off the picture the ship flies straight on.)
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  space.addEventListener("pointerdown", (event) => { if (flying && event.button === 0) { held.fire = true; window.focus(); } }); window.addEventListener("pointerup", (event) => { if (event.button === 0) held.fire = false; });
  before = performance.now(); requestAnimationFrame(turn);
};
start();
