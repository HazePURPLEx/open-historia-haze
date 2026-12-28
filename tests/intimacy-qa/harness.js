// Open Historia — offline scene transaction harness. See LICENSE.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { actorStamp, assertActorStamp } from "../../server/runtimeActorTransition.js";
import { newScene, withSceneBeat } from "../../src/runtime/scene.js";
import { normalizeHousehold } from "../../src/runtime/household.js";

// gameplay.js imports the JSX client. Execute its actual scene functions in
// isolation, with a fresh in-flight lock per test and no provider transport.
const source = readFileSync(new URL("../../src/Game/AI/gameplay.js", import.meta.url), "utf8");
function section(start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  assert.ok(from >= 0 && to > from, 'Update QA extraction for ' + start);
  return source.slice(from, to).replace(/^export /gm, "");
}
const code = [
  section("const leftCampaign =", "\n"),
  section("const sceneVariables =", "\n};") + "\n};",
  section("const hintText =", "\n};") + "\n};",
  section("let sceneCampaignRevision =", "let sceneInFlight =").replaceAll("import.meta.hot","false"),
  section("let sceneInFlight =", "export const endScene ="),
  section("export const endScene =", "\n};") + "\n};",
  "return { playSceneBeat, takeBackSceneBeat, cancelScene, endScene };",
].join("\n");
const modules = [
  "ages", "theWeb", "webTold", "onBoard",
  "sceneRecap", "privateContinuity", "sceneDrive", "scene", "sexRecords", "mirrors", "schedule", "recordChanges", "sceneGate", "sceneBars", "sceneHer", "sceneNights", "sceneHearing",
  "sceneLedger", "sceneOpeners", "sizeImpact", "sizeBets", "herSpot", "dicksBook",
  "sceneNight", "restOfNight", "nightSums", "sceneWriteUp", "ageRight", "expecting", "lust",
  "bedroom", "household", "character", "dirtyTexts", "campaignGuard",
];
const runtime = Object.assign({}, ...await Promise.all(modules.map(name =>
  import("../../src/runtime/" + name + ".js"))));

export const date = "2026-05-01";
export function fixture(name = "Mira Lane", before = "") {
  const scene = newScene({ with: [name], place: "Garden", date, before });
  return {
    character: { born: "1990-06-03" },
    circle: { people: [
      { id: "m", name: "Mira Lane", born: "1992-05-07" },
      { id: "j", name: "Jo Reed", born: "1991-03-02" },
    ] },
    household: normalizeHousehold({}),
    scene: withSceneBeat({ ...scene, id: "garden" }, { text: "They agree to talk in the garden." }),
  };
}

// `beat`, `end`: what the pretend provider answers a beat and the write-up with (a payload, or a function of the request that gives one or throws);
// `filing`: the real household filing in place of none.
export function harness(world = fixture(), { beat = null, end = null, filing = null } = {}) {
  let active = "A";
  const worlds = { A: structuredClone(world), B: structuredClone(world) };
  const game = { round: 1, country: "Test", gameDate: date };
  const requests = [];
  const endings = [];
  const normalReply = () => "They discuss the concert.";
  let reply = normalReply;
  const listeners = new Set();
  const deps = {
    getLibraryState: () => ({activeGameId:active}),
    subscribeToLibraryState: fn => { listeners.add(fn); return () => listeners.delete(fn); },
    ...runtime, actorStamp, assertActorStamp,
    inSharedGame: () => false, hasActorControl: () => false,
    activeCampaignId: () => active, JSON_URLS: { game: "/game" },
    readGameData: async () => game,
    readGameStateBundle: async () => ({ game, world: structuredClone(worlds[active]) }),
    mutateWorldState: async edit => {
      const next = await edit(structuredClone(worlds[active]));
      if (next) worlds[active] = structuredClone(next);
      return next;
    },
    // Fixtures have no schedule, scenario rules or generic template fields.
    normalizeWorldState: value => value, normalizeString: v => String(v ?? "").trim(),
    leaderOf: () => "Sam Vale", readingLanguageName: () => "English",
    rulesOfPerson: () => "", rulesAbout: () => "", rulesForTurn: () => "",
    namesOf: name => [name], buildTemplateVariables: async () => ({}),
    firstSentence: text => String(text ?? ""),
    prepareHouseholdFiling: filing || (async () => world => ({world,reply:""})),
    logDebugEvent: () => {},
    runJsonTask: async (task, options) => {
      if (task==="sceneEnd") {
        endings.push(options);
        if (!end) throw Error("mock recap unavailable");
        return { payload: typeof end === "function" ? await end(options) : end };
      }
      assert.equal(task, "sceneBeat");
      requests.push(options.variables);
      const payload = beat ? { text: "They talk.", ...(typeof beat === "function" ? await beat(options) : beat) } : { text: await reply(options) };
      assert.equal(options.validatePayload(payload), "");
      return { payload };
    },
  };
  return {
    ...new Function(...Object.keys(deps), '"use strict";\n' + code)(...Object.values(deps)),
    worlds, requests, endings, game, switchTo: id => { active = id; for(const fn of listeners) fn(); },
    delay() {
      const started = Promise.withResolvers();
      const pending = Promise.withResolvers();
      reply = options => {
        reply = normalReply;
        started.resolve(options);
        return pending.promise;
      };
      return { started: started.promise, finish: pending.resolve };
    },
  };
}
