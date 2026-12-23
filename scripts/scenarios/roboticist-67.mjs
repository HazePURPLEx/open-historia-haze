// Builds scenarios/Fate-London-Roboticist-6.7-Scenario.zip out of 6.6 (docs/integration/the-map/README.md, Claude A's column).
// node scripts/scenarios/roboticist-67.mjs
import fs from "node:fs";
import JSZip from "jszip";
import { warsForWorld } from "./wars-of-2016.mjs";

const FROM = "scenarios/Fate-London-Roboticist-6.6-Scenario.zip", TO = "scenarios/Fate-London-Roboticist-6.7-Scenario.zip";
const zip = await JSZip.loadAsync(fs.readFileSync(FROM));
const pack = JSON.parse(await zip.file("scenario.json").async("string"));
const regions = JSON.parse(await zip.file("assets/regions.geojson").async("string")).features;
// Its name and number, wherever 6.6 says its own.
const renumber = (value) => JSON.parse(JSON.stringify(value).replaceAll("Roboticist 6.6", "Roboticist 6.7").replaceAll("roboticist-6-6", "roboticist-6-7"));
pack.scenario = renumber(pack.scenario);
const world = pack.data.world;

// The world's own wars, which 6.6 left to the calendar.
const { wars } = warsForWorld(regions);
world.wars = wars;

zip.file("scenario.json", JSON.stringify(pack));
// (Dated by the game's first day, so that the same parts make the same file.)
const date = new Date("2016-01-01T00:00:00Z");
zip.forEach((_, file) => { file.date = date; });
fs.writeFileSync(TO, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } }));
console.log(TO, fs.statSync(TO).size, `${wars.length} wars`);
