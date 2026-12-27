import { companyPeriod } from "./companyPeriod.js";
import { pendingSiteCost, planCompany, siteBudget, withinTerm } from "./companyManagement.js";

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
import { VENTURE_KINDS, GROWING_STAGES, SITE_FULL, companyMonthly, routinesOf, settleVentures, withLaunch, directorRoleOf, isClientWork, isPlace, reachOf, normalizeVentures, payerOf, staffNeeded, marketingOf, usualOf, venturesOwners, withVenture, monthlyIncome, boostOf, roomIn } from "./ventures.js";
import { USUAL_TIERS } from "./ventureTiers.js";
import { businessCommand, enterpriseOf } from "./enterprise.js";
import { businessOwner, fortuneOf, normalizeCharacter, ownFunds, withMoneyIn, withMoneyOut } from "./character.js";
import { aisOf, withAi } from "./ais.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { futureKnowledgeOf } from "./foresight.js";
import { sectorOutlook } from "./marketRegistry.js";
import { firmSays } from "./firmSays.js";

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

// Who starts it: `options.by`, "him" or one of his identities, else whoever he is out as (character.js businessOwner). { name: "" for himself, holds }
const starterOf = (world, player, by) => {
  const name = businessOwner(world?.character, by), identity = name ? normalizeCharacter(world?.character).identities.find((one) => same(one.name, name)) : null;
  return identity ? { name: identity.name, holds: identity.fortune || 0 } : { name: "", holds: fortuneOf(world, player) };
};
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
  const starter = starterOf(next, player, options.by), whose = starter.name ? `${starter.name}'s` : "your";
  let owner = starter.name;
  if (ownership === "company") {
    const existing = companyOf(next, options.company);
    const newName = oneLine(options.newCompany || (!existing ? options.company : ""), 80);
    if (!existing && !newName) fail("Choose the company that owns it, or name a new one.");
    if (!existing && list(next.character?.businesses).some((business) => same(business?.name, newName))) fail("A business of that name exists without a company account.");
    if (!existing) {
      const business = { id: `biz-${fold(newName).replace(/ /g, "-").slice(0, 40)}`, name: newName, kind: "company", status: "running", account: true, bank: 0, stake: 100, since: date, ...(starter.name ? { heldBy: starter.name } : {}) };
      next = { ...next, character: { ...(next.character || {}), businesses: [...list(next.character?.businesses), business] } };
      notes.push(`${newName} registered with its own account.`);
    }
    owner = existing?.name || newName;
    if (cash > 0) {
      const funds = starter.holds;
      if (!Number.isFinite(funds) || funds < cash) fail(`${starter.name ? `${starter.name}'s` : "Your"} account holds ${pounds(funds || 0)}: not enough for ${pounds(cash)}.`);
      const out = withMoneyOut(next, player, { amount: cash, text: `Starting cash for ${name}, into ${owner}`, date, from: starter.name });
      if (cents(out.paid) !== cash) fail("The transfer did not go through. Nothing changed.");
      next = withMoneyIn(out.world, player, { amount: cash, company: owner, date, text: `Starting cash for ${name}` }).world;
      notes.push(`${pounds(cash)} moved from ${whose} account into ${owner}.`);
    }
  }
  const operator = OPERATORS.includes(options.operator) ? options.operator : "you";
  // What he knows of how such things turned out gives it a head start: it opens as good as the best of its time.
  const foresight = futureKnowledgeOf(next).known;
  // How its kind is usually paid and staffed, as the Ventures form fills in (ventures.js usualOf): without it a café
  // served customers for nothing (the delegation stress run, 2026-12-19).
  const usual = { ...usualOf(kind), ...(kind === "app" ? { tiers: USUAL_TIERS.map((tier) => ({ ...tier })) } : {}), ...(VENTURE_KINDS[kind]?.siteRent ? { sites: 1, siteRent: VENTURE_KINDS[kind].siteRent } : {}),
    // (One of no kind of its own sells to its customers order by order: a small order to begin with, which he changes on its card. With no
    // price it had customers for years and never took a penny.)
    ...(kind === "business" ? { orders: 1, price: 10, unitCost: 6 } : {}) };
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
  // (Run for him, and told to grow: whoever runs it brings him each new place to say yes to. It asked for none, and stayed one café.)
  if (ownership === "company" && STRATEGIES.includes(options.strategy)) next = withPolicy(next, player, owner, { mode: options.strategy, ...(operator === "advisor" && options.strategy !== "conserve" ? { manager: { kind: "advisor", name: normalizeVentures(next.ventures).settings.manager || "Your chief", style: "balanced", rating: 5 }, scope: { expand: true } } : {}) });
  notes.unshift(`${name} (${VENTURE_KINDS[kind].label.toLowerCase()}) started${ownership !== "company" && starter.name ? ` in ${starter.name}'s name` : owner ? ` under ${owner}` : " in your own name"}${operator === "advisor" ? ", run for you" : ""}${foresight ? ", with a head start from what you know of the years ahead" : ""}.${operator === "you" ? " It isn't open yet: press Launch now on its page when you want it to be." : ""}`);
  return { world: next, text: notes.join(" ") };
};

// What one takes to get going, before he starts it: the very business this form would start, opened the same day and run for a year on a copy,
// with money never short. { out: the most he is out of pocket, pays: months till it pays its way (null: not in the year), makes: a month at
// the end of the year, held: what pays for it now, or null } — null where the form isn't filled in, or it is the robotics manufacturer.
// (£5,000 opened a restaurant that needed £70,000, and nothing said so.)
const TRIAL = "\u2063trial", MONTHS = 12, WEEK = 7.6; // (the books are done four times a month: businessDays.js)
export const whatItTakes = (world, player, date, options = {}) => {
  const kind = oneLine(options.kind, 30);
  if (!VENTURE_KINDS[kind] || kind === "other" || !isGameDate(date)) return null;
  let made;
  try { made = startBusiness({ ...world, ventures: { settings: world?.ventures?.settings, ventures: [] }, character: { ...(world?.character || {}), ais: options.operator === "ai" ? world?.character?.ais : [] } }, player, date, { kind, name: TRIAL, operator: options.operator, ai: options.ai, by: "him" }).world; } catch { return null; }
  let record = withLaunch(made.ventures, made.ventures.ventures[0].id, "now", { date });
  // (Its launch always the same one, so the form says the same each time it is looked at.)
  record = { ...record, ventures: record.ventures.map((venture) => ({ ...venture, id: "trial", releases: venture.releases.map((release) => ({ ...release, id: "trial" })) })) };
  // (With all that helps a business of his: the good times where he lives, his people, what he has discovered.)
  const owners = venturesOwners(made, player), routines = routinesOf(made), site = VENTURE_KINDS[kind].siteCost || 0, results = [];
  for (let step = 0, from = date; step < MONTHS * 4; step += 1) {
    const to = addGameDays(date, Math.round((step + 1) * WEEK)), done = settleVentures(record, from, to, { owners, routines, funds: () => (site ? site * 1.9 : 100000) }); // (enough for its people, not for a second place)
    results.push(done.payments.reduce((sum, one) => sum + one.amount, 0) - done.costs.reduce((sum, one) => sum + one.amount, 0));
    record = done.ventures;
    from = to;
  }
  let sum = 0, out = 0, at = -1;
  results.forEach((result, step) => { sum += result; if (sum < out) { out = sum; at = step; } });
  const company = options.ownership === "company", held = company ? (companyOf(world, options.company) ? Number(companyOf(world, options.company).bank) || 0 : 0) + (Number(options.startingCash) || 0) : starterOf(world, player, options.by).name ? starterOf(world, player, options.by).holds : ownFunds(world, player);
  const last = results.slice(-4).reduce((all, result) => all + result, 0);
  return { out: cents(-out), pays: last > 0 && at < results.length - 1 ? (at + 1) / 4 : null, makes: cents(last), held: Number.isFinite(held) && held !== null ? held : null };
};

// The kind the form opens on: the café, or where he can't pay for that the first in the list he can, or the cheapest where he can pay for none.
const OPENS_ON = "cafe";
export const startsOn = (world, player, date) => {
  let least = null;
  for (const kind of [OPENS_ON, ...startKinds().map(({ key }) => key)]) {
    const takes = whatItTakes(world, player, date, { kind });
    if (takes && !(takes.held !== null && takes.held < takes.out)) return kind;
    if (takes && !(least?.out <= takes.out)) least = { kind, out: takes.out };
  }
  return least?.kind || OPENS_ON;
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
  if (Object.hasOwn(change, "ceiling")) made.limitRoutine = true;
  made.reserve = cents(Math.max(0, Number(made.reserve) || 0));
  made.ceiling = cents(Math.max(0, Number(made.ceiling) || 0));
  const others = list(world.advisorOrders?.companyPolicies).filter((row) => !(row?.player === player && same(row.company, made.company)));
  return { ...world, advisorOrders: { ...(world.advisorOrders || {}), companyPolicies: [...others, made] } };
};
// Called only after a player has set a value through the ordinary venture
// controls. Pin the saved value for one review, never a suggestion from a skip.
export const keepCompanyDecision = (world, player, company, ventureId, field) => {
  const v = normalizeVentures(world.ventures).ventures.find(row => row.id === ventureId);
  if (!v || !same(payerOf(v, venturesOwners(world, player)).company, company) ||
      !["staff", "marketing"].includes(field)) fail("Choose a current business and decision.");
  const policy = policyOf(world, player, company);
  const value = field === "staff" ? Number(v.staff) || 0 : marketingOf(v);
  const instructions = { ...policy.instructions, [v.id]: { ...policy.instructions?.[v.id], [field]: value } };
  return withPolicy(world, player, company, { instructions });
};
// Only pin actual player edits in an existing managed company. Background filings never call this.
export const keepEditedCompanyDecisions = (before, after, player) => {
  const policies = policiesOf(after, player);
  if (!policies.length) return after;
  const owners = venturesOwners(after, player);
  const previous = new Map(normalizeVentures(before.ventures).ventures.map(v => [v.id, v]));
  let next = after;
  for (const v of normalizeVentures(after.ventures).ventures) {
    const old = previous.get(v.id);
    const company = payerOf(v, owners).company;
    if (!old || !policies.some(policy => same(policy.company, company))) continue;
    for (const field of ["staff", "marketing"]) {
      if (v[field] !== old[field] && v[field] != null && v[field] !== "") {
        next = keepCompanyDecision(next, player, company, v.id, field);
      }
    }
  }
  return next;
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
  const owed = normalizeVentures(world.ventures).ventures.filter((venture) => same(payerOf(venture, owners).company, company)).reduce((sum, venture) => sum + (Number(venture.owed) || 0) + pendingSiteCost(venture), 0);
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
// Older saves retained the generated project ID but omitted the site
// fields. Restore those terms only for an exact venture and opening cost.
function projectTerms(world, player, company, row) {
  if (!row || row.routine || row.charge !== undefined || row.ventureId) return row;
  const match = /^(.*)-site-([1-9]\d*)$/.exec(row.id);
  if (!match) return row;
  const v = normalizeVentures(world.ventures).ventures.find(v => v.id === match[1]);
  if (!v || !isPlace(v) || !same(payerOf(v, venturesOwners(world, player)).company, company) ||
      row.cost !== VENTURE_KINDS[v.kind].siteCost) return { ...row, invalidSite: true };
  return { ...row, charge: false, ventureId: v.id, site: Number(match[2]) };
}

export const proposeProject = (world, player, company, project, { date = "", remaining = Infinity, limit = Infinity, manager } = {}) => {
  const firm = companyOf(world, company);
  if (!firm) fail("Choose one of your companies with an account.");
  const id = oneLine(project.id, 120);
  const cost = cents(Number(project.cost));
  if (!id || !Number.isFinite(cost) || !(cost > 0)) fail("A project needs an id and its whole cost.");
  const policy = policyOf(world, player, company);
  const what = oneLine(project.what, 120) || id;
  if (list(policy.done).includes(id)) return { world, status: "done", text: `${what} was already approved.` };
  const existing = projectTerms(world, player, company, list(policy.decisions).find(row => row.id === id));
  if (existing?.invalidSite) fail("The site plan changed. Review the business before approving.");
  const approved = list(policy.authorised).includes(id) && existing?.cost === cost && existing.what === what;
  if (existing && (existing.cost !== cost || existing.what !== what || existing.charge !== project.charge ||
      existing.ventureId !== project.ventureId || existing.site !== project.site)) {
    fail("The project terms changed. Use a new decision for the revised terms.");
  }
  const available = Math.min(remaining, availableOf(world, player, company));
  const reserved = project.charge === false;
  const by = approved ? "player" : manager?.kind === "ceo" ? "ceo" : manager?.kind === "advisor" ? "jax" : "policy";
  const detail = { id, what, cost, date, by, who: approved ? "You" : manager?.name || "Policy",
    ...(reserved ? { charge: false, ventureId: project.ventureId, site: project.site } : {}) };
  const save = (state, status, text) => {
    const decisions = [...list(policy.decisions).filter(row => row.id !== id), { ...detail, status, text }];
    const done = status === "done" ? [...list(policy.done), id] : policy.done;
    return { world: withPolicy(state, player, company, { decisions, done }), status, text };
  };
  if (cost > available) return save(world, "waits", `${what} (${pounds(cost)}) waits. ${firm.name} can use ${pounds(Math.max(0, available))} after commitments and protected cash.`);
  const used = list(policy.decisions).reduce((sum, d) => d.date === date && d.status === "done" && d.by !== "player" ? sum + d.cost : sum, 0);
  const inAuthority = policy.mode === "delegate" && policy.scope.expand &&
    cost <= Math.min(cents(policy.ceiling - used), limit) && withinTerm(policy, date);
  if (!inAuthority && !approved) return save(world, "approval", `${what} (${pounds(cost)}) needs your approval.`);
  let next = world;
  if (reserved && project.ventureId) {
    const v = normalizeVentures(world.ventures).ventures.find(row => row.id === project.ventureId);
    if (!v || !isPlace(v) || !same(payerOf(v, venturesOwners(world, player)).company, company) ||
        !GROWING_STAGES.includes(v.stage) || v.sites + (v.opening || 0) + 1 !== project.site ||
        project.site > VENTURE_KINDS[v.kind].most || cost !== VENTURE_KINDS[v.kind].siteCost) {
      fail("The site plan changed. Review the business before approving.");
    }
    next = { ...world, ventures: withVenture(world.ventures, { ...v, opening: (v.opening || 0) + 1 }) };
  } else if (!reserved) {
    const payment = withMoneyOut(world, player, { amount: cost, date, company: firm.name, text: what });
    if (!payment.company || payment.paid !== cost) fail("Company funds changed. Nothing paid.");
    next = payment.world;
  }
  const text = reserved ? `${what} approved. ${pounds(cost)} is due when it opens.`
    : `${what} goes ahead: ${pounds(cost)} paid from ${firm.name}${approved ? " on your approval" : " under its standing policy"}.`;
  const result = save(next, "done", text);
  if (project.apply) result.world = project.apply(result.world);
  return result;
};

export const authoriseProject = (world, player, company, id, { date = "", apply = null } = {}) => {
  const policy = policyOf(world, player, company);
  const waiting = list(policy.decisions).find(row => row.id === id);
  if (!waiting) fail("That decision is no longer waiting.");
  if (waiting.status === "done") return { world, status: "done", text: `${waiting.what} was already approved.` };
  if (waiting.routine) {
    if (waiting.approved) return { world, status: "approved", text: waiting.text };
    const text = `${waiting.what} approved for the next review, up to ${pounds(waiting.cost)}. Nothing paid yet.`;
    const decisions = policy.decisions.map(row => row === waiting ? { ...row, status: "approved", approved: true, approvedOn: date, text } : row);
    return { world: withPolicy(world, player, company, { decisions }), status: "approved", text };
  }
  const authorised = [...new Set([...list(policy.authorised), id])];
  return proposeProject(withPolicy(world, player, company, { authorised }), player, company, { ...projectTerms(world, player, company, waiting), apply }, { date });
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
// A company's manager: its policy's, else its CEO (with the style he was recruited for), else nobody.
// Auto-management on an individual venture stays scoped to that venture.
export const managerOf = (world, player, company) => {
  const policy = policyOf(world, player, company);
  if (policy.manager.kind !== "none") return policy.manager;
  const firm = companyOf(world, company);
  const ceo = list(firm?.directors).find((director) => directorRoleOf(director?.role) === "ceo" && director.name !== "him" && director.name !== player);
  if (ceo) return { kind: "ceo", name: ceo.name, style: MANAGER_STYLES.includes(ceo.style) ? ceo.style : "balanced", rating: Number(ceo.rating) || 3 };
  return { kind: "none", name: "", style: "balanced", rating: 3 };
};

// --- A time skip -------------------------------------------------------------------------------------------------------
// One company plan per window. The returned controls are already reflected in
// the venture records. Only the normal growth and accounts pass posts costs.
export const settleCompanyPolicies = (world, player, from, to) => {
  const key = `${player}|${from}|${to}`;
  const notes = [];
  let controls = {};
  if (!(diffGameDays(from, to) > 0)) return { world, notes, controls };
  const already = list(world.advisorOrders?.companySettled).includes(key);
  const owners = venturesOwners(world, player);
  const portfolio = normalizeVentures(world.ventures);
  let next = world;
  for (const saved of policiesOf(world, player)) {
    const firm = companyOf(next, saved.company);
    if (!firm) continue;
    const policy = policyOf(next, player, firm.name);
    if (already || (policy.review && diffGameDays(from, policy.review.to) > 0)) {
      if (policy.review?.key === key) controls = { ...controls, ...policy.review.controls };
      continue;
    }
    const manager = { ...managerOf(next, player, firm.name), foresight: futureKnowledgeOf(next).known };
    const ventures = portfolio.ventures.filter(v => v.stage !== "closed" && same(payerOf(v, owners).company, firm.name));
    if (!ventures.length) continue;
    const available = availableOf(next, player, firm.name);
    const plan = planCompany({
      policy, manager, ventures, owners, from, to, available, autoName: portfolio.settings.manager,
      marketingPlan: (v, operator) => managerPlan({
        customers: v.audience, staff: Number(v.staff) || 0, wage: v.wage,
        margin: monthlyIncome(v) / Math.max(1, v.audience), cash: firm.bank,
        reserve: policy.reserve, committed: firm.bank - available - policy.reserve, marketingCost: 500,
      }, operator).marketing,
    });
    controls = { ...controls, ...plan.controls };
    const lines = [];
    for (const [id, change] of plan.changes) {
      next = { ...next, ventures: withVenture(next.ventures, change) };
      const v = ventures.find(one => one.id === id);
      if (change.staff !== v.staff) lines.push(change.staff < v.staff ? `${v.name}: let ${v.staff - change.staff} go, the money was running out` : `${v.name}: hired to ${change.staff} staff`);
      if (marketingOf(change) !== marketingOf(v)) lines.push(`${v.name}: marketing ${change.marketing}`);
    }
    for (const action of plan.actions) {
      if (action.status === "approval" || action.status === "waits") lines.push(action.text);
    }
    const review = { key, from, to, controls: plan.controls, actions: plan.actions };
    next = withPolicy(next, player, firm.name, { decisions: plan.decisions, instructions: {} });

    // A site is paid when it opens. Reserve it here once, across all places
    // sharing this account. A proposal never deducts cash.
    if (plan.active && manager.kind !== "none" && policy.scope.expand) {
      for (const v of ventures) {
        if (!GROWING_STAGES.includes(v.stage) || !isPlace(v) || v.opening) continue;
        const kind = VENTURE_KINDS[v.kind];
        if (v.audience < SITE_FULL * roomIn(v)) continue;
        const wanted = Math.min(kind.most - v.sites, SITE_PLAN_MOST, 1 + Math.floor(diffGameDays(from, to) / SITE_PLAN_DAYS));
        for (let k = 1; k <= wanted; k++) {
          const site = v.sites + k;
          const current = normalizeVentures(next.ventures).ventures.find(row => row.id === v.id);
          const lock = plan.controls[v.id]?.staff;
          const action = plan.actions.find(row => row.ventureId === v.id && row.field === "staff");
          const mayHire = action?.status === "done" && lock?.by !== "player";
          const { staff, extra } = siteBudget(current, owners, diffGameDays(from, to), mayHire);
          const result = proposeProject(next, player, firm.name, {
            id: `${v.id}-site-${site}`, what: `Another site for ${v.name}`, cost: kind.siteCost,
            charge: false, ventureId: v.id, site,
          }, { date: to, remaining: plan.remaining - extra, limit: plan.limit - extra, manager });
          next = result.world;
          lines.push(result.text);
          if (result.status !== "done") break;
          plan.remaining = cents(plan.remaining - kind.siteCost - extra);
          plan.limit = cents(plan.limit - kind.siteCost - extra);
          if (staff > current.staff) {
            const opened = normalizeVentures(next.ventures).ventures.find(row => row.id === v.id);
            next = { ...next, ventures: withVenture(next.ventures, { ...opened, staff, managerHired: (opened.managerHired || 0) + staff - current.staff }) };
            lock.target = staff;
            action.cost = cents(action.cost + extra);
            action.target = staff;
            action.id = JSON.stringify([v.id, "staff", staff, Math.round(action.cost * 100), from, to]);
            action.what = `${v.name} · ${staff} staff`;
            action.reason = "Staff and operating costs for the new site";
            action.text = `${action.what} · ${pounds(action.cost)} · ${action.reason}`;
            lines.push(action.text);
          }
        }
      }
    }
    const label = manager.name || (manager.kind === "none" ? portfolio.settings.manager || "Policy" : manager.kind);
    const summary = lines.length ? { from, to, text: `${firm.name} (${label}${manager.style ? `, ${manager.style}` : ""}): ${lines.join("; ")}.` } : null;
    const projectActions = list(policyOf(next, player, firm.name).decisions)
      .filter(d => d.ventureId && !d.routine && d.date === to)
      .map(d => ({ ...d, field: "site", reason: d.text }));
    next = withPolicy(next, player, firm.name, { summary, review: { ...review, actions: [...plan.actions, ...projectActions] } });
    if (summary) notes.push(summary.text);
  }
  if (!already) next = { ...next, advisorOrders: { ...(next.advisorOrders || {}), companySettled: [...list(next.advisorOrders?.companySettled), key].slice(-40) } };
  return { world: next, notes, controls };
};

// --- The front page ----------------------------------------------------------------------------------------------------
// { cash, result, change, bottleneck, recommendation, reason, available, decisions }.
export const companySummary = (world, player, company, { cashDeltaOf } = {}) => {
  const firm = companyOf(world, company);
  if (!firm) return null;
  const owners = venturesOwners(world, player);
  const ventures = normalizeVentures(world.ventures).ventures.filter((venture) => same(payerOf(venture, owners).company, firm.name) && venture.stage !== "closed");
  // Read the unmodified rows too. Older normalisers discard optional period
  // metadata. Only the existing venture IDs count towards this company's report.
  const raw = new Map(list(world.ventures?.ventures).map(v => [v?.id, v]));
  const period = companyPeriod(world, firm.name, ventures.map(v => raw.get(v.id) || v), cashDeltaOf);
  // Preserve the older totals for callers comparing amounts per skip.
  const result = period.operatingResult ?? cents(ventures.reduce((sum, venture) => sum + (venture.last ? (venture.last.revenue || 0) - (venture.last.spent || 0) : Number(list(venture.history).at(-1)?.earned) || 0), 0));
  const before = cents(ventures.reduce((sum, venture) => sum + (Number(list(venture.history).at(-2)?.earned) || 0), 0));
  const available = availableOf(world, player, firm.name);
  const committed = committedOf(world, player, firm.name);
  const policy = policyOf(world, player, firm.name);
  const short = ventures.find((venture) => staffNeeded(venture, boostOf(venture, owners)) > (Number(venture.staff) || 0));
  const full = ventures.find((venture) => isPlace(venture) && venture.audience >= SITE_FULL * roomIn(venture));
  const booked = ventures.find((venture) => isClientWork(venture) && GROWING_STAGES.includes(venture.stage) && !venture.aiRun && venture.audience >= reachOf(venture) && reachOf(venture) < VENTURE_KINDS[venture.kind].reach);
  const idle = ventures.find((venture) => GROWING_STAGES.includes(venture.stage) && venture.momentum === "falling");
  // Cash holds it back where what is free is less than a week of its bills. (It was held against its last profit: a
  // company that made £155,642 in a week was told to conserve for having only £127,066 free, BUGS.md B-22.)
  const bills = cents(ventures.reduce((sum, venture) => sum + (venture.last?.days > 0 ? ((venture.last.spent || 0) * 7) / venture.last.days : 0), 0));
  let bottleneck = "none";
  let recommendation = "Carry on as you are.";
  let reason = "Nothing is holding it back.", shortOf = "";
  if ((Number(firm.bank) || 0) < committed) {
    bottleneck = "insolvency";
    recommendation = `Fund it with ${pounds(committed - (Number(firm.bank) || 0))} or let commitments lapse.`;
    reason = `It owes ${pounds(committed)} and holds ${pounds(firm.bank)}. Nothing is paid from your own account unless you say so.`;
  } else if (available < 0 || available < bills) {
    bottleneck = "cash";
    recommendation = "Keep the strategy on conserve until cash builds, or fund it.";
    reason = result > 0 ? `It is profitable (${pounds(result)} last period) but only ${pounds(Math.max(0, available))} is free after what is protected and committed, less than a week of its bills.` : `Only ${pounds(Math.max(0, available))} is free after what is protected and committed.`;
  } else if (short) {
    bottleneck = "staff";
    shortOf = short.id;
    recommendation = `Hire for ${short.name}.`;
    reason = `It needs ${staffNeeded(short, boostOf(short, owners))} staff and has ${Number(short.staff) || 0}: growth and quality suffer without them.`;
  } else if (full) {
    bottleneck = "capacity";
    recommendation = `Open another site for ${full.name} (${pounds(VENTURE_KINDS[full.kind].siteCost)}).`;
    reason = "Its sites are full: it can only grow by opening another.";
  } else if (booked) {
    bottleneck = "staff";
    recommendation = `Take on more people for ${booked.name}.`;
    reason = `It has all the clients its people can look after (${booked.audience}): it wins more only by hiring first.`;
  } else if (idle) {
    bottleneck = "demand";
    recommendation = `Market ${idle.name} or plan a release.`;
    reason = "Demand is falling while it has room to serve more.";
  }
  // A company that makes a loss with nothing else in its way: why, by the business that loses the most (firmSays.js). It was told to carry
  // on, with nothing holding it back.
  const makes = (venture) => companyMonthly([venture], boostOf(venture, owners)), all = ventures.reduce((sum, venture) => sum + makes(venture), 0);
  if (bottleneck === "none" && all < 0) {
    const [worst] = [...ventures].sort((a, b) => makes(a) - makes(b)), why = firmSays(worst, { owners, routines: routinesOf(world), held: Number(firm.bank) || 0 });
    if (why?.losing) { bottleneck = "early"; recommendation = why.key === "early" ? `Give ${worst.name} time and enough money to get there.` : `See to ${worst.name}.`; reason = why.says; }
  }
  // What he knows of the coming months, where the campaign keeps a market (marketRegistry.js sectorOutlook).
  const future = futureKnowledgeOf(world).known ? sectorOutlook(enterpriseOf(world), world?.ventures?.enterprise?.date || "", 180)[0] : null;
  if (future && bottleneck === "none") { recommendation = `Grow into ${future.label.toLowerCase()}.`; reason = `You know its demand rises about ${future.change}% over the next six months.`; }
  return { period, company: firm.name, foresight: future, cash: cents(Number(firm.bank) || 0), result, change: cents(result - before), available, committed, reserve: policy.reserve, bottleneck, recommendation, reason, shortOf, decisions: list(policy.decisions).filter((row) => ["waits", "approval", "approved"].includes(row.status)), summary: policy.summary || null, manager: managerOf(world, player, firm.name), policy };
};
