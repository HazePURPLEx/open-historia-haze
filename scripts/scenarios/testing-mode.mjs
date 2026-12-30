// Builds scenarios/Fate-1.2-Testing-Mode-Scenario.zip out of Fate: Rise to Power 1.2 as it stands: the same scenario, for looking for bugs (HazePURPLEx, 2026-12-30:
// "same as fate 1.2 but have dev mode turned on, have a ship ready for me and also have all races on the map ready as if they been contacted so i can vist them").
// Three things are different, and nothing else: Dev mode is on, he has a ship of his own, and he has met everybody who lives out there. Each is put in by the game's own
// functions, so it is the record a game would have kept. Run it again after rise-to-power.mjs has made a new 1.2, then do as community/README.md says.
//   node scripts/scenarios/testing-mode.mjs [--to=<file>]
import fs from "node:fs";
import JSZip from "jszip";
import { withDevMode } from "../../src/runtime/devMode.js";
import { homeOf } from "../../src/runtime/space/age/homes.js";
import { POWERS, withKnown } from "../../src/runtime/space/age/others.js";
import { peoples, youngId } from "../../src/runtime/space/age/peoples.js";
import { withShipBought } from "../../src/runtime/space/age/pilot.js";
import { withRace } from "../../src/runtime/space/age/races.js";
import { withAgeOn } from "../../src/runtime/space/age/record.js";
import { starOf } from "../../src/runtime/space/age/stars.js";

const FROM = "scenarios/Fate-Rise-to-Power-1.2-Scenario.zip";
const TO = process.argv.find((one) => one.startsWith("--to="))?.slice(5) || "scenarios/Fate-1.2-Testing-Mode-Scenario.zip";

const zip = await JSZip.loadAsync(fs.readFileSync(FROM));
const pack = JSON.parse(await zip.file("scenario.json").async("string"));
const { startDate: date } = pack.data.game;

// --- What it's called ---
Object.assign(pack.scenario, {
  id: "fate-testing-mode", name: "Fate 1.2 testing mode", heroTitle: "Fate 1.2 testing mode", eyebrow: "For testing",
  subtitle: "Fate 1.2 with Dev mode on, a ship ready and every alien people already met.",
  heroSubtitle: "The same start as Fate: Rise to Power 1.2, for looking for bugs. Dev mode is on, a ship of your own is waiting, and every alien people has been met, so you can visit them all from the first day.",
  description: [
    "For testing, not for a normal game. It is Fate: Rise to Power 1.2 (adults only, 18+) with three things changed:", "",
    "- Dev mode is on from the start. Going anywhere takes no time, and ships, superweapons and great works cost nothing. The Dev mode button at the bottom of the screen opens its page.",
    "- You have a ship of your own, the Orionis.",
    "- You have met every alien people: the twelve great ones and all thirty young ones. Their worlds are on the map of the galaxy, and you can fly there.", "",
    "Everything else is as in 1.2. To play the story as it is meant, take Fate: Rise to Power 1.2 instead.", "",
    "Start with Play as a person, under your character's name. Then fill in the short form in your Advisor chat.",
  ].join("\n"),
});

// --- Dev mode, and the ship ---
let world = withDevMode(pack.data.world, true, date);
const bought = withShipBought(world, "", "orionis", { date, round: 1 });
if (bought.problem) throw new Error(bought.problem);
world = bought.world;

// --- Everybody he has met ---
// The great peoples with their stations and cities (as comes.js and meetings.js have it), then the young ones.
for (const id of Object.keys(POWERS)) world = withRace(withKnown(world, id, "met", date), id, date);
for (const one of peoples()) world = withKnown(world, youngId(one), "met", date, "young");
// (The white ship has come in and gone: else the Liss would come to him once more.) The stars they live at are known, so the lists have them as well as the map.
const stars = [...new Set([...Object.keys(POWERS), ...peoples().map(youngId)].map((id) => starOf(homeOf(id))).filter(Boolean))];
world = withAgeOn(world, date, (age) => ({ signs: { ...age.signs, visit: { on: date } }, stars: { ...age.stars, ...Object.fromEntries(stars.map((star) => [star, { ...age.stars[star], seen: date }])) } }));
pack.data.world = world;

zip.file("scenario.json", JSON.stringify(pack));
const stamp = new Date("2016-01-01T00:00:00Z");
zip.forEach((_, file) => { file.date = stamp; });
fs.writeFileSync(TO, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } }));
console.log(TO, fs.statSync(TO).size, `met: ${Object.keys(world.hisSpace.age.others).length}, stars: ${stars.length}`);
