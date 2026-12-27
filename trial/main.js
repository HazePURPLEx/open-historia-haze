// The trial's own page: the zoom (src/Game/Space/zoom/zoomView.js), and the few buttons round it.
import { createZoom } from "../src/Game/Space/zoom/zoomView.js";
import { besidePlot } from "../src/runtime/space/age/plots.js";
import { REGIONS } from "../src/runtime/space/age/galaxyShape.js";

const $ = (id) => document.getElementById(id), box = $("space");
const picture = async (url) => { const image = new Image(); image.src = URL.createObjectURL(await (await fetch(url)).blob()); await image.decode(); const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; const g = canvas.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0); return { w: canvas.width, h: canvas.height, data: g.getImageData(0, 0, canvas.width, canvas.height).data }; };
const earthMaps = async (clouds) => { const [heights, rivers, base] = await Promise.all(["heights", "rivers", "base"].map((name) => picture(`earth/${name}.webp`))); return { heights, rivers, clouds, base: { ...base, merc: false } }; };
// The game's own map of the Earth, as three pictures of it, each three times as near as the one before.
const map = document.createElement("div"); map.className = "map"; const sheets = [1, 2, 3].map((n) => { const one = new Image(); one.src = `earth/e${n}.jpg`; one.alt = ""; map.append(one); return one; });
map.go = (part) => { const near = 1.02 * 11 ** part; sheets.forEach((one, n) => { const own = near / 3 ** n; one.style.transform = `translate(-50%,-50%) scale(${own})`; one.style.opacity = n === 0 ? 1 : Math.min(1, Math.max(0, (own - 1.0) / 0.16)); }); };
map.go(0);
const KINDS = ["homes", "farm", "mine", "homes", "park", "works", "homes", "power", "water", "farm", "homes", "park", "homes", "port", "homes", "farm", "homes", "mine", "homes"], city = [0, ...besidePlot(0)].concat([...new Set([0, ...besidePlot(0)].flatMap((at) => besidePlot(at)))].filter((at) => at > 6)).slice(0, 19).map((at, n) => ({ at, what: KINDS[n] }));

// What a player would have there, made up for the trial: how much is to spare (above nought) or short (below) of People, Building, Ships and Energy.
const his = {
  worlds: { earth: [0.6, 0.3, 0.2, -0.3], moon: [-0.5, 0.8, 0.3, 0.6], mars: [-0.4, 0.5, -0.6, 0.3], jupiter: [-0.8, -0.2, 0.9, 0.2] },
  stars: { sun: [0.3, 0.7, 0.4, 0.2], "proxima-centauri": [-0.7, 0.6, -0.4, 0.3], "barnards-star": [-0.3, 0.8, 0.2, -0.6], sirius: [-0.8, -0.3, 0.3, 0.9] },
  regions: { 122: [0.5, 0.4, -0.4, 0.3], 111: [0.8, -0.3, 0.2, 0.4], 153: [-0.5, 0.9, 0.3, -0.2], 86: [-0.6, 0.3, -0.7, 0.8] },
  routes: [["worlds", "earth", "moon"], ["worlds", "earth", "mars"], ["worlds", "mars", "jupiter", true], ["stars", "sun", "proxima-centauri"], ["stars", "sun", "barnards-star"], ["stars", "sun", "sirius", true], ["regions", 122, 111], ["regions", 122, 153], ["regions", 111, 86, true]].map(([kind, from, to, pirates]) => ({ kind, from, to, pirates })),
};
const LINES = ["People", "Building", "Ships", "Energy"], GOODS = [["Crops", "Steel", "Rocket fuel", "Solar power"], ["Hydroponics", "Titanium", "Fusion fuel", "Fusion power"], ["Cultured food", "Starsteel", "Antimatter", "Star power"], ["Replicated food", "Neutronium", "Exotic matter", "Black hole power"]];
const RICH = { rock: 1, mercury: 3, venus: 3, ceres: 1, pluto: 2, uranus: 2, neptune: 2, saturn: 2, lava: 3, ice: 2, giant: 2, sea: 0, green: 0 };
const goodsShown = (bars, stage) => { const box = $("bars"); box.replaceChildren(...LINES.map((line, n) => { const one = document.createElement("div"), v = bars[n], name = document.createElement("span"), bar = document.createElement("i"), said = document.createElement("small"); one.className = v < 0 ? "short" : "spare"; name.textContent = line; bar.style.setProperty("--much", `${Math.abs(v) * 100}%`); said.textContent = `${GOODS[stage - 1][n]}, ${v < 0 ? "short" : "to spare"}`; one.append(name, bar, said); return one; })); };

const STOPS = ["Ground", "Planet", "Its star", "Near stars", "Galaxy"], rail = $("rail"), dot = $("dot");
rail.append(...[4, 3, 2, 1, 0].map((n) => { const one = document.createElement("button"); one.type = "button"; one.textContent = STOPS[n]; one.dataset.n = n; one.onclick = () => zoom.level(n); return one; }));
let shown = "";
const tell = ({ level, star, world, worlds, waiting, region, pace, scale }) => {
  dot.style.top = `${((4 - scale) / 4) * 100}%`; for (const one of rail.querySelectorAll("button")) one.setAttribute("aria-current", String(Number(one.dataset.n) === level));
  $("pace").textContent = pace ? `${Math.round(Math.min(240, pace))} pictures a second` : "";
  const title = level === 4 ? "The galaxy" : level === 3 ? "The near stars" : world && level < 2 ? world.name : star.sun ? "The solar system" : star.name;
  const many = worlds.length, say = level === 4 ? (region ? `${region.name}. Scroll in on any star, or press a region.` : "200 billion stars. Scroll in on any of them.") : level === 3 ? "Every star here has planets of its own. Scroll in on one, or press it." : level === 2 ? (star.sun ? "Where they really are on this day. Press one, or scroll in on it." : `A ${star.kind.replace(/^a /, "")}, with ${many} ${many === 1 ? "planet" : "planets"} made from the star itself. Press one, or scroll in on it.`) : waiting ? "Coming down…" : level === 0 ? (world?.earth ? "The game's own map of the Earth takes over here. In the trial it is only a picture." : world?.solid ? "Its ground. Drag to look round." : "The ground of its largest moon.") : `${world?.says || ""} ${world?.solid ? "Keep scrolling to go down to the ground." : ""}`;
  const stage = level < 2 ? 1 : level, bars = level === 4 ? (region && his.regions[region.n]) || his.regions[122] : level === 3 ? his.stars[star.key] : level === 2 ? his.stars[star.key] : star.sun ? his.worlds[world?.key] : null;
  const rich = level < 2 && world && !bars ? `Nobody of yours is here yet. It is rich in ${GOODS[star.sun ? 1 : 2][RICH[world.kind] ?? 1]}.` : level === 2 && !bars ? `Nobody of yours is here yet. The telescope says it is rich in ${GOODS[2][RICH[(worlds.find((one) => one.kind !== "rock") || worlds[0])?.kind] ?? 1]}.` : "";
  const key = title + say + rich; if (key !== shown) { shown = key; $("title").textContent = title; $("stage").textContent = `Stage ${stage}`; $("say").textContent = say; $("rich").textContent = rich; $("bars").hidden = !bars; if (bars) goodsShown(bars, stage); }
};
const zoom = createZoom(box, { still: () => matchMedia("(prefers-reduced-motion: reduce)").matches, onTell: tell, earthMaps, earthGround: map, city, his, covered: () => ["head", "rail", "foot"].map((id) => { const at = $(id).getBoundingClientRect(); return [at.left - 6, at.top - 6, at.right + 6, at.bottom + 6]; }) });
window.zoom = zoom;
$("home").onclick = () => zoom.home();
let turn = 0; $("else").onclick = () => { const region = REGIONS[(turn * 137 + 211) % REGIONS.length], k = [0, 4, 8, 1, 5][turn % 5]; turn += 1; zoom.star(zoom.named(region.n, k), true); };
$("in").onclick = () => zoom.by(-0.75); $("out").onclick = () => zoom.by(0.75);
addEventListener("keydown", (event) => { if (event.key === "+" || event.key === "=") zoom.by(-0.6); else if (event.key === "-") zoom.by(0.6); else if (/^[1-5]$/.test(event.key)) zoom.level(Number(event.key) - 1); });
if (!location.hash.includes("test")) zoom.start();
