/*! Open Historia — delegated path orders. AGPL-3.0-or-later (see LICENSE). */
import { ageOn } from "./ages.js";
import { addGameDays, compareGameDates, isCanonicalGameDate } from "./gameDates.js";

export const pathsOf = world => world.paths ?? { orders: [], access: [] };
const key = value => String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
const mirrorId = m => "mirror:" + m.form;
export const agentsOf = (world, date, form) => {
  const mirrors = world.household?.mirrors || [];
  const people = (world.circle?.people || []).filter(p => p.id && p.status === "active" &&
    ageOn(p.born, date) >= 18 && !mirrors.some(m => key(m.name) === key(p.name)) &&
    (p.group === "secret" && p.deal || p.standing === "close" && /^(devoted|loyal|absolute|unwavering)$/i.test(p.loyalty)));
  return [
    ...mirrors.filter(m => m.form === form && m.back === true).map(m => ({ id: mirrorId(m), name: m.name, role: m.job, form })),
    ...people.map(p => ({ id: "circle:" + p.id, name: p.name, role: p.role || p.title, loyalty: p.loyalty })),
  ];
};

// Private projections are opt-in. Never append these records to a public prompt.
export function briefFor(world, viewer) {
  if (!viewer) return [];
  return pathsOf(world).orders.filter(o => o.kind === "network" &&
    (viewer === "player" || o.agent === viewer || o.informed.includes(viewer)));
}

const routeFor = (paths, order) => paths.access.find(a => a.agent === order.agent && key(a.target) === key(order.target));
function planNetwork(world, order) {
  const agent = agentsOf(world, order.date, "architect").find(a => a.id === order.agent);
  if (!agent) throw Error("Choose a returned Mirror or a trusted adult ally.");
  const route = routeFor(pathsOf(world), order);
  if (!["access", "audience", "backing"].includes(order.task)) throw Error("Choose an assignment.");
  if (order.task !== "access" && !route) throw Error("Establish access with this ally first.");
  if (order.task === "backing" && !route.audiences) throw Error("Arrange a private audience first.");
  return { ...order, name: agent.name, informed: [], role: agent.role, loyalty: agent.loyalty || "Returned Mirror",
    due: addGameDays(order.date, route ? 1 : agent.form ? 2 : 7) };
}

function finishNetwork(world, order) {
  if (!agentsOf(world, order.due, "architect").some(a => a.id === order.agent)) return { world, status: "recalled" };
  const paths = pathsOf(world);
  const prior = routeFor(paths, order);
  const route = prior || { agent: order.agent, target: order.target, since: order.due, audiences: 0, backing: 0, trust: 0 };
  const next = { ...route, trust: Math.min(100, route.trust + 10),
    audiences: route.audiences + Number(order.task === "audience"), backing: route.backing + Number(order.task === "backing") };
  const result = { access: prior ? "Renewed direct access" : "Opened a direct channel. Private audiences now available",
    audience: "Arranged a private audience. You can request backing", backing: "Secured a confidential endorsement" }[order.task];
  return { world: { ...world, paths: { ...paths, access: [...paths.access.filter(a => a !== prior), next] } }, result };
}

const handlers = { network: [planNetwork, finishNetwork] };
export function issuePath(world, input, date) {
  const paths = pathsOf(world);
  const id = input.id;
  if (!isCanonicalGameDate(date) || typeof id !== "string" || !id || id.length > 120) throw Error("Missing order ID or game date.");
  if (paths.orders.some(o => o.id === id)) return world;
  const target = String(input.target || "").trim().slice(0, 100);
  if (!target || !Object.hasOwn(handlers, input.kind)) throw Error("Choose an objective.");
  const order = handlers[input.kind][0](world, { id, date, target, kind: input.kind, agent: input.agent, task: input.task, status: "active" }, input);
  if (paths.orders.some(o => o.status === "active" && o.kind === order.kind && o.agent === order.agent &&
    o.task === order.task && key(o.target) === key(target))) return world;
  return { ...world, paths: { ...paths, orders: [...paths.orders, order] } };
}

export function revisePath(world, id, date, inform = "") {
  const paths = pathsOf(world);
  const orders = paths.orders.map(o => {
    if (o.id !== id || !isCanonicalGameDate(date) || compareGameDates(date, o.date) < 0) return o;
    if (!inform) return o.status === "active" ? { ...o, status: "cancelled", ended: date } : o;
    if (o.kind !== "network" || o.informed.includes(inform) || !agentsOf(world, date, "architect").some(a => a.id === inform)) return o;
    return { ...o, informed: [...o.informed, inform] };
  });
  return { ...world, paths: { ...paths, orders } };
}

// The order itself is the receipt. Settle chronologically to the actual stop.
export function advancePaths(world, stop) {
  if (!world.paths || !isCanonicalGameDate(stop)) return world;
  let next = world;
  for (;;) {
    const order = next.paths.orders.filter(o => o.status === "active" && Object.hasOwn(handlers, o.kind) &&
      isCanonicalGameDate(o.due) && compareGameDates(o.due, stop) <= 0).sort((a,b) => compareGameDates(a.due,b.due))[0];
    if (!order) return next;
    const { world: changed, status = "complete", result, repeat } = handlers[order.kind][1](next, order);
    const receipt = { ...order, status, result: result || "Delegate unavailable", ended: order.due, ...repeat };
    next = { ...changed, paths: { ...changed.paths, orders: changed.paths.orders.map(o => o.id === order.id ? receipt : o) } };
  }
}
