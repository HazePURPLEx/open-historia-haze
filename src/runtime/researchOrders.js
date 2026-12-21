// Work from the science tree and the player's own mandates. Never interpret saved prose.
// The caller supplies Science's name key and a view including technologies known by standing.
import { aiMay, aisOf, powerAtWork } from "./ais.js";

const rows = value => Array.isArray(value) ? value : [];
export const canLeadResearch = (world, who) => {
  if (who?.kind !== "ai") return true;
  const matches = aisOf(world.character).filter(ai => ai.id === who.id);
  return matches.length === 1 && aiMay(matches[0], "research") && powerAtWork(world.character, matches[0]) > 0;
};

export function researchWork(world, player) {
  const orders = rows(world?.advisorOrders?.commitments).filter(row =>
    row?.kind === "delegate" && row.domain === "research" && row.status === "active");
  const mine = orders.filter(row => player && row.player === player && canLeadResearch(world, row.assignee));
  // Older saves could carry research without an order. Preserve that setting.
  return { goals: mine.filter(row => row.focus), general: !orders.length || mine.some(row => !row.focus) };
}

export function researchPlan(view, focus, key, mode = "") {
  const tree = new Map(view.tree.map(tech => [key(tech.name), tech]));
  const known = new Map(view.discoveries.map(row => [key(row.name), row]));
  const target = mode !== "field" && tree.get(key(focus));
  if (target && known.has(key(target.name))) return { done:true, date:known.get(key(target.name)).date };
  const field = !target && mode !== "tech" && view.settings.fields.find(row => key(row.name) === key(focus));
  if (!target && !field) return { error:"Choose a technology or field listed in Science." };
  const roots = target ? [target] : view.tree.filter(tech => key(tech.field) === key(field.name)).sort((a,b) => a.tier-b.tier);
  // Validate a whole dependency path before authorising even its first paid step.
  const visiting = new Set(), checked = new Map(), candidates = new Set();
  const inspect = name => {
    const id = key(name);
    if (known.has(id)) return "";
    if (checked.has(id)) return checked.get(id);
    if (visiting.has(id)) return "Circular prerequisite at " + name + ".";
    const tech = tree.get(id);
    if (!tech) return "Missing prerequisite in Science — " + name + ".";
    if (tech.tier >= view.settings.grantedFrom) return name + " requires a grant.";
    visiting.add(id);
    const error = tech.requires.map(inspect).find(Boolean) || "";
    visiting.delete(id);
    checked.set(id, error);
    return error;
  };
  const collect = tech => {
    if (known.has(key(tech.name)) || candidates.has(tech)) return;
    for (const need of tech.requires) if (!known.has(key(need))) collect(tree.get(key(need)));
    candidates.add(tech);
  };
  let blocker = "";
  for (const tech of roots) {
    const error = inspect(tech.name);
    if (error) blocker ||= error;
    else collect(tech);
  }
  if (target && blocker) return { error:blocker };
  const available = [...candidates].filter(tech => tech.requires.every(name => known.has(key(name))));
  return { mode:target ? "tech" : "field", name:(target || field).name, available, blocker };
}

// Resolve the outcome after Science has applied billing, standing and discoveries.
// Finishing an order doesn't disable independently enabled automatic labs.
export function reviewResearch(world, player, view, date, key) {
  const { goals, general } = researchWork(world, player);
  if (!goals.length) return world;
  const updates = new Map(), report = [];
  for (const goal of goals) {
    const plan = researchPlan(view, goal.focus, key, goal.goalMode);
    if (plan.done) {
      const ended = plan.date || date;
      const result = "Research goal reached — " + goal.focus + ".";
      updates.set(goal, { ...goal, status:"done", ended, result, detail:result });
      report.push({ id:goal.id + "-complete", player, date:ended, ref:goal.id, source:goal.assignee?.name || "Advisor", text:result });
      continue;
    }
    const active = view.research.filter(project => plan.available?.some(tech => key(tech.name) === key(project.tech)));
    const detail = active.map(project => project.tech + " " + Math.round(project.progress) + "%" +
      (project.funding === "paused" ? " (paused)" : project.stalled ? " (stalled)" : "")).join(", ") ||
      plan.error || (plan.available?.length ? "Waiting for a free lab for " + plan.available[0].name + "." :
        plan.blocker || "Waiting for new work in " + goal.focus + ".");
    updates.set(goal, { ...goal, detail });
  }
  const orders = world.advisorOrders, last = orders.lastSettlement;
  const finished = !general && goals.length === report.length;
  const science = finished ? { ...world.science, settings:{ ...world.science.settings, carryOn:false } } : world.science;
  return { ...world, science, advisorOrders:{ ...orders,
    commitments:orders.commitments.map(row => updates.get(row) || row),
    ...(report.length && last?.player === player && last.to === date
      ? { lastSettlement:{ ...last, report:[...rows(last.report), ...report] } } : {}),
  } };
}
