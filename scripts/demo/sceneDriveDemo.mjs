// Playable demonstrations of the one-to-one rework on the Roboticist 5.4.1 save, with no AI call: each beat is
// committed as AI/gameplay.js playSceneBeat commits it, with a fixed mock reply for the model's prose.
//   node scripts/demo/sceneDriveDemo.mjs
// For each comparison it prints what the player sees (her turn and why, the moves offered) and what the engine changed
// (each adult's drive). One fact is changed at a time.
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "../../src/runtime/gameState.js";
import { beatFromAnswer, discretionOf, newScene, normalizeScene, withSceneBeat, withoutLastBeat } from "../../src/runtime/scene.js";
import { barsAhead, withBarsPushed } from "../../src/runtime/sceneBars.js";
import { sceneGate } from "../../src/runtime/sceneGate.js";
import { withPowerSetting } from "../../src/runtime/character.js";
import { HIM, contextChoices, driveAtStart, driveOfScene, lastEncounterText, nextTurn, withEncounterKept, withLibido } from "../../src/runtime/sceneDrive.js";

const HER = "Seraphina Gaskell";
const DAY = "2016-01-01";
const data = JSON.parse(await (await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip", import.meta.url)))).file("scenario.json").async("string")).data;
const fresh = () => normalizeWorldState(JSON.parse(JSON.stringify(data.world)));
const playedScenes = (count) => Array.from({ length: count }, (_, at) => ({ date: "2015-12-01", name: `Earlier partner ${at + 1}`, sceneId: `earlier-${at}`, report: "a night" }));
const filed = ({ nights = 0, libido = null, lover = null, setting = null, played = 0 } = {}) => {
  let world = fresh();
  // His date of birth as the scenario's start form sets it (19 March 1997), and what a player files: her card, their history.
  world.character = { ...world.character, born: "1997-03-19" };
  world.household = { ...world.household, profiles: [{ name: HER, likes: "slow kisses, the window seat", limits: "being watched", spot: "the window seat", attraction: 9, personality: "warm, a homebody who loves quiet time together" }] };
  if (nights) world.household.log = { ...world.household.log, rows: [{ name: HER, times: nights }] };
  if (played) world.household.log = { ...world.household.log, nights: [...world.household.log.nights, ...playedScenes(played)] };
  if (lover) world.household.lovers = [{ name: HER, ...lover }];
  if (libido !== null) world = withLibido(world, HER, libido);
  if (setting) for (const [name, value] of Object.entries(setting)) world.character = withPowerSetting(world.character, world.character.powers.find((p) => p.name === name).id, value);
  return world;
};
const at = (world, place = "her flat", date = DAY) => ({ ...world, scene: newScene({ with: [HER], place, date }) });
const play = (world, move, reply = {}, { date = DAY, again = false } = {}) => {
  const stored = normalizeScene(world.scene);
  const scene = again ? withoutLastBeat(stored) : stored;
  const gate = sceneGate(world, scene.with, { date });
  if (!gate.ok) throw new Error(gate.problem);
  const asked = again ? stored.beats.at(-1).asked : move || (scene.beats.length ? "" : "Begin the scene");
  const turn = nextTurn(world, scene, asked, { date, discretion: discretionOf(world.household, scene.with[0]) });
  const answered = beatFromAnswer(scene, { text: "(the model's prose)", women: [{ name: HER, bar: 40 }], ...reply }, { asked, turn });
  const pushed = turn.sexual ? withBarsPushed(answered, barsAhead(scene, world.household, world.character, { asked }), { scene, household: world.household, character: world.character, asked }) : answered;
  const next = withSceneBeat(scene, pushed);
  return withEncounterKept({ ...world, scene: next }, next, { date });
};
const show = (label, world, date = DAY) => {
  const drive = driveOfScene(world, world.scene, { date });
  const beat = world.scene.beats.at(-1);
  const her = drive.now[HER], him = drive.now[HIM];
  console.log(`  ${label}`);
  console.log(`    asked:   ${beat.asked}`);
  console.log(`    she:     ${beat.turn.action}${beat.turn.initiative ? " [her move]" : ""} — because ${beat.turn.reason}${beat.turn.plan ? ` (plan: ${beat.turn.plan})` : ""}`);
  console.log(`    counted: acts ${JSON.stringify(beat.acts)}, came ${JSON.stringify(beat.came)}`);
  console.log(`    offered: ${contextChoices(world, world.scene, { date }).map((c) => c.label).join(" | ")}`);
  console.log(`    engine:  her desire ${her.desire}, stamina ${her.stamina}, satisfaction ${her.satisfaction}; his desire ${him.desire}, stamina ${him.stamina}`);
};
const heading = (text) => console.log(`\n== ${text}`);

heading("1. First versus familiar encounter (same evening, her flat)");
show("first night", play(at(filed({ libido: 80 })), ""));
show("seventh night", play(at(filed({ nights: 6, libido: 80 })), ""));

heading("2. The same partner with high versus low desire (Drive set by the player)");
show("her drive Very high", play(at(filed({ nights: 6, libido: 92 })), ""));
show("her drive Low (the mock reply claims sex and a peak anyway)", play(at(filed({ nights: 6, libido: 20 })), "", { acts: ["Sex"], came: [HER] }));

heading("3. The same protagonist with abilities active versus switched off (Three Lives: Paragon, Echo: On)");
for (const [label, setting] of [["active", { "Three Lives": "Paragon", Echo: "On" }], ["switched off", { "Three Lives": "Off", Echo: "Off" }]]) {
  let w = at(filed({ nights: 6, played: 25, libido: 70, setting }));
  for (const move of ["", "Slow kisses down her neck", "Let her lead"]) w = play(w, move, move.startsWith("Slow") ? { came: [HER] } : {});
  show(`${label}, after three beats`, w);
  const { scene: _s, ...left } = w;
  const next = driveAtStart(left, newScene({ with: [HER], place: "her flat", date: "2016-01-03" }), { date: "2016-01-03" })[HER];
  console.log(`    two days later she starts at satisfaction ${next.satisfaction}, desire ${next.desire}`);
}

heading("4. Repeated input");
let r = play(at(filed({ nights: 6, libido: 75 })), "");
r = play(r, "Check in with her"); show("check in", r);
r = play(r, "Check in with her"); show("check in again", r);
for (let k = 1; k <= 3; k += 1) { r = play(r, "Kiss her"); show(`kiss her (${k})`, r); }

heading("5. Stop, then the next meeting");
let s = play(at(filed({ nights: 6, libido: 90 })), "");
s = play(s, "Stop", { acts: ["Sex"], came: [HER, "Him"] });
show("stop (the mock reply claims sex and two peaks)", s);
console.log(`    next day the beat is told: ${lastEncounterText(s, HER, { date: "2016-01-02" })}`);

heading("6. Regenerate and take back");
let g = play(play(at(filed({ nights: 6, libido: 75 })), ""), "Slow kisses down her neck", { came: [HER] });
show("slow kisses", g);
g = play(g, "", { came: [HER] }, { again: true });
show("written again", g);
console.log(`    encounters kept: ${g.sceneDrive.encounters.length}`);
const back = { ...g, scene: withoutLastBeat(g.scene) };
console.log(`    taken back: her satisfaction ${driveOfScene(back, back.scene, { date: DAY }).now[HER].satisfaction} (as before the beat)`);

heading("7. Date rollover and a good night remembered");
let d = at(filed({ nights: 6, libido: 75 }));
for (const move of ["", "Slow kisses down her neck", "Let her lead"]) d = play(d, move, { came: [HER, "Him"] });
show("end of the night", d);
const { scene: _done, ...after } = d;
for (const date of ["2016-01-02", "2016-01-08"]) {
  const start = driveAtStart(after, newScene({ with: [HER], place: "her flat", date }), { date });
  console.log(`    ${date}: she starts at desire ${start[HER].desire}, he at stamina ${start[HIM].stamina}; told: ${lastEncounterText(after, HER, { date })}`);
}

heading("8. Resume mid-scene after a reload");
const mid = play(play(at(filed({ nights: 6, libido: 75 })), ""), "Check in with her");
const reloaded = normalizeWorldState(JSON.parse(JSON.stringify(mid)));
console.log(`  next turn before reload: ${nextTurn(mid, normalizeScene(mid.scene), "Check in with her", { date: DAY }).action}`);
console.log(`  next turn after reload:  ${nextTurn(reloaded, normalizeScene(reloaded.scene), "Check in with her", { date: DAY }).action}`);

heading("9. An undisclosed affair: a public venue versus her flat");
const affair = filed({ nights: 6, libido: 80, lover: { cheatingOn: "Daniel", partnerRole: "husband", partnerKnows: "nothing" } });
show("the hotel bar", play(at(affair, "the hotel bar"), ""));
show("her flat", play(at(affair, "her flat"), ""));

heading("10. His stage: Virgin Phase versus Mastery (same partner, same moves, abilities as the save sets them)");
for (const [label, played] of [["Virgin Phase", 0], ["Mastery (25 played scenes)", 25]]) {
  let w = at(filed({ nights: 6, libido: 70, played }));
  for (const move of ["", "Slow kisses down her neck", "Kiss her"]) w = play(w, move, move.startsWith("Slow") ? { came: [HER] } : {});
  show(label, w);
}
