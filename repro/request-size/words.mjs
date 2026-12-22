// node repro/request-size/words.mjs <game checkout> ["what he says" ...]: which 6.6 rules one message brings up, and their size. No AI.
import path from "node:path"; import { pathToFileURL } from "node:url"; import fs from "node:fs"; import { createRequire } from "node:module";
const root=path.resolve(process.argv[2]); const JSZip=createRequire(path.join(root,"package.json"))("jszip");
const {rulesForTurn}=await import(pathToFileURL(path.join(root,"src/runtime/ruleSections.js")).href);
const zip=await JSZip.loadAsync(fs.readFileSync(path.join(root,"scenarios/Fate-London-Roboticist-6.6-Scenario.zip")));
const rules=JSON.parse(await zip.file("scenario.json").async("string")).data.world.chatRules;
const said=process.argv.slice(3); if(!said.length) said.push("I look in the bathroom mirror and fix my tie","She takes my arm and we walk home","I text Sophie Sterling good morning","I put the kettle on and buy milk","I lost ten pounds at the gym");
for(const q of said){const t=rulesForTurn(rules,{started:true,about:q,apart:true}); console.log(String(t.length).padStart(6),q,"=>",(t.match(/^\d+\.\d+ [^\n]{3,45}/gm)||[]).join(" | "));}
