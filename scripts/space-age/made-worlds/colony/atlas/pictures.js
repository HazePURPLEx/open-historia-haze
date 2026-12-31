/*! Open Historia — a planet's political map: what stands on the pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. The numbers of people and money are made up for the pictures; the planets, their regions, their ground and the five houses are the game's own.
const OURS = "#b98a4e", TOWNS = [
  { holder: "First Light", lng: -79, lat: -24, people: 20000000, his: true, colour: OURS },
  { holder: "Long Water", lng: 4, lat: 42.5, people: 500000, his: true, colour: OURS },
  { holder: "Second Landing", lng: 76, lat: -16, people: 5000, his: true, colour: OURS },
  { holder: "India", lng: 117, lat: 21, people: 140000, colour: "#3f8a80" },
];
const GREEN = { place: "p:tau-ceti:3", towns: TOWNS, wide: 1130, middle: [16, 2] }, where = ["Space", "Tau Ceti", "Tau Ceti III"];
const HURN = { place: "p:r212-3:3", wide: 1130, middle: [16, 0], lands: false, each: 12, capital: { at: [25, -12] }, houses: [{ holder: "The throne", from: "The wide crater", share: 0.001, colour: "#7d8b96" }, { holder: "House Dhorn", from: "The stone crown", share: 18, colour: "#ad6448" }, { holder: "House Varr", from: "The high peaks", share: 16, colour: "#4d7ea3" }, { holder: "House Ovrane", from: "The great plain", share: 14, colour: "#a4555c" }, { holder: "House Keld", from: "The broken valley", share: 13, colour: "#8a8f4a" }, { holder: "House Durrow", from: "The south ice", share: 10, colour: "#5f9159" }] };
const row = ([what, much, bar]) => `<div><dt>${what}</dt><dd>${much}</dd>${bar ? `<span class="oh-flat-bar"><i style="width:${bar}%"></i></span>` : ""}</div>`;
const card = ({ title, says, rows, does = [] }) => `<aside class="oh-flat-card"><button class="oh-flat-close">✕</button><h2>${title}</h2><p>${says}</p><dl>${rows.map(row).join("")}</dl>${does.map((one, n) => `<button class="${n ? "" : "oh-flat-power"}">${one}</button>`).join(" ")}</aside>`;
export const chrome = ({ where: at, card: said, date = "2 May 2094" }) => `<div class="pill" style="left:20px;top:18px">${at.map((one, n) => `<span class="${n === at.length - 1 ? "last" : "soft"}" style="padding:4px 6px">${one}</span>`).join("<i>›</i>")}</div><div class="pill" style="right:22px;top:18px"><span>${date}</span></div><div class="pill" style="right:22px;bottom:20px"><span class="on">Political</span><span>Ground</span><span>Globe</span><span>Space</span></div><div class="pill" style="left:20px;bottom:20px"><span>Menu</span><span>All your towns</span></div>${said ? card(said) : ""}`;

export const PICTURES = [
  { name: "1-a-planet", map: GREEN, where },
  { name: "2-his-town", map: { ...GREEN, open: "First Light" }, where: [...where, "First Light"], card: { title: "First Light", says: "Your town, since 2061", rows: [["Living", "Good", 72], ["Order", "Calm", 80], ["People", "20 million"], ["Holds", "8 areas"], ["Earns each month", "41 million cr"], ["Ores", "Iron, copper"], ["Needs most", "Homes"], ["Runs it", "Nobody yet"]], does: ["Go down", "Build what it needs"] } },
  { name: "3-free-land", map: { ...GREEN, pick: "The high plain" }, where: [...where, "The high plain"], card: { title: "The high plain", says: "Nobody's", rows: [["Ground", "Flat land"], ["Good for", "Farms, a quarter more"], ["Air", "Can be breathed"], ["Your nearest town", "Long Water"]], does: ["Build here"] } },
  { name: "4-the-hurn", map: HURN, where: ["Space", "Norudira", "Norudira III"] },
  { name: "5-a-house", map: { ...HURN, open: "House Dhorn" }, where: ["Space", "Norudira", "Norudira III", "House Dhorn"], card: { title: "House Dhorn", says: "One of the five houses of the Hurn", rows: [["Thinks of you", "Wary", 38], ["Leads it", "Drovhan"], ["Holds", "18 areas"], ["The throne", "Stands by it"], ["Building here", "Closed: the Hurn's own world"]], does: ["Talk to them"] } },
];
