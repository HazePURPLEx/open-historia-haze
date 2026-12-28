/*! Open Historia — the test page for designing ships: the card beside the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: build.mjs makes one page of it, to see the designer. The ships are src/Game/Space/fly/design.js, the look is the Space screen's.
import "../../../src/Game/GameUI/window/window.css";
import "../../../src/Game/GameUI/power/power.css";
import "../../../src/Game/Space/space.css";
import "./design.css";
import { ENGINES, GUNS, harmOf, HULLS, LIGHTS, PAINTS, rowOf } from "../../../src/Game/Space/fly/design.js";
import { createDesignScene } from "../../../src/Game/Space/fly/designScene.js";
import { KM, SHIPS } from "../../../src/Game/Space/fly/flight.js";
import { pointsOf } from "../../../src/Game/Space/world/worldMaps.js";

const $ = (id) => document.getElementById(id), number = new Intl.NumberFormat("en-GB"), asked = new URLSearchParams(location.search), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const make = (tag, more = {}, ...inside) => { const one = document.createElement(tag); for (const [key, value] of Object.entries(more)) { if (key === "press") { one.type = "button"; one.addEventListener("click", value); } else if (value !== undefined) one.setAttribute(key, value); } one.append(...inside.filter((it) => it !== null)); return one; };
let design = { hull: "kestrel", gun: "bolt", engine: "drive", main: "grey", second: "white", light: "blue" }, fleet = false, scene = null, before = 0;
const small = new Map();
const size = () => { const card = $("card").getBoundingClientRect(); scene.size(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2), innerWidth - card.left); };
const set = (change) => { design = { ...design, ...change }; scene.show(design, fleet); write(); };

// A hull as it looks on its button: drawn once, in the game's own grey.
const hullPicture = (hull) => { const own = make("canvas", { width: 290, height: 116, "aria-hidden": "true" }); if (!small.has(hull)) small.set(hull, scene.small({ hull, gun: Object.keys(GUNS).find((key) => GUNS[key].from === hull), engine: "drive", main: "grey", second: "white", light: "blue" }, 290, 116)); own.getContext("2d").putImageData(small.get(hull), 0, 0); return own; };
const parts = (title, key, list, picture = null) => make("article", {}, make("h3", {}, title), make("div", { class: "oh-design-parts", role: "group", "aria-label": title, "data-three": Object.keys(list).length === 3 ? "" : undefined }, ...Object.entries(list).map(([id, one]) => make("button", { press: () => set({ [key]: id }), "aria-pressed": String(design[key] === id) }, picture ? picture(id) : null, make("b", {}, one.name), make("span", {}, one.what)))));
const paints = (title, key, list) => make("div", { class: "oh-design-paint" }, make("span", {}, title), make("div", { role: "group", "aria-label": title }, ...Object.entries(list).map(([id, one]) => { const dot = make("i"); dot.style.background = one.dot; return make("button", { press: () => set({ [key]: id }), "aria-pressed": String(design[key] === id), "aria-label": one.name, title: one.name }, dot); })));
const line = (said, what) => make("div", { class: "oh-space-line" }, make("span", {}, said), make("b", {}, what));
const write = () => {
  const row = rowOf(design), only = [[HULLS[design.hull].name, HULLS[design.hull].only], [GUNS[design.gun].name.toLowerCase(), GUNS[design.gun].only]].filter(([, said]) => said), top = $("card").scrollTop, held = document.activeElement?.getAttribute?.("aria-label");
  $("who").textContent = "Your own ship and every Cruiser look like this. Your other ships take its colours.";
  $("views").replaceChildren(...[["One ship", false], ["Your fleet", true]].map(([said, all]) => make("button", { press: () => { fleet = all; scene.show(design, fleet); write(); }, "aria-pressed": String(fleet === all) }, said)));
  $("card").replaceChildren(parts("Hull", "hull", HULLS, hullPicture), parts("Guns", "gun", GUNS), parts("Engines", "engine", ENGINES),
    make("article", {}, make("h3", {}, "Colours"), paints("Main", "main", PAINTS), paints("Second", "second", PAINTS), paints("Engine light", "light", LIGHTS)),
    make("article", {}, make("h3", {}, "When you fly it"), line("Speed", `${number.format(Math.round(row.speed * KM))} km a second`), line("Turns", `${Math.round((row.turn * 180) / Math.PI)}° a second`), line("Damage a second", number.format(Math.round(harmOf(row.shot)))), ...only.map(([which, said]) => line(`Only the ${which}`, said)), make("button", { class: "oh-space-go", press: () => {} }, "Use this design")));
  $("card").scrollTop = top; if (held) document.querySelector(`[aria-label="${held}"]`)?.focus();
};
const start = async () => {
  for (const key of Object.keys(design)) if (asked.get(key)) design[key] = asked.get(key); fleet = asked.get("fleet") === "1";
  const [heights, base, clouds, ships] = await Promise.all([pointsOf("earth/heights.webp"), pointsOf("earth/base.webp"), pointsOf("earth/clouds.webp"), fetch("ships.bin").then((answer) => answer.arrayBuffer())]);
  scene = createDesignScene($("space"), { maps: { heights, base, clouds }, ships, calm }); scene.show(design, fleet); write(); size(); addEventListener("resize", size);
  if (asked.get("still")) { if (asked.get("round")) scene.look(Number(asked.get("round"))); scene.draw(0); document.title = "ready"; return; }
  const turn = (now) => { requestAnimationFrame(turn); const dt = Math.min(0.05, Math.max(0, (now - before) / 1000)); before = now; scene.draw(dt); }; requestAnimationFrame(turn);
};
start().catch((error) => { console.error(error); $("who").textContent = "The picture could not be started. It needs 3D graphics turned on."; });
