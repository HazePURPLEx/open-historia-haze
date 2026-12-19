/*! Open Historia — stress run of the Advisor's delegation, companies, investing and future knowledge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/stress/delegationStress.mjs [--issuers 500]
// Runs a Roboticist-like campaign for 1, 3, 6 and 12 months, two ways (one skip, and month by month), through the same
// settlement order as the time skip (commitments, company managers, ventures, research, the market), and checks the
// records for duplicates, wrong sums, idle automation and stagnation, and times each step. No model is called.
// Exits 1 when a check fails. Used by src/runtime/delegationStress.test.js on the shorter runs.
import { executeAdvisorCommand } from "../../src/runtime/advisorCommands.js";
import { settleCommitments, commitmentsOf } from "../../src/runtime/commitments.js";
import { companyWindows, settleCompanyPolicies } from "../../src/runtime/companyDesk.js";
import { normalizeVentures, payerOf, routinesOf, settleVentures, usualOf, venturesOwners } from "../../src/runtime/ventures.js";
import { companyAccountOf, fortuneOf, normalizeCharacter, withMoneyIn, withMoneyOut } from "../../src/runtime/character.js";
import { settleResearch, normalizeScience } from "../../src/runtime/science.js";
import { businessCommand, ensureMarket, enterpriseOf, mandateReturn, portfolioReport, settleEnterprise } from "../../src/runtime/enterprise.js";
import { addGameMonths } from "../../src/runtime/gameDates.js";
import { aisOf } from "../../src/runtime/ais.js";
import { registryOf, addIssuer, SECTORS } from "../../src/runtime/marketRegistry.js";

const P = "P1";
export const START = "2016-01-06";
const now = () => Number(process.hrtime.bigint()) / 1e6;

export const seedWorld = ({ issuers = 0 } = {}) => {
  let w = {
    countryStats: { [P]: { customStats: { fortune: 5e8, publicProfile: 30 } } },
    household: { mirrors: [{ name: "Sophie Sterling" }, { name: "Valeria Thorne" }, { name: "Seraphina Gaskell" }] },
    circle: { people: [{ name: "JAX", title: "Quantum intelligence" }] },
    chatRules: "In short: his mind comes back from 2115 in a storm. JAX is a quantum intelligence from 2115 living in his ring.",
    character: { looks: 10, powers: [{ name: "Absolute Mind", effects: "learning ×2" }], businesses: [], ais: [{ id: "ai-1", name: "Atlas", tier: "advanced", specialty: "research", job: { kind: "research" } }, { id: "ai-2", name: "Midas", tier: "advanced", job: { kind: "trading" } }] },
    ventures: { ventures: [], settings: { manager: "JAX" } },
    science: { settings: { moneyStat: "", fields: [{ name: "Craft", stat: "" }] }, tree: [
      { name: "Computing", field: "Craft", tier: 1 }, { name: "Robotics", field: "Craft", tier: 2, requires: ["Computing"] }, { name: "Exoskeletons", field: "Craft", tier: 3, requires: ["Robotics"] },
      { name: "Humanoids", field: "Craft", tier: 4, requires: ["Exoskeletons"] }, { name: "Nanofabrication", field: "Craft", tier: 5, requires: ["Humanoids"] }], discoveries: [{ name: "Computing", field: "Craft", tier: 1, date: "2012-01-01" }] },
  };
  const ctx = { player: P, date: START, round: 1, chief: true };
  const say = (text, id) => { const out = executeAdvisorCommand(w, text, { ...ctx, id }); w = out.world; return out.text; };
  say("JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me decisions that need me.", "o1");
  say("Establish a robotics company, recruit an excellent CEO and continue developing my advanced AI.", "o2");
  say("Set Northgate Robotics to delegate with £20k protected and a £100k ceiling", "o3");
  w = ensureMarket(w, P, START);
  if (issuers) {
    const e = structuredClone(enterpriseOf(w));
    for (let i = 0; i < issuers; i += 1) addIssuer(e, { name: `Stress Holdings ${i}`, sector: SECTORS[i % SECTORS.length].key, price: 5 + (i % 40), shares: 2e7 }, { date: START });
    w = { ...w, ventures: { ...w.ventures, enterprise: e } };
  }
  const r = registryOf(enterpriseOf(w));
  const energy = r.issuers.find((row) => row.sector === "energy" && !row.model);
  say(`Buy a 12% stake in ${energy.name}`, "o4");
  say("Give JAX a £2m trading mandate in robotics, semiconductors and pharma, keeping £100m in my account", "o5");
  say("Give Midas a £1m trading mandate", "o6");
  // A café under the company, to give its manager something to run.
  const cafe = { ...usualOf("cafe"), id: "v-cafe", name: "Bean There", kind: "cafe", stage: "growing", audience: 700, staff: 2, sites: 1, owner: "Northgate Robotics", started: "2015-06-01" };
  w = { ...w, ventures: { ...w.ventures, ventures: [...normalizeVentures(w.ventures).ventures, cafe] } };
  const firm = w.character.businesses.find((row) => row.name === "Northgate Robotics");
  w = { ...w, character: { ...w.character, businesses: w.character.businesses.map((row) => (row === firm ? { ...row, bank: 250000 } : row)) } };
  return w;
};

// One time skip, in the order gameplay.js settles them. { world, times }.
export const skip = (world, from, to) => {
  const times = {};
  const t = (key, fn) => { const s = now(); const out = fn(); times[key] = (times[key] || 0) + now() - s; return out; };
  let w = world;
  w = t("commitments", () => settleCommitments(w, from, to, { player: P }).world);
  const periods = companyWindows(w,P,from,to);
  for (const [from,to] of periods) {
    w = t("managers", () => settleCompanyPolicies(w, P, from, to).world);
    w = t("ventures", () => {
      const owners = venturesOwners(w, P);
      const sheet = normalizeCharacter(w.character);
      const funds = (venture) => { const payer = payerOf(venture, owners); return payer.company ? companyAccountOf(sheet, payer.company)?.bank ?? 0 : fortuneOf(w, P); };
      const settled = settleVentures(w.ventures, from, to, { plans: [], routines: routinesOf(w), owners, funds });
      let next = { ...w, ventures: settled.ventures };
      for (const entry of settled.payments) next = withMoneyIn(next, P, { amount: entry.amount, text: `${entry.name}`, date: to, company: entry.company || "" }).world;
      for (const entry of settled.costs) next = withMoneyOut(next, P, { amount: entry.amount, text: `${entry.name}: costs`, date: to, company: entry.company || "" }).world;
      return next;
    });
  }
  w = t("research", () => settleResearch(w, P, from, to).world);
  w = t("market", () => settleEnterprise(w, from, to));
  return { world: w, times };
};

export const run = (months, { monthly = true, issuers = 0 } = {}) => {
  let w = seedWorld({ issuers });
  const start = w;
  const end = addGameMonths(START, months);
  const times = {};
  const steps = monthly ? Array.from({ length: months }, (_, i) => [addGameMonths(START, i), addGameMonths(START, i + 1)]) : [[START, end]];
  const snapshots = [];
  for (const [from, to] of steps) {
    const out = skip(w, from, to);
    w = out.world;
    for (const [key, value] of Object.entries(out.times)) times[key] = (times[key] || 0) + value;
    snapshots.push(summary(w, to));
  }
  return { world: w, start, end, times, snapshots };
};

export const summary = (w, date) => {
  const e = enterpriseOf(w);
  const firm = w.character.businesses.find((row) => row.name === "Northgate Robotics");
  return {
    date, fortune: fortuneOf(w, P), firmBank: firm?.bank, firmStatus: firm?.status, ceo: firm?.directors?.find((d) => d.role === "CEO")?.name || "",
    aiTiers: aisOf(w.character).map((ai) => ai.tier).join(","), aiCount: aisOf(w.character).length,
    discoveries: normalizeScience(w.science).discoveries.map((d) => d.name), research: normalizeScience(w.science).research.map((r) => `${r.tech}:${r.progress}`),
    mandates: (e?.mandates || []).map((m) => ({ name: m.manager.name, spent: m.spent, proceeds: m.proceeds, ...mandateReturn(e, m), trades: m.tradeCount || 0 })),
    portfolio: portfolioReport(w).map((row) => ({ name: row.name, units: row.units, stake: row.stake, dividends: row.dividends })),
    cafe: normalizeVentures(w.ventures).ventures.find((v) => v.name === "Bean There"),
    commitments: commitmentsOf(w, P).map((c) => `${c.kind}:${c.domain || ""}:${c.status}`),
    ledgerDividends: (w.character.ledger || []).filter((row) => /dividend/i.test(row.text || "")).length,
  };
};

// The checks. [{ ok, check, detail }]
export const checks = (result) => {
  const out = [];
  const check = (ok, name, detail = "") => out.push({ ok: Boolean(ok), check: name, detail });
  const w = result.world;
  const e = enterpriseOf(w);
  const last = result.snapshots.at(-1);
  // Duplication.
  const keys = w.advisorOrders.settled || [];
  check(new Set(keys).size === keys.length, "each period settled once", `${keys.length} keys`);
  const ids = (w.character.businesses || []).map((row) => row.id);
  check(new Set(ids).size === ids.length, "no business twice");
  const dirs = (w.character.businesses.find((row) => row.name === "Northgate Robotics")?.directors || []).filter((d) => d.role === "CEO");
  check(dirs.length === 1, "one CEO", dirs.map((d) => d.name).join(","));
  check(aisOf(w.character).filter((ai) => /Advanced AI/.test(ai.name)).length <= 1, "AI developed once");
  for (const m of e.market) {
    const held = (e.mandates || []).reduce((sum, mandate) => sum + (mandate.positions[m.id] || 0), 0);
    if (held > m.units) check(false, "mandate positions within holdings", `${m.name}: ${held} > ${m.units}`);
    if (m.units < 0) check(false, "no negative holding", m.name);
  }
  // Sums. His own cash moves only through the market here: what he paid and got for shares and their dividends.
  const flow = (world) => (enterpriseOf(world)?.market || []).reduce((sum, m) => sum + m.realised - m.basis + m.dividends, 0) / 100;
  if (result.start) check(Math.abs((last.fortune - fortuneOf(result.start, P)) - (flow(w) - flow(result.start))) < 0.05, "his cash matches his trades and dividends to the penny", `${(last.fortune - fortuneOf(result.start, P)).toFixed(2)} vs ${(flow(w) - flow(result.start)).toFixed(2)}`);
  const paid = (w.character.ledger || []).filter((row) => /dividend/i.test(row.text || "")).map((row) => `${row.text}|${row.date}`);
  check(new Set(paid).size === paid.length, "each dividend paid once", `${paid.length} payments`);
  check(Number.isFinite(last.fortune) && last.fortune >= 0, "fortune is a number and not below nothing", String(last.fortune));
  for (const mandate of e.mandates || []) {
    const r = mandateReturn(e, mandate);
    check(Math.abs(r.gain - (r.value + mandate.proceeds - mandate.spent)) < 1, `${mandate.manager.name} mandate return adds up`);
    check(mandate.manager.name !== "JAX" || last.fortune >= 1e8 - 1, "JAX's mandate kept the £100m floor", String(last.fortune));
  }
  // Automation alive.
  const months = result.snapshots.length;
  for (const mandate of e.mandates || []) check(mandate.log.length > 0, `${mandate.manager.name} mandate traded`, `${mandate.log.length} entries`);
  check(last.ceo, "a CEO was recruited");
  check(last.firmStatus === "running", "the company is running", last.firmStatus);
  check(last.discoveries.length > 1, "research made discoveries", last.discoveries.join(", "));
  // Not stagnant: something still moving at the end where there is time for it.
  if (months >= 3) {
    const first = result.snapshots[0];
    check(last.mandates.some((m, i) => m.value !== first.mandates[i]?.value), "mandate holdings change over time");
    check(last.cafe?.audience !== first.cafe?.audience || last.cafe?.stage !== first.cafe?.stage, "the café changes", `${first.cafe?.audience} → ${last.cafe?.audience}`);
  }
  return out;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const issuers = Number(process.argv[process.argv.indexOf("--issuers") + 1]) || 0;
  let failed = 0;
  for (const months of [1, 3, 6, 12]) {
    for (const monthly of [true, false]) {
      const started = now();
      const result = run(months, { monthly, issuers });
      const ms = Math.round(now() - started);
      const results = checks(result);
      failed += results.filter((row) => !row.ok).length;
      console.log(`\n${months} month(s), ${monthly ? "monthly skips" : "one skip"}${issuers ? `, +${issuers} issuers` : ""}: ${ms} ms (${Object.entries(result.times).map(([k, v]) => `${k} ${Math.round(v)}`).join(", ")})`);
      for (const row of results.filter((one) => !one.ok)) console.log(`  FAIL ${row.check}: ${row.detail}`);
      const last = result.snapshots.at(-1);
      console.log(`  fortune £${Math.round(last.fortune).toLocaleString("en-GB")} · company £${Math.round(last.firmBank).toLocaleString("en-GB")} (${last.firmStatus}, CEO ${last.ceo || "none"}) · AIs ${last.aiTiers} · found ${last.discoveries.length - 1} · café ${last.cafe?.audience} (${last.cafe?.stage}, staff ${last.cafe?.staff})`);
      console.log(`  mandates ${last.mandates.map((m) => `${m.name} worth £${Math.round(m.value / 100).toLocaleString("en-GB")} gain £${Math.round(m.gain / 100).toLocaleString("en-GB")} (${m.trades} trades)`).join("; ")} · dividends paid ${last.ledgerDividends}`);
    }
  }
  process.exit(failed ? 1 : 0);
}
