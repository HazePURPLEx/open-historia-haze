/*! Open Historia — tests: the computer of his ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { syncPeople } from "../../people.js";
import { lastSenders, phoneTextsPromptBlock, waitingOnHim } from "../../phoneTexts.js";
import { SHIP_COMPUTER } from "../../robotPeople.js";
import { forHire, withHired } from "./crewed.js";
import { takenNames } from "../../takenNames.js";
import { ageOf, withAge } from "./record.js";
import { computerNamed, computerTold, isComputer, reportOf, withComputerNamed } from "./vesper.js";

const DAY = "2036-01-02", HIM = "Zed Smith", when = { date: DAY };
const game = (ships = [{ id: "own-1", kind: "bastion", on: DAY }]) => ({ circle: { people: [] }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, pilot: { ships, flies: "own-1" } } } });
const manned = (many) => forHire(game(), "earth", DAY, { many }).reduce((next, one) => withHired(next, "own-1", one, when).world, game());

test("she is Vesper until he calls her something else, and what they said goes with her", () => {
  const world = { ...game(), phone: { threads: [{ author: "Vesper", messages: [] }, { author: "Ann Bell", messages: [] }] } }, done = withComputerNamed(world, "  Ada   One ", when); assert.equal(computerNamed(world), "Vesper"); assert.equal(done.problem, undefined); assert.equal(computerNamed(done.world), "Ada One");
  assert.deepEqual(done.world.phone.threads.map(({ author }) => author), ["Ada One", "Ann Bell"]); assert.ok(isComputer(done.world, "ada one")); assert.ok(!isComputer(done.world, "Vesper")); assert.equal(computerNamed(withComputerNamed(done.world, "", when).world), "Vesper"); assert.equal(ageOf(done.world).pilot.ships.length, 1);
});
test("nobody he knows is ever taken for her", () => { const world = { ...game(), circle: { people: [{ id: "p1", name: "Vesper" }, { id: "p2", name: "Ann Bell" }] } }; assert.ok(!isComputer(world, "Vesper")); assert.match(withComputerNamed(world, "Ann Bell", when).problem, /has that name/); assert.ok(!isComputer({ circle: { people: [] } }, "Vesper")); });
test("what she says is how things are: who is hurt, which post is empty, what is paid", () => {
  assert.deepEqual(reportOf(game(), "own-1", DAY).slice(0, 2), ["Welcome aboard. We are at the Earth", "There is nobody aboard but the two of us"]);
  const world = manned(2), names = ageOf(world).names.map(({ name }) => name), said = reportOf(world, "own-1", DAY); assert.ok(said.includes("Everybody aboard is well")); assert.equal(said.filter((one) => /^(Nobody|There is no)/.test(one)).length, 2); assert.ok(said.some((one) => /^The crew is paid on the 1st: [\d,]+ cr$/.test(one)));
  const hurt = withAge(world, ({ names: all }) => ({ names: all.map((one) => ({ ...one, crew: { ...one.crew, hurt: 40 } })) })); assert.ok(reportOf(hurt, "own-1", DAY).includes(`${names[0]} and ${names[1]} are hurt`));
});
test("the AI is told who she is, where the ship is and who is aboard, and that she can only talk", () => { const said = computerTold(manned(1), HIM, DAY); assert.match(said, /^You are Vesper, the computer of Zed Smith's ship, the Bastion\./); assert.match(said, /at the Earth/); assert.match(said, /You only talk/); assert.equal(computerTold({}, HIM, DAY), ""); });
test("talking to her never makes a person of her", () => {
  const said = { from: "player", text: "Who is hurt?", date: DAY, round: 1 }, talked = (extra) => syncPeople({ ...game(), phone: { threads: [{ id: "t1", author: "Vesper", role: "Your ship's computer", messages: [said, { ...said, from: "them", text: "Nobody." }], readTo: 2, ...extra }] } }, { date: DAY });
  const world = talked({ robot: SHIP_COMPUTER }); assert.ok(isComputer(world, "Vesper")); assert.deepEqual(world.circle.people, []); assert.equal(world.phone.threads[0].author, "Vesper"); assert.ok(isComputer(withComputerNamed(world, "Ada", when).world, "Ada"));
  const renamed = withComputerNamed(world, "Ada", when).world, back = syncPeople({ ...renamed, hisSpace: world.hisSpace }, { date: DAY }); assert.equal(back.phone.threads[0].author, "Vesper", "taking the name back brings their talk along");
  assert.equal(talked({}).circle.people.length, 1, "without its mark it would be somebody he met");
});
test("what they say to each other goes into no other request", () => {
  const thread = (author, extra) => ({ id: author, author, role: "", messages: [{ from: "player", text: "Hello", date: DAY, round: 1 }, { from: "them", text: "Hello.", date: DAY, round: 1 }, { from: "them", text: "Still there?", date: DAY, round: 1 }], readTo: 3, ...extra }), world = { ...game(), phone: { threads: [thread("Ann Bell"), thread("Vesper", { robot: SHIP_COMPUTER })] } };
  const said = phoneTextsPromptBlock(world, { round: 1, player: HIM }); assert.match(said, /With Ann Bell/); assert.doesNotMatch(said, /Vesper/); assert.deepEqual(lastSenders(world.phone), ["Ann Bell"]); assert.doesNotMatch(JSON.stringify(waitingOnHim(world.phone, DAY)), /Vesper/); assert.doesNotMatch(JSON.stringify(takenNames(world, { player: HIM })), /Vesper/);
});
