// People as their names make them (people/newcomer.js), as a list for tools/scene-maker-clothes/look.mjs to draw: name, age and country (three letters; both may be left out).
//   node tools/scene-maker-heads/named.mjs him "Tom Ashby:32:GBR" "Ivan Tanaka:26:JPN" > /tmp/named.json
//   PLAYWRIGHT=playwright node tools/scene-maker-clothes/look.mjs . /tmp/named.json /tmp/named.jpg 480 480 4
// Each is drawn from the front and turned. --bare: without hat, glasses and scarf. What was picked for each stands on the screen (stderr).
import { newcomer } from "../../src/SceneMaker/js/people/newcomer.js"; import { WHOLE_HEADS } from "../../src/SceneMaker/js/people/heads-list.js";
const [who, ...rest] = process.argv.slice(2), bare = rest.includes("--bare"), called = (key) => WHOLE_HEADS.find((h) => h.key === key)?.name ?? key; if (!["her", "him"].includes(who)) throw new Error('First "her" or "him", then the names');
console.log(JSON.stringify(rest.filter((a) => a !== "--bare").flatMap((a) => {
  const [name, age, from = ""] = a.split(":"), { shape, look } = newcomer(who, name, { age: age ? +age : null, from }), on = look.heads?.[look.head] ?? {}; if (bare) look.wear = { ...look.wear, hat: "none", glasses: "none", scarf: "none" };
  console.error(`${name}, ${shape.age}: ${called(look.head)}${Object.entries(on.mix ?? {}).map(([part, key]) => `, ${part} of ${called(key)}`).join("")}${on.beard ? `, beard ${on.beard}` : ""}${on.brows ? `, brows ${on.brows}` : ""}`);
  return [0, 40].map((yaw) => ({ who, pose: "stand", place: "plain", shape, look, still: [.62, yaw, null, 2], say: `${name}, ${shape.age}` }));
})));
