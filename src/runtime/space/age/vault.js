/*! Open Historia — the Vault on the Moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "say the vault is on the moon, only the player knows and once you get to it you unlock faster than light travel" (HazePURPLEx, 2026-12-26). Only a
// scenario has one, written as the game begins (scripts/scenarios/rise-to-power.mjs): a game without the record knows nothing of it.
//
//   age.vault   { place, lng, lat, key, opened }
//     key       the name, as it stands among his things, of what opens it ("Yes. Make it a key"): his own, whoever had it before
//     opened    the day he stood in it with that ring on
//
// He goes himself: a probe or a crew there finds nothing. On the day he stands there and has the ring it opens, and what it holds is his (GIVES). Without
// it the door stays shut, and is there the next time. Nobody else ever knows: nothing here is told to the AI, to a country or to the news. Pure.
import { addGameDays, isGameDate } from "../../gameDates.js";
import { holderOf, normalizeCharacter } from "../../character.js";
import { withItemState } from "../../belongings.js";
import { PLACES } from "../places.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { withFound } from "./tree.js";
import { heIsOn } from "./whereHe.js";

const same = (a, b) => { const [one, two] = [a, b].map((value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/^the /, "")); return Boolean(one) && one === two; };
// How space can be bent, years before he would have worked it out himself: the way to faster than light. Warp One he still finds, and he builds the ships.
export const GIVES = Object.freeze(["Bending Space"]);

// { place, lng, lat, key, opened } or null, where there is none.
export const vaultOf = (world) => {
  const { vault } = ageOf(world);
  return vault && PLACES[vault.place] && Number.isFinite(vault.lng) && Number.isFinite(vault.lat) ? { place: vault.place, lng: vault.lng, lat: vault.lat, key: String(vault.key || ""), opened: isGameDate(vault.opened) ? vault.opened : "" } : null;
};
// The day he opened it, or "" where he hasn't by a day (or there is none).
export const vaultSince = (world, date = "") => { const { opened = "" } = vaultOf(world) || {}; return opened && !(date && opened > date) ? opened : ""; };
// What opens it, among his things: the thing itself, or null while he hasn't it. (One an identity of his has, or somebody he gave it to, is not on him.)
export const vaultKeyOf = (world) => {
  const vault = vaultOf(world), character = vault?.key && world?.character ? normalizeCharacter(world.character) : null;
  return character?.possessions.find((item) => same(item.name, vault.key) && !item.heldBy && !holderOf(character, item)) || null;
};
// Whether he stands at its door on a day, open or shut.
export const atVault = (world, date) => { const vault = vaultOf(world); return Boolean(vault) && heIsOn(world, date) === vault.place; };

const opens = (world, date) => {
  const key = vaultKeyOf(world), row = { on: date, what: "vault", id: "vault", says: "You opened the Vault" };
  const worn = key.wearing ? world : { ...world, character: withItemState(normalizeCharacter(world.character), key.id, "worn", { date }) };
  const next = withAge(worn, (age) => ({ vault: { ...age.vault, opened: date }, ...told(age, row) })), found = withFound(next, GIVES, date);
  return { world: found.world, happened: [row, ...found.happened] };
};
// He opens it where he stands: { world } or { world, problem }. (A skip does it by itself, on the day.)
export const withVaultOpen = (world, { date }) => {
  if (!vaultOf(world)) return { world, problem: "There is nothing here." };
  if (vaultSince(world)) return { world, problem: "It stands open already." };
  if (!atVault(world, date)) return { world, problem: "You have to stand there yourself." };
  if (!vaultKeyOf(world)) return { world, problem: `It opens only to the ${vaultOf(world).key}.` };
  return { world: withAgeOn(opens(world, date).world, date, () => ({})) };
};

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------
export const vaultPart = {
  key: "vault",
  begin: (world) => ({ shut: Boolean(vaultOf(world)) && !vaultSince(world) && Boolean(vaultKeyOf(world)), world }),
  // (The days he gets somewhere are days of their own already, him.js and fleets.js. Where he stands there as the skip begins, it is the day after.)
  nextDay: (age, from, { shut, world }) => (shut && !age.vault?.opened && atVault({ ...world, hisSpace: { ...world.hisSpace, age } }, from) ? addGameDays(from, 1) : ""),
  onDay: (world, day, { kept }) => (kept.shut && !vaultSince(world) && atVault(world, day) ? opens(world, day) : { world, happened: [] }),
  moved: (was, now) => (now.vault?.opened && !was.vault?.opened ? ["The Vault stands open"] : []),
};
