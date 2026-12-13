/*! Open Historia — War Command in a time skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Stage 3 of docs/war-command.md: in a game where the War Command feature is switched on, a time skip's land war is
// fought by War Command (runtime/warCommand/engine.js) in place of the old front engine.
//
//   Before the story   warCommandSkipBlock fights the period on a copy and tells the AI exactly what happens on each
//                      front: which regions fall on which day and why, which attacks are held off, the generals'
//                      dispatches. The story is to tell that and nothing else of the land war.
//   As it is applied   applyWarCommandTurn fights the same period again, from the world as it stands, and puts each
//                      region that changed hands on the event of its day as an ordinary control change marked as the
//                      front's (frontTurn.js attachFrontFlips), as the old engine did: the map, the history and every
//                      reader of who holds what take it from there. The War Command record is written with it.
//
// War Command has no chance in it, so the two runs agree unless the story itself changed the war (a peace signed, a
// region handed over): then the second run, made from the world as it now is, is the one that stands.

import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { diffGameDays, isGameDate } from "../../runtime/gameDates.js";
import { buildAdjacency } from "../../runtime/warCommand/adjacency.js";
import { fightWar } from "../../runtime/warCommand/engine.js";
import { normalizeWarCommand } from "../../runtime/warCommand/model.js";
import { attachFrontFlips, frontWorldReaders } from "./frontTurn.js";
import { getActiveFeatures } from "../../runtime/gameFeatures.js";

// War Command fights the skips of this game: its feature switched on (it starts off while it is tested).
export const warCommandOn = () => getActiveFeatures()?.warCommand?.enabled === true;

let kept = null;
const mapOf = async () => {
  const geojson = await readJson(JSON_URLS.regionsGeojson, { defaultValue: null, clone: false }).catch(() => null);
  const features = Array.isArray(geojson?.features) ? geojson.features : [];
  const key = `${JSON_URLS.regionsGeojson}#${features.length}`;
  if (kept?.key === key) return kept;
  const regions = features
    .map((feature) => ({ id: String(feature?.properties?.id ?? feature?.id ?? "").trim(), name: String(feature?.properties?.name ?? "").trim(), owner: String(feature?.properties?.owner ?? "").trim(), geometry: feature?.geometry }))
    .filter((region) => region.id);
  const { neighbours } = buildAdjacency(regions);
  kept = { key, regions: regions.map(({ id, name, owner }) => ({ id, name, owner })), neighbours };
  return kept;
};

const playersOf = (game) => {
  const humans = Array.isArray(game?.players) ? game.players.map((p) => String(p?.country ?? p ?? "").trim()).filter(Boolean) : [];
  return [...new Set([String(game?.country ?? "").trim(), ...humans].filter(Boolean))];
};

// The period fought from `world`: { run, names } or null where there is no war to fight or no map.
export const fightPeriod = async ({ world = {}, game = {}, fromDate = "", toDate = "", players = null } = {}) => {
  const wars = (Array.isArray(world.wars) ? world.wars : []).filter((war) => !war?.status || war.status === "active");
  if (!wars.length || !isGameDate(fromDate) || !isGameDate(toDate)) return null;
  const days = Math.max(0, diffGameDays(fromDate, toDate) ?? 0);
  if (!days) return null;
  const map = await mapOf();
  if (!map.regions.length) return null;
  const baseOwners = new Map(map.regions.filter((r) => r.owner).map((r) => [r.id, r.owner]));
  const readers = frontWorldReaders(world, { baseOwners, groups: false });
  const owners = new Map();
  for (const region of map.regions) {
    const holder = readers.controllerOf(region.id);
    if (holder) owners.set(region.id, holder);
  }
  const countries = new Set(wars.flatMap((war) => [...(war?.sideA ?? []), ...(war?.sideB ?? [])]));
  const weights = Object.fromEntries([...countries].map((name) => [name, readers.strengthOf(name)]));
  const names = new Map(map.regions.map((r) => [r.id, r.name || r.id]));
  const run = fightWar({ state: world.warCommand, owners, neighbours: map.neighbours, wars, weights, players: Array.isArray(players) && players.length ? players : playersOf(game), days, regionName: (id) => names.get(id) ?? id, date: toDate });
  return { run, names, fromDate };
};

const dateAfter = (fromDate, day) => {
  const [y, m, d] = fromDate.split("-").map(Number);
  const at = new Date(Date.UTC(y, m - 1, d + day));
  return at.toISOString().slice(0, 10);
};

// What the story is told before it is written: "" where War Command is off or there is no fighting.
export const warCommandSkipBlock = async ({ world, game, fromDate, toDate, players = null }) => {
  if (!warCommandOn()) return "";
  const fought = await fightPeriod({ world, game, fromDate, toDate, players }).catch(() => null);
  if (!fought) return "";
  const { run, names } = fought;
  const falls = run.flips.map((f) => `- ${dateAfter(fromDate, f.day)}: ${names.get(f.region) ?? f.region} falls to ${f.to} (taken from ${f.from}).`);
  const fights = run.battles.filter((b) => b.result !== "taken").map((b) => `- ${b.name}: ${b.attacker} ${b.result === "under attack" ? `attacks, ${b.progress}% of the way to taking it` : b.result === "held off" ? "would attack but the odds are too poor" : "attacks and stalls"} (${b.reasons.join("; ")}).`);
  const taken = run.battles.filter((b) => b.result === "taken").map((b) => `- ${b.name}, taken by ${b.attacker}: ${b.reasons.join("; ")}; about ${b.lostA.toLocaleString("en-GB")} of ${b.attacker}'s men and ${b.lostD.toLocaleString("en-GB")} of ${b.defender}'s lost.`);
  return [
    "[The Land War This Period: Fought by the Game]",
    "The game has already fought this period's land war on the map, front by front. Tell it as it happened, as the war's news: never have a region fall, a front break or an offensive succeed that is not listed here, and never undo one that is. Give the regions that fall their places in the events of their days.",
    falls.length ? `Regions that change hands:\n${falls.join("\n")}` : "No region changes hands on any front this period.",
    taken.length ? `Why they fell:\n${taken.join("\n")}` : "",
    fights.length ? `Fighting still going on:\n${fights.join("\n")}` : "",
    ...run.dispatches.map((d) => `Dispatch from ${d.general || "the general staff"} (${d.country}, ${d.front.split(":")[1]?.replace("|", " against ") ?? d.front}): ${d.lines.join(" ")}`),
  ].filter(Boolean).join("\n");
};

// The skip applied: { events, warCommand, flips, dispatches } with each region that changed hands on the event of its
// day, or null where War Command is off or there was no fighting.
export const applyWarCommandTurn = async ({ baseWorld = {}, baseGame = {}, nextGame = {}, events = [], players = null } = {}) => {
  if (!warCommandOn()) return null;
  const fromDate = String(baseGame?.gameDate ?? "");
  const toDate = String(nextGame?.gameDate ?? "") || fromDate;
  const fought = await fightPeriod({ world: baseWorld, game: nextGame, fromDate, toDate, players });
  if (!fought) return { events, warCommand: normalizeWarCommand(baseWorld.warCommand), flips: [], dispatches: [] };
  const { run, names } = fought;
  const flips = run.flips.map((f) => ({ regionId: f.region, from: f.from, to: f.to, day: f.day, name: names.get(f.region) ?? f.region, battlefield: `${f.from}–${f.to} front` }));
  const dayOf = (event) => {
    const date = String(event?.date ?? event?.dateTime ?? "").slice(0, 10);
    return isGameDate(date) ? Math.max(0, diffGameDays(fromDate, date) ?? 0) : 0;
  };
  const { events: next } = attachFrontFlips(events, flips, { dayOf });
  return { events: next, warCommand: run.state, flips, dispatches: run.dispatches };
};
