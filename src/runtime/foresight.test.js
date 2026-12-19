import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { futureKnowledgeOf } from "./foresight.js";
import { capabilitiesOf } from "./capabilities.js";
import { researchBoostOf } from "./ais.js";
import { ensureMarket, enterpriseOf } from "./enterprise.js";
import { picksOf, priceOn, registryOf, sectorOutlook } from "./marketRegistry.js";
import { managerPlan, startBusiness } from "./companyDesk.js";
import { normalizeVentures } from "./ventures.js";
import { addGameDays } from "./gameDates.js";

// The Roboticist 5.4.1 world: the archive as it ships (never changed) where this checkout has it, else the lines of its
// rules that say what he knows, word for word.
const ARCHIVE = new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip", import.meta.url);
const fate = async () => {
  try {
    const zip = await JSZip.loadAsync(await readFile(ARCHIVE));
    const data = JSON.parse(await zip.file("scenario.json").async("string")).data;
    return { ...data.world, game: { gameDate: data.game.gameDate || "2016-01-01" } };
  } catch {
    return {
      game: { gameDate: "2016-01-01" }, ventures: { settings: { manager: "JAX" } }, circle: { people: [{ name: "JAX", title: "Quantum intelligence" }] },
      chatRules: "In short: in the first minutes of 2016, as the game starts, his mind comes back from 2115 in a storm over Waterloo Bridge and merges with the boy his parents raised.\nIn short: JAX is a quantum intelligence from 2115 living in his ring, loyal only to him.",
      simulationRules: "JAX, the ring, private voices, future knowledge and secret identities stay private unless explicitly revealed or credibly identified.",
      character: { powers: [{ name: "Absolute Mind", effects: "learning ×2; intellect rises ×2" }] },
    };
  }
};
const plain = () => ({ game: { gameDate: "2016-01-01" }, chatRules: "The player is a shopkeeper in 1890s Leeds.", ventures: { settings: { manager: "Clara" } } });

test("the Roboticist's own rules give him future knowledge and a Core Advisor, with no power or AI added", async () => {
  const world = await fate();
  const read = futureKnowledgeOf(world);
  assert.equal(read.known, true);
  assert.equal(read.year, 2115);
  assert.equal(read.advisorYear, 2115);
  assert.equal(capabilitiesOf(world).advisorTier, "core");
  assert.equal(researchBoostOf(world.character, world).foresight, true);
  // Another scenario is untouched.
  assert.deepEqual(futureKnowledgeOf(plain()), { known: false, year: 0, advisorYear: 0, sources: [] });
  assert.equal(capabilitiesOf(plain(), { advisor: "Clara" }).advisorTier, "medium");
});

test("future knowledge in investing: the companies he remembers doing well beat what momentum picks", async () => {
  const date = "2016-01-06";
  const world = ensureMarket({ ...(await fate()), countryStats: { P1: { customStats: { fortune: 1000 } } } }, "P1", date);
  const e = enterpriseOf(world);
  const r = registryOf(e);
  const back = (issuer) => priceOn(r, issuer, addGameDays(date, 180)).price / priceOn(r, issuer, date).price;
  const remembered = picksOf(e, date, { foresight: true, top: 3 }).map((row) => back(row.issuer));
  const guessed = picksOf(e, date, { foresight: false, top: 3 }).map((row) => back(row.issuer));
  const mean = (rows) => rows.reduce((sum, value) => sum + value, 0) / rows.length;
  assert.ok(mean(remembered) > mean(guessed), `${mean(remembered)} vs ${mean(guessed)}`);
  assert.equal(sectorOutlook(e, date).length, 12);
});

test("future knowledge in business: a head start on what he starts, and a manager who saw the drop coming", async () => {
  const world = { ...(await fate()), countryStats: { P1: { customStats: { fortune: 100000 } } }, character: { businesses: [] }, ventures: { ventures: [], settings: { manager: "JAX" } } };
  const his = normalizeVentures(startBusiness(world, "P1", "2016-01-06", { kind: "app", name: "Pocket JAX" }).world.ventures).ventures[0];
  const theirs = normalizeVentures(startBusiness({ ...plain(), countryStats: world.countryStats, character: { businesses: [] } }, "P1", "2016-01-06", { kind: "app", name: "Pocket" }).world.ventures).ventures[0];
  assert.equal(his.quality, 80);
  assert.equal(theirs.quality, 50);
  const state = { customers: 1000, capacity: 1200, staff: 10, wage: 24000, margin: 30, cash: 100000, reserve: 25000, committed: 10000, marketingCost: 3000 };
  assert.ok(managerPlan(state, { kind: "ceo", style: "cautious", rating: 4, foresight: true }, 0.7).demand > managerPlan(state, { kind: "ceo", style: "cautious", rating: 4 }, 0.7).demand);
});
