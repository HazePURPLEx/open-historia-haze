// Only the local chief composer can submit these. Never parse model output or history as commands.
import { mostOf } from "./rules/numbers.js";
import { needsRevision } from "./advisorRevisions.js";
import { worldChangesReport } from "./worldChanges.js";
import { issuePath } from "./pathOrders.js";
import { activateRegisteredPlant, boardRoleOf, businessCommand, enterpriseOf, ensureMarket, mandateReturn, marketAt, portfolioReport, quoteOf } from "./enterprise.js";
import { searchIssuers, sectorOutlook, picksOf, SECTORS } from "./marketRegistry.js";
import { futureKnowledgeOf } from "./foresight.js";
import { CONFIRM, confirmProposal, proposalsOf } from "./advisorProposals.js";
import { appointment, delegatePayroll, payrollStatus, employer } from "./advisorEmployment.js";
import { withDeal, acceptDeal, DEALS_MOST } from "./deals.js";
import { FLOAT_SOLD, floatCompany, floatOf } from "./investors.js";
import { companyAccountOf, fortuneOf, normalizeCharacter, withMoneyIn, withMoneyOut } from "./character.js";
import { addGameDays, compareGameDates, isGameDate } from "./gameDates.js";
import { undoPlanFor, undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withPlan } from "./schedule.js";
import { directorRoleOf, beforeLaunch, normalizeVentures, withLaunch } from "./ventures.js";
import { applyCommitmentOp, commitmentsOf, commitmentsReport, describe, findTarget, isLive, missedReport } from "./commitments.js";
import { lifeClause, LIFE_VERBS } from "./advisorLife.js";
import { aiNamed, applyAiOrder } from "./aiOrders.js";
import { authoriseProject, companyOf, policiesOf, policyOf, withPolicy } from "./companyDesk.js";

const rows = value => Array.isArray(value) ? value : [];
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const pounds = minor => "£" + (minor / 100).toLocaleString("en-GB", minor % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const minor = value => Math.round(Number(value) * 100);
const fail = text => ({ status: "declined", text });
const done = (world, text) => ({ status: "done", world, text });
// The same list gates the entire request and the start of each independent clause.
const commands = "buy|purchase|fund|invest|transfer|move|launch|schedule|book|appoint|hire|offer|sign|have|delegate|assign|replace|cancel|revoke|float|sell|put|" + LIFE_VERBS;
const verbs = new RegExp("^(" + commands + ")\\b","i");
const separator = new RegExp("(,? (?:and then|and|then) |; |, )(?=(?:please )?(?:" + commands + ")\\b)", "i");
const polite = s => s.trim().replace(/^(?:(?:please|jax|advisor|chief|go ahead and|i want you to|i'd like you to|i’d like you to)[, ]+)+/i, "").replace(/,? please$/i,"");
const roleWords = /\b(chief executive officer|chief financial officer|chief technology officer|chief operating officer|chief marketing officer|managing director|chief executive)\b/gi;

const companyRef = name => /^(?:it|(?:that|this|the new) (?:firm|business|company))$/i.test(name);
const money = token => {
  const match = token.match(/^£\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?\s*(million|thousand|m|k)?$/i);
  if (!match) return null;
  const scale = /^m/i.test(match[3]) ? 1000000 : match[3] ? 1000 : 1;
  const cost = Number(match[1].replaceAll(",", "") + (match[2] || "").padEnd(2, "0")) * scale;
  return Number.isSafeInteger(cost) && cost > 0 ? cost : null;
};

function parseClause(source) {
  const invest = source.match(/^(?:invest|put|transfer) (£[\d., ]+(?:million|thousand|m|k)?)(?: (?:into|in|to) (.+?))?$/i);
  if (invest && (!invest[2] || companyRef(invest[2]) || /[a-z]$/i.test(invest[1]))) {
    const cost = money(invest[1]);
    return cost ? {kind:"fund", name:invest[2] || "that company", cost, direct:true} : {kind:"unknown"};
  }
  const best = source.match(/^(?:appoint|hire) (?:the )?best available (CEO|CTO|CFO|COO|CMO)(?: (?:for|at|of) (.+))?$/i);
  if (best) return {kind:"best", role:best[1].toUpperCase(), name:best[2] || "that company", direct:true};
  // Direct chief orders only. An AI-generated [ORDER] cannot initiate a private operation.
  const route = source.match(/^assign (.+?) to (open confidential access to|escort|guard|hold weekly meetings for) (.{1,100})$/i);
  if (route) return {kind:"path", name:route[1], task:route[2].toLowerCase(), target:route[3].trim(), said:source};
  // The life of his orders first (runtime/advisorLife.js): time kept free, invitations, reminders, delegated work.
  const life = lifeClause(source);
  if (life) return life;
  // Only unambiguous grouped integers. Never turn £1,20 into £120.
  const s = source.replace(/(?:£|\b)\d{1,3}(?:,\d{3})+(?![,\d])/g, n => n.replace(/,/g, ""))
    .replace(/\bGBP (\d)/ig, "£$1").replace(/^(?:put|invest) (£[\d.]+) (?:in|into) (.+?)(?: from my (?:personal )?account)?$/i, "fund $2 with $1")
    .replace(/^(?:transfer|move) (£[\d.]+) to (.+?) from my (?:personal )?account$/i, "fund $2 with $1")
    .replace(/^(?:put|assign) (.+?) in charge of payroll/i, "have $1 handle payroll")
    .replace(/^(?:assign|put) (.+?) (?:to manage|on) payroll/i, "have $1 handle payroll")
    .replace(/^(?:buy|purchase) (.+?) (?:at |for )?(?:no more than|a maximum of) £/i,"buy $1 at up to £")
    .replace(/ (?:using|with) my (?:personal )?account(?= |$)/i, " from my personal account")
    .replace(/ (?:starting|from) (?:the )?(?:first|1st) of next month$/i, " from next month")
    .replace(/^(?:schedule|book) (.+?) at (\d):([0-5]\d)$/i, "schedule $1 at 0$2:$3")
    .replace(roleWords, word => directorRoleOf(word)?.toUpperCase() || word);
  let m = s.match(/^(?:buy|purchase) (\d+) (?:shares (?:in|of) )?([\p{L}\d &.'-]+?)(?: shares)?(?: from my (?:personal )?account)? (?:at (?:up to )?|for up to |up to )£(\d+(?:\.\d{1,2})?)(?: each| per share| or less)?$/iu);
  if (m) return { kind: "buy", units: Number(m[1]), name: m[2], limit: minor(m[3]) };
  m = s.match(/^sell (\d+) (?:shares (?:in|of) )?([\p{L}\d &.'-]+?)(?: shares)? at (?:least )?£(\d+(?:\.\d{1,2})?)(?: each| per share| or more)?$/iu);
  if (m) return { kind: "sell", units: Number(m[1]), name: m[2], limit: minor(m[3]) };
  m = s.match(/^fund (.+?) with £(\d+(?:\.\d{1,2})?)(?: from my (?:personal )?account)?$/i);
  if (m) return { kind: "fund", name: m[1], cost: minor(m[2]) };
  m = s.match(/^transfer £(\d+(?:\.\d{1,2})?) from my (?:personal )?account to (.+)$/i);
  if (m) return { kind: "fund", name: m[2], cost: minor(m[1]) };
  m = s.match(/^launch (.+?)(?: now| today| on (\d{4}-\d\d-\d\d))?$/i);
  if (m) return { kind: "launch", name: m[1], when: m[2] };
  m = s.match(/^(?:schedule|book) (.{1,100}?) (?:on )?(today|tomorrow|\d{4}-\d\d-\d\d)(?: at ([01]\d:\d\d|2[0-3]:\d\d))?$/i);
  if (m) return { kind: "plan", what: m[1], when: m[2].toLowerCase(), time: m[3] };
  m = s.match(/^(?:appoint|hire) (.{1,60}?) as (?:the )?(CEO|CFO|CTO|COO|CMO) (?:of|at|for) (.{1,100})$/i);
  if (m) return { kind: "hire", person: m[1], role: m[2].toUpperCase(), name: m[3] };
  m = s.match(/^replace (.{1,60}?) with (.{1,60}?) as (?:the )?(CEO|CFO|CTO|COO|CMO) (?:of|at|for) (.{1,100})$/i);
  if (m) return { kind: "hire", replace: true, previous: m[1], person: m[2], role: m[3].toUpperCase(), name: m[4] };
  m = s.match(/^replace (?:the )?(CEO|CFO|CTO|COO|CMO) (?:of|at|for) (.{1,100}?) with (.{1,60})$/i);
  if (m) return { kind: "hire", replace: true, role: m[1].toUpperCase(), name: m[2], person: m[3] };
  m = s.match(/^offer (.{1,60}?) (?:the )?(CEO|CFO|CTO|COO|CMO)(?: role)? (?:of|at|for) (.{1,100}?) (?:for|at|on) £(\d{1,10}(?:\.\d{1,2})?) (?:a year|per year|annually)(?: (?:from|starting) (\d{4}-\d\d-\d\d))?(?: until (\d{4}-\d\d-\d\d))?$/i);
  if (m) return { kind:"offer", person:m[1], role:m[2].toUpperCase(), name:m[3], salary:Number(m[4]), starts:m[5], ends:m[6] };
  m = s.match(/^sign (.{1,60}?)(?:'s|’s) (CEO|CFO|CTO|COO|CMO) contract (?:at|for|with) (.{1,100})$/i);
  if (m) return { kind:"sign", person:m[1], role:m[2].toUpperCase(), name:m[3] };
  const time = s.match(/ (?:from |on |starting )?(today|now|next month|\d{4}-\d\d-\d\d)$/i);
  const when = time?.[1].toLowerCase();
  const base = time ? s.slice(0, -time[0].length) : s;
  m = base.match(/^have (.{1,60}?) (?:handle|manage|run) payroll(?: (?:for|at) (.{1,100}))?$/i);
  if (m) return { kind: "delegate", person: m[1], name: m[2], when };
  m = base.match(/^(?:assign|delegate) payroll(?: for (.{1,100}?))? to (.{1,60}?)(?: (?:at|for) (.{1,100}))?$/i);
  if (m && !(m[1] && m[3])) return { kind: "delegate", person: m[2], name: m[1] || m[3], when };
  m = base.match(/^replace (?:the )?payroll manager(?: (?:for|at) (.{1,100}?))? with (.{1,60}?)(?: (?:at|for) (.{1,100}))?$/i);
  if (m && !(m[1] && m[3])) return { kind: "delegate", replace: true, person: m[2], name: m[1] || m[3], when };
  m = base.match(/^replace (.{1,60}?) with (.{1,60}?) (?:as payroll manager|on payroll)(?: (?:at|for) (.{1,100}))?$/i);
  if (m) return { kind: "delegate", replace: true, previous: m[1], person: m[2], name: m[3], when };
  m = base.match(/^(?:cancel|revoke) payroll delegation(?: (?:at|for) (.{1,100}))?$/i);
  if (m) return { kind: "delegate", remove: true, name: m[1], when };
  m = s.match(/^float (\d{1,2})% of (.{1,100})$/i);
  if (m) return { kind: "float", percent: Number(m[1]), name: m[2] };
  return { kind: "unknown" };
}

// "Drop the Bupa offer", with no plan, reminder or order of his by that name: not the game's to cancel but the Advisor's to
// hear, who may let a storyline of that name go. It was answered "nothing current of that to cancel" and he never saw it
// (BUGS.md B-46). (Every player's: in his own game there is one.)
const cancelsNothing = (world, clause) => {
  if (!world || clause.kind !== "cancel" || clause.researchFocus) return false;
  if (clause.revoke && aiNamed(world, clause.target)) return false;
  const orders = rows(world.advisorOrders?.commitments);
  if (!clause.target) return !orders.some(isLive);
  return ![...new Set(orders.map(row => row?.player))].some(player => {
    const found = findTarget(world, player, clause.target);
    return found.item || found.options;
  });
};

export function advisorIntent(input, world) {
  const raw = String(input ?? "").trim();
  if (!raw || raw.length > 1500 || needsRevision(raw)) return null;
  const manager = world?.ventures?.settings?.manager?.trim?.();
  const addressed = manager && same(raw.slice(0,manager.length),manager) && raw[manager.length] === ",";
  const text = polite((addressed ? raw.slice(manager.length+1) : raw).replace(/\s+/g, " ").replace(/[.!]+$/, ""))
    .replace(/^register (?=.+\b(?:company|business|firm)\b)/i, "establish ");
  if (/^(?:show )?world changes$/i.test(text)) return { query: "worldChanges" };
  // Reuse the invitation resolver (known people, boundaries and calendar).
  // Keep the named person bound to this sentence even if a previous order
  // mentioned someone else.
  const introduction = text.match(/^I (?:walk|go|head|come)(?: over)? to ([\p{L}][\p{L} .’'-]{0,48}?),? introduce myself,? and invite (?:her|him|them) to (dinner|lunch|coffee)(?: (today|tonight|tomorrow|on \w+))?$/iu);
  const undated = text.match(/^arrange (dinner|lunch|coffee) with ([\p{L}][\p{L}’'-]*(?: [\p{L}][\p{L}’'-]*)?)$/iu);
  if (introduction || undated && !/\b(?:today|tonight|tomorrow|on|next|this)\b/i.test(undated[2])) {
    const name=introduction?.[1] || undated[2];
    const meal=introduction?.[2] || undated[1];
    const when=introduction?.[3] || "today";
    const invite=lifeClause("invite "+name+" to "+meal+" "+when);
    if (invite?.kind==="invite") return {atomic:false,clauses:[{...invite,dependent:false}]};
  }
  const approach = text.match(/^I (?:walk|go|head|come)(?: over)? (?:up )?to ([\p{L}][\p{L} .’'-]{0,48}?) and invite (?:her|him|them) (.+)$/iu);
  const dinner = text.match(/^arrange (dinner|lunch|coffee) with ([\p{L}][\p{L} .’'-]{0,48}?) (on \w+|tomorrow|today|tonight)(?: if (?:they|she|he)(?:['’](?:re|s)| (?:is|are)) free)?$/iu);
  if ((approach || dinner) && !/[?["“]|\b(?:not|pretend|example|maybe|instead|never|don['’]t)\b/i.test(text)) {
    let name = approach?.[1] || dinner[2];
    if (/^my partner$/i.test(name)) {
      const partners = [...new Set(["brides", "girlfriends"].flatMap(key =>
        rows(world?.household?.[key]).map(row => row?.name).filter(Boolean)))];
      if (partners.length !== 1) return null;
      name = partners[0];
    }
    const invite = lifeClause("invite " + name + " " + (approach?.[2] || "to " + dinner[1] + " " + dinner[3]));
    if (invite?.kind === "invite") return {atomic:false, clauses:[{...invite, dependent:false}]};
  }
  // Only these complete conditions may bypass the hypothetical-language guard.
  const watch = text.match(/^every (week|month),? if (that company|this company|[\p{L}\d &.-]{1,60})['’]s balance (?:falls |drops |is )?below (£[\d., ]+?(?:million|thousand|m|k)?),? (alert me|notify me|switch it to conserve mode)$/iu);
  if (watch && !/\b(?:pretend|roleplay|simulate|example|unless|never|not)\b/i.test(text)) {
    const threshold = money(watch[3]);
    if (threshold) return {atomic:false,clauses:[{kind:"watch",direct:true,name:watch[2],threshold,
      every:watch[1].toLowerCase(),conserve:/^switch/i.test(watch[4]),said:text}]};
  }
  const afford = text.match(/^(?:can|could) (?:i|we) afford (?:a |an )?(£[\d., ]+(?:million|thousand|m|k)?)(?: (?:robotics )?(?:company|firm|business|investment))?\??$/i);
  if (afford && money(afford[1])) return {query:"afford",cost:money(afford[1])};
  const office = text.match(/^(?:who is (?:the )?|who's (?:the )?)(CEO|CFO|CTO|COO|CMO) (?:of|at|for) ([^?]+)\??$/i);
  if (office) return {query:"office",role:office[1].toUpperCase(),name:office[2]};
  const funds = text.replace(/^what(?:'s| is) (?=.+['’]s (?:account )?balance)/i,"").match(/^(?:how much (?:money )?does (.+?) have|(?:show |check )?(.+?)(?:'s|’s) (?:account )?balance)\??$/i);
  if (funds && !/^(what|how|who|where|when)$/i.test(funds[2] || "")) return {query:"company", name:funds[1] || funds[2]};
  const payroll = text.match(/^(?:who (?:handles|manages|runs) payroll|(?:show )?payroll (?:status|report))(?: (?:for|at) ([^?]+))?\??$/i);
  if (payroll) return { query: "payroll", name: payroll[1] };
  if (/^(tell me what happened|what happened|last receipts?|show my receipts)\??$/i.test(text)) return { query: "recent" };
  if (/^(?:what|which) (?:will|is going to|are going to) (?:do well|rise|grow|go up)|^(?:what|which) (?:sectors?|shares|stocks|companies) (?:will|should i buy|to buy)|^where should i invest/i.test(text)) return { query: "outlook" };
  // "Do it": the proposal held from the last discussion (advisorProposals.js), confirmed once.
  if (CONFIRM.test(text)) return { confirm: true };
  const search = text.match(/^(?:search the market for|search (?:for )?(?:shares|stocks|companies)(?: in| called| named)?|find (?:shares|stocks|listed companies) in|which companies are listed in|what (?:shares|stocks) can i buy in) (.{2,60}?)\??$/i);
  if (search) return { query: "market", name: search[1] };
  const priced = text.match(/^(?:quote|price of|what is|what's) (.{2,60}?)(?: trading at| share price| shares)?\??$/i);
  if (priced && /trading at|share price|^quote|^price of/i.test(text)) return { query: "quote", name: priced[1] };
  if (/^(?:so )?(?:what did i miss|what have i missed|what happened while i was (?:away|busy|out)|catch me up|did i miss anything|anything i missed|what's new|what is new)\??$/i.test(text)) return { query: "missed" };
  if (/^(?:what (?:have i asked you to do|did i ask you to do|are my (?:standing )?(?:orders|commitments|instructions)|are you (?:doing|handling|looking after) for me)|(?:show|list) (?:me )?my (?:standing )?(?:orders|commitments|instructions)|remind me what i asked(?: you)?(?: to do)?)\??$/i.test(text)) return { query: "commitments" };
  const progress = text.match(/^(?:how(?:'s| is) (.{1,60}?) (?:going|getting on|coming along)|where are we (?:on|with) (.{1,60}))\??$/i);
  if (progress) return { query: "progress", name: progress[1] || progress[2] };
  // ("Invite her for Friday. Actually, cancel that." is withdrawn before it was done: the check below turns it away.)
  if (/^(?:cancel|call off|scrap) (?:that|it|this)$/i.test(text)) return cancelsNothing(world, { kind: "cancel", target: "" }) ? null : { atomic: false, clauses: [{ kind: "cancel", target: "", said: text, dependent: false }] };
  if (/^(?:what(?:'s| is) my (?:account )?balance|balance|show my balance|how much money do i have)\??$/i.test(text)) return { query: "balance" };
  if (/^(?:show )?my (?:shares|holdings|portfolio)\??$/i.test(text)) return { query: "shares" };
  if (/^undo (?:that|(?:my |the )?last (?:order|instruction|command))$/i.test(text)) return {undo:true};
  if (/^(?:retry|try again)(?: the failed (?:parts|actions))?$/i.test(text)) return { retry: true };
  if (/[\[\]{}<>“”‘"`|?]|(?:^|\s)'|['’](?:\s|$)/.test(text)) return null;
  // A diagnostic, a withdrawn order or a simulated transcript can contain complete imperative sentences.
  if (/\b(?:diagnostic|example|maybe|perhaps|pretend|simulate|role[ -]?play|do not|don['’]t|cannot|can['’]t|never|cancel that|disregard|hypothetical|without|provided|depending|only after|just testing|just kidding|hypothetically|suppose|unless|if|only when|instead of)\b/i.test(text)) return null;
  if (/^(?:have|put|move|assign)\b/i.test(text) && !/\bpayroll\b|£|\bGBP\b/i.test(text) && parseClause(text.split(separator)[0]).kind !== "path" && !lifeClause(text.split(/[.!]\s+/)[0])) return null;
  if (/^have (?:you|we|they|i|a|an|any)\b/i.test(text)) return null;
  // The fast path must not swallow a future qualifier in a free-text
  // company, agent or target name. Native dates are checked below.
  const atomic = /\bboth or neither\b/i.test(text);
  const clauses = [];
  for (const sentence of text.replace(/,?\s*both or neither[:,]?/ig, " ").split(/[.!]\s+/)) {
    if (!sentence.trim() && atomic) continue;
    const follow = /^then[, ]+/i.test(sentence) && clauses.length > 0;
    const imperative = follow ? sentence.replace(/^then[, ]+/i,"") : sentence;
    if (!verbs.test(polite(imperative))) {
      if (/^\s*imagine\b/i.test(sentence) && !/\b(?:orders?|commands?|instructions?|say|said|wrote|ask|asked)\b/i.test(sentence)) continue;
      return null;
    }
    if (/\b(if|unless|pretend|imagine|hypothetically|would|could|might|never|not|don't|except|simulate|suppose|roleplay|example)\b/i.test(sentence)) return null;
    const parts = imperative.split(separator);
    for (let i = 0; i < parts.length; i += 2) {
      const clause = { ...parseClause(polite(parts[i])), dependent: i === 0 ? follow : /then/i.test(parts[i - 1]) };
      // ("Imagine moving in with Sophie. Invite her for Friday.": who "her" is may be in the talk around the order.)
      if (clause.kind === "invite" && /^(her|him|them)$/i.test(clause.person || "")) clause.message = text;
      if (/\b(?:tomorrow|later|next week|next month|on (?:mon|tues|wednes|thurs|fri|satur|sun)day|after|until|when)\b/i.test(parts[i]) &&
          !clause.when && !clause.nextMonth && !clause.starts && !["amend","reminder","invite","plan"].includes(clause.kind)) return null;
      clauses.push(clause);
    }
  }
  // A truthy intent consumes the entire UI turn. Preserve invalid financial
  // orders as local refusals, but let unrecognised gameplay reach interpretation.
  if (clauses.some(step => step.kind === "unknown") &&
      !/^(?:fund|invest|transfer|float)\b|\bshares?\b/i.test(text)) return null;
  if (clauses.some(clause => cancelsNothing(world, clause))) return null;
  return clauses.length ? { atomic, clauses } : null;
}

function pay(world, player, cost, text, date) {
  const balance = fortuneOf(world, player);
  if (balance == null || !Number.isSafeInteger(cost) || cost <= 0 || !Number.isSafeInteger(minor(balance)) || minor(balance) < cost) return null;
  const debit = withMoneyOut(world, player, { amount: cost / 100, text, date });
  return minor(debit.paid) === cost && minor(fortuneOf(debit.world, player)) === minor(balance) - cost ? debit.world : null;
}

// Commit only through the same native writer as Ventures. An immediate
// instruction cannot silently become a resting order at a different price.
function enterpriseAction(world, player, date, id, cmd, message) {
  try {
    const next = businessCommand(world, player, date, { ...cmd, id: "chief-" + id });
    return next === world ? fail("This instruction was already processed.") : done(next, message);
  } catch (error) {
    return fail(error.message || "Company instruction declined.");
  }
}

const LIFE_KINDS = new Set(["watch", "protect", "policy", "invite", "reminder", "amend", "cancel", "delegate", "ai", "company", "invest"]);
// Stakes, takeovers, a say in a dividend and trading mandates, by the same writer as the panel (enterprise.js).
function investOrder(world, op, { player, date }, id) {
  const ready = ensureMarket(world, player, date);
  const e = enterpriseOf(ready);
  if (!e) return fail("The market is not open to you here.");
  const pct = value => Math.round(value * 1000) / 10 + "%";
  try {
    if (op.action === "mandate" || op.action === "mandateStop") {
      const ai = rows(ready.character?.ais).find(a => same(a.name, op.manager));
      const advisor = !op.manager || /^(you|yourself|jax)$/i.test(op.manager) || same(op.manager, ready.ventures?.settings?.manager || "JAX");
      if (op.action === "mandateStop") {
        const live = rows(e.mandates).filter(x => x.active && (!op.manager || same(x.manager.name, op.manager)));
        if (live.length !== 1) return fail(live.length ? "Which mandate: " + live.map(x => x.manager.name).join(" or ") + "?" : "No trading mandate is running.");
        const next = businessCommand(ready, player, date, { id: "chief-" + id, type: "mandateStop", mandate: live[0].id });
        const r = mandateReturn(enterpriseOf(next), live[0]);
        return done(next, live[0].manager.name + "'s mandate stopped. Its holdings stay yours: worth " + pounds(r.value) + ", " + (r.gain >= 0 ? "up " : "down ") + pounds(Math.abs(r.gain)) + " overall.");
      }
      if (!ai && !advisor) return fail("Who manages it: your chief or one of your AIs by name?");
      const sectors = op.sectors.map(said => SECTORS.find(x => same(x.key, said) || x.label.toLowerCase().startsWith(String(said).toLowerCase()))?.key).filter(Boolean);
      if (op.sectors.length && sectors.length !== op.sectors.length) return fail("Which sectors? " + SECTORS.map(x => x.label).join(", ") + ".");
      const next = businessCommand(ready, player, date, { id: "chief-" + id, type: "mandate", manager: ai ? { kind: "ai", id: ai.id } : { kind: "advisor", name: ready.ventures?.settings?.manager || "JAX" }, budget: minor(op.budget), floor: minor(op.floor || 0), sectors, top: 4 });
      return done(next, (ai ? ai.name : "I") + " will trade up to " + pounds(minor(op.budget)) + " for you" + (sectors.length ? " in " + sectors.join(", ") : " across the market") + ", from the next time skip" + (op.floor ? ", never taking your account below " + pounds(minor(op.floor)) : "") + (futureKnowledgeOf(ready).known || ai?.tier === "core" ? ", picking by what you know of the months ahead" : ", picking by momentum") + ".");
    }
    const q = quoteOf(ready, op.name, date);
    if (!q) return fail("No listed company called " + op.name + ". Nothing done.");
    if (op.action === "stake") {
      const next = businessCommand(ready, player, date, { id: "chief-" + id, type: "stake", issuer: q.id, percent: op.percent });
      const row = portfolioReport(next).find(x => x.id === q.id);
      return done(next, "You now hold " + pct(row.stake) + " of " + q.name + (row.role === "seat" ? ", with a seat on its board" : row.role === "influence" ? ", with a seat on its board and a say in its dividend" : "") + ". Cost so far " + pounds(row.basis) + ".");
    }
    if (op.action === "board") {
      const next = businessCommand(ready, player, date, { id: "chief-" + id, type: "board", issuer: q.id, payout: op.payout });
      return done(next, q.name + " will pay out " + pct(op.payout) + " of its earnings from its next dividend.");
    }
    const next = businessCommand(ready, player, date, { id: "chief-" + id, type: "takeover", issuer: q.id, premium: op.premium ?? undefined, company: op.company || "" });
    return done(next, q.name + " accepted your offer. It is now " + (op.company ? "owned by " + op.company : "your company") + ", with its own account: its earnings go there.");
  } catch (error) { return fail(error.message || "Nothing done."); }
}
// A company's policy or a waiting decision (runtime/companyDesk.js).
function companyOrder(world, op, { player, date }) {
  if (op.action === "policy") {
    const firm = companyOf(world, op.company);
    if (!firm) return fail("Name one of your companies with an account.");
    const change = { mode: op.mode, ...(op.reserve !== null ? { reserve: op.reserve } : {}), ...(op.ceiling !== null ? { ceiling: op.ceiling } : {}), ...(op.mode === "delegate" && !policiesOf(world, player).some(row => row.company === firm.name) ? { scope: { hire: true, market: true, expand: true } } : {}) };
    const next = withPolicy(world, player, firm.name, change);
    const policy = policyOf(next, player, firm.name);
    return done(next, firm.name + " runs on " + op.mode + ": " + pounds(minor(policy.reserve)) + " protected" + (op.mode === "delegate" && (policy.limitRoutine || policy.ceiling > 0) ? ", up to " + pounds(minor(policy.ceiling)) + " per review within your permissions" : "") + ".");
  }
  const want = String(op.what || "").toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").trim();
  const hits = policiesOf(world, player).flatMap(p => (p.decisions || []).filter(d => ["approval", "waits"].includes(d.status) && String(d.what).toLowerCase().includes(want)).map(d => ({ company: p.company, id: d.id, what: d.what })));
  if (hits.length !== 1) return fail(hits.length ? "Which one: " + hits.map(h => h.what).join(" or ") + "?" : "Nothing like that is waiting for you.");
  try {
    const result = authoriseProject(world, player, hits[0].company, hits[0].id, { date });
    return result.status === "done" ? done(result.world, result.text) : done(result.world, "Approved. " + result.text);
  } catch (error) { return fail(error.message); }
}
// (Payroll delegation is a business clause of its own: kind "delegate" without a domain.)
const isLife = op => LIFE_KINDS.has(op?.kind) && (op.kind !== "delegate" || Boolean(op.domain));
// Evaluate offers independently against the same snapshot. Only commit the winner.
function bestExecutive(world, op, context, id) {
  const character = normalizeCharacter(world.character);
  const firm = employer(character, op.name);
  if (!firm) return fail("Name one directly controlled company.");
  const choices = [];
  const signed = new Set(rows(world.deals?.deals).filter(d => d.status === "accepted").map(d => d.with?.toLowerCase()));
  for (const contact of rows(world.household?.contacts)) {
    if (!contact.name || !signed.has(contact.name.toLowerCase())) continue;
    const result = appointment(world, character, {name:firm.name, person:contact.name, role:op.role}, context, mostOf("m-directors"));
    if (result.status === "done") choices.push({rating:Number(contact.rating) || 0, result});
  }
  const plant = enterpriseOf(world)?.firms.find(f => f.id === firm.id);
  const candidate = plant?.candidate;
  if (candidate?.role === op.role && !plant.appointment && !rows(plant.executives).some(e => e.role === op.role)) {
    const result = enterpriseAction(world, context.player, context.date, id,
      {type:"hire", firm:firm.id, candidate:candidate.id}, "Booked " + candidate.name + " as " + op.role + " at " + firm.name + " in seven days.");
    if (result.status === "done") choices.push({rating:candidate.rating, result});
  }
  choices.sort((a,b) => b.rating - a.rating);
  if (!choices.length) return fail("No eligible " + op.role + " appointment at " + firm.name + ". Check the vacancy and signed offers or ask me to recruit.");
  if (choices.length > 1 && choices[0].rating === choices[1].rating) return fail("Several candidates rank equally. Name the person to appoint.");
  return choices[0].result;
}

function apply(world, op, context, id) {
  if ((op.direct || op.nextMonth) && (!context.chief || context.shared)) return fail("Give this instruction directly to the chief Advisor.");
  if (op.kind === "watch") {
    const firm = employer(normalizeCharacter(world.character), op.name);
    if (!firm) return fail("Name one directly controlled company to monitor.");
    op = {...op,name:firm.name,companyId:firm.id};
  }
  if (op.kind === "best") return bestExecutive(world, op, context, id);
  if (op.kind === "path") {
    if (!context.chief || context.shared) return fail("Give this instruction directly to the chief.");
    const matches = rows(world.household?.mirrors).filter(m => m.back &&
      [m.name,m.name?.split(" ")[0]].some(n => n && n.toLowerCase() === op.name.toLowerCase()));
    if (matches.length !== 1) return fail("Choose one recruited Mirror by name.");
    const agent = matches[0];
    const order = {id, agent:"mirror:"+agent.form, target:op.target};
    if (op.task === "open confidential access to") Object.assign(order,{kind:"network",task:"access"});
    else if (op.task === "hold weekly meetings for") {
      const groups = rows(world.household?.cults).filter(c=>c.name?.toLowerCase() === op.target.toLowerCase());
      if (groups.length !== 1) return fail("Choose one existing chapter by its full name.");
      Object.assign(order,{kind:"chapter",scope:groups[0].id,task:"gather",cadence:7,volunteers:[]});
    } else Object.assign(order,{kind:"command",task:op.task});
    try {
      const next = issuePath(world,order,context.date);
      if (next === world) return fail("That assignment is already active.");
      return done(next,agent.name+" has the assignment to "+op.task+" "+op.target+".");
    } catch (error) { return fail(error.message); }
  }
  const { player, date } = context;
  // "Revoke Atlas's authority": an AI of his named is paused, and the work handed to it stops (aiOrders.js).
  if (op.kind === "cancel" && op.revoke && aiNamed(world, op.target)) return applyAiOrder(world, { kind: "ai", action: "pause", name: op.target, said: op.said }, { date });
  if (op.kind === "ai") return applyAiOrder(world, op, { date });
  if (op.kind === "company") return companyOrder(world, op, context);
  if (op.kind === "invest") return investOrder(world, op, context, id);
  if (isLife(op)) {
    return applyCommitmentOp(world, op, { player, date, id, state: context.state, advisor: world.ventures?.settings?.manager || "JAX" });
  }
  const { name, units, cost, when } = op;
  const enterprise = enterpriseOf(world);
  if (op.kind === "buy" || op.kind === "sell") {
    const market = enterprise?.market.length ? enterprise.market : marketAt(date);
    const q = market.find(m => same(m.name, name));
    // Preserve explicit scenario instruments, including expired quotes.
    const custom = rows(world.advisorQuotes).some(x => x?.player === player && same(x.name, name));
    if (q && (!custom || enterprise?.market.length)) {
      if (custom && rows(world.advisorOrders?.holdings).some(h => h.player === player && same(h.name,name))) {
        return fail("Both books contain this issuer. Trade the listed position in Ventures.");
      }
      const buy = op.kind === "buy";
      if (!Number.isSafeInteger(units) || units < 1 || !Number.isSafeInteger(op.limit) || op.limit <= 0 ||
          (buy ? q.price > op.limit : q.price < op.limit)) return fail("Quantity or price limit not met. No order placed.");
      return enterpriseAction(world, player, date, id,
        {type:"market", issuer:q.id, price:q.price, date:q.date, side:op.kind, units, limit:op.limit},
        (buy ? "Bought " : "Sold ") + units + " " + q.name + " shares at " + pounds(q.price) + " each. Total " + pounds(q.price * units) + ".");
    }
    // The registry's companies (marketRegistry.js): only one it holds, listed and tradable today, by name, ticker or a
    // former name. An invented name buys nothing.
    if (!custom) {
      const ready = ensureMarket(world, player, date);
      const quote = quoteOf(ready, name, date);
      if (!quote) return fail("No listed company called " + name + ". Nothing bought. I can research it or approach its owners privately.");
      if (!quote.tradable) return fail(quote.name + " cannot be traded today. Nothing bought.");
      const buy = op.kind === "buy";
      if (!Number.isSafeInteger(units) || units < 1 || !Number.isSafeInteger(op.limit) || op.limit <= 0 || (buy ? quote.price > op.limit : quote.price < op.limit)) return fail(quote.name + " is at " + pounds(quote.price) + ": your limit is not met. No order placed.");
      return enterpriseAction(ready, player, date, id, { type: "market", issuer: quote.id, price: quote.price, date, side: op.kind, units, limit: op.limit },
        (buy ? "Bought " : "Sold ") + units + " " + quote.name + " (" + quote.ticker + ") at " + pounds(quote.price) + " each, simulated price. Total " + pounds(quote.price * units) + ".");
    }
    if (op.kind === "sell") return fail("Scenario share sales are unsupported.");
  }
  if (op.kind === "buy") {
    // A scenario must explicitly supply a firm, dated, unlimited unit quote. No guessed issuers or percentage stakes.
    const matches = rows(world.advisorQuotes).filter(q => q?.player === player && same(q.name, name) && q.date === date);
    const [q] = matches;
    if (matches.length !== 1 || typeof q.id !== "string" || !q.id || !q.name || q.currency !== "GBP" || !Number.isSafeInteger(q.priceMinor) || q.priceMinor <= 0 ||
        !Number.isSafeInteger(q.feeMinor) || q.feeMinor < 0) return fail("Share trading is unsupported without one current GBP quote including fees. Nothing bought.");
    if (!Number.isSafeInteger(units) || units <= 0 || !Number.isSafeInteger(op.limit) || q.priceMinor > op.limit) return fail("Invalid quantity or price above your limit. Nothing bought.");
    const total = units * q.priceMinor + q.feeMinor;
    const line = "Bought " + units + " " + q.name + " shares at " + pounds(q.priceMinor) + " each. " + pounds(total) + " paid including fees.";
    const next = pay(world, player, total, line, date);
    if (!next) return fail("Personal funds unavailable or insufficient. Nothing bought.");
    const holdings = rows(world.advisorOrders?.holdings);
    const owns = h => h.player === player && h.issuer === q.id;
    const count = (holdings.find(owns)?.units ?? 0) + units;
    if (!Number.isSafeInteger(count)) return fail("Holding limit reached.");
    return done({ ...next, advisorOrders: { ...world.advisorOrders, holdings: [...holdings.filter(h => !owns(h)), { player, issuer: q.id, name: q.name, units: count }] } }, line);
  }
  if (op.kind === "fund" || op.kind === "launch") {
    const owned = employer(normalizeCharacter(world.character), name);
    const plant = enterprise?.firms.find(f => f.id === owned?.id || same(f.name, name));
    if (plant) {
      if (!owned || plant.id !== owned.id || enterprise.player !== player) return fail("Check company ownership.");
      if (op.kind === "fund") return enterpriseAction(world,player,date,id,
        {type:"invest",firm:plant.id,sum:cost}, "Invested " + pounds(cost) + " in " + plant.name + ".");
      if (normalizeVentures(world.ventures).ventures.some(v => same(v.name,name))) return fail("Ambiguous launch. Choose the product in Ventures.");
      if (when && when !== date) return fail("A factory launch must be requested on its commissioning date.");
      return enterpriseAction(world,player,date,id,{type:"launch",firm:plant.id},
        "Launched " + plant.name + ". Commissioning cost £75,000.");
    }
  }
  if (op.kind === "fund") {
    const firm = companyAccountOf(world.character, name);
    if (!firm || firm.heldBy || firm.parent || firm.stake <= 50 || ["closed", "sold"].includes(firm.status) || !same(firm.name, name) || normalizeCharacter(world.character).businesses.filter(b => same(b.name, name)).length !== 1) return fail("Specify the exact name of one directly owned company with an account.");
    const line = "Transferred " + pounds(cost) + " to " + firm.name + ".";
    const next = pay(world, player, cost, line, date);
    if (!next) return fail("Insufficient personal funds or invalid amount. Nothing transferred.");
    const credit = withMoneyIn(next, player, { amount: cost / 100, company: firm.name, date, text: line });
    if (minor(companyAccountOf(credit.world.character, name)?.bank) !== minor(firm.bank) + cost) return fail("Credit failed. Nothing transferred.");
    const registration = commitmentsOf(world,player).find(item => item.domain === "company" &&
      item.companyId === firm.id && /^robotics$/i.test(item.industry) && ["active","done"].includes(item.status));
    if (registration) {
      try {
        const started = activateRegisteredPlant(credit.world,player,date,firm);
        const plant = enterpriseOf(started).firms.find(f=>f.id===firm.id);
        return done(started,line + (plant.stage === "research" ? " Awaiting research in " + plant.project.tech + "." : " Prototype started."));
      } catch (error) { return fail(error.message + " Nothing transferred."); }
    }
    return done(credit.world, line);
  }
  if (op.kind === "launch") {
    const matches = normalizeVentures(world.ventures).ventures.filter(v => same(v.name, name));
    const [v] = matches;
    const owner = v?.owner && !same(v.owner, player) ? employer(normalizeCharacter(world.character), v.owner) : null;
    if (matches.length !== 1 || !beforeLaunch(v) || (v.owner && !same(v.owner, player) && !owner)) return fail("I need one directly owned, unlaunched venture by name.");
    if (when && (!isGameDate(when) || compareGameDates(when, date) < 0)) return fail("Choose a current or future launch date.");
    const ventures = withLaunch(world.ventures, v.id, when || "now", { date });
    const updated = ventures.ventures.find(item => item.id === v.id);
    if (updated?.stage === "launched") return done({ ...world, ventures }, "Launched " + v.name + ".");
    if (when && updated?.launch === when && v.launch !== when) return done({ ...world, ventures }, "Scheduled " + v.name + " for " + when + ".");
    return fail("Launch unchanged.");
  }
  if (op.kind === "plan") {
    const day = when === "today" ? date : when === "tomorrow" ? addGameDays(date, 1) : when;
    if (!isGameDate(day) || compareGameDates(day, date) < 0 || Number(op.time?.slice(-2)) >= 60) return fail("Choose a valid current or future date and time.");
    if (rows(world.schedule?.plans).some(p => p.date === day && same(p.what, op.what) && (p.time || "") === (op.time || ""))) return fail("Already in your planner.");
    const schedule = withPlan(world.schedule, { id, date: day, what: op.what, time: op.time, kind: "other" });
    const plan = schedule.plans.find(p => p.id === id);
    if (!plan) return fail("Could not add this plan.");
    return done({ ...world, schedule }, "Added to your planner for " + day + " — " + plan.what + ". No invitations sent.");
  }
  const character = normalizeCharacter(world.character);
  if (op.kind === "offer" || op.kind === "sign") {
    const firm = employer(character, name);
    const contacts = rows(world.household?.contacts).filter(p => same(p.name, op.person));
    if (!firm || contacts.length !== 1 || !contacts[0].id) return fail("Specify one known contact and one controlled company.");
    const person = contacts[0].name;
    const about = op.role + " at " + firm.name;
    const deals = rows(world.deals?.deals);
    const existing = deals.filter(d => same(d.with,person) && same(d.about,about) && ["talking","accepted"].includes(d.status));
    if (op.kind === "sign") {
      const [deal] = existing;
      if (existing.length !== 1 || !deal.id || deal.status !== "talking" || !deal.ready || deal.offers?.his || deal.offers?.theirs ||
          deal.terms?.length !== 3 || !deal.terms.some(t => t.point === "Employer" && t.his === firm.name) ||
          !deal.terms.some(t => t.point === "Role" && t.his === op.role) ||
          !deal.terms.some(t => t.point === "Annual salary" && /^£\d+(?:\.\d{1,2})?$/.test(t.his) && Number(t.his.slice(1)) > 0)) {
        return fail("No matching offer accepted by the candidate is ready for signature.");
      }
      const signed = acceptDeal(world.deals, deal.id, {date, on:"his"});
      if (!signed.deals.some(d => d.id === deal.id && d.status === "accepted")) return fail("Signature failed.");
      return done({ ...world, deals:signed }, "Signed " + person + "’s contract for " + about + ". Appointment requires your order.");
    }
    const starts = op.starts || date;
    if (!op.salary || !isGameDate(starts) || compareGameDates(starts,date) < 0 ||
        (op.ends && (!isGameDate(op.ends) || compareGameDates(op.ends,starts) <= 0))) return fail("Check the salary and contract dates.");
    const quiet = deals.find(d => same(d.with,person) && same(d.about,about) && d.status === "quiet");
    if (existing.length || (!quiet && deals.length >= mostOf("m-deals"))) return fail("An offer already exists or the deals book is full.");
    const terms = [["Employer",firm.name],["Role",op.role],["Annual salary","£"+op.salary]].map(([point,his]) => ({point,his,theirs:""}));
    const record = withDeal(world.deals,{id:quiet?.id || id,...(quiet && {moved:date}),with:person,about,status:"talking",turn:"them",starts,ends:op.ends,terms},{date});
    if (!record.deals.some(d => d.id === (quiet?.id || id))) return fail("The offer could not be recorded.");
    return done({ ...world, deals:record }, "Offered " + person + " the " + about + " role at £" + op.salary + " per year. Awaiting their decision.");
  }
  if (op.kind === "hire") return appointment(world, character, op, { player, date }, mostOf("m-directors"));
  if (op.kind === "delegate") return delegatePayroll(world, character, op, { player, date });
  if (op.kind === "float") {
    const firm = employer(character, name);
    if (!firm || firm.stake !== 100 || !FLOAT_SOLD.includes(op.percent) || floatOf(world, firm.name)) return fail("Check ownership, listing status and the permitted float percentage.");
    const next = floatCompany(world, firm.name, op.percent, { date, player });
    const updated = companyAccountOf(next.character, firm.name);
    if (!floatOf(next, firm.name) || updated?.stake !== 100 - op.percent || updated.bank <= firm.bank) return fail("Company ineligible. No shares issued.");
    return done(next, "Floated " + op.percent + "% of " + firm.name + ". Company received " + pounds(minor(updated.bank - firm.bank)) + ".");
  }
  return fail("Unsupported instruction or missing details. Nothing executed for this step.");
}

export function executeAdvisorCommand(world, input, context) {
  const { player, date, round, id, chief, shared } = context;
  const reply = text => ({ world, text });
  if (!chief || shared || !player || !isGameDate(date) || !/^[\w-]{1,70}$/.test(id || "")) return reply("No authority to execute this request.");
  const intent = advisorIntent(input, world);
  if (!intent) return null;
  const orders = world.advisorOrders || {};
  const receipts = rows(orders.receipts);
  const mine = receipts.filter(r => r.player === player);
  const last = mine.at(-1);
  if (intent.query === "worldChanges") {
    return reply(worldChangesReport(world, context.events, date));
  }
  if (intent.query === "office" || intent.query === "company") {
    const character = normalizeCharacter(world.character);
    const name = companyRef(intent.name) ? character.businesses.find(b => b.id === last?.companyId)?.name : intent.name;
    const firm = name && employer(character, name);
    if (!firm) return reply("Specify one directly controlled company.");
    if (intent.query === "company") return reply(firm.name + " balance — " + pounds(minor(firm.bank)) + ".");
    const plant = enterpriseOf(world)?.firms.find(f => f.id === firm.id);
    const current = [...rows(firm.directors), ...rows(plant?.executives)].filter(d => directorRoleOf(d.role) === intent.role.toLowerCase());
    const queued = rows(orders.appointments).filter(x => x.player === player && x.firm === firm.id && x.op.role === intent.role);
    if (plant?.appointment?.role === intent.role) queued.push({starts:plant.appointment.date,op:{person:plant.appointment.name}});
    return reply(firm.name + " " + intent.role + " — " + (current.map(d => d.name).join(", ") || "vacant") + "."
      + queued.map(x => " Scheduled for " + x.starts + " — " + x.op.person + ".").join(""));
  }
  if (intent.query === "payroll") return reply(payrollStatus(world, normalizeCharacter(world.character), player, date, intent.name));
  if (intent.query === "afford") {
    const balance = fortuneOf(world,player);
    if (balance == null) return reply("No personal balance available.");
    const left = minor(balance) - intent.cost;
    return reply((left >= 0 ? "Yes. " : "No. ") + "Personal funds " + pounds(minor(balance)) +
      (left >= 0 ? ". Remaining after funding " : ". Shortfall ") + pounds(Math.abs(left)) + ".");
  }
  if (intent.query === "balance") {
    const balance = fortuneOf(world, player);
    return reply(balance == null ? "No personal balance available." : "Personal balance " + pounds(minor(balance)) + ".");
  }
  if (intent.query === "shares") {
    const e = enterpriseOf(world);
    const listed = e?.player === player ? [...e.market, ...rows(e.privateHoldings)] : [];
    const stakes = new Map(portfolioReport(world).map(r => [r.id, r]));
    const positions = listed.filter(m => m.units > 0).map(m => { const r = stakes.get(m.id); return m.name + " × " + m.units + (r?.acquired ? " (taken over: now your company)" : r && r.stake >= 0.001 ? " (" + Math.round(r.stake * 1000) / 10 + "%" + (boardRoleOf(r.stake) ? ", board " + boardRoleOf(r.stake) : "") + ", return " + r.returnPct + "%)" : ""); });
    for (const m of rows(e?.mandates).filter(x => x.active)) { const r = mandateReturn(e, m); positions.push(m.manager.name + "'s mandate: worth " + pounds(r.value) + ", " + (r.gain >= 0 ? "up " : "down ") + pounds(Math.abs(r.gain))); }
    for (const h of rows(orders.holdings).filter(h => h.player === player)) positions.push(h.name + " × " + h.units + " (scenario)");
    return reply(positions.join(", ") || "No share purchases recorded.");
  }
  if (intent.confirm) {
    if (rows(orders.processed).some(r => r.id === id)) return reply("This order was already processed.");
    const held = proposalsOf(world, player).filter(p => p.status === "held").at(-1);
    if (!held) return reply("Nothing is waiting for your go-ahead. Tell me what you want done.");
    const vehicle = held.lines?.length===1 && held.lines[0].match(/^\[CHARACTER\] item add \| name: ([^|]+) \| category: (?:Cars?|Vehicles?) \| price: /i);
    if (vehicle && (held.date!==date || rows(world.character?.possessions).some(item=>same(item.name,vehicle[1]))))
      return reply("That vehicle quote is stale or the vehicle is already owned. Nothing purchased.");
    const confirmed = confirmProposal(world, player, { date });
    const next = { ...confirmed.world, advisorOrders: { ...confirmed.world.advisorOrders, processed: [...rows(orders.processed).filter(r => r.date === date && r.round === round), { id, date, round }] } };
    return { world: next, text: "Going ahead with " + (confirmed.lines.length === 1 ? "the change" : "the " + confirmed.lines.length + " changes") + " we discussed.", fileLines: confirmed.lines };
  }
  if (intent.query === "outlook") {
    const ready = ensureMarket(world, player, date);
    const e = enterpriseOf(ready);
    if (!futureKnowledgeOf(ready).known) return reply("Nobody can know that. By momentum: " + picksOf(e, date, { top: 3 }).map(x => x.issuer.name).join(", ") + ".");
    const best = sectorOutlook(e, date).slice(0, 3).map(x => x.label + " (" + (x.change > 0 ? "+" : "") + x.change + "% demand)").join(", ");
    return reply("From what you remember of the next six months: " + best + ". The companies to hold: " + picksOf(e, date, { foresight: true, top: 3 }).map(x => x.issuer.name + " (" + x.issuer.ticker + ")").join(", ") + ".");
  }
  if (intent.query === "market" || intent.query === "quote") {
    const ready = ensureMarket(world, player, date);
    const e = enterpriseOf(ready);
    if (intent.query === "quote") {
      const q = quoteOf(ready, intent.name, date);
      return reply(q ? q.name + " (" + q.ticker + ") " + pounds(q.price) + " on " + date + ", simulated" + (q.drivers.length ? ": " + q.drivers.map(d => d.label + " (" + (d.effect > 0 ? "+" : "") + d.effect + "%)").join(", ") : "") + "." : "No listed company called " + intent.name + ". I can research it or approach its owners privately.");
    }
    const found = searchIssuers(e, intent.name, { date }).filter(x => x.listedNow).slice(0, 8);
    if (!found.length) return reply("Nothing listed matches " + intent.name + ". Sectors: " + SECTORS.map(x => x.label).join(", ") + ".");
    return reply(found.map(x => { const q = quoteOf(ready, x.id, date); return x.name + " (" + x.ticker + ", " + (x.location || "UK") + ") " + pounds(q.price); }).join("\n") + "\nSimulated prices, not real quotes.");
  }
  if (intent.query === "missed") return reply(missedReport(world, player));
  if (intent.query === "commitments") return reply(commitmentsReport(world, player));
  if (intent.query === "progress") {
    const found = findTarget(world, player, intent.name);
    if (found.options) return reply("Which one: " + found.options.join(" or ") + "?");
    const item = found.item || commitmentsOf(world, player).filter(x => !isLive(x)).reverse().find(x => findTarget({ advisorOrders: { commitments: [{ ...x, status: "active" }] } }, player, intent.name).item);
    if (!item) return reply("I have nothing on record about " + intent.name + ".");
    return reply(describe(item) + " — " + (item.status === "done" ? "done" + (item.ended ? " on " + item.ended : "") : item.status) +
      (Number.isFinite(item.progress) && item.status !== "done" ? ", " + Math.round(item.progress) + "%" : "") +
      (item.eventDate ? ", booked for " + item.eventDate : "") + (item.hired ? ", " + item.hired + " hired" : "") + ".");
  }
  if (intent.query === "recent") return reply([...mine.slice(-3), ...rows(orders.outcomes).filter(x => x.player === player).slice(-2)].sort((a,b) => compareGameDates(a.date,b.date)).map(r => r.date + " — " + r.text).join("\n") || "No committed Advisor orders yet.");
  const prior = mine.find(r => r.id === id);
  if (prior) return { ...reply(prior.text), recordChangeId: prior.id };
  if (rows(orders.processed).some(r => r.id === id) || rows(world.recordChanges).some(r => r.id === id)) return reply("This order was already processed or undone.");
  if (intent.undo) {
    if (!last || last.date !== date || last.round !== round) return reply("No Advisor order to undo this turn.");
    const plan = undoPlanFor(world,last.id);
    if (plan.blocked) return reply(plan.blocked);
    if (plan.entries.length !== 1 || plan.entries[0].player !== player || plan.entries[0].source !== "Advisor")
      return reply("Other changes depend on this order. Review them in Changes before undoing.");
    const back = undoRecordChange(world,last.id,{at:date});
    if (back.blocked) return reply(back.blocked);
    // Retain both delivery IDs so replaying a delayed undo cannot unwind another order.
    const processed = [...rows(orders.processed).filter(r => r.date === date && r.round === round),{id,date,round}];
    return {world:{...back.world,advisorOrders:{...back.world.advisorOrders,processed}},text:"Undid the last Advisor order and restored its affected records."};
  }
  if (intent.retry && (!last?.pending?.length || last.date !== date || last.round !== round)) return reply("No unfinished steps from a committed order this turn.");
  const steps = intent.retry ? last.pending : intent.clauses;
  if (steps.length > 8 || (intent.atomic && steps.length < 2)) return reply("Please specify between two and eight steps for a combined order.");
  let next = world;
  const messages = [];
  const pending = [];
  let blocked = false;
  const state = { companyId:last?.companyId };
  // A retry keeps the ids its steps had the first time, so a step done then is never done again under a new id.
  for (const [index, original] of steps.entries()) {
    let step = original;
    if (step.domain === "company") {
      state.companyId = "";
      state.company = "";
      state.founding = true;
    }
    const field = step.domain === "recruit" || step.kind === "company" ? "company" : "name";
    const related = (["fund","best","hire","company","watch"].includes(step.kind) || step.domain === "recruit") && companyRef(step[field]);
    const launch = step.nextMonth && (state.founding || step.companyId != null || state.companyId);
    const binding = step.companyId ?? state.companyId;
    const firm = binding && normalizeCharacter(next.character).businesses.find(b => b.id === binding);
    if (related || launch) step = {...step, companyId:binding || ""};
    const resolved = related && firm ? {...step, [field]:firm.name} : step;
    const stepId = intent.retry && step.stepId ? step.stepId : id + "-" + index;
    const result = blocked && step.dependent ? fail("Deferred until the previous step succeeds.") :
      (related || launch) && (!firm || employer(normalizeCharacter(next.character), firm.name)?.id !== binding)
        ? fail("Which company? No current company could be verified for this step.")
        : apply(next, resolved, { ...context, state }, stepId);
    blocked = result.status !== "done";
    if (blocked) {
      if (intent.atomic) return reply("Combined order cancelled. Nothing changed. " + result.text);
      // A life order keeps its first id and what it belonged to ("remind me an hour before" that invitation).
      pending.push(isLife(step) ? { ...step, stepId, ...(step.kind === "reminder" && !step.ref && state.last ? { ref: state.last } : {}) } : step);
    } else {
      next = result.world;
      if (["fund","best","hire","company","watch"].includes(step.kind) && resolved[field]) {
        state.companyId = employer(normalizeCharacter(next.character), resolved[field])?.id;
      }
    }
    messages.push(result.text);
  }
  const text = messages.join(" ");
  if (next === world) return reply(text);
  const entry = { player, date, round, id, text, pending, companyId:state.companyId };
  // The UI rejects requests from another turn. Keep IDs for this entire turn even after recap eviction.
  const processed = [...rows(orders.processed).filter(r => r.date === date && r.round === round), { id, date, round }];
  next = { ...next, advisorOrders: { ...next.advisorOrders, processed, receipts: [...receipts, entry].slice(-40) } };
  return { world: withRecordChange(world, next, { id, messageId: id, player, date, round, source: "Advisor" }), text, recordChangeId: id };
}

// The [ORDER] lines a model wrote for an order of his (advisorProposals.js), each read by the same parser as his own
// words and done by the same writers: only what the game can do is done, each step once (by `id` and its place), and
// anything else is reported as not done. No record change of its own: the filing that called it enters one.
// { world, notes, done, refused }.
export function applyOrderLines(world, texts, { player, date, round = 0, id }) {
  const notes = [];
  let next = world;
  let done = 0;
  let refused = 0;
  const ran = new Set(rows(world.advisorOrders?.orderLines));
  for (const [line, said] of rows(texts).entries()) {
    const intent = advisorIntent(said);
    if (!intent?.clauses?.length) { refused += 1; notes.push("Not done (not something I can do directly): " + said); continue; }
    const state = {};
    for (const [index, step] of intent.clauses.entries()) {
      const stepId = id + "-o" + line + "-" + index;
      if (ran.has(stepId)) continue;
      const result = step.kind === "unknown" ? fail("Not done (not something I can do directly): " + (step.said || said)) : apply(next, step, { player, date, round, id: stepId, state }, stepId);
      if (result.status === "done") { next = result.world; done += 1; ran.add(stepId); } else refused += 1;
      notes.push(result.text);
    }
  }
  if (done) next = { ...next, advisorOrders: { ...next.advisorOrders, orderLines: [...ran].slice(-200) } };
  return { world: next, notes, done, refused };
}
