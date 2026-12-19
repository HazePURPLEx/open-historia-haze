import { addGameMonths } from "./gameDates.js";
/*! Open Historia — starting any business, and running companies under a standing management policy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Roboticist sprint, 9C ("Companies and autonomous operations"):
//
//   startBusiness   one Start a business flow for every kind there is (each venture kind of ventures.js, and the
//                   robotics manufacturer of enterprise.js, unchanged): owned by him or by a company account (an existing
//                   one, or a new one he names), with the starting cash he chooses moved explicitly into that account,
//                   an operator (himself, the Advisor, one of his AIs) and a strategy. attachVenture puts an existing
//                   business under a company and keeps everything it is (id, audience, staff, sites, launch, history);
//                   no cash or past income moves with it.
//   policy          per company: conserve, grow or delegate; cash protected (reserve), the most a manager may commit in a
//                   period (ceiling), until when, and what it may do (hire, market, expand). The money a manager may use
//                   is the account less the reserve less what is already committed (signed commitments, unpaid bills
//                   and dues), and a project is judged on its whole cost. Revoking a policy ends future authority; what
//                   was signed stays.
//   managerPlan     what a manager does with the same situation: no manager, a cautious or an ambitious CEO (rated 1 to
//                   5), the Advisor or an AI (by tier). Deterministic, the same inputs always the same plan, so a CEO
//                   change is a real decision with measurable effects.
//   companySummary  the front page: cash, the last period's operating result and its change, the bottleneck, one
//                   recommendation with its reason.
// Decisions above a manager's authority wait for him; routine ones are taken and listed in one summary per period.
// Stored in world.advisorOrders.companyPolicies (undoable with the rest of an order). Pure, and runs in bare node.
import { VENTURE_KINDS, GROWING_STAGES, SITE_FULL, isPlace, normalizeVentures, payerOf, staffNeeded, usualOf, venturesOwners, withVenture, monthlyIncome, boostOf } from "./ventures.js";
import { USUAL_TIERS } from "./ventureTiers.js";
import { businessCommand, enterpriseOf } from "./enterprise.js";
import { fortuneOf, withMoneyIn, withMoneyOut } from "./character.js";
import { aisOf, withAi } from "./ais.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { futureKnowledgeOf } from "./foresight.js";
import { sectorOutlook } from "./marketRegistry.js";

export const STRATEGIES = Object.freeze(["conserve", "grow", "delegate"]);
// The quality a business he starts opens at, where he knows how its kind turned out (foresight.js).
export const HEAD_START_QUALITY = 80;
// A full place plans one more site for each SITE_PLAN_DAYS of a period, SITE_PLAN_MOST at most at once.
export const SITE_PLAN_DAYS = 90;
export const SITE_PLAN_MOST = 5;
export const MANAGER_STYLES = Object.freeze(["cautious", "balanced", "ambitious"]);
export const OPERATORS = Object.freeze(["you", "advisor", "ai"]);
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value).toLowerCase().replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const cents = (value) => Math.round(value * 100) / 100;
const pounds = (value) => "£" + Math.round(Number(value) || 0).toLocaleString("en-GB");
const fail = (text) => { throw new Error(text); };

// --- Starting a business -------------------------------------------------------------------------------------------
// Every kind he can start: the venture kinds and the robotics manufacturer. [{ key, label }]
export const startKinds = () => [...Object.entries(VENTURE_KINDS).map(([key, kind]) => ({ key, label: kind.label })), { key: "robotics", label: "Robotics manufacturer" }];

export const companyOf = (world, name) => list(world?.character?.businesses).find((business) => same(business?.name, name) && business.account && !["closed", "sold"].includes(business.status)) || null;

// { world, text }. Throws with the reason when nothing can be done; nothing is half done.
export const startBusiness = (world, player, date, options = {}) => {
  const kind = oneLine(options.kind, 30);
  const name = oneLine(options.name, 80);
  if (!name) fail("Name the business.");
  if (kind !== "robotics" && !VENTURE_KINDS[kind]) fail("Choose what kind of business it is.");
  const ownership = options.ownership === "company" ? "company" : "personal";
  const cash = Math.max(0, Math.round((Number(options.startingCash) || 0) * 100) / 100);
  if (!Number.isFinite(cash)) fail("Check the starting cash.");
  let next = world;
  const notes = [];
  // The robotics manufacturer is founded as it always was, from personal cash into its own company (enterprise.js).
  if (kind === "robotics") {
    if (!(cash > 0)) fail("A manufacturer needs starting capital.");
    next = businessCommand(next, player, date, { type: "found", id: oneLine(options.id, 70) || `start-${fold(name).replace(/ /g, "-")}`, name, capital: Math.round(cash * 100), tech: oneLine(options.tech, 100) });
    notes.push(`${name} founded as a robotics manufacturer with ${pounds(cash)} from your account.`);
    return { world: next, text: notes.join(" ") };
  }
  if (normalizeVentures(next.ventures).ventures.some((venture) => same(venture.name, name))) fail("You already have a business of that name.");
  let owner = "";
  if (ownership === "company") {
    const existing = companyOf(next, options.company);
    const newName = oneLine(options.newCompany || (!existing ? options.company : ""), 80);
    if (!existing && !newName) fail("Choose the company that owns it, or name a new one.");
    if (!existing && list(next.character?.businesses).some((business) => same(business?.name, newName))) fail("A business of that name exists without a company account.");
    if (!existing) {
      const business = { id: `biz-${fold(newName).replace(/ /g, "-").slice(0, 40)}`, name: newName, kind: "company", status: "running", account: true, bank: 0, stake: 100, since: date };
      next = { ...next, character: { ...(next.character || {}), businesses: [...list(next.character?.businesses), business] } };
      notes.push(`${newName} registered with its own account.`);
    }
    owner = existing?.name || newName;
    if (cash > 0) {
      const funds = fortuneOf(next, player);
      if (!Number.isFinite(funds) || funds < cash) fail(`Your account holds ${pounds(funds || 0)}: not enough for ${pounds(cash)}.`);
      const out = withMoneyOut(next, player, { amount: cash, text: `Starting cash for ${name}, into ${owner}`, date });
      if (cents(out.paid) !== cash) fail("The transfer did not go through. Nothing changed.");
      next = withMoneyIn(out.world, player, { amount: cash, company: owner, date, text: `Starting cash for ${name}` }).world;
      notes.push(`${pounds(cash)} moved from your account into ${owner}.`);
    }
  }
  const operator = OPERATORS.includes(options.operator) ? options.operator : "you";
  // What he knows of how such things turned out gives it a head start: it opens as good as the best of its time.
  const foresight = futureKnowledgeOf(next).known;
  // How its kind is usually paid and staffed, as the Ventures form fills in (ventures.js usualOf): without it a café
  // served customers for nothing (the delegation stress run, 2026-12-19).
  const usual = { ...usualOf(kind), ...(kind === "app" ? { tiers: USUAL_TIERS.map((tier) => ({ ...tier })) } : {}), ...(VENTURE_KINDS[kind]?.siteRent ? { sites: 1, siteRent: VENTURE_KINDS[kind].siteRent } : {}) };
  const ventures = withVenture(next.ventures, { name, kind, stage: "building", started: date, owner, ...usual, ...(foresight ? { quality: HEAD_START_QUALITY } : {}), ...(operator === "advisor" ? { auto: true } : {}) });
  const made = ventures.ventures.find((venture) => same(venture.name, name));
  if (!made) fail("No room for another business. Nothing changed.");
  next = { ...next, ventures };
  if (operator === "ai") {
    const ai = aisOf(next.character).find((row) => row.id === options.ai);
    if (!ai) fail("Choose which of your AIs runs it.");
    next = { ...next, character: withAi(next.character, ai.id, { job: { kind: "venture", venture: name } }) };
    notes.push(`${ai.name} runs it.`);
  }
  if (ownership === "company" && STRATEGIES.includes(options.strategy)) next = withPolicy(next, player, owner, { mode: options.strategy });
  notes.unshift(`${name} (${VENTURE_KINDS[kind].label.toLowerCase()}) started${owner ? ` under ${owner}` : " in your own name"}${operator === "advisor" ? ", run for you" : ""}${foresight ? ", with a head start from what you know of the years ahead" : ""}.`);
  return { world: next, text: notes.join(" ") };
};

// An existing business moved under a company: the same record, owned by it. Nothing of his cash or its past income moves.
export const attachVenture = (world, ventureId, company) => {
  const firm = companyOf(world, company);
  if (!firm) fail("Choose one of your companies with an account.");
  const record = normalizeVentures(world.ventures);
  const venture = record.ventures.find((row) => row.id === ventureId);
  if (!venture) fail("That business is gone.");
  return { world: { ...world, ventures: withVenture(record, { ...venture, owner: firm.name }) }, text: `${venture.name} now belongs to ${firm.name}. Its customers, staff, places and history are unchanged.` };
};

// --- The policy ------------------------------------------------------------------------------------------------------
const DEFAULT_POLICY = Object.freeze({ mode: "conserve", reserve: 0, ceiling: 0, until: "", scope: { hire: true, market: true, expand: false }, manager: { kind: "none", name: "", style: "balanced", rating: 3 }, committed: [], decisions: [], done: [] });
export const policiesOf = (world, player) => list(world?.advisorOrders?.companyPolicies).filter((row) => row?.player === player);
export const policyOf = (world, player, company) => {
  const row = policiesOf(world, player).find((one) => same(one.company, company));
  return row ? { ...DEFAULT_POLICY, ...row, scope: { ...DEFAULT_POLICY.scope, ...(row.scope || {}) }, manager: { ...DEFAULT_POLICY.manager, ...(row.manager || {}) } } : { ...DEFAULT_POLICY, player, company };
};
export const withPolicy = (world, player, company, change) => {
  const now = policyOf(world, player, company);
  const made = { ...now, ...change, scope: { ...now.scope, ...(change.scope || {}) }, manager: { ...now.manager, ...(change.manager || {}) }, player, company: companyOf(world, company)?.name || company };
  if (!STRATEGIES.includes(made.mode)) made.mode = "conserve";
  made.reserve = Math.max(0, Number(made.reserve) || 0);
  made.ceiling = Math.max(0, Number(made.ceiling) || 0);
  const others = list(world.advisorOrders?.companyPolicies).filter((row) => !(row?.player === player && same(row.company, made.company)));
  return { ...world, advisorOrders: { ...(world.advisorOrders || {}), companyPolicies: [...others, made] } };
};
// Revoking: no more authority from today; signed commitments and what was done stay.
export const withPolicyRevoked = (world, player, company) => withPolicy(world, player, company, { mode: "conserve", ceiling: 0, scope: { hire: false, market: false, expand: false } });

// What the company owes already: signed commitments on its policy, unpaid bills of a manufacturer, what its ventures owe.
export const committedOf = (world, player, company) => {
  const policy = policyOf(world, player, company);
  const signed = list(policy.committed).reduce((sum, row) => sum + (Number(row?.sum) || 0), 0);
  const firm = companyOf(world, company);
  const plant = enterpriseOf(world)?.firms?.find((row) => row.id === firm?.id);
  const bills = plant ? list(plant.bills).reduce((sum, bill) => sum + (Number(bill?.sum) || 0), 0) / 100 : 0;
  const owners = venturesOwners(world, player);
  const owed = normalizeVentures(world.ventures).ventures.filter((venture) => same(payerOf(venture, owners).company, company)).reduce((sum, venture) => sum + (Number(venture.owed) || 0), 0);
  return cents(signed + bills + owed);
};
// What a manager may spend now: the account less what is protected and what is committed (never below nothing).
export const availableOf = (world, player, company) => {
  const firm = companyOf(world, company);
  const policy = policyOf(world, player, company);
  return cents((Number(firm?.bank) || 0) - policy.reserve - committedOf(world, player, company));
};

// A project (an expansion, a new line, a hire beyond the routine) judged on its whole cost:
//   waits      it does not fit in what may be spent: nothing is charged, and it waits until it does;
//   approval   it fits, but is beyond the manager's authority: a decision for him;
//   done       it fits and is within authority (or he authorised it): charged to the company once, by its id.
// { world, status, text }.
export const proposeProject = (world, player, company, project, { date = "" } = {}) => {
  const firm = companyOf(world, company);
  if (!firm) fail("Choose one of your companies with an account.");
  const id = oneLine(project.id, 80);
  const cost = Math.max(0, Number(project.cost) || 0);
  if (!id || !(cost > 0)) fail("A project needs an id and its whole cost.");
  let policy = policyOf(world, player, company);
  if (list(policy.done).includes(id)) return { world, status: "done", text: `${project.what || id} was already paid.` };
  const available = availableOf(world, player, company);
  const decision = (status, text) => {
    const decisions = [...list(policy.decisions).filter((row) => row.id !== id), { id, what: oneLine(project.what, 120) || id, cost, date, status, text }];
    return { world: withPolicy(world, player, company, { decisions }), status, text };
  };
  if (cost > available) return decision("waits", `${project.what || "The project"} (${pounds(cost)}) waits: ${firm.name} can use ${pounds(Math.max(0, available))} now, after ${pounds(policy.reserve)} protected and ${pounds(committedOf(world, player, company))} committed.`);
  const inAuthority = policy.mode === "delegate" && policy.scope.expand && cost <= policy.ceiling && (!policy.until || !isGameDate(date) || diffGameDays(date, policy.until) >= 0);
  const authorised = list(policy.authorised).includes(id);
  if (!inAuthority && !authorised) return decision("approval", `${project.what || "The project"} (${pounds(cost)}) fits what ${firm.name} can spend, but needs your approval.`);
  // Charged once: to the company's account, never his. (A new site is paid by the business itself when it opens:
  // `charge: false`, or it was paid twice.)
  const businesses = project.charge === false ? list(world.character.businesses) : list(world.character.businesses).map((row) => (row.id === firm.id ? { ...row, bank: cents((Number(row.bank) || 0) - cost) } : row));
  let next = { ...world, character: { ...world.character, businesses } };
  policy = policyOf(next, player, company);
  next = withPolicy(next, player, company, { done: [...list(policy.done), id], decisions: [...list(policy.decisions).filter((row) => row.id !== id), { id, what: oneLine(project.what, 120) || id, cost, date, status: "done", text: project.charge === false ? `Approved; ${pounds(cost)} is paid when it opens.` : `Paid ${pounds(cost)} from ${firm.name}.` }] });
  if (project.apply) next = project.apply(next);
  return { world: next, status: "done", text: `${project.what || "The project"} goes ahead: ${pounds(cost)} paid from ${firm.name}${authorised ? " on your approval" : " under its standing policy"}.` };
};
// He approves a waiting decision: it goes ahead if the money is there, or keeps waiting for it.
export const authoriseProject = (world, player, company, id, { date = "", apply = null } = {}) => {
  const policy = policyOf(world, player, company);
  const waiting = list(policy.decisions).find((row) => row.id === id);
  if (!waiting) fail("That decision is no longer waiting.");
  const approved = withPolicy(world, player, company, { authorised: [...list(policy.authorised), id] });
  return proposeProject(approved, player, company, { id, what: waiting.what, cost: waiting.cost, apply }, { date });
};

// --- Managers --------------------------------------------------------------------------------------------------------
// The same situation in, the same plan out. `state`: { customers, capacity, staff, wage (a year each), margin (a month
// per customer), cash, reserve, committed, marketingCost (a month at standard) }. `shock`: demand multiplier.
// `manager`: { kind: "none" | "ceo" | "advisor" | "ai", style, rating (1-5 for a person; an AI's or the Advisor's by tier) }.
// Returns { staff, marketing, spend, demand, result, cash, notes } for a month after the shock.
const MARKETING = Object.freeze({ none: 0, light: 0.5, standard: 1, heavy: 2 });
export const managerPlan = (state, manager = {}, shock = 1) => {
  const kind = manager.kind || "none";
  const rating = Math.max(1, Math.min(10, Number(manager.rating) || 3));
  const style = MANAGER_STYLES.includes(manager.style) ? manager.style : kind === "advisor" || kind === "ai" ? "balanced" : "balanced";
  const demand0 = Math.max(0, state.customers * shock);
  const lost = Math.max(0, state.customers - demand0);
  const skill = rating / 5;
  let staff = state.staff;
  let marketing = "standard";
  let recapture = 0;
  const notes = [];
  if (kind === "none") {
    // Nobody acts: staff and marketing stay as they were.
    notes.push("No manager: nothing changed.");
  } else if (style === "cautious") {
    marketing = "light";
    staff = Math.ceil(state.staff * Math.max(0.5, Math.min(1, demand0 / Math.max(1, state.customers))));
    recapture = lost * 0.15 * skill;
    notes.push("Cut costs to the new demand and kept cash.");
  } else if (style === "ambitious") {
    marketing = "heavy";
    recapture = lost * 0.6 * skill;
    notes.push("Kept every hire and spent on marketing to win the customers back.");
  } else {
    marketing = shock < 1 ? "standard" : "light";
    staff = Math.ceil(state.staff * Math.max(0.75, Math.min(1, demand0 / Math.max(1, state.customers))));
    recapture = lost * 0.35 * skill;
    notes.push("Trimmed staff a little and held marketing.");
  }
  // A manager who knows what is coming (his foresight, shared with whoever runs it for him) saw the drop early.
  if (manager.foresight && kind !== "none") { recapture = Math.max(recapture, lost * 0.75); if (style === "cautious") staff = Math.max(staff, Math.ceil(state.staff * 0.9)); notes.push("Saw it coming and moved first."); }
  const demand = Math.min(state.capacity || Infinity, Math.round(demand0 + recapture));
  const wages = (staff * state.wage) / 12;
  const spend = cents(wages + MARKETING[marketing] * state.marketingCost);
  const result = cents(demand * state.margin - spend);
  // Never into money that is protected or committed: what it cannot afford of the plan it does not do.
  const free = state.cash - state.reserve - state.committed;
  const cash = cents(state.cash + result);
  return { staff, marketing, spend, demand, result, cash, withinReserve: cash - state.reserve - state.committed >= 0 || free < 0, notes };
};
// A company's manager: its policy's, else its CEO (with the style he was recruited for), else an AI running it, else
// the Advisor where it runs the company's ventures, else nobody.
export const managerOf = (world, player, company) => {
  const policy = policyOf(world, player, company);
  if (policy.manager.kind !== "none") return policy.manager;
  const firm = companyOf(world, company);
  const ceo = list(firm?.directors).find((director) => /^(ceo|chief executive)/i.test(String(director?.role || "")) && director.name !== "him");
  if (ceo) return { kind: "ceo", name: ceo.name, style: MANAGER_STYLES.includes(ceo.style) ? ceo.style : "balanced", rating: Number(ceo.rating) || 3 };
  return { kind: "none", name: "", style: "balanced", rating: 3 };
};

// --- A time skip -------------------------------------------------------------------------------------------------------
// Each company under a delegate or grow policy: its manager sets staff and marketing for each of its businesses as its
// plan says, within what may be spent; a full place proposes another site (waits, needs approval or goes ahead by the
// policy). One summary a period. Once per period (settled keys). { world, notes }.
export const settleCompanyPolicies = (world, player, from, to) => {
  const key = `${player}|${from}|${to}`;
  if (!isGameDate(from) || !isGameDate(to) || list(world.advisorOrders?.companySettled).includes(key)) return { world, notes: [] };
  let next = world;
  const notes = [];
  for (const policy of policiesOf(world, player)) {
    if (policy.mode === "conserve" && policy.manager?.kind === "none") continue;
    const firm = companyOf(next, policy.company);
    if (!firm) continue;
    const manager = { ...managerOf(next, player, policy.company), foresight: futureKnowledgeOf(next).known };
    if (manager.kind === "none") continue;
    const owners = venturesOwners(next, player);
    const lines = [];
    for (const venture of normalizeVentures(next.ventures).ventures.filter((row) => same(payerOf(row, owners).company, firm.name) && GROWING_STAGES.includes(row.stage))) {
      const need = staffNeeded(venture, boostOf(venture, owners));
      const plan = managerPlan({ customers: venture.audience, capacity: 0, staff: Number(venture.staff) || 0, wage: venture.wage, margin: monthlyIncome(venture) / Math.max(1, venture.audience), cash: firm.bank, reserve: policy.reserve, committed: committedOf(next, player, firm.name), marketingCost: 500 }, manager, 1);
      const changes = {};
      if (policy.scope?.hire !== false && policy.mode !== "conserve" && need > (Number(venture.staff) || 0)) {
        const monthly = ((need - (Number(venture.staff) || 0)) * venture.wage) / 12;
        if (monthly <= availableOf(next, player, firm.name)) { changes.staff = need; lines.push(`${venture.name}: hired to ${need} staff`); }
        else lines.push(`${venture.name}: short of staff, waiting for cash`);
      }
      if (policy.scope?.market !== false && policy.mode !== "conserve" && venture.marketing !== plan.marketing) { changes.marketing = plan.marketing; lines.push(`${venture.name}: marketing ${plan.marketing}`); }
      if (Object.keys(changes).length) next = { ...next, ventures: withVenture(next.ventures, { ...venture, ...changes }) };
      // A full place: another site proposed, on its whole cost.
      // A long period plans for the growth it will see: a site more for each SITE_PLAN_DAYS of it (the delegation stress
      // run: a year in one skip filled its sites in the first months and then stood still).
      if (isPlace(venture) && policy.scope?.expand && venture.audience >= SITE_FULL * (venture.sites || 1) * VENTURE_KINDS[venture.kind].holds && !venture.opening) {
        const cost = VENTURE_KINDS[venture.kind].siteCost;
        const wanted = Math.min(SITE_PLAN_MOST, 1 + Math.floor(Math.max(0, diffGameDays(from, to)) / SITE_PLAN_DAYS));
        let opening = 0;
        for (let k = 1; k <= wanted; k += 1) {
          // Each site is its own project, within the ceiling; together they must fit what may be spent.
          if (k > 1 && cost * k > availableOf(next, player, firm.name)) break;
          const result = proposeProject(next, player, firm.name, { id: `${venture.id}-site-${(venture.sites || 1) + k}`, what: `Another site for ${venture.name}`, cost, charge: false }, { date: to });
          next = result.world;
          if (result.status !== "done") { lines.push(result.text); break; }
          opening = k;
        }
        if (opening) {
          next = { ...next, ventures: withVenture(next.ventures, { ...normalizeVentures(next.ventures).ventures.find((row) => row.id === venture.id), opening }) };
          lines.push(`${venture.name}: ${opening} more site${opening > 1 ? "s" : ""} to open`);
        }
      }
    }
    if (lines.length) {
      const summary = `${firm.name} (${manager.name || manager.kind}${manager.style ? `, ${manager.style}` : ""}): ${lines.join("; ")}.`;
      next = withPolicy(next, player, firm.name, { summary: { from, to, text: summary } });
      notes.push(summary);
    }
  }
  next = { ...next, advisorOrders: { ...(next.advisorOrders || {}), companySettled: [...list(next.advisorOrders?.companySettled), key].slice(-40) } };
  return { world: next, notes };
};

// --- The front page ----------------------------------------------------------------------------------------------------
// { cash, result, change, bottleneck, recommendation, reason, available, decisions }.
export const companySummary = (world, player, company) => {
  const firm = companyOf(world, company);
  if (!firm) return null;
  const owners = venturesOwners(world, player);
  const ventures = normalizeVentures(world.ventures).ventures.filter((venture) => same(payerOf(venture, owners).company, firm.name) && venture.stage !== "closed");
  // The last period's operating result, and the one before, from each business's own history of what it earned.
  const result = cents(ventures.reduce((sum, venture) => sum + (venture.last ? (venture.last.revenue || 0) - (venture.last.spent || 0) : Number(list(venture.history).at(-1)?.earned) || 0), 0));
  const before = cents(ventures.reduce((sum, venture) => sum + (Number(list(venture.history).at(-2)?.earned) || 0), 0));
  const available = availableOf(world, player, firm.name);
  const committed = committedOf(world, player, firm.name);
  const policy = policyOf(world, player, firm.name);
  const short = ventures.find((venture) => staffNeeded(venture, boostOf(venture, owners)) > (Number(venture.staff) || 0));
  const full = ventures.find((venture) => isPlace(venture) && venture.audience >= SITE_FULL * (venture.sites || 1) * VENTURE_KINDS[venture.kind].holds);
  const idle = ventures.find((venture) => GROWING_STAGES.includes(venture.stage) && venture.momentum === "falling");
  let bottleneck = "none";
  let recommendation = "Carry on as you are.";
  let reason = "Nothing is holding it back.";
  if ((Number(firm.bank) || 0) < committed) {
    bottleneck = "insolvency";
    recommendation = `Fund it with ${pounds(committed - (Number(firm.bank) || 0))} or let commitments lapse.`;
    reason = `It owes ${pounds(committed)} and holds ${pounds(firm.bank)}. Nothing is paid from your own account unless you say so.`;
  } else if (available < 0 || (result > 0 && available < result)) {
    bottleneck = "cash";
    recommendation = "Keep the strategy on conserve until cash builds, or fund it.";
    reason = result > 0 ? `It is profitable (${pounds(result)} last period) but only ${pounds(Math.max(0, available))} is free after what is protected and committed.` : `Only ${pounds(Math.max(0, available))} is free after what is protected and committed.`;
  } else if (short) {
    bottleneck = "staff";
    recommendation = `Hire for ${short.name}.`;
    reason = `It needs ${staffNeeded(short, boostOf(short, owners))} staff and has ${Number(short.staff) || 0}: growth and quality suffer without them.`;
  } else if (full) {
    bottleneck = "capacity";
    recommendation = `Open another site for ${full.name} (${pounds(VENTURE_KINDS[full.kind].siteCost)}).`;
    reason = "Its sites are full: it can only grow by opening another.";
  } else if (idle) {
    bottleneck = "demand";
    recommendation = `Market ${idle.name} or plan a release.`;
    reason = "Demand is falling while it has room to serve more.";
  }
  // What he knows of the coming months, where the campaign keeps a market (marketRegistry.js sectorOutlook).
  const future = futureKnowledgeOf(world).known ? sectorOutlook(enterpriseOf(world), world?.ventures?.enterprise?.date || "", 180)[0] : null;
  if (future && bottleneck === "none") { recommendation = `Grow into ${future.label.toLowerCase()}.`; reason = `You know its demand rises about ${future.change}% over the next six months.`; }
  return { company: firm.name, foresight: future, cash: cents(Number(firm.bank) || 0), result, change: cents(result - before), available, committed, reserve: policy.reserve, bottleneck, recommendation, reason, decisions: list(policy.decisions).filter((row) => ["waits", "approval"].includes(row.status)), summary: policy.summary || null, manager: managerOf(world, player, firm.name), policy };
};

// Reconsider staffing and expansion after each month's cash flows, up to five
// years of monthly reviews. Always finish at the actual stop, even mid-month.
export function companyWindows(world, player, from, to) {
  const windows = [];
  let cursor = from;
  if (policiesOf(world,player).length && diffGameDays(from,to) > 28) {
    for (let i = 1; i < 60; i++) {
      const end = addGameMonths(from,i);
      if (!end || diffGameDays(end,to) <= 0 || diffGameDays(cursor,end) <= 0) break;
      windows.push([cursor,end]);
      cursor = end;
    }
  }
  windows.push([cursor,to]);
  return windows;
}
