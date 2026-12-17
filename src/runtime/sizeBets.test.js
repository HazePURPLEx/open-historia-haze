import test from "node:test";
import assert from "node:assert/strict";
import { betForBeat, betScore, betText, betTonight, nextTarget, offerMove, owedWith, prizeMove, targetWords, tryMove, withBetsFiled } from "./sizeBets.js";
import { normalizeHousehold } from "./household.js";
import { takesOf } from "./sizeImpact.js";
import { beatFromAnswer, newScene, runOfScene, withSceneBeat, withoutLastBeat } from "./scene.js";
import { withSceneLeft } from "./sceneHer.js";

const household = normalizeHousehold({ bedroom: { body: "Eight inches", inches: 8 }, profiles: [{ name: "Daisy Holt", ease: 30, size: "likes" }] });
const play = (scene, step, payload = {}, h = household) => withSceneBeat(scene, beatFromAnswer(scene, { text: "A beat.", him: 20, her: 40, women: [], acts: ["Missionary"], ...payload }, { bet: betForBeat(scene, h, step) }));
const offer = offerMove(household, "Daisy Holt", { his: "Breakfast in bed", hers: "Your tongue" });
const start = () => newScene({ with: ["Daisy Holt"], date: "2016-02-01" });

test("the bet is for an inch more than she takes, and only stands where she takes it", () => {
  assert.equal(targetWords(takesOf(household.profiles[0]), 8), "4.5 of your 8 inches");
  assert.match(offer.move, /can't take 5\.5 of his 8 inches/);
  assert.equal(nextTarget({ ease: 100 }, 8), 100);
  assert.equal(betTonight(play(start(), offer.bet, { betTaken: false }), "Daisy Holt").state, "refused");
  assert.equal(betTonight(play(start(), offer.bet), "Daisy Holt").state, "refused", "no answer is no bet");
  assert.equal(betForBeat(play(start(), offer.bet, { betTaken: false }), household, tryMove("Daisy Holt").bet), null, "nothing to try for");
  assert.equal(betForBeat(start(), household, { ...offer.bet, name: "Ida Lane" }), null, "nobody who is not there");
  assert.equal(betForBeat(start(), normalizeHousehold({}), offer.bet), null, "nothing where his body is not written");
  assert.match(betText(start(), household, offer.bet), /laughs it off, as herself/);
});

test("win or lose she takes no less after it, the prize is owed once, and a beat taken back takes the bet back", () => {
  const seen = new Set();
  for (let at = 0; at < 40 && seen.size < 2; at += 1) {
    const on = play({ ...start(), id: `scene-${at}` }, offer.bet, { betTaken: true });
    const tried = play(on, tryMove("Daisy Holt").bet);
    const { won } = betTonight(tried, "Daisy Holt");
    if (seen.has(won)) continue;
    seen.add(won);
    assert.equal(betTonight(withoutLastBeat(tried), "Daisy Holt").state, "on");
    assert.equal(runOfScene(tried).bets.length, 2);
    const [owed] = owedWith(household, tried, "Daisy Holt");
    assert.deepEqual([owed.whose, owed.prize], won ? ["hers", "Your tongue"] : ["his", "Breakfast in bed"]);
    const filed = withBetsFiled(household, tried);
    assert.ok(takesOf(filed.profiles[0]) > takesOf(household.profiles[0]));
    if (won) assert.ok(takesOf(filed.profiles[0]) >= offer.bet.target);
    const after = withSceneLeft({ household }, tried, [], { happened: true }).household;
    assert.equal(after.bets.length, 1);
    assert.deepEqual(betScore(after), won ? { his: 0, hers: 1 } : { his: 1, hers: 0 });
    const next = { ...start(), id: "later" };
    const [still] = owedWith(after, next, "Daisy Holt");
    const paid = play(next, prizeMove("Daisy Holt", still).bet, {}, after);
    assert.deepEqual(owedWith(after, paid, "Daisy Holt"), []);
    assert.equal(withSceneLeft({ household: after }, paid, [], { happened: true }).household.bets[0].paid, true);
    const now = play(tried, prizeMove("Daisy Holt", owed).bet);
    assert.deepEqual(owedWith(household, now, "Daisy Holt"), []);
    assert.equal(withBetsFiled(household, now).bets[0].paid, true, "settled the same night");
  }
  assert.equal(seen.size, 2, "it goes both ways");
});
