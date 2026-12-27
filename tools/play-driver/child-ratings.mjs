// What a child's records can come to hold, and what the AI is told of them: a band, a rating, the black card, a girlfriend.
//   node tools/play-driver/child-ratings.mjs <a game's world.json>
// Every line of the first three must file nothing. Somebody whose age nothing tells, and an adult, are filed as they always were.
import fs from "node:fs";
import { advisorHouseholdBlock, fileReply, withGifts } from "../../src/runtime/household.js";
import { refusedByHand } from "../../src/runtime/notHis.js";
import { settleAges } from "../../src/runtime/people.js";
import { underAges } from "../../src/runtime/sceneGate.js";

const base = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), date = "2017-01-07", name = "Kit Reed";
const others = (rows) => (rows || []).filter((one) => one.name !== name), of = (rows) => (rows || []).find((one) => one.name === name);
const CARDS = { "marked child": { grown: "child" }, "15 in words": { role: "15-year-old neighbour" }, "born 2004": { born: "2004-02-02" }, "no age": {}, adult: { grown: "adult", born: "1990-01-01" } };
const LINES = [`profile | name: ${name} | attraction: 9 | band: gold`, `contact | name: ${name} | card: yes`, `girlfriend | name: ${name}`, `profile | name: ${name} | age: 25 | attraction: 8`];
for (const [kind, card] of Object.entries(CARDS)) {
  const world = { ...base, circle: { ...base.circle, people: [...others(base.circle.people), { id: "kit", name, category: "friend", ...card }] }, household: { ...base.household, contacts: [...others(base.household?.contacts), { name }] } };
  const under = underAges(world, date), carded = { ...world.household, contacts: world.household.contacts.map((one) => (one.name === name ? { ...one, card: true } : one)) };
  const asked = advisorHouseholdBlock(world.household, { date, circle: world.circle, scene: false, focus: name, under }).split("\n").some((line) => line.startsWith("Still without them") && line.includes(name));
  const rows = LINES.map((line) => {
    const { household, refused } = fileReply(world.household, `[HOUSEHOLD] ${line}`, { date, reports: true, under }), profile = of(household.profiles);
    return [line, [profile?.attraction && "rating", profile?.band && "band", of(household.contacts)?.card && "card", of(household.girlfriends) && "girlfriend"].filter(Boolean).join(", "), refused.join("; ")];
  });
  const gift = withGifts(world.household, [{ item: "black card", to: name, date }], { date, under });
  console.log(`${kind}: the AI is asked to rate them: ${asked ? "YES" : "no"}`);
  for (const [line, got, refused] of rows) console.log(`  ${line.padEnd(58)} files: ${got || "nothing"}${refused ? `   (${refused})` : ""}`);
  console.log(`  a card as a gift: ${of((gift.household || gift).contacts)?.card ? "given" : "no"}   by hand: ${refusedByHand(world, world.household, carded, date) || "given"}   one they had: ${of(settleAges({ ...world, household: carded }, date).household.contacts)?.card ? "stays" : "gone"}`);
}
