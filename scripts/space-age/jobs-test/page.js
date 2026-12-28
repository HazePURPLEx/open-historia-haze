/*! Open Historia — the test page for flying jobs: the boards, the keys and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. The boards are written by the game's own rules (runtime/space/age/jobs.js) for a made-up world (example.mjs), and the flying is Game/Space/fly.
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { createFlown } from "../../../src/Game/Space/fly/jobs/flown.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";

const $ = (id) => document.getElementById(id), space = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", INK = "#f1f4f6", number = new Intl.NumberFormat("en-GB");
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, held = {}, pointer = { x: 0, y: 0 }, pounds = (value) => (value >= 1e6 ? `£${Number((value / 1e6).toFixed(2))}m` : `£${number.format(value)}`), done = new Set();
let fly = null, flown = null, job = null, boards = [], here = 0, money = 250000, flying = false, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, told = 0;

// (While the board is open the picture is made wider than the window, so that the ship stands beside the board instead of behind it.)
const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1, more = !flying && !job && w > 760 ? 540 : 0; space.style.width = `${w + more}px`; fly.size(w + more, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const el = (tag, said = "", more = {}) => Object.assign(document.createElement(tag), { textContent: said }, more);

// --- The boards ----------------------------------------------------------------------------------------------------------------------------------------------------
const drawBoard = () => {
  const now = boards[here]; $("place").textContent = `Jobs at ${now.name}`; $("who").textContent = `The board of ${now.who.replace(/^The /, "the ")}`; $("money").textContent = pounds(money);
  $("places").replaceChildren(...boards.map((one, n) => { const button = el("button", one.name, { type: "button" }); button.setAttribute("aria-pressed", String(n === here)); button.addEventListener("click", () => { here = n; drawBoard(); $("places").children[n].focus(); }); return button; }));
  $("jobs").replaceChildren(...now.jobs.map((one) => {
    const row = el("li"), kind = el("span", one.law ? `${one.name}, against the law` : one.name, { className: "kind" }), take = el("button", done.has(one.id) ? "Again" : "Take it", { type: "button", className: "gold" }); kind.dataset.law = one.law; take.setAttribute("aria-label", `Take it: ${one.title}`); take.addEventListener("click", () => begin(one));
    row.append(kind, el("strong", pounds(one.pays), { className: "pays" }), el("h2", one.title), el("p", `${one.says} ${one.days} days left.`, { className: "says" }), take); return row;
  }));
};
const show = (what) => { flying = what === "flight"; letGo(); pointer.x = 0; pointer.y = 0; document.body.classList.toggle("flying", flying); for (const id of ["board", "flight", "end"]) $(id).hidden = id !== what; size(); };
const begin = (one) => { job = one; fly.home(); fly.begin(); flown.begin(one.kind); told = 0; show("flight"); document.activeElement?.blur(); };
const toBoard = () => { job = null; flown.stop(); fly.home(); drawBoard(); show("board"); $("jobs").querySelector("button")?.focus(); };
const finish = (play) => {
  const good = play.over === "done", gets = good ? Math.round((job.pays * play.loads) / play.brought) : 0; money += gets; if (good) done.add(job.id);
  $("over-title").textContent = good ? "Done" : "Not this time"; $("why").textContent = play.why; $("gets").textContent = good ? `${pounds(gets)} is yours` : ""; $("gets").hidden = !good; $("again").textContent = good ? "Fly it again" : "Try again"; show("end"); $(good ? "leave" : "again").focus();
};

// --- What is written over the picture: the game's own (flown.js) ------------------------------------------------------------------------------------------------------------
const write = () => {
  const told = flown.told(); if (!told) return; $("now").textContent = told.now; $("speed").textContent = `${number.format(Math.round(fly.state.way.length() * fly.state.balls[0].km))} km a second`;
  $("bars").replaceChildren(...told.bars.map(({ name, much, says, tint }) => { const row = el("div"), bar = el("i"); bar.style.setProperty("--much", much); bar.style.setProperty("--tint", tint); row.append(el("span", name), el("b", says), bar); return row; }));
};
const mark = () => {
  const w = window.innerWidth, h = window.innerHeight; pen.clearRect(0, 0, w, h); pen.font = "600 15px Figtree, system-ui, sans-serif"; flown.draw(pen, w, h);
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, tint = fly.state.aimed ? GOLD : INK, ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; ring(); pen.strokeStyle = tint; pen.lineWidth = 1.75; ring();
};

const turn = (now) => {
  const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now;
  if (flying) { flown.step(dt); if (flying) { fly.frame(dt, held, pointer); mark(); if ((told -= dt) <= 0) { told = 0.1; write(); } } }
  else if (job) { letGo(); fly.frame(dt, held, { x: 0, y: 0 }); } else fly.show(dt);
  // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.
  if (real < 0.5) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
};
// What went wrong is said as it is. A browser gives only so many 3D pictures at once, and takes them back a little later: so that one is tried again by itself.
const wait = (ms) => new Promise((ready) => { setTimeout(ready, ms); });
const noPicture = (error) => /webgl|context/i.test(String(error?.message || error));
const got = async (url) => { const answer = await fetch(url); if (!answer.ok) throw new Error(`${url} did not load (${answer.status})`); return answer.json(); };
const make = async () => {
  const [place, all] = await Promise.all([placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")) }), got("boards.json")]); boards = all.boards;
  for (let n = 0; ; n += 1) {
    try { fly = createFly(space, { place, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches, craft: craftOf("kestrel"), hear: (one) => flown?.heard(one) }); break; }
    catch (error) { if (!noPicture(error) || n >= 4) throw error; $("said").textContent = "Your browser has no 3D picture free yet. Trying again…"; await wait(1200); }
  }
  flown = createFlown({ fly, canvas: space, onEnd: finish });
};
const start = async () => {
  $("said").textContent = "Getting Saturn ready…"; $("wrong").hidden = true; $("retry").hidden = true;
  try { await make(); } catch (error) {
    console.error(error); $("said").textContent = noPicture(error) ? "Your browser gave this page no 3D picture. Close other tabs that show 3D, then try again." : "Something this page needs did not load."; $("wrong").textContent = `What the browser said: ${error?.message || error}`; $("wrong").hidden = false; $("retry").hidden = false; return;
  }
  drawBoard(); show("board"); $("wait").hidden = true;
  $("back").addEventListener("click", toBoard); $("leave").addEventListener("click", toBoard); $("again").addEventListener("click", () => begin(job));
  window.addEventListener("resize", size); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => { if (event.code === "Escape" && !$("flight").hidden) toBoard(); if (flying && KEYS[event.code]) { held[KEYS[event.code]] = true; event.preventDefault(); } }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; });
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  space.addEventListener("pointerdown", (event) => { if (flying && event.button === 0) { held.fire = true; window.focus(); } }); window.addEventListener("pointerup", (event) => { if (event.button === 0) held.fire = false; });
  before = performance.now(); const run = (now) => { requestAnimationFrame(run); if (!window.jobsTrial?.still) turn(now); }; requestAnimationFrame(run);
  // (For whoever tries the page by script: the clock stopped, and one step at a time.)
  window.jobsTrial = { still: false, step: (dt) => turn(before + dt * 1000), begin: (kind) => begin(boards.flatMap(({ jobs }) => jobs).find((one) => one.kind === kind)), get fly() { return fly; }, get play() { return flown.play; }, held, pointer };
};
$("retry").addEventListener("click", start);
start();
