/*! Open Historia — the trial page of a space battle seen from above: keys, pointer and what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one small page of it. The battle is src/Game/Space/fly/battle, on one level by battle/above.
import { shipsReady } from "../../../src/Game/Space/made/ships/index.js";
import { fleetShipsReady } from "../../../src/Game/Space/ships/fleetShips.js";
import { giveOrder, there } from "../../../src/Game/Space/fly/battle/battle.js";
import { readyOf } from "../../../src/Game/Space/fly/battle/above/heavy.js";
import { middleOf } from "../../../src/Game/Space/made/battle/halves.js";
import { createKit } from "../../../src/Game/Space/fly/battle/above/kit.js";
import { ABOVE_VIEW } from "../../../src/Game/Space/made/battle/fromAbove.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { lost } from "../../../src/Game/Space/fly/battle/will.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { withLevel } from "../../../src/Game/Space/made/battle/levelAt.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { lootOf, lootSaid } from "../../../src/runtime/space/age/loot.js";
import { KINDS, WILL } from "../../../src/runtime/space/battleKinds.js";
import { METRES } from "../../../src/runtime/space/shipSizes.js";
import { HEAVY_ARMS, WEAPONS } from "../../../src/runtime/space/weapons.js";
import { spaceSound } from "../../../src/runtime/spaceSound.js";
import { ARMS, FILES, MADE, SIDES } from "./fight.js";

const $ = (id) => document.getElementById(id), over = $("over"), pen = over.getContext("2d");
const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ArrowUp: "ahead", ArrowDown: "back", ArrowLeft: "left", ArrowRight: "right", Space: "second" }, BUTTONS = { 0: "fire", 2: "first" };
const ORDERS = [["KeyQ", "Q", "attack", "Attack at pointer"], ["KeyE", "E", "guard", "Follow me"], ["KeyR", "R", "hold", "Hold"], ["KeyF", "F", "back", "Fall back"]];
const WHAT = {
  giant: "one shell, huge and slow, that goes straight through small ships", sweep: "a beam you swing across them for three seconds", swarm: "20 missiles that share out the targets near the pointer", well: "a hole that drags ships and wreckage in, then bursts",
  drones: "six drones that circle whom you fight and shoot", chain: "lightning that jumps to five ships and jams their guns", mine: "five mines behind you that hunt whoever comes near", tractor: "hold to grab wreckage, let go to throw it at the pointer",
};
// What each of his is called, and what it has, in the order of the keys.
const SQUAD = [["Battleship", ARMS[0].battleship], ["First cruiser", ARMS[0].cruiser[0]], ["Second cruiser", ARMS[0].cruiser[1]], ["Fleet carrier", ARMS[0].carrier], ["Your own ship", []]], CRUISERS = ["First cruiser", "Second cruiser"], seen = (one) => (one.own ? "Your own ship" : one.kind === "cruiser" ? CRUISERS[one.nth] : one.kind === "battleship" ? "Battleship" : "Fleet carrier"), the = (one) => (one.own ? "your own ship" : `the ${seen(one).toLowerCase()}`);

let place = null, fly = null, mode = "wait", before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, all = [0, 0], worst = 0, told = null, called = 0, sounds = null, noise = 0, loud = true, squad = [], taken = [], order = "", jumped = 9; const held = {}, pointer = { x: 0, y: 0 }, sound = spaceSound();
const fit = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly?.size(w, h, ratio); over.width = w * dots; over.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
const letGo = () => { for (const key of Object.keys(held)) held[key] = false; };
const call = (said, seconds = 2.6) => { $("call").textContent = said; $("call").hidden = false; called = seconds; };
const setMode = (to) => { mode = to; letGo(); document.body.classList.toggle("fights", to === "fight"); $("fight").hidden = to !== "fight"; $("start").hidden = to !== "wait"; $("end").hidden = to !== "end"; if (to !== "fight") { pen.clearRect(0, 0, over.width, over.height); $("call").hidden = true; sounds?.stop(); } document.activeElement?.blur(); };
const named = (one) => (one.side ? `Their ${KINDS[one.kind].name.toLowerCase()}` : one.own ? "Your own ship" : `Your ${seen(one).toLowerCase()}`);

// What is heard, and said. (From above everything is far off: how loud it is goes by how far from his own ship.)
const LIKE = { mined: "mined", chained: "leapt", seeded: "seeded", opened: "opened", closed: "closed", giant: "torpedo", struck: "wrecked", crashed: "popped", swarm: "swarm", laid: "dropped", launched: "marked", grabbed: "marked", threw: "scatter", sweep: "rail" };
const hear = (one, { side }) => {
  if (mode !== "fight") return; const his = fly.state.kit.flown(fly.state), at = one.at || one.ship?.at, where = { side: side * 0.6, far: his && at ? at.distanceTo(his.at) / 5 : 60 }, { ship } = one;
  if (loud && sounds) { if (one.kind === "heavy") { if (LIKE[one.what]) sounds.arms(LIKE[one.what], where); } else if (one.kind === "shot") { if (one.what !== "flak" && (one.what !== "bolt" || ship === his) && noise < 4) { noise += 1; sounds.shot(one.what, where); } } else if (one.kind === "burst") sounds.burst(where); else if (one.kind === "blast") { if (noise < 4) { noise += 1; sounds.blast(where); } } else if (one.kind === "bump") sounds.bump(); else if (one.kind === "lance") sounds.shot("slug", where); }
  if (one.kind === "over") { jumped = 0; call(one.from ? `You fly ${the(ship)}` : `Your ship is lost. You fly ${the(ship)} now`); } else if (one.kind === "heavy" && one.what === "empty" && ship === his) call("Nothing to grab near the pointer", 1.4); else if (one.kind === "broken" && ship === his) call("Your shield is down on one side", 2); else if (one.kind === "stage" && one.stage === "crippled") call(`${named(ship)} is breaking up`, 2); else if (one.kind === "leaderless" && one.side === 1) call("Their flagship is down. The rest shoot worse without it.", 3.5); else if (one.kind === "routed" && one.side === 1) call("They have lost too much. The rest are running.", 4); else if (one.kind === "warms" && ship?.side === 1) call("Their flagship is warming its great beam", 2);
};
const take = (thing) => { const said = thing.kind === "money" ? `a strongbox with ${thing.credits.toLocaleString("en-GB")} credits` : lootSaid(thing); taken.push(said); call(`Taken aboard: ${said}`, 2.4); if (loud) sounds?.arms("marked"); return null; };

const go = () => { fly.begin(); fit(); taken = []; order = ""; all = [0, 0]; worst = 0; slow = 0; frames = 0; squad = fly.state.kit.squad(fly.state); cards(); setMode("fight"); sounds = sound.flight(); if (loud) { sound.mood("battle"); sound.music(true); } before = performance.now(); jumped = 0; };
const cards = () => {
  $("squad").replaceChildren(...squad.map((one, n) => { const box = document.createElement("div"); box.className = "panel"; for (const [tag, said] of [["b", `${n + 1}  ${seen(one)}`], ["span", ""]]) { const it = document.createElement(tag); it.textContent = said; box.append(it); } for (const tint of ["--blue", "--green"]) { const bar = document.createElement("div"); bar.className = "bar"; bar.style.setProperty("--tint", `var(${tint})`); box.append(bar); } return box; }));
  $("orders").replaceChildren(...[...ORDERS.map(([, key, what, said]) => [key, said, what]), ["", "Press again to cancel", ""]].map(([key, said, what]) => { const line = document.createElement("div"), b = document.createElement("b"); if (key) { b.textContent = key; line.append(b); line.dataset.does = what; } line.append(said); return line; }));
};
const put = (one, name, value) => { if (one.style.getPropertyValue(name) !== String(value)) one.style.setProperty(name, value); }, write = (one, said) => { if (one.textContent !== said) one.textContent = said; };
const writeAll = () => {
  const { state } = fly, his = state.kit.flown(state), near = state.ships.filter((one) => one.side === 1 && there(one)).length; write($("ours"), his ? seen(his) : "Your squad"); write($("theirs"), `${near} pirates left. ${Math.round(100 * lost(state, 1))}% lost, they give up at ${Math.round(100 * WILL.gives)}%`);
  [...$("squad").children].forEach((box, n) => { const one = squad[n], on = there(one); box.classList.toggle("on", one === his); box.classList.toggle("gone", !on); write(box.children[1], !on ? "lost" : one === his ? "you" : ""); put(box.children[2], "--much", on ? (one.sides ? one.sides.reduce((a, b) => a + b, 0) / 4 : one.shield / one.full).toFixed(3) : 0); put(box.children[3], "--much", on ? (one.hull / one.k.hull).toFixed(3) : 0); });
  for (const box of $("arms").querySelectorAll("[data-arm]")) { const arm = his?.heavy[box.dataset.arm]; box.hidden = !arm; if (!arm) continue; const ready = Math.max(0, Math.min(1, readyOf(arm))); write(box.firstElementChild, WEAPONS[arm.key].name); put(box, "--much", ready.toFixed(2)); box.classList.toggle("ready", ready >= 1); }
  for (const line of $("orders").children) line.classList.toggle("on", Boolean(order) && line.dataset.does === order); write($("turn"), fly.overhead.behind ? "From above (V)" : "From behind (V)");
};
// --- Written over the picture
const bar = (x, y, wide, much, tint) => { pen.fillStyle = "rgb(10 14 18 / 75%)"; pen.fillRect(x - wide / 2, y, wide, 4); pen.fillStyle = tint; pen.fillRect(x - wide / 2, y, wide * Math.max(0, Math.min(1, much)), 4); };
const marks = (w, h) => {
  pen.clearRect(0, 0, w, h); const { state, onPicture, overhead } = fly, his = state.kit.flown(state), px = ((pointer.x + 1) / 2) * w, py = ((1 - pointer.y) / 2) * h, EDGE = 26; pen.lineWidth = 2;
  for (const one of told.marks) {
    const own = one.id === his?.id, tint = own ? "#dba94c" : one.foe ? "#ff7a5c" : "#7fb2dd", inside = one.front && one.x > 0 && one.x < w && one.y > 0 && one.y < h;
    if (inside) { if (one.big) { const wide = Math.max(34, Math.min(90, one.wide * 1.1)), y = one.y - one.high - 20; bar(one.x, y, wide, one.shield, "#7fb2dd"); bar(one.x, y + 6, wide, one.hull, one.foe ? "#ff7a5c" : "#86c98c"); if (own) { pen.fillStyle = tint; pen.beginPath(); pen.moveTo(one.x, y - 4); pen.lineTo(one.x - 6, y - 13); pen.lineTo(one.x + 6, y - 13); pen.fill(); } } else if (own) { pen.fillStyle = tint; pen.beginPath(); pen.moveTo(one.x, one.y - 16); pen.lineTo(one.x - 6, one.y - 25); pen.lineTo(one.x + 6, one.y - 25); pen.fill(); } else if (one.foe) { pen.strokeStyle = "rgb(255 122 92 / 80%)"; pen.beginPath(); pen.arc(one.x, one.y, 9, 0, 7); pen.stroke(); } continue; }
    // (Large ones out of the picture: an arrow at its edge.)
    if (!one.big) continue; const a = one.front ? Math.atan2(one.y - h / 2, one.x - w / 2) : Math.atan2(-one.to[1] || 1, one.to[0]), c = Math.cos(a), s = Math.sin(a), k = Math.min((w / 2 - EDGE) / Math.abs(c || 1e-6), (h / 2 - EDGE) / Math.abs(s || 1e-6)); pen.save(); pen.translate(w / 2 + c * k, h / 2 + s * k); pen.rotate(a); pen.fillStyle = tint; pen.beginPath(); pen.moveTo(10, 0); pen.lineTo(-6, 7); pen.lineTo(-6, -7); pen.fill(); pen.restore();
  }
  if (his && jumped < 1) { const p = onPicture(his.at); pen.strokeStyle = `rgb(219 169 76 / ${Math.round(100 * (1 - jumped))}%)`; pen.lineWidth = 3; pen.beginPath(); pen.arc(p.x, p.y, 60 + 160 * (1 - jumped) ** 2, 0, 7); pen.stroke(); pen.lineWidth = 2; }
  // What the tractor beam would take hold of.
  const arm = his?.heavy.find(({ key }) => key === "tractor"); if (arm && !arm.holds && arm.cool <= 0) { let best = null, gap = HEAVY_ARMS.tractor.grabs; for (const one of state.kit.junk) { const mid = middleOf(one), far = Math.max(0, mid.distanceTo(overhead.aim) - one.r); if (!one.held && far < gap && mid.distanceTo(his.at) < HEAVY_ARMS.tractor.reach) { gap = far; best = { mid, r: one.r }; } } if (best) { const p = onPicture(best.mid); if (p.front) { pen.strokeStyle = "#5fe0c4"; pen.setLineDash([6, 6]); pen.beginPath(); pen.arc(p.x, p.y, Math.max(14, best.r * p.scale * 1.3), 0, 7); pen.stroke(); pen.setLineDash([]); } } }
  pen.font = "500 14px Figtree, system-ui, sans-serif"; pen.textAlign = "center"; for (const one of told.loot) if (one.front && one.x > 0 && one.x < w && one.y > 0 && one.y < h) { pen.strokeStyle = one.tint; pen.strokeRect(one.x - 7, one.y - 7, 14, 14); if (one.far < 2200) { pen.fillStyle = "#f1f4f6"; pen.fillText(one.said, one.x, one.y + 24); } }
  // From behind: how far it is to what he points at, or pointed at last.
  const { target } = overhead; if (his && target && overhead.behind) { const p = onPicture(target.at); if (p.front && p.x > 0 && p.x < w && p.y > 0 && p.y < h) { const r = target.k.big ? Math.max(18, Math.min(70, target.k.half[2] * p.scale * 0.5)) : 14, far = (his.at.distanceTo(target.at) * METRES) / 1000; pen.strokeStyle = "#ff7a5c"; for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { pen.beginPath(); pen.moveTo(p.x + x * r, p.y + y * (r - 7)); pen.lineTo(p.x + x * r, p.y + y * r); pen.lineTo(p.x + x * (r - 7), p.y + y * r); pen.stroke(); } pen.font = "600 16px Figtree, system-ui, sans-serif"; pen.textAlign = "center"; const said = `${far.toFixed(1)} km`; pen.lineWidth = 4; pen.strokeStyle = "rgb(10 14 18 / 80%)"; pen.strokeText(said, p.x, p.y + r + 20); pen.lineWidth = 2; pen.fillStyle = "#f1f4f6"; pen.fillText(said, p.x, p.y + r + 20); } }
  // Where he points.
  pen.strokeStyle = "#f1f4f6"; pen.beginPath(); pen.arc(px, py, 11, 0, 7); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(px + x * 7, py + y * 7); pen.lineTo(px + x * 17, py + y * 17); } pen.stroke();
};
const ended = () => {
  const it = told.over, [ours, theirs] = it.sides, sum = (one) => Object.values(one.downed).reduce((a, b) => a + b, 0), row = (name, value) => { const line = document.createElement("tr"), a = document.createElement("th"), b = document.createElement("td"); a.textContent = name; b.textContent = value; line.append(a, b); return line; };
  $("how").textContent = it.won === "you" ? "You won" : "You were beaten"; $("sums").replaceChildren(row("Pirates destroyed", String(sum(theirs))), row("Pirates that ran", String(theirs.fled)), row("Your ships lost", String(sum(ours))), row("Taken aboard", taken.join(", ") || "nothing"), row("It took", `${Math.floor(it.seconds / 60)} min ${it.seconds % 60} s`), row("Your PC drew", all[0] ? `${Math.round(all[1] / all[0])} pictures a second, at ${Math.round((ratio / Math.min(window.devicePixelRatio || 1, 1.5)) * 100)}% sharpness` : ""), row("Its slowest two seconds", worst ? `${Math.round(worst)} pictures a second` : "")); setMode("end"); $("again").focus();
};

const turn = (now) => {
  requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)); before = now; if (!fly || (mode === "wait" && !fly.shown)) return; const w = window.innerWidth, h = window.innerHeight; noise = Math.max(0, noise - dt * 9); jumped += dt * 1.6;
  // (Behind the first sheet the battle stands still, and can be seen.)
  if (mode !== "fight") { told = fly.frame(mode === "end" ? dt : 0.0001, {}, { x: 0, y: 0 }, mode === "wait"); return; } told = fly.frame(dt, held, pointer); marks(w, h); writeAll(); if (called > 0) { called -= dt; if (called <= 0) $("call").hidden = true; }
  // On a slow graphics card the picture is drawn with fewer points, and the fire less finely, until it goes smoothly.
  if (real < 0.5) { slow += real; frames += 1; all[0] += real; all[1] += 1; } if (slow > 2) { $("quick").textContent = `${Math.round(frames / slow)} pictures a second`; worst = worst ? Math.min(worst, frames / slow) : frames / slow; if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); fly.fine(ratio < 0.8 ? 8 : 11); fit(); } slow = 0; frames = 0; }
  if (told.over) ended();
};
const give = (what) => {
  const { state } = fly; if (order === what) { giveOrder(state, { do: "free", on: 0 }); order = ""; call("The others fight as they like", 1.8); return; }
  if (what === "attack") { const { aim } = fly.overhead, near = state.ships.filter((one) => one.side === 1 && there(one)).map((one) => [one.at.distanceTo(aim) - one.k.half[2], one]).sort((a, b) => a[0] - b[0])[0]; if (!near) return; giveOrder(state, { do: "attack", on: near[1].id }); call(`The others attack that ${KINDS[near[1].kind].name.toLowerCase()}`, 1.8); order = what; return; }
  giveOrder(state, { do: what, on: 0 }); order = what; call({ guard: "The others follow you", hold: "The others hold where they are", back: "The others fall back" }[what], 1.8);
};
const failed = (said, error) => { console.error(error); fly?.dispose(); fly = null; setMode("wait"); $("wrong").textContent = `${said} (${error?.message || error})`; $("go").textContent = "Try again"; $("go").disabled = false; $("go").onclick = begin; };
const begin = async () => {
  $("go").disabled = true; $("go").textContent = "Getting ready…"; $("wrong").textContent = "";
  try { const files = Promise.all([fleetShipsReady(FILES), shipsReady(MADE)]); place ||= withLevel(withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] }))); await files; } catch (error) { failed("Some of the page's files didn't load.", error); return; }
  try {
    const old = $("space"), fresh = old.cloneNode(false); old.replaceWith(fresh); fresh.addEventListener("webglcontextlost", () => { if (fly) failed("Your browser closed the 3D picture.", "close other pages that show 3D, then try again"); });
    fly = createBattleScene(fresh, { place, sides: SIDES, craft: null, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches, seed: 1 + Math.floor(Math.random() * 1e6), hear, kit: () => createKit({ arms: ARMS, own: true }), view: ABOVE_VIEW, loot: { of: (kind) => lootOf({}, kind, Math.random), take } }); fit(); await fly.ready(); fly.shown = true;
  } catch (error) { failed("Your browser couldn't open this 3D picture.", error); return; }
  $("go").textContent = "Fight"; $("go").disabled = false; $("go").onclick = go; $("go").focus({ preventScroll: true });
};
for (const [called_, keys] of SQUAD) { const name = document.createElement("dt"), said = document.createElement("dd"); name.textContent = called_; keys.forEach((key, n) => { const line = document.createElement("div"); line.textContent = `${WEAPONS[key].name}: ${WHAT[key]}`; if (n) line.style.marginTop = "2px"; said.append(line); }); if (!keys.length) said.textContent = "Small and quick, with light guns. From behind, it climbs and dives to where you point."; $("what").append(name, said); }
$("again").addEventListener("click", go); $("stop").addEventListener("click", () => { sound.music(false); setMode("wait"); }); $("turn").addEventListener("click", () => { fly.overhead.turnRound(); $("turn").blur(); });
$("sound").addEventListener("click", () => { loud = !loud; $("sound").textContent = loud ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(loud)); sound.music(loud); if (!loud) sounds?.stop(); $("sound").blur(); });
window.addEventListener("resize", fit); window.addEventListener("blur", letGo);
window.addEventListener("keydown", (event) => { if (mode !== "fight") return; const { code } = event; if (KEYS[code]) { held[KEYS[code]] = true; event.preventDefault(); return; } if (event.repeat) return; const it = ORDERS.find(([key]) => key === code), n = /^Digit[1-5]$/.test(code) ? Number(code[5]) - 1 : -1; if (it) give(it[2]); else if (n >= 0 && squad[n]) fly.state.kit.jump(fly.state, squad[n].id); else if (code === "KeyV") fly.overhead.turnRound(); });
window.addEventListener("keyup", ({ code }) => { if (KEYS[code]) held[KEYS[code]] = false; });
// The mouse belongs to the fight: no menu, no scrolling with the wheel button, no back and forward, no marking or dragging of what is under it, wherever on the page it is. (Mouse events and not pointer ones: those tell only of the first of two buttons held together.)
for (const name of ["contextmenu", "auxclick", "dragstart", "selectstart"]) window.addEventListener(name, (event) => event.preventDefault(), { capture: true });
window.addEventListener("mousedown", (event) => { if (mode !== "fight") return; if (event.target.closest?.("button") && event.button === 0) return; event.preventDefault(); window.focus(); if (BUTTONS[event.button]) held[BUTTONS[event.button]] = true; }, { capture: true });
window.addEventListener("mouseup", (event) => { if (BUTTONS[event.button]) held[BUTTONS[event.button]] = false; if (mode === "fight" && event.button !== 0) event.preventDefault(); }, { capture: true });
window.addEventListener("pointermove", (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; }); window.addEventListener("wheel", (event) => { if (mode === "fight") fly.overhead.nearer(Math.exp(event.deltaY * 0.001)); }, { passive: true });
before = performance.now(); requestAnimationFrame(turn); begin();
