import assert from "node:assert/strict";
import test from "node:test";
import { whatChangedOn, withSpaceChanged, withWhatChanged } from "../../whatChanged.js";
import { galaxyPrompt } from "../age/galaxyAdvisor.js";
import { rivalsChanged } from "./changed.js";

const HIM = "Rowan Vale", FROM = "2039-08-15", TO = "2044-02-10", row = (on, id, says) => ({ on, what: "owner", id, says });
const quarrel = { id: "quarrel-1", by: "country:United States", how: "comes", place: "moon", land: "shackleton", price: 1e6, since: "2043-05-01", due: "2043-11-01", leaves: "2043-10-29", ships: { cruiser: 6 }, over: "2043-11-01", end: "taken", lost: { you: { cruiser: 4 }, they: {} } };
const told = [row("2043-05-01", "quarrel-1", "The United States wants Shackleton on the Moon"), row("2043-11-01", "quarrel-1", "The United States won the battle for Shackleton, and has it now. You lost 4 Cruisers, they lost nothing"), row("2043-12-01", "quarrel-2", "China wants Peary on the Moon"), { on: "2044-01-01", what: "powers", id: "naiun", says: "The Naiun and the Velune made peace" }];
const game = (rows = told) => ({ person: { home: "Ireland", name: HIM, stats: [], values: {} }, hisSpace: { on: TO, site: { name: "Kourou", lng: -52.77, lat: 5.24, own: true }, craft: [], bases: [], age: { on: TO, tree: { found: [] }, colonies: [], fleets: [], told: rows } }, spaceShared: { rivals: true, quarrels: [quarrel, { ...quarrel, id: "quarrel-2", over: "", end: "", lost: undefined, since: "2043-12-01", due: "2044-06-01" }] } });
const days = { from: FROM, to: TO };

test("a land lost in a long skip stands first, with its day, before who asks for something since", () => {
  const lines = rivalsChanged(null, game(), days); assert.equal(lines.length, 3); assert.match(lines[0], /^The United States won the battle for Shackleton.+You lost 4 Cruisers.+, on 1 November 2043\.$/); assert.match(lines[1], /^China wants Peary/);
  assert.deepEqual(rivalsChanged(null, game(), { from: TO, to: "2044-03-10" }), []); assert.deepEqual(rivalsChanged(null, { ...game(), spaceShared: {} }, days), []);
});
test("it is the first part of What changed, after an ordinary skip and one of space, and told once", () => {
  for (const [with_, options] of [[withWhatChanged, { ...days, player: HIM }], [withSpaceChanged, days]]) { const parts = whatChangedOn(with_(game([]), game(), options), TO); assert.equal(parts[0].system, "rivals"); assert.equal(parts.flatMap(({ lines }) => lines).filter((line) => /Shackleton.+lost 4/.test(line)).length, 1); }
});
test("the Advisor of the galaxy is told nothing of it", () => {
  const prompt = galaxyPrompt(game(), HIM, TO, "What is new?"); assert.ok(prompt.length > 500); assert.doesNotMatch(JSON.stringify(prompt), /Shackleton|Peary on the Moon|United States wants/);
});
