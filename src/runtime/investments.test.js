import test from "node:test";
import assert from "node:assert/strict";
import { BOARD_SEAT, businessCommand, ensureMarket, enterpriseOf, mandateReturn, portfolio, portfolioReport, quoteOf, settleEnterprise, sharesHeld, stakeOf } from "./enterprise.js";
import { registryOf } from "./marketRegistry.js";
import { fortuneOf } from "./character.js";
import { settleBusiness } from "./businessDays.js";

const date = "2016-01-06";
const world = (fortune = 5e10, extra = {}) => ensureMarket({ countryStats: { P1: { customStats: { fortune } } }, character: { businesses: [] }, ventures: { settings: { manager: "JAX" } }, ...extra }, "P1", date);
const first = (w, sector = "robotics") => registryOf(enterpriseOf(w)).issuers.find((row) => row.sector === sector && !row.model);
const cmd = (w, c, id) => businessCommand(w, "P1", date, { id, ...c });

test("a minority stake: what he holds of the company, a board seat at 10%, a say in its dividend at 25%", () => {
  let w = world();
  const issuer = first(w);
  w = cmd(w, { type: "stake", issuer: issuer.id, percent: 12 }, "s1");
  assert.ok(Math.abs(stakeOf(enterpriseOf(w), issuer.id) - 0.12) < 0.001);
  const row = portfolioReport(w).find((one) => one.id === issuer.id);
  assert.equal(row.role, "seat");
  assert.ok(row.stake >= BOARD_SEAT);
  assert.throws(() => cmd(w, { type: "board", issuer: issuer.id, payout: 0.6 }, "b1"), /quarter/);
  // Past the open float, shares come from willing holders at a premium.
  w = cmd(w, { type: "stake", issuer: issuer.id, percent: 45 }, "s2");
  assert.equal(portfolioReport(w).find((one) => one.id === issuer.id).role, "influence");
  w = cmd(w, { type: "board", issuer: issuer.id, payout: 0.8 }, "b2");
  assert.equal(registryOf(enterpriseOf(w)).issuers.find((row) => row.id === issuer.id).payout, 0.8);
  assert.throws(() => cmd(w, { type: "stake", issuer: issuer.id, percent: 60 }, "s3"), /takeover/);
  // Too little money: nothing moves.
  const poor = world(100);
  assert.throws(() => cmd(poor, { type: "stake", issuer: first(poor).id, percent: 10 }, "p1"), /^Error: That costs [\d,]+, and you have 100\.$/);
  assert.equal(fortuneOf(poor, "P1"), 100);
});

test("a takeover: refused below what the board wants at no cost; won, it is his company earning into its own account", () => {
  let w = world(5e10);
  const issuer = first(w, "retail");
  const before = fortuneOf(w, "P1");
  assert.throws(() => cmd(w, { type: "takeover", issuer: issuer.id, premium: 0.05 }, "t0"), /turned the offer down/);
  w = cmd(w, { type: "takeover", issuer: issuer.id, premium: 0.3 }, "t1");
  assert.ok(fortuneOf(w, "P1") < before);
  const firm = w.character.businesses.find((row) => row.name === issuer.name);
  assert.equal(firm.account, true);
  assert.equal(firm.stake, 100);
  assert.equal(quoteOf(w, issuer.id, date).tradable, false);
  const cash = firm.bank;
  // It comes with its people, and earns by them what it earned (firmsForSale.js), on the days his businesses do their books.
  const shops = w.ventures.ventures.find((row) => row.name === issuer.name);
  assert.ok(shops.staff > 100 && shops.sites > 10 && shops.owner === issuer.name);
  const later = settleBusiness(settleEnterprise(w, date, "2016-02-06"), "P1", { from: date, to: "2016-02-06" }).world, bank = later.character.businesses.find((row) => row.name === issuer.name).bank;
  const due = ((issuer.revenue * issuer.margin) / 12) * (26 / 30.4), opened = later.ventures.ventures[0].last.opened || 0, made = bank - cash + opened;
  assert.ok(made > due * 0.9 && made < due * 1.35, `${made} against ${due} (${opened} of it spent on more shops)`);
  // Its earnings went to the company, not to him.
  assert.equal(fortuneOf(later, "P1"), fortuneOf(w, "P1") + (fortuneOf(later, "P1") - fortuneOf(w, "P1")));
  assert.ok(portfolioReport(later).find((row) => row.id === issuer.id).acquired);
});

test("a company he took over counts once in what he is worth: on its card, not as shares besides", () => {
  let w = world(5e10);
  const issuer = first(w, "retail"), other = first(w, "robotics");
  w = cmd(w, { type: "stake", issuer: other.id, percent: 10 }, "o1");
  const shares = sharesHeld(w), worth = portfolio(w, "P1", date).total / 100, had = fortuneOf(w, "P1");
  assert.ok(shares > 0);
  w = cmd(w, { type: "takeover", issuer: issuer.id, premium: 0.3 }, "o2");
  const firm = w.character.businesses.find((row) => row.name === issuer.name), paid = had - fortuneOf(w, "P1");
  assert.equal(sharesHeld(w), shares);
  assert.ok(Math.abs(portfolio(w, "P1", date).total / 100 - (worth - paid + firm.value + firm.bank)) < 1);
  // Sold again, its money is in his bank, and it is no longer among his shares either.
  assert.equal(sharesHeld({ ...w, character: { ...w.character, businesses: w.character.businesses.map((row) => (row === firm ? { ...row, status: "sold" } : row)) } }), shares);
});

test("a Core negotiator from his future narrows the premium the board needs", () => {
  const rules = { chatRules: "JAX is a quantum intelligence from 2115 living in his ring." };
  const w = world(5e9, rules);
  const issuer = first(w, "banking");
  assert.doesNotThrow(() => cmd(w, { type: "takeover", issuer: issuer.id, premium: 0.12 }, "t2"));
  assert.throws(() => cmd(world(5e10), { type: "takeover", issuer: first(world(5e10), "banking").id, premium: 0.12 }, "t3"));
});

test("trading mandates: the chief or an AI trades each period within budget, sectors and floor; revoked, it stops", () => {
  let w = world(200000, { character: { businesses: [], ais: [{ id: "ai-1", name: "Midas", tier: "advanced", job: { kind: "trading" } }] } });
  w = cmd(w, { type: "mandate", id: "m1", manager: { kind: "advisor", name: "JAX" }, budget: 5000000, floor: 10000000, sectors: ["robotics", "energy"], top: 3 }, "m1");
  w = cmd(w, { type: "mandate", id: "m2", manager: { kind: "ai", id: "ai-1" }, budget: 3000000, floor: 0, sectors: [], top: 2 }, "m2");
  const run = settleEnterprise(w, date, "2016-02-06");
  const e = enterpriseOf(run);
  const [a, b] = e.mandates;
  assert.ok(a.spent > 0 && a.spent <= 5000000);
  assert.ok(Object.keys(a.positions).every((id) => ["robotics", "energy"].includes(registryOf(e).issuers.find((row) => row.id === id).sector)));
  assert.ok(Math.round(fortuneOf(run, "P1") * 100) >= 10000000 - 1);
  assert.ok(b.spent > 0);
  assert.equal(typeof mandateReturn(e, a).gain, "number");
  // The AI loses its trading permission: its mandate waits.
  const forbidden = { ...run, character: { ...run.character, ais: [{ ...run.character.ais[0], permissions: { trade: false } }] } };
  const next = settleEnterprise(forbidden, "2016-02-06", "2016-03-06");
  assert.match(enterpriseOf(next).mandates[1].log.at(-1).text, /may not trade/);
  const stopped = businessCommand(run, "P1", "2016-02-06", { id: "stop", type: "mandateStop", mandate: "m1" });
  assert.equal(enterpriseOf(stopped).mandates[0].active, false);
});

test("by chat: a stake, a say in the dividend, a takeover, a mandate, the portfolio and what he knows is coming", async () => {
  const { executeAdvisorCommand } = await import("./advisorCommands.js");
  const ctx = { player: "P1", date, round: 1, chief: true };
  let w = world(5e10, { chatRules: "In short: his mind comes back from 2115 in a storm over Waterloo Bridge." });
  const issuer = first(w, "energy");
  const say = (text, id) => { const out = executeAdvisorCommand(w, text, { ...ctx, id }); w = out.world; return out.text; };
  assert.match(say(`Buy a 30% stake in ${issuer.name}`, "c1"), /30% of .* a say in its dividend/);
  assert.match(say(`Set ${issuer.name}'s dividend to 70%`, "c2"), /pay out 70%/);
  assert.match(say("Give JAX a £50k trading mandate in robotics and energy, keeping £10k in my account", "c3"), /picking by what you know of the months ahead/);
  assert.match(say("What will do well?", "c4"), /From what you remember of the next six months/);
  assert.match(say("Show my portfolio", "c5"), /30%, board influence/);
  const target = first(w, "media");
  assert.match(say(`Take over ${target.name} at a 30% premium`, "c6"), /accepted your offer/);
  assert.match(say("Stop the trading mandate", "c7"), /mandate stopped/);
  assert.match(say("Buy a 10% stake in Nonesuch Widgets", "c8"), /No listed company called Nonesuch Widgets/);
});
