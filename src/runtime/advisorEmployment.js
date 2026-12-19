// Employment decisions use existing signed deals and named contacts. No inferred acceptance.
import { aisOf, powerAtWork } from "./ais.js";
import { addGameMonths, compareGameDates, isGameDate } from "./gameDates.js";
import { directorEffect, directorRoleOf } from "./ventures.js";

const list = value => Array.isArray(value) ? value : [];
const same = (a,b) => !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();
const reject = text => ({ status: "declined", text });
const eligible = b => b.id && b.account && !b.heldBy && !b.parent && b.stake > 50 && !["closed","sold"].includes(b.status);
export function employer(character, name) {
  const firms = character.businesses.filter(eligible);
  const matches = !name ? firms : firms.filter(b => same(b.name, name) || (b.kind && same("the " + b.kind + " firm", name)));
  if (matches.length !== 1 || character.businesses.filter(b => b.id === matches[0].id || same(b.name, matches[0].name)).length !== 1) return null;
  return matches[0];
}
function agentFor(character, company, name) {
  const matches = aisOf(character).filter(ai => same(ai.name, name));
  const [ai] = matches;
  return matches.length === 1 && aisOf(character).filter(x => x.id === ai.id).length === 1 && powerAtWork(character, ai) > 0 &&
    (!ai.job.kind || ai.job.kind === "everything" || (ai.job.kind === "company" && same(ai.job.company, company.name))) ? ai : null;
}
// A company keeps its active instruction plus at most one future handover.
// Changing the responsible agent never changes the salary writer or their other jobs.
function dutyAt(world, player, firm, date) {
  const duty = list(world.advisorOrders?.payroll).find(x => x.player === player && x.firm === firm.id);
  if (!duty || !isGameDate(duty.starts)) return null;
  return compareGameDates(duty.starts, date) <= 0 ? duty : duty.previous || null;
}

export function delegatePayroll(world, character, op, {player, date}) {
  const firm = employer(character, op.name);
  if (!firm) return reject("Which directly controlled company account should handle payroll?");
  const payroll = list(world.advisorOrders?.payroll);
  const others = payroll.filter(x => x.player !== player || x.firm !== firm.id);
  const existing = payroll.find(x => x.player === player && x.firm === firm.id);
  const current = dutyAt(world, player, firm, date);
  const now = !op.when || op.when === "today" || op.when === "now";
  const starts = now ? date : op.when === "next month" ? addGameMonths(date, 1).replace(/-\d\d$/, "-01") : op.when;
  if (!isGameDate(starts) || compareGameDates(starts, date) < 0) return reject("Choose today or a future payroll date.");
  if (op.previous && !same(existing?.name, op.previous)) return reject("The named payroll manager has changed. Nothing replaced.");
  if (op.remove && !existing?.agent) return reject("No payroll delegation to cancel.");
  if (!op.remove && existing?.agent && !op.replace) return reject("Payroll is assigned to " + existing.name + ". Use replace to change the manager.");
  const ai = op.remove ? null : agentFor(character, firm, op.person);
  if (!op.remove && !ai) return reject("I need one available AI authorised for this company. Payroll unchanged.");
  if (ai && ai.id === existing?.agent && starts === existing.starts) return reject("Payroll already assigned for that date.");
  const assignment = { player, firm: firm.id, company: firm.name, agent: ai?.id || "", name: ai?.name || "", starts };
  if (current?.agent && compareGameDates(starts, date) > 0) {
    const { previous, ...active } = current;
    assignment.previous = active;
  }
  const keep = ai || assignment.previous;
  return { status: "done", world: { ...world, advisorOrders: { ...world.advisorOrders, payroll: keep ? [...others, assignment] : others } },
    text: ai ? ai.name + " will handle payroll for " + firm.name + " from " + starts + ". No early payments."
      : "Payroll delegation for " + firm.name + " ends on " + starts + ". Normal salary payments continue." };
}

export function payrollAgent(world, character, player, firm, date) {
  const duty = dutyAt(world, player, firm, date);
  if (!duty?.agent || !eligible(firm) || !same(duty.company, firm.name)) return "";
  const ai = agentFor(character, firm, duty.name);
  return ai?.id === duty.agent ? ai.name : "";
}

export function payrollStatus(world, character, player, date, name) {
  const firm = employer(character, name);
  if (!firm) return "Specify one company for payroll.";
  const duty = dutyAt(world, player, firm, date);
  const next = list(world.advisorOrders?.payroll).find(x => x.player === player && x.firm === firm.id && compareGameDates(x.starts, date) > 0);
  const handler = payrollAgent(world, character, player, firm, date);
  const latest = list(world.advisorOrders?.payrollReports).find(x => x.player === player && x.firm === firm.id);
  return [firm.name + " payroll — " + (handler || (duty?.agent ? "normal processing while " + duty.name + " is unavailable" : "normal processing")) + ".",
    next && (next.name || "Normal processing") + " from " + next.starts + ".",
    latest && latest.text].filter(Boolean).join(" ");
}

// Collect only payments actually made. A failed handover leaves salaries running and is visible in the report.
export function payrollReport(world, character, player, company, date, due, paid) {
  const duty = dutyAt(world, player, company, date);
  if (!duty?.agent) return world;
  const by = payrollAgent(world, character, player, company, date);
  const money = amount => "£" + (amount / 100).toFixed(2);
  const text = company.name + " payroll on " + date + " — " + (by || "normal processing, " + duty.name + " unavailable")
    + " paid " + money(paid) + " of " + money(due) + (paid < due ? ". Shortfall " + money(due - paid) : "") + ".";
  const orders = world.advisorOrders;
  const reports = list(orders.payrollReports).filter(r => r.player !== player || r.firm !== company.id);
  return { ...world, advisorOrders: { ...orders, payrollReports: [...reports, { player, firm: company.id, date, text }] } };
}

const unsigned = "No matching accepted employment agreement could be verified. The post is unchanged. Would you like to prepare an offer?";
function agreed(deal, point) {
  const terms = list(deal.terms).filter(t => same(t.point, point));
  return terms.length === 1 && same(terms[0].his, terms[0].theirs) ? terms[0].his : "";
}

// A deal carrying its own pay runs through deal settlement. Never pay it again as a salary.
export function appointment(world, character, op, {player, date}, limit, scheduled = null) {
  const firm = employer(character, op.name);
  const contacts = list(world.household?.contacts).filter(p => p.id && same(p.name, op.person));
  if (!firm || contacts.length !== 1) return reject(unsigned);
  const person = contacts[0];
  const directors = list(firm.directors);
  if (directors.length >= limit || directors.some(d => same(d.name, person.name) || directorRoleOf(d.role) === op.role.toLowerCase())) return reject("Director conflict at " + firm.name + ". The post is unchanged.");
  const matches = list(world.deals?.deals).filter(d => d.id && d.status === "accepted" && !d.pay && !d.ends &&
    isGameDate(d.signed) && compareGameDates(d.signed, date) <= 0 && same(d.with, person.name) &&
    same(agreed(d, "Employer"), firm.name) && same(agreed(d, "Role"), op.role));
  const [deal] = matches;
  if (matches.length !== 1) return reject(unsigned);
  const amount = String(agreed(deal, "Annual salary")).match(/^£(\d{1,10}(?:\.\d{1,2})?)$/);
  const starts = deal.starts || deal.signed;
  if (!amount || !(Number(amount[1]) > 0) || !isGameDate(starts) || compareGameDates(starts, deal.signed) < 0) return reject(unsigned);
  const salary = Number(amount[1]);
  if (scheduled && (scheduled.firm !== firm.id || scheduled.contact !== person.id || scheduled.deal !== deal.id ||
      scheduled.starts !== starts || scheduled.salary !== salary)) return reject("Contract changed. Appointment cancelled.");
  const queued = list(world.advisorOrders?.appointments);
  if (!scheduled && queued.some(x => x.player === player && x.firm === firm.id && (x.op.role === op.role || x.contact === person.id))) return reject("An appointment is already scheduled for that person or role.");
  if (compareGameDates(starts, date) > 0) {
    const entry = { player, firm: firm.id, contact: person.id, deal: deal.id, starts, salary, op };
    return { status: "done", world: { ...world, advisorOrders: { ...world.advisorOrders, appointments: [...queued, entry] } },
      text: "Scheduled " + person.name + " as " + op.role + " at " + firm.name + " for " + starts + ", subject to a vacancy." };
  }
  const director = { name: person.name, role: op.role, salary };
  const businesses = character.businesses.map(b => b.id === firm.id ? { ...b, directors: [...directors, director] } : b);
  return { status: "done", world: { ...world, character: { ...character, businesses } },
    text: "Appointed " + person.name + " as " + op.role + " at " + firm.name + ". " + directorEffect(director).text + "." };
}

export function settleAppointments(world, player, date, normalize, limit) {
  const queued = list(world.advisorOrders?.appointments);
  const due = queued.filter(x => x.player === player && isGameDate(x.starts) && compareGameDates(x.starts, date) <= 0);
  const joined = [];
  if (!due.length) return { world, joined };
  let next = world;
  const outcomes = list(world.advisorOrders.outcomes).slice();
  for (const entry of due) {
    const result = appointment(next, normalize(next.character), entry.op, { player, date: entry.starts }, limit, entry);
    if (result.world) {
      next = result.world;
      joined.push(entry);
    }
    outcomes.push({ player, date: entry.starts, text: result.text });
  }
  return { world: { ...next, advisorOrders: { ...next.advisorOrders, appointments: queued.filter(x => !due.includes(x)), outcomes: outcomes.slice(-20) } }, joined };
}
