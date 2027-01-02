/*! Open Historia — the test page for battles in space: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one small page of it, to try a battle. The battle itself is src/Game/Space/fly/battle.
import { shipsReady } from "../../../src/Game/Space/made/ships/index.js";
import { fleetShipsReady } from "../../../src/Game/Space/ships/fleetShips.js";
import { chooseNext, dodge, giveOrder, playOut, pushPower, power as usePower, there } from "../../../src/Game/Space/fly/battle/battle.js";
import { clearMarks, markAbove, markFlying } from "../../../src/Game/Space/fly/battle/marks.js";
import { KINDS, WILL } from "../../../src/runtime/space/battleKinds.js";
import { lost, waiting } from "../../../src/Game/Space/fly/battle/will.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { SHIPS } from "../../../src/Game/Space/fly/flight.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { FIGHTS, filesOf, madeOf, sidesOf } from "./fights.js";
import { spaceSound } from "../../../src/runtime/spaceSound.js";

const $ = (id) => document.getElementById(id), space = $("space"), over = $("over"), pen = over.getContext("2d");
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost" }, POWER = { KeyQ: "guns", KeyE: "shield", KeyR: "engine" }, ORDERS = { Digit1: "attack", Digit2: "guard", Digit3: "hold", Digit4: "back" };
// His powers in this trial: what each does (battle/powers.js), and what his scenario calls it.
const SIZES = Object.fromEntries(["hunter", "squad", "mid", "big", "liss", "swat"].map((key) => [key, FIGHTS[key]]));
const POWERS = { KeyZ: { does: "bubble", name: "Shield", on: "Nothing can hurt your ship" }, KeyX: { does: "leaps", name: "Lightning" }, KeyV: { does: "slows", name: "Slow Time", on: "Everything but you crawls" } };
const SAID = { rests: "That power still needs a moment", nobody: "Nobody near enough in front of you" };
const sum = (ships) => Object.values(ships).reduce((all, many) => all + many, 0), listed = (ships) => Object.entries(ships).filter(([, many]) => many > 0).map(([kind, many]) => `${many} ${many === 1 ? KINDS[kind].name.toLowerCase() : KINDS[kind].many}`).join(", ").replace(/cruiser/g, "Cruiser");

let place = null, fly = null, mode = "pick", ship = "kestrel", size = "mid", before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, all = [0, 0], worst = 0, told = null, picked = [], box = null, called = 0, sounds = null, noise = 0; const held = {}, pointer = { x: 0, y: 0 };
const sound = spaceSound(); let loud = true;

const fit = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly?.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const press = (id, key) => { for (const one of $(id).children) one.setAttribute("aria-pressed", String(one.dataset.key === key)); };
const call = (said, seconds = 3) => { $("call").textContent = said; $("call").hidden = false; called = seconds; };
const setMode = (to) => { mode = to; letGo(); box = null; const on = mode === "fly" || mode === "above"; document.body.classList.remove("slowed"); document.body.classList.toggle("flying", mode === "fly"); document.body.classList.toggle("above", mode === "above"); $("pick").hidden = mode !== "pick"; $("flight").hidden = !on; $("end").hidden = mode !== "end"; $("plan").hidden = mode !== "above"; if (mode !== "above") picked = []; if (!on) pen.clearRect(0, 0, over.width, over.height); if (mode !== "fly") sounds?.stop(); if (on) document.activeElement?.blur(); };

// What a fleet sets out to do, said once at the start.
const PLANNED = { hold: "hold their line", flank: "send ships round your side", focus: "shoot at one ship after another", screen: "keep fighters round their carrier" }, OURS = { hold: "holds its line", flank: "sends ships round their side", focus: "shoots at one ship after another", screen: "keeps fighters round its carrier" };
const planned = ({ plans }) => { const said = [plans[0] && `Your fleet ${OURS[plans[0]]}`, plans[1] && `${fly.state.sides[1].name} ${PLANNED[plans[1]]}`].filter(Boolean).join(". "); if (said) call(said, 6); };
// What is heard. (Many shoot at once: only so many of the others' shots a second, the nearest things first.)
const hear = (one, where) => {
  if (!loud || !sounds || mode === "pick") return; const near = where.far, own = Boolean(one.his || one.ship?.you);
  if (one.kind === "shot") { if (own) sounds.shot(one.what, where); else if (near < 240 && noise < 5 && one.what !== "flak") { noise += 1; sounds.shot(one.what, where); } } else if (one.kind === "hit") { if (own || near < 60) sounds.hit(where); } else if (one.kind === "burst") sounds.burst(one.ship?.k.big ? { ...where, far: near / 4 } : where); else if (one.kind === "blast") { if (near < 200) sounds.blast(where); } else if (one.kind === "bump") sounds.bump(); else if (one.kind === "lance") sounds.shot("slug", { ...where, far: near / 5 }); else if (one.kind === "plan") planned(one); else if (one.kind === "leapt") { sounds.arms("leapt"); const many = one.ships.length; call(`Lightning strikes ${many} ${many === 1 ? "ship" : "ships"}`, 2); } else if (one.kind === "power") { const it = Object.values(POWERS).find(({ does }) => does === one.does); if (it.on) call(one.on ? it.on : `${it.name} is over`, 2); } else if (one.kind === "broken") { if (one.his) call("Its shield is down on this side. Hit it now!", 2.6); else if (one.ship.side === 0 && one.ship.kind === fly.state.sides[0].lead) call(`Your ${KINDS[one.ship.kind].name.toLowerCase()} has lost its shield on one side`, 2.6); } else if (one.kind === "stage" && one.stage === "crippled") { if (one.ship.side === 0) call(`Your ${KINDS[one.ship.kind].name.toLowerCase()} is breaking up`, 2.4); } else if (one.kind === "falls") { if (one.ship.side === 0) call(`Your ${KINDS[one.ship.kind].name.toLowerCase()} falls back to restore its shield`, 2.4); } else if (one.kind === "rules") call(one.side === 0 ? "Your fighters rule the sky. They all go for the big ships." : "Their fighters rule the sky and go for your big ships", 4); else if (one.kind === "hopeless") call(one.side === 1 ? "They see they have no chance, and run" : "Your fleet sees it has no chance, and runs", 5); else if (one.kind === "routed") { if (!one.hopeless) call(one.side === 1 ? "They have lost too much. The rest are running." : "Your fleet gives up", 5); } else if (one.kind === "leaderless") call(one.side === 1 ? `Their ${KINDS[fly.state.sides[1].lead].name.toLowerCase()} is down. The rest shoot worse without it.` : `Your ${KINDS[fly.state.sides[0].lead].name.toLowerCase()} is down`, 4); else if (one.kind === "hangar") call(`${one.ship.side === 1 ? "Their" : "Your"} fleet carrier is down${one.many ? `, with ${one.many} small ships still aboard` : ""}`, 5); else if (one.kind === "part") { if (one.ship.you) call(`Your ${{ engines: "engines are", shield: "shield is", guns: "guns are" }[one.part]} hit. Your crew mends it.`, 3); else if (one.his) call(`You shot out ${{ engines: "its engines", shield: "what made its shield", gun: "one of its heavy guns" }[one.part]}`, 2.4); } else if (one.kind === "beaten" && one.ship.k.big) call("One of your Cruisers is badly hit and drops out", 3); else if (one.kind === "warms" && own === false) call("Their flagship is warming its great beam", 2.4);
};
const start = () => {
  fly?.dispose(); fly = null; all = [0, 0]; worst = 0; const old = $("space"), fresh = old.cloneNode(false); old.replaceWith(fresh); watchCanvas(fresh);
  fly = createBattleScene(fresh, { place, sides: sidesOf(SIZES[size]), craft: { ...craftOf(ship), powers: Object.values(POWERS).map(({ does }) => does) }, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches, seed: 1 + Math.floor(Math.random() * 1e6), hear }); fit();
};
const go = async () => { $("said").textContent = "The fleets are on their way…"; $("wait").hidden = false; pointer.x = 0; pointer.y = 0; setMode("wait"); await new Promise((done) => { setTimeout(done, 30); }); try { await Promise.all([fleetShipsReady(filesOf(SIZES[size])), shipsReady(madeOf(SIZES[size]))]); start(); await fly.ready(); } catch (error) { failed(NO_PICTURE, error); return; } $("wait").hidden = true; $("title").textContent = `${SIZES[size].name}, near Saturn`; $("ship").textContent = `Your ship, ${SHIPS[ship].name}`; setMode("fly"); sounds = sound.flight(); if (loud) { sound.mood("battle"); sound.music(true); } before = performance.now(); };

const left = (n) => { const ships = {}; for (const one of fly.state.ships) if (one.side === n && !one.you && there(one)) ships[one.kind] = (ships[one.kind] || 0) + 1; return ships; };
const write = () => {
  const { you, power, order } = told, ours = left(0), theirs = left(1); $("ours").textContent = `Yours: ${listed(ours) || "only you"}`; $("theirs").textContent = `${fly.state.sides[1].name}: ${listed(theirs) || "none left"}`; $("theirs").textContent += told.over ? "" : ` · ${Math.round(100 * lost(fly.state, 1))}% lost, ${fly.state.sides[1].stands ? "they won't run" : `they give up at ${Math.round(100 * WILL.gives)}%`}`; if (SIZES[size].ages) for (const [id, n] of [["ours", 0], ["theirs", 1]]) $(id).textContent += ` · age ${SIZES[size].ages[n]}`; for (const [id, n] of [["ours", 0], ["theirs", 1]]) { const many = waiting(fly.state, n); if (many && !told.over) $(id).textContent += ` · ${many} waiting to launch`; } $("fleet").hidden = !sum(fly.state.sides[0].ships); $("leave").hidden = $("fleet").hidden; $("mine").textContent = `First Fleet, ${sum(ours)} ${sum(ours) === 1 ? "ship" : "ships"}`;
  $("shield").style.setProperty("--much", you?.shield ?? 0); $("hull").style.setProperty("--much", you?.hull ?? 0); for (const one of $("power").children) one.classList.toggle("on", one.dataset.to === power); for (const box of $("powers").children) { const { on, ready, wait } = told.powers[box.dataset.does], much = on || ready; box.classList.toggle("on", on > 0); box.classList.toggle("rests", !on && ready < 1); box.style.setProperty("--much", much); box.lastElementChild.textContent = on ? "On" : wait ? `${wait} s` : "Ready"; } document.body.classList.toggle("slowed", told.pace < 1); for (const one of $("orders").children) one.classList.toggle("on", one.dataset.do === order.do);
};
const ended = (it = told.over) => {
  const won = it.won === "you", [ours, theirs] = it.sides, row = (name, value) => { const line = document.createElement("tr"), a = document.createElement("th"), b = document.createElement("td"); a.textContent = name; b.textContent = value; line.append(a, b); return line; };
  $("how").textContent = won ? "You won" : it.how === "beaten" ? "You were beaten" : "The battle is over"; $("told").textContent = it.how === "beaten" ? "In the game you would wake at the nearest place that lets you in, with your ship mended. Only what you carried on this trip would be gone." : won ? "In the game what they left behind would be yours." : "";
  const lost = (one) => listed(one.downed) || "none"; $("sums").replaceChildren(row(`${theirs.name} destroyed`, lost(theirs)), row(`${theirs.name} that ran`, String(theirs.fled)), row("You brought down yourself", String(it.his)), row("Your ships that dropped out", lost(ours)), row("It took", `${Math.floor(it.seconds / 60)} min ${it.seconds % 60} s`), row("Your PC drew", all[0] ? `${Math.round(all[1] / all[0])} pictures a second, at ${Math.round((ratio / Math.min(window.devicePixelRatio || 1, 1.5)) * 100)}% sharpness` : ""), row("Its slowest two seconds", worst ? `${Math.round(worst)} pictures a second` : "")); setMode("end"); $("again").focus();
};

const turn = (now) => {
  requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now; if (!fly || mode === "pick" || mode === "wait") return; if (mode === "end") { fly.frame(dt, {}, { x: 0, y: 0 }); return; }
  noise = Math.max(0, noise - dt * 9); if (mode === "above") { const go_ = dt * 0.7; fly.slide(((held.right ? 1 : 0) - (held.left ? 1 : 0)) * go_, ((held.ahead ? 1 : 0) - (held.back ? 1 : 0)) * go_); }
  told = fly.frame(dt, held, pointer, mode === "above"); const w = window.innerWidth, h = window.innerHeight; clearMarks(pen, w, h); if (mode === "above") { if (told.above > 0.98) markAbove(pen, told, { picked, box }); } else if (told.above < 0.05 && !told.you?.down) markFlying(pen, told, { pointer, w, h, slug: ship === "anvil" }); write();
  if (called > 0) { called -= dt; if (called <= 0) $("call").hidden = true; } if (sounds && loud && mode === "fly" && fly.state.flight) { const { burn, beam } = fly.state.flight; sounds.set({ ship, burn, beam: Boolean(beam) }); if (told.you?.down) sounds.stop(); }
  // On a slow graphics card the picture is drawn with fewer points, and the fire less finely, until it goes smoothly.
  if (real < 0.5 && mode === "fly") { slow += real; frames += 1; all[0] += real; all[1] += 1; } if (slow > 2) { $("quick").hidden = false; $("quick").textContent = `${Math.round(frames / slow)} pictures a second`; worst = worst ? Math.min(worst, frames / slow) : frames / slow; if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); fly.fine(ratio < 0.8 ? 8 : 11); fit(); } slow = 0; frames = 0; }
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
  for (const [key, one] of Object.entries(SHIPS)) button("ships", key, [one.name, one.what, one.gun], () => { ship = key; press("ships", key); }); for (const [key, one] of Object.entries(SIZES)) button("sizes", key, one.says ? [one.name, one.says] : [one.name, `Yours: ${listed(one.ours)}`, `${one.them?.name || "Pirates"}: ${listed(one.theirs)}`], () => { size = key; press("sizes", key); }); press("ships", ship); press("sizes", size);
  $("wait").hidden = true; setMode("pick"); $("fly").focus({ preventScroll: true }); $("fly").addEventListener("click", go); $("again").addEventListener("click", go); const away = () => { sound.music(false); setMode("pick"); }; $("other").addEventListener("click", away); $("leave").addEventListener("click", () => { if (mode !== "fly" && mode !== "above") return; const by = fly.state.down.his, it = playOut(fly.state); ended({ ...it, his: by }); $("how").textContent = it.won === "you" ? "You left, and your fleet won" : "You left, and your fleet was beaten"; }); $("back").addEventListener("click", away);
  $("sound").addEventListener("click", () => { loud = !loud; $("sound").textContent = loud ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(loud)); sound.music(loud); if (!loud) sounds?.stop(); $("sound").blur(); });
  window.addEventListener("resize", fit); window.addEventListener("blur", letGo);
  window.addEventListener("keydown", (event) => {
    if (mode !== "fly" && mode !== "above") return; const { code } = event; if (KEYS[code]) { held[KEYS[code]] = true; event.preventDefault(); return; } if (event.repeat) return;
    if (code === "KeyC" && mode === "fly") { dodge(fly.state, held.left ? -1 : 1); return; } if (POWERS[code] && mode === "fly") { const said = usePower(fly.state, POWERS[code].does); if (SAID[said]) call(SAID[said], 1.6); return; } if (code === "KeyT" && mode === "fly") { chooseNext(fly.state); return; }
    if (code === "Space") { event.preventDefault(); if (told?.you && !told.you.down) setMode(mode === "above" ? "fly" : "above"); } else if (POWER[code]) pushPower(fly.state, POWER[code]); else if (ORDERS[code]) { const { state } = fly, what = ORDERS[code]; giveOrder(state, what === "attack" ? (state.aimed ? { do: "attack", on: state.aimed.id } : { do: "free", on: 0 }) : { do: what, on: 0 }, mode === "above" && picked.length ? picked : null); if (what === "attack" && mode === "fly") call(state.aimed ? `The fleet goes for that ${KINDS[state.aimed.kind].name.toLowerCase()}` : "The fleet attacks as it likes", 2); }
  }); window.addEventListener("keyup", (event) => { if (KEYS[event.code]) held[KEYS[event.code]] = false; });
  window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; if (box) box.to = at(event); });
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; }); window.addEventListener("wheel", (event) => { if (mode === "above") fly.slide(0, 0, Math.exp(event.deltaY * 0.001)); }, { passive: true });
  window.addEventListener("pointerup", (event) => { if (event.button !== 0) return; held.fire = false; if (!box) return; const { x, y, to } = box; box = null; if (Math.hypot(to.x - x, to.y - y) < 6) { clicked(to); return; } const [x0, x1] = [Math.min(x, to.x), Math.max(x, to.x)], [y0, y1] = [Math.min(y, to.y), Math.max(y, to.y)]; picked = told.marks.filter((one) => !one.foe && one.x > x0 && one.x < x1 && one.y > y0 && one.y < y1).map((one) => one.id); });
  before = performance.now(); requestAnimationFrame(turn);
};
$("retry").addEventListener("click", begin);
begin();
