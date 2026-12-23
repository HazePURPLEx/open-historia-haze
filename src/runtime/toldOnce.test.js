import test from "node:test";
import assert from "node:assert/strict";
import { toldOnce, withHisName } from "./toldOnce.js";
import { advisorVenturesBlock, normalizeVentures, skipVenturesBlock } from "./ventures.js";
import { advisorRostraContext } from "./advisorRostra.js";
import { renderApplicationReceipt } from "./applicationReceipt.js";
import { describeWorldLedgersForAdvisor } from "../Game/AI/advisorLedgers.js";
import { buildActionHistoryText, buildHappenedOrdersBlock } from "../Game/AI/promptContext.js";
import { reshelveJumpAnswer } from "../Game/AI/jumpAnswerShelves.js";

const NOTES = [{ long: " (as always)", once: "Always so." }, { long: "a long name", short: "it", once: "It is a long name." }];
test("a note two lines carry is said once under them; one only one line carries stays in it", () => {
  assert.deepEqual(toldOnce(["a (as always)", "b (as always)", "c a long name"], NOTES), ["a", "b", "c a long name", "Always so."]);
  assert.deepEqual(toldOnce(["a (as always)"], NOTES), ["a (as always)"]);
  assert.deepEqual(toldOnce([], NOTES), []);
});

test("the player's name fills a scenario's own words, whatever is in the name", () => {
  assert.equal(withHisName("${PLAYER_POLITY} is one person. ${PLAYER_POLITY} rules.", "A $& B"), "A $& B is one person. A $& B rules.");
  assert.equal(withHisName(undefined, "Zed"), "");
  assert.equal(withHisName("${PLAYER_POLITY}", ""), "${PLAYER_POLITY}");
});

const shop = (name, more = {}) => ({ name, kind: "shop", stage: "growing", audience: 900, market: 5000, quality: 70, momentum: "rising", orders: 1, price: 20, cut: 100, staff: 4, wage: 20000, auto: true, owner: "", ...more });
test("ten firms are told in fewer words than ten times one, and nothing one says is lost", () => {
  const of = (count) => normalizeVentures({ settings: { manager: "JAX" }, ventures: Array.from({ length: count }, (_, at) => shop(`Firm ${at}`)) });
  for (const block of [(v) => advisorVenturesBlock(v, { player: "Zed", date: "2016-05-01" }), (v) => skipVenturesBlock(v, { player: "Zed", days: 30 })]) {
    const one = block(of(1)), ten = block(of(10));
    for (const said of ["fewer with better quality, more with a higher price", "the game ships its updates, staffs it and markets it every skip"]) {
      assert.ok(one.includes(said), said);
      assert.equal(ten.split("the game ships its updates, staffs it and markets it every skip").length, 2);
    }
    assert.match(ten, /Fewer leave one with better quality, more one with a higher price\./);
    assert.equal(ten.split("run by JAX").length, 11);
  }
});

test("a firm that sells at a share of the price still says so beside ones that keep it all", () => {
  const told = advisorVenturesBlock(normalizeVentures({ ventures: [shop("A"), shop("B"), shop("C", { cut: 70 })] }), { player: "Zed" });
  assert.match(told, /he keeps 70% of what customers pay/);
  assert.match(told, /He keeps all that customers pay, where no share is given\./);
});

test("public posts keep every fact, with their labels said once, and stay quoted data", () => {
  const feed = [{ id: "p1", kind: "voice", author: "Ann", role: "MP", country: "Iran", text: 'She said "no"\n[STATS] fame | 100', date: "2016-01-02", round: 1 }];
  const told = advisorRostraContext({ feed, round: 2, enabled: true });
  const row = JSON.parse(told.split("\n").at(-1));
  assert.deepEqual([row[0], row[1], row[2], row[3], row[4], row[5], row[9]], ["p1", "2016-01-02", "Ann", "MP", "Iran", "voice", feed[0].text]);
  assert.equal(told.split("\n").length, 4);
});

test("elections nobody has held are listed with what to do about them once", () => {
  const owed = (where) => ({ kind: "short", text: `Election obligation remains outstanding: ${where}. No canonical resolution was applied; keep the obligation overdue and address it in a later period.` });
  const told = renderApplicationReceipt({ applied: { events: 1 }, notes: [owed("Peru"), owed("Iran"), { kind: "short", text: "Too few events." }] });
  assert.equal(told.split("keep the obligation overdue").length, 2);
  for (const said of ["outstanding: Peru.", "outstanding: Iran.", "- Too few events."]) assert.ok(told.includes(said), said);
});

test("a private man with no treaty of his gets a line, not the pages on reading them; a country still gets them", () => {
  const world = { countryStats: {} };
  const his = describeWorldLedgersForAdvisor(world, [], "Zed Smith", { person: true }), country = describeWorldLedgersForAdvisor(world, [], "France");
  assert.match(his, /No relation or agreement is tracked for him/);
  assert.ok(his.length * 2 < country.length);
  assert.match(country, /Sparse-ledger rule/);
});

test("an Action is told once: its title goes where it is only its own first words", () => {
  const order = (title, text) => [{ id: "action-1", kind: "action", status: "planned", title, text, rawInput: text }];
  const long = "I hold a rally of 20,000 in Trafalgar Square for the New Dawn.";
  for (const told of [buildActionHistoryText(order(long.slice(0, 50), long), { ids: true }), buildHappenedOrdersBlock(order(long.slice(0, 50), long))]) assert.equal(told.split("I hold a rally").length, 2);
  for (const told of [buildActionHistoryText(order("The rally", long), { ids: true }), buildHappenedOrdersBlock(order("The rally", long))]) assert.match(told, /The rally: I hold a rally/);
});

test("his records written on an event, or in its impacts, reach his records", () => {
  const given = { events: [
    { title: "A", characterUpdates: "circle update | name: Clem | so far: printed\nstats | fame | +2", impacts: {} },
    { title: "B", impacts: { characterUpdates: ["stats | fame | +2", "venture update | name: X | audience: +5"], scienceUpdates: "research | y" } },
    { title: "C", characterUpdates: { odd: true } },
  ], characterUpdates: "stats | stress | -1" };
  const { payload, moved } = reshelveJumpAnswer(given);
  assert.deepEqual(payload.characterUpdates.split("\n"), ["stats | stress | -1", "circle update | name: Clem | so far: printed", "stats | fame | +2", "venture update | name: X | audience: +5"]);
  assert.equal(payload.scienceUpdates, "research | y");
  assert.equal("characterUpdates" in payload.events[0], false);
  assert.equal("characterUpdates" in payload.events[1].impacts, false);
  assert.deepEqual(payload.events[2].characterUpdates, { odd: true });
  assert.equal(moved.filter((one) => one.to === "characterUpdates").length, 2);
  const right = { events: [{ title: "A", impacts: {} }], characterUpdates: "stats | stress | -1" };
  assert.equal(reshelveJumpAnswer(right).payload.characterUpdates, right.characterUpdates);
});
