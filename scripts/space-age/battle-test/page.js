/*! Open Historia — the test page for battles in space: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one small page of it, to try a battle. The battle itself is src/Game/Space/fly/battle.
import { giveOrder, pushPower, there } from "../../../src/Game/Space/fly/battle/battle.js";
import { KINDS } from "../../../src/Game/Space/fly/battle/kinds.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { SHIPS } from "../../../src/Game/Space/fly/flight.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { spaceSound } from "../../../src/runtime/spaceSound.js";

const $ = (id) => document.getElementById(id), space = $("space"), over = $("over"), pen = over.getContext("2d"), GOLD = "#dba94c", RED = "#ff7a5c", BLUE = "#7fb2dd", INK = "#f1f4f6";
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, POWER = { KeyQ: "guns", KeyE: "shield", KeyR: "engine" }, ORDERS = { Digit1: "attack", Digit2: "guard", Digit3: "hold", Digit4: "back" };
const SIZES = {
  small: { name: "Skirmish", ours: { cruiser: 1, fighter: 3 }, theirs: { warship: 1, raider: 7 }, lead: "warship" },
  mid: { name: "Battle", ours: { cruiser: 4, fighter: 12 }, theirs: { flagship: 1, warship: 2, gunboat: 4, raider: 20 }, lead: "flagship" },
  big: { name: "Great battle", ours: { cruiser: 12, fighter: 70 }, theirs: { flagship: 1, warship: 9, gunboat: 14, raider: 93 }, lead: "flagship" },
};
const lengthOf = (metres) => (metres < 995 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`);
const sum = (ships) => Object.values(ships).reduce((all, many) => all + many, 0), listed = (ships) => Object.entries(ships).filter(([, many]) => many > 0).map(([kind, many]) => `${many} ${many === 1 ? KINDS[kind].name.toLowerCase() : KINDS[kind].many}`).join(", ").replace(/cruiser/g, "Cruiser");
const sidesOf = ({ ours, theirs, lead }) => [{ party: "you", name: "First Fleet", ships: ours, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: "other:band", name: "Pirates", ships: theirs, lead, fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] }];

let place = null, fly = null, mode = "pick", ship = "kestrel", size = "mid", before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, all = [0, 0], told = null, picked = [], box = null, called = 0, sounds = null, noise = 0; const held = {}, pointer = { x: 0, y: 0 };
const sound = spaceSound(); let loud = true;

const fit = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly?.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const press = (id, key) => { for (const one of $(id).children) one.setAttribute("aria-pressed", String(one.dataset.key === key)); };
const call = (said, seconds = 3) => { $("call").textContent = said; $("call").hidden = false; called = seconds; };
const setMode = (to) => { mode = to; letGo(); box = null; const on = mode === "fly" || mode === "above"; document.body.classList.toggle("flying", mode === "fly"); document.body.classList.toggle("above", mode === "above"); $("pick").hidden = mode !== "pick"; $("flight").hidden = !on; $("end").hidden = mode !== "end"; $("plan").hidden = mode !== "above"; if (mode !== "above") picked = []; if (!on) pen.clearRect(0, 0, over.width, over.height); if (mode !== "fly") sounds?.stop(); if (on) document.activeElement?.blur(); };

// What is heard. (Many shoot at once: only so many of the others' shots a second, the nearest things first.)
const hear = (one, where) => {
  if (!loud || !sounds || mode === "pick") return; const near = where.far, own = Boolean(one.his || one.ship?.you);
  if (one.kind === "shot") { if (own) sounds.shot(one.what, where); else if (near < 240 && noise < 5 && one.what !== "flak") { noise += 1; sounds.shot(one.what, where); } } else if (one.kind === "hit") { if (own || near < 60) sounds.hit(where); } else if (one.kind === "burst") sounds.burst(one.ship?.k.big ? { ...where, far: near / 4 } : where); else if (one.kind === "blast") { if (near < 200) sounds.blast(where); } else if (one.kind === "bump") sounds.bump(); else if (one.kind === "lance") sounds.shot("slug", { ...where, far: near / 5 }); else if (one.kind === "routed") call("Their flagship is down. The rest are running.", 5); else if (one.kind === "beaten" && one.ship.k.big) call("One of your Cruisers is badly hit and drops out", 3); else if (one.kind === "warms" && own === false) call("Their flagship is warming its great beam", 2.4);
};
const start = () => {
  fly?.dispose(); fly = null; all = [0, 0]; const old = $("space"), fresh = old.cloneNode(false); old.replaceWith(fresh); watchCanvas(fresh);
  fly = createBattleScene(fresh, { place, sides: sidesOf(SIZES[size]), craft: craftOf(ship), calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches, seed: 1 + Math.floor(Math.random() * 1e6), hear }); fit();
};
const go = async () => { $("said").textContent = "The fleets are on their way…"; $("wait").hidden = false; pointer.x = 0; pointer.y = 0; setMode("wait"); await new Promise((done) => { setTimeout(done, 30); }); try { start(); await fly.ready(); } catch (error) { failed(NO_PICTURE, error); return; } $("wait").hidden = true; $("title").textContent = `${SIZES[size].name} near Saturn`; $("ship").textContent = `Your ship, ${SHIPS[ship].name}`; setMode("fly"); sounds = sound.flight(); if (loud) { sound.mood("battle"); sound.music(true); } before = performance.now(); };

// --- What is marked over the picture
const corners = (x, y, r, tint, wide) => { const k = Math.max(0.5, 1 - 16 / r); pen.strokeStyle = tint; pen.lineWidth = wide; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(x + a * r, y + b * r * k); pen.lineTo(x + a * r, y + b * r); pen.lineTo(x + a * r * k, y + b * r); } pen.stroke(); };
const bar = (x, y, wide, much, tint) => { pen.fillStyle = "rgb(0 0 0 / 60%)"; pen.fillRect(x - wide / 2 - 1, y - 1, wide + 2, 5); pen.fillStyle = tint; pen.fillRect(x - wide / 2, y, wide * Math.max(0, much), 3); };
// (Towards what is out of the picture: on an oval round the middle, clear of the panels in the corners.)
const arrow = ([x, y], said, tint) => { const w = window.innerWidth, h = window.innerHeight, far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, px = w / 2 + dx * w * 0.3, py = h / 2 + dy * h * 0.33; pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); if (said) written(said, px - dx * 34, py - dy * 24 + 5, tint); };
const written = (said, x, y, tint) => { const wide = pen.measureText(said).width; pen.fillStyle = "rgb(8 12 16 / 72%)"; pen.beginPath(); pen.roundRect(x - wide / 2 - 6, y - 15, wide + 12, 21, 5); pen.fill(); pen.fillStyle = tint; pen.fillText(said, x, y); };
const markFlying = ({ marks, ready, from }) => {
  const w = window.innerWidth, h = window.innerHeight, foes = marks.filter((one) => one.foe && !one.leaves), near = new Set(foes.filter((one) => !one.big).sort((a, b) => a.far - b.far).slice(0, 8).map((one) => one.id));
  let aimed = null;
  for (const one of marks) {
    if (!one.front || one.x < -50 || one.x > w + 50 || one.y < -50 || one.y > h + 50) continue; const r = Math.min(220, Math.max(one.big ? 14 : 9, one.wide * 1.1));
    if (!one.foe) { if (one.big) { bar(one.x, one.y + r + 7, 46, one.hull, BLUE); } else if (one.far > 1900) { pen.fillStyle = BLUE; pen.beginPath(); pen.arc(one.x, one.y, 2, 0, 7); pen.fill(); } continue; }
    if (one.aimed) { aimed = { ...one, r }; continue; }
    if (one.big) { corners(one.x, one.y, r, RED, one.lead ? 2 : 1.25); pen.fillStyle = RED; if (one.lead) written(KINDS[one.kind].name, one.x, one.y + r + 18, RED); bar(one.x, one.y + r + (one.lead ? 24 : 7), 46, one.hull, RED); } else if (near.has(one.id)) corners(one.x, one.y, r, RED, 1.25); else { pen.fillStyle = RED; pen.beginPath(); pen.arc(one.x, one.y, 1.75, 0, 7); pen.fill(); }
  }
  // (What he aims at, over all the others: its name above it where his own ship would be in the way.)
  if (aimed) { const { x, y, r } = aimed, low = y + r + 40 < h * 0.6 || y - r < 60, top = low ? y + r + 20 : y - r - 24; corners(x, y, r, GOLD, 2); written(`${KINDS[aimed.kind].name}, ${lengthOf(aimed.far)}`, x, top, GOLD); bar(x, top + 9, 60, aimed.shield, BLUE); bar(x, top + 15, 60, aimed.hull, INK); }
  const lead = foes.find((one) => one.lead), seen = (one) => one.front && one.x > 0 && one.x < w && one.y > 0 && one.y < h; if (lead && !seen(lead)) arrow(lead.to, KINDS[lead.kind].name, RED); const close = foes.filter((one) => !one.big).sort((a, b) => a.far - b.far)[0]; if (close && !foes.some((one) => !one.big && seen(one))) arrow(close.to, KINDS[close.kind].name, RED);
  // (Whoever hits him: an arc round the middle, on that side.)
  if (from) { const a = Math.atan2(from[1], from[0]); pen.strokeStyle = RED; pen.lineWidth = 5; pen.beginPath(); pen.arc(w / 2, h / 2, Math.min(w, h) * 0.2, a - 0.35, a + 0.35); pen.stroke(); }
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, on = marks.some((one) => one.aimed), ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; ring(); pen.strokeStyle = on ? GOLD : INK; pen.lineWidth = 1.75; ring(); pen.fillStyle = on ? GOLD : INK; pen.beginPath(); pen.arc(x, y, 1.75, 0, Math.PI * 2); pen.fill();
  if (ship === "anvil" && ready < 1) { pen.strokeStyle = "#8fbfff"; pen.lineWidth = 3; pen.beginPath(); pen.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + ready * Math.PI * 2); pen.stroke(); }
};
const markAbove = ({ marks, you }) => {
  const at = new Map(marks.map((one) => [one.id, one])), sign = (one, tint) => { const r = one.lead ? 12 : one.big ? 9 : 4; pen.fillStyle = tint; pen.beginPath(); if (one.big) { pen.moveTo(one.x, one.y - r); pen.lineTo(one.x + r, one.y); pen.lineTo(one.x, one.y + r); pen.lineTo(one.x - r, one.y); } else pen.arc(one.x, one.y, r, 0, 7); pen.fill(); };
  // (Where names would lie over one another, only the first is written: the one that leads, then the others.)
  const names = [], free = (one) => { if (names.some(([x, y]) => Math.abs(x - one.x) < 66 && Math.abs(y - one.y) < 24)) return false; names.push([one.x, one.y]); return true; };
  for (const one of [...marks].sort((x, y) => y.lead - x.lead)) {
    const tint = one.foe ? RED : BLUE; if (!one.foe && one.order) { const to = one.order.do === "attack" ? at.get(one.order.on) : null; if (to) { pen.strokeStyle = GOLD; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(one.x, one.y); pen.lineTo(to.x, to.y); pen.stroke(); } }
    sign(one, tint); if (picked.includes(one.id)) { pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.arc(one.x, one.y, one.big ? 16 : 9, 0, 7); pen.stroke(); } if (one.big) { if (free(one)) { written(KINDS[one.kind].name, one.x, one.y + 29, tint); bar(one.x, one.y + 38, 40, one.hull, tint); } }
  }
  if (you && !you.down) { pen.fillStyle = INK; pen.beginPath(); pen.arc(you.at.x, you.at.y, 6, 0, 7); pen.fill(); pen.fillText("You", you.at.x, you.at.y + 22); } if (box) { pen.strokeStyle = GOLD; pen.lineWidth = 1; pen.strokeRect(Math.min(box.x, box.to.x), Math.min(box.y, box.to.y), Math.abs(box.to.x - box.x), Math.abs(box.to.y - box.y)); }
};
const left = (n) => { const ships = {}; for (const one of fly.state.ships) if (one.side === n && !one.you && there(one)) ships[one.kind] = (ships[one.kind] || 0) + 1; return ships; };
const write = () => {
  const { you, power, order } = told, ours = left(0), theirs = left(1); $("ours").textContent = `Yours: ${listed(ours) || "only you"}`; $("theirs").textContent = `Pirates: ${listed(theirs) || "none left"}`; $("mine").textContent = `First Fleet, ${sum(ours)} ${sum(ours) === 1 ? "ship" : "ships"}`;
  $("shield").style.setProperty("--much", you?.shield ?? 0); $("hull").style.setProperty("--much", you?.hull ?? 0); for (const one of $("power").children) one.classList.toggle("on", one.dataset.to === power); for (const one of $("orders").children) one.classList.toggle("on", one.dataset.do === order.do);
};
const ended = () => {
  const { over: it } = told, won = it.won === "you", [ours, theirs] = it.sides, row = (name, value) => { const line = document.createElement("tr"), a = document.createElement("th"), b = document.createElement("td"); a.textContent = name; b.textContent = value; line.append(a, b); return line; };
  $("how").textContent = won ? "You won" : it.how === "beaten" ? "You were beaten" : "The battle is over"; $("told").textContent = it.how === "beaten" ? "In the game you would wake at the nearest place that lets you in, with your ship mended. Only what you carried on this trip would be gone." : won ? "In the game what they left behind would be yours." : "";
  const lost = (one) => listed(one.downed) || "none"; $("sums").replaceChildren(row("Pirates destroyed", lost(theirs)), row("Pirates that ran", String(theirs.fled)), row("You brought down yourself", String(it.his)), row("Your ships that dropped out", lost(ours)), row("It took", `${Math.floor(it.seconds / 60)} min ${it.seconds % 60} s`), row("Your PC drew", all[0] ? `${Math.round(all[1] / all[0])} pictures a second, at ${Math.round((ratio / Math.min(window.devicePixelRatio || 1, 1.5)) * 100)}% sharpness` : "")); setMode("end"); $("again").focus();
};

const turn = (now) => {
  requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now; if (!fly || mode === "pick" || mode === "wait") return; if (mode === "end") { fly.frame(dt, {}, { x: 0, y: 0 }); return; }
  noise = Math.max(0, noise - dt * 9); if (mode === "above") { const go_ = dt * 0.7; fly.slide(((held.right ? 1 : 0) - (held.left ? 1 : 0)) * go_, ((held.ahead ? 1 : 0) - (held.back ? 1 : 0)) * go_); }
  told = fly.frame(dt, held, pointer, mode === "above"); pen.clearRect(0, 0, window.innerWidth, window.innerHeight); pen.font = "600 14px Figtree, system-ui, sans-serif"; pen.textAlign = "center"; if (mode === "above") { if (told.above > 0.98) markAbove(told); } else if (told.above < 0.05 && !told.you?.down) markFlying(told); write();
  if (called > 0) { called -= dt; if (called <= 0) $("call").hidden = true; } if (sounds && loud && mode === "fly" && fly.state.flight) { const { burn, beam } = fly.state.flight; sounds.set({ ship, burn, beam: Boolean(beam) }); if (told.you?.down) sounds.stop(); }
  // On a slow graphics card the picture is drawn with fewer points, and the fire less finely, until it goes smoothly.
  if (real < 0.5 && mode === "fly") { slow += real; frames += 1; all[0] += real; all[1] += 1; } if (slow > 2) { $("quick").hidden = false; $("quick").textContent = `${Math.round(frames / slow)} pictures a second`; if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); fly.fine(ratio < 0.8 ? 8 : 11); fit(); } slow = 0; frames = 0; }
  if (told.over && mode === "fly") ended();
};
const at = (event) => ({ x: event.clientX, y: event.clientY });
const clicked = ({ x, y }) => {
  const near = told.marks.filter((one) => one.front && Math.hypot(one.x - x, one.y - y) < (one.big ? 24 : 14)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0], ids = picked.length ? picked : null; if (near && !near.foe) { picked = [near.id]; return; }
  if (near) { giveOrder(fly.state, { do: "attack", on: near.id }, ids); return; } const spot = fly.placeAt((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2); if (spot) giveOrder(fly.state, { do: "go", at: spot }, ids);
};
function watchCanvas(canvas) { canvas.addEventListener("webglcontextlost", () => { if (canvas === $("space") && fly) failed(NO_PICTURE, "it was closed by the browser"); }); canvas.addEventListener("pointerdown", (event) => { if (event.button !== 0) return; if (mode === "fly") { held.fire = true; window.focus(); } else if (mode === "above") { const from = at(event); box = { ...from, to: from }; } }); }

const NO_PICTURE = "Your browser couldn't open this 3D picture. Close other pages that show 3D, then try again.";
let ready = false;
// (What went wrong is said as it is, with the browser's own words under it.)
const failed = (said, error) => { console.error(error); fly?.dispose(); fly = null; setMode("wait"); $("wait").hidden = false; $("said").textContent = `${said} (${error?.message || error})`; $("retry").hidden = false; };
const begin = async () => {
  $("wait").hidden = false; $("retry").hidden = true; $("said").textContent = "Getting Saturn ready…";
  try { place ||= withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })); } catch (error) { failed("Some of the page's files didn't load.", error); return; }
  try { start(); await fly.ready(); fly.frame(0.016, {}, pointer); } catch (error) { failed(NO_PICTURE, error); return; }
  if (ready) { $("wait").hidden = true; setMode("pick"); return; } ready = true;
  const button = (id, key, lines, on) => { const one = document.createElement("button"); one.type = "button"; one.dataset.key = key; lines.forEach((said, n) => { const line = document.createElement(n ? "span" : "b"); line.textContent = said; one.append(line); }); one.addEventListener("click", on); $(id).append(one); };
  for (const [key, one] of Object.entries(SHIPS)) button("ships", key, [one.name, one.what, one.gun], () => { ship = key; press("ships", key); }); for (const [key, one] of Object.entries(SIZES)) button("sizes", key, [one.name, `Yours: ${listed(one.ours)}`, `Pirates: ${listed(one.theirs)}`], () => { size = key; press("sizes", key); }); press("ships", ship); press("sizes", size);
  $("wait").hidden = true; setMode("pick"); $("fly").focus(); $("fly").addEventListener("click", go); $("again").addEventListener("click", go); const away = () => { sound.music(false); setMode("pick"); }; $("other").addEventListener("click", away); $("back").addEventListener("click", away);
  $("sound").addEventListener("click", () => { loud = !loud; $("sound").textContent = loud ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(loud)); sound.music(loud); if (!loud) sounds?.stop(); $("sound").blur(); });
  window.addEventListener("resize", fit); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => {
    if (mode !== "fly" && mode !== "above") return; const { code } = event; if (KEYS[code]) { held[KEYS[code]] = true; event.preventDefault(); return; } if (event.repeat) return;
    if (code === "Space") { event.preventDefault(); if (told?.you && !told.you.down) setMode(mode === "above" ? "fly" : "above"); } else if (POWER[code]) pushPower(fly.state, POWER[code]); else if (ORDERS[code]) { const { state } = fly, what = ORDERS[code]; giveOrder(state, what === "attack" ? (state.aimed ? { do: "attack", on: state.aimed.id } : { do: "free", on: 0 }) : { do: what, on: 0 }, mode === "above" && picked.length ? picked : null); if (what === "attack" && mode === "fly") call(state.aimed ? `The fleet goes for that ${KINDS[state.aimed.kind].name.toLowerCase()}` : "The fleet attacks as it likes", 2); }
  }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; if (box) box.to = at(event); });
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; }); window.addEventListener("wheel", (event) => { if (mode === "above") fly.slide(0, 0, Math.exp(event.deltaY * 0.001)); }, { passive: true });
  window.addEventListener("pointerup", (event) => { if (event.button !== 0) return; held.fire = false; if (!box) return; const { x, y, to } = box; box = null; if (Math.hypot(to.x - x, to.y - y) < 6) { clicked(to); return; } const [x0, x1] = [Math.min(x, to.x), Math.max(x, to.x)], [y0, y1] = [Math.min(y, to.y), Math.max(y, to.y)]; picked = told.marks.filter((one) => !one.foe && one.x > x0 && one.x < x1 && one.y > y0 && one.y < y1).map((one) => one.id); });
  before = performance.now(); requestAnimationFrame(turn);
};
$("retry").addEventListener("click", begin);
begin();
