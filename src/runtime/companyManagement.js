/*! Open Historia — one management allowance per company and time window. AGPL-3.0-or-later. */
import { diffGameDays, isGameDate } from "./gameDates.js";
import { boostOf, businessTrade, EARNING_STAGES, GROWING_STAGES, marketingOf, shareOf, staffNeeded, staffWanted, VENTURE_KINDS } from "./ventures.js";

const pennies = amount => Math.round(amount * 100);
const amount = pence => pence / 100;
const cash = value => "£" + value.toLocaleString("en-GB", { maximumFractionDigits: 2 });
export const withinTerm = (policy, date) => !policy.until ||
  (isGameDate(date) && isGameDate(policy.until) && diffGameDays(date, policy.until) >= 0);

// New staff are paid every period from then on: what the company's money may still be short by, it must hold for this long
// ("use money in the bank only where it covers their wages for several months", the check of B-20, 2026-12-21).
const STAFF_RUNWAY_DAYS = 180;
// And once it would run out within this long, or before the next review, the manager lets go of people it took on
// itself, until the money lasts the whole runway again: hired at one and let go at the other, and nobody new for as long
// after, a good month after a bad one never has it do both by turns (B-26, 2026-12-22).
const STAFF_SHORT_DAYS = 60;
// How many of a venture's staff its manager may let go: those it hired itself, never one he ordered.
const mayLetGo = (v) => Math.max(0, Math.min(Number(v.managerHired) || 0, (Number(v.staff) || 0) - (Number(v.staffOrder) || 0)));

// The venture engine owns postings. Reserve the existing payroll, fixed costs,
// rent, production and player campaigns first, even for an unmanaged sibling.
function forecast(v, owners, days) {
  const boost = boostOf(v, owners);
  const trade = businessTrade(v, days, v.audience, { boost });
  const live = EARNING_STAGES.includes(v.stage);
  const share = shareOf(v, owners);
  const factor = share * boost.costs;
  const base = trade.wages + v.costs * days / 30 + (live ? trade.rent + trade.making : 0);
  // What it brings the account while the wages fall due: its takings, but for one paid in cash (into his pocket).
  const takes = live && !v.cash ? pennies(trade.revenue * share) : 0;
  return { base: pennies(base * factor), promo: live ? pennies(trade.promo * boost.costs) : 0, share, takes };
}

export function planCompany({ ventures, policy, owners, manager, autoName, from, to, available, marketingPlan }) {
  const days = diffGameDays(from, to);
  const active = policy.mode !== "conserve" && withinTerm(policy, to);
  const last = policy.review?.controls || {};
  const actor = manager.kind === "ceo" ? "ceo" : manager.kind === "advisor" ? "jax" : "policy";
  const controls = new Map();
  const changes = new Map();
  const actions = [];
  const decisions = (policy.decisions || []).filter(d => !d.routine);
  let remaining = pennies(available);
  // What the period's takings add: they pay its wages and marketing (HazePURPLEx's managers would not hire for a company
  // making a fortune, B-20, 2026-12-21). Never a new site, which is paid from what is already there.
  let takings = 0;
  // A legacy zero ceiling covers projects only. An explicit zero entered
  // for routine decisions also requires approval for any additional spend.
  let limit = policy.ceiling > 0 || policy.limitRoutine ? pennies(policy.ceiling) : Infinity;
  const entries = ventures.map(v => {
    const prior = last[v.id]?.marketing;
    // Approval and a one-review hold can both say "player". Neither
    // converts a delegated campaign into a permanent manual setting.
    const managed = prior?.level === v.marketing && (prior?.by !== "player" ||
      policy.review?.actions?.some(a => a.ventureId === v.id && a.field === "marketing" && a.oneReview));
    const pinned = policy.instructions?.[v.id]?.marketing === marketingOf(v);
    const manual = pinned || Boolean(v.promoSpend || (v.marketing && !managed));
    const operating = v.opening ? { ...v, sites: v.sites + v.opening } : v;
    const fixed = forecast(operating, owners, days);
    takings += fixed.takes;
    remaining += fixed.takes - fixed.base - (manual ? Math.round(fixed.promo * fixed.share) : 0);
    return { v, operating, manual, fixed, oneReview: pinned && (managed || !v.marketing) };
  });
  // What the company goes on having for new wages each period: what its takings leave once everything already running is
  // paid, and the part of its free money that would last the runway. A free app's one good balance had hired 23 people
  // it could pay for a month (B-20).
  let surplus = remaining - pennies(available);
  const periods = Math.max(1, STAFF_RUNWAY_DAYS / Math.max(1, days));
  let hired = 0;
  // Those to let go, where the money is about to run out: from the venture that loses the most first.
  const cuts = new Map();
  const runsOut = surplus < 0 && (pennies(Math.max(0, available)) / -surplus) * days < Math.max(STAFF_SHORT_DAYS, days);
  if (runsOut && active && policy.scope.hire) {
    const loss = ({ fixed }) => fixed.takes - fixed.base;
    for (const { v, operating, fixed } of [...entries].sort((a, b) => loss(a) - loss(b))) {
      const most = mayLetGo(v);
      if (!most || !GROWING_STAGES.includes(v.stage) || !(manager.kind !== "none" || v.auto) || policy.instructions?.[v.id]?.staff === (Number(v.staff) || 0)) continue;
      const saves = (gone) => fixed.base - forecast({ ...operating, staff: v.staff - gone }, owners, days).base;
      const short = () => surplus + Math.max(0, pennies(available)) / periods < 0;
      let gone = 0;
      const start = surplus;
      while (gone < most && short()) { gone += 1; surplus = start + saves(gone); }
      if (!gone) continue;
      cuts.set(v.id, gone);
      remaining += surplus - start;
    }
  }
  const lasting = () => Math.min(remaining, Math.floor(surplus + (available > 0 ? pennies(available) / periods : pennies(available))) - hired);
  // The wages of those hired past the takings are kept in the bank for the periods to come, from marketing and new sites.
  const kept = (wages) => Math.round(Math.max(0, wages - Math.max(0, surplus)) * (periods - 1));
  const reserve = (cost, approved = false, most = remaining) => {
    if (cost > 0 && cost > (approved ? remaining : most)) return "waits";
    if (!approved && cost > limit) return "approval";
    remaining -= cost;
    if (!approved) limit -= cost;
    return "done";
  };

  for (const { v, operating, manual, fixed, oneReview } of entries) {
    if (!GROWING_STAGES.includes(v.stage)) continue;
    const hasManager = manager.kind !== "none";
    const by = hasManager ? actor : v.auto ? "jax" : "policy";
    const who = hasManager ? manager.name || manager.kind : v.auto ? autoName || "Auto-manage" : "Policy";
    const allowed = active && (hasManager || v.auto);
    const hold = !active ? "Authority paused or expired" : "Outside delegated scope";
    const locks = {};
    const before = Number(v.staff) || 0;
    const requested = policy.instructions?.[v.id];
    let next = v;
    const record = (field, target, cost, reason, status, source = by) => {
      const id = JSON.stringify([v.id, field, target, cost, from, to]);
      const what = field === "staff" ? `${v.name} · ${target} staff` : `${v.name} · ${target} marketing`;
      const text = `${what} · ${cash(amount(cost))} · ${reason}`;
      const row = { id, ventureId: v.id, field, target, cost: amount(cost), by: source,
        who: source === "player" ? "You" : source === "policy" ? "Policy" : who, from, date: to, reason, status, text, what };
      if (field === "marketing" && source === "player" && (status === "done" || oneReview)) row.oneReview = true;
      actions.push(row);
      if (status === "waits" || status === "approval") decisions.push({ ...row, routine: true });
    };
    const decide = (field, target, cost, why, most = remaining) => {
      const approved = policy.decisions?.some(d => d.routine && d.approved && d.ventureId === v.id &&
        d.field === field && d.target === target && d.cost >= amount(cost));
      const status = reserve(cost, approved, most);
      const reason = status === "waits" ? "Waiting for company funds" : status === "approval" ? "Above the remaining limit" : why;
      record(field, target, cost, reason, status, approved ? "player" : by);
      if (approved && status === "waits") {
        const old = policy.decisions.find(d => d.approved && d.ventureId === v.id && d.field === field);
        Object.assign(decisions.at(-1), { approved: true, approvedOn: old.approvedOn });
      }
      return { ok: status === "done", by: approved ? "player" : by };
    };

    // An explicit choice is already in the venture. Only hold it while it
    // still matches, so an old instruction cannot restore a later edit.
    if (requested?.staff === before || !active || !policy.scope.hire) {
      const player = requested?.staff === before;
      // (His own figure: all of them are his now, and no manager's to let go.)
      if (player && v.managerHired) next = { ...next, managerHired: 0 };
      locks.staff = { by: player ? "player" : "policy", target: before };
      record("staff", before, 0, player ? "Your staffing decision" : hold, "held", locks.staff.by);
    } else if (cuts.has(v.id)) {
      const target = before - cuts.get(v.id);
      record("staff", target, 0, `Let ${cuts.get(v.id)} go: the money was running out`, "done");
      locks.staff = { by, target };
      next = { ...next, staff: target, managerHired: v.managerHired - cuts.get(v.id), letGo: to };
    } else if (allowed) {
      const waits = isGameDate(v.letGo) && diffGameDays(v.letGo, to) <= Math.max(STAFF_SHORT_DAYS, days);
      // (A client firm's manager hires ahead of the work here as anywhere: with only the people its clients need, it was full for ever.)
      const { needed, ahead } = staffWanted(operating, { from, to, boost: boostOf(v, owners) });
      const wanted = waits ? before : Math.max(before, needed);
      const costOf = (staff) => Math.max(0, forecast({ ...operating, staff }, owners, days).base - fixed.base);
      // Short of the whole team, as many as it can go on paying. (The whole team where he approved it himself.)
      const most = lasting();
      const his = policy.decisions?.some(d => d.routine && d.approved && d.ventureId === v.id && d.field === "staff" && d.target === wanted && d.cost >= amount(costOf(wanted)));
      let target = wanted;
      if (!his && costOf(wanted) > most && most > 0) {
        const part = before + Math.floor((wanted - before) * most / costOf(wanted));
        if (part > before && costOf(part) <= most) target = part;
      }
      const cost = costOf(target);
      const decision = decide("staff", target, cost, target === before ? "Keep the current team" : target < wanted ? `As many as it can go on paying, of ${wanted}` : "Cover current demand", most);
      if (decision.ok) { remaining -= kept(hired + cost) - kept(hired); hired += cost; }
      locks.staff = { by: decision.by, target: decision.ok ? target : before };
      // (Those he approved himself are his.)
      if (decision.ok && target > before) next = { ...next, staff: target, ...(ahead ? { hiredOn: to } : {}), ...(decision.by === "player" ? {} : { managerHired: (v.managerHired || 0) + target - before }) };
    }

    if (manual) {
      locks.marketing = { by: "player", level: marketingOf(v), maxSpend: amount(fixed.promo) };
      record("marketing", marketingOf(v), fixed.promo, "Your campaign setting", "held", "player");
    } else if (!active || !policy.scope.market || allowed || last[v.id]?.marketing) {
      let level = "none", maxSpend = 0, source = "policy";
      if (allowed && policy.scope.market) {
        const wanted = marketingPlan(next, hasManager ? manager : { kind: "advisor", style: "balanced" });
        const forecasted = forecast({ ...next, marketing: wanted }, owners, days);
        const decision = decide("marketing", wanted, Math.round(forecasted.promo * forecasted.share), "Campaign for this period");
        source = decision.by;
        if (decision.ok) { level = wanted; maxSpend = amount(forecasted.promo); }
      } else record("marketing", level, 0, allowed || !active ? hold : "No authority to renew", "held", "policy");
      locks.marketing = { by: source, level, maxSpend };
      if (marketingOf(next) !== level || (!next.marketing && level !== "none")) next = { ...next, marketing: level };
    }
    if (Object.keys(locks).length) controls.set(v.id, locks);
    if (next !== v) changes.set(v.id, next);
  }
  return { controls: Object.fromEntries(controls), decisions, actions, changes, active, remaining: amount(Math.min(remaining, remaining - takings)), limit: amount(limit) };
}

export const pendingSiteCost = v => (v.opening || 0) * (VENTURE_KINDS[v.kind]?.siteCost || 0);

// Growth honours a staff lock even when it opens a new location. Include
// authorised staffing and the additional rent in the same window's plan.
export function siteBudget(v, owners, days, mayHire) {
  const before = { ...v, sites: v.sites + (v.opening || 0) };
  const after = { ...before, sites: before.sites + 1 };
  const need = staffNeeded(after, boostOf(after, owners));
  const staff = mayHire ? Math.max(v.staff, need) : v.staff;
  const oldCost = forecast(before, owners, days).base;
  const newCost = forecast({ ...after, staff }, owners, days).base;
  return { staff, extra: amount(Math.max(0, newCost - oldCost)) };
}
