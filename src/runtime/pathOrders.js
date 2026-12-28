/*! Open Historia — delegated path orders. AGPL-3.0-or-later (see LICENSE). */
import {findIssuer,isListedOn,priceOn} from "./marketRegistry.js";
import {isWaitingOnHim,withText} from "./phoneTexts.js";
import { withStage } from "./warlordsLedgerRecords.js";
import { powerIsOff } from "./character.js";
import { planChapter, finishChapter } from "./pathChapters.js";
import { mayBeAgent } from "./addedLimitsInUse.js";
import { addGameDays, compareGameDates, isCanonicalGameDate } from "./gameDates.js";

export const pathsOf = world => Array.isArray(world.paths?.orders) && Array.isArray(world.paths.access)
  ? world.paths : { orders: [], access: [] };
const key = value => String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
const mirrorId = m => "mirror:" + m.form;
export const agentsOf = (world, date, form) => {
  const mirrors = world.household?.mirrors || [];
  const people = (world.circle?.people || []).filter(p => p.id && p.status === "active" &&
    mayBeAgent(p, date) && !mirrors.some(m => key(m.name) === key(p.name)) &&
    (p.group === "secret" && p.deal || p.standing === "close" && /^(devoted|loyal|absolute|unwavering)$/i.test(p.loyalty)));
  return [
    ...mirrors.filter(m => m.form === form && m.back === true).map(m => ({ id: mirrorId(m), name: m.name, role: m.job, form })),
    ...people.map(p => ({ id: "circle:" + p.id, name: p.name, role: p.role || p.title, loyalty: p.loyalty })),
  ];
};

// Private projections are opt-in. Never append these records to a public prompt.
export function briefFor(world, viewer) {
  if (!viewer) return [];
  const orders = pathsOf(world).orders.filter(o => o.kind === "network");
  if (viewer === "player") return orders;
  return orders.filter(o => o.agent === viewer || o.informed.includes(viewer))
    .map(({ id, date, task, target, status, due, result }) => ({ id, date, task, target, status, due, result }));
}

const routeFor = (paths, order) => paths.access.find(a => a.agent === order.agent && key(a.target) === key(order.target));
function planNetwork(world, order) {
  const agent = agentsOf(world, order.date, "architect").find(a => a.id === order.agent);
  if (!agent) throw Error("Choose a returned Mirror or a trusted adult ally.");
  const route = routeFor(pathsOf(world), order);
  if (!["access", "audience", "backing"].includes(order.task)) throw Error("Choose an assignment.");
  if (order.task !== "access" && !route) throw Error("Establish access with this ally first.");
  if (order.task === "backing" && !route.audiences) throw Error("Arrange a private audience first.");
  return { ...order, name: agent.name, informed: [], role: agent.role || "", loyalty: agent.form ? "Returned Mirror" : agent.loyalty || "By agreement",
    due: addGameDays(order.date, route ? 1 : agent.form ? 2 :
      pathsOf(world).access.some(a => a.agent === order.agent && a.trust >= 30) ? 3 : 7) };
}

// The target is pinned when the channel opens. A later rename is fine,
// a fresh listing with the old name must never inherit this assignment.
function followChannels(world,stop) {
  const enterprise=world.ventures?.enterprise;
  if (!enterprise?.registry?.issuers?.length) return world;
  for(const channel of world.paths.access){
    if(!channel.watch || channel.reviewed || compareGameDates(channel.watch.due,stop)>0) continue;
    const {issuer:id}=channel.watch;
    const personal=world.household?.personal?.find(p=>"circle:"+p.id===channel.agent);
    const due=isCanonicalGameDate(personal?.busyUntil) && compareGameDates(personal.busyUntil,channel.watch.due)>=0
      ? addGameDays(personal.busyUntil,1) : channel.watch.due;
    if(compareGameDates(due,stop)>0) continue;
    const asset=enterprise.registry.issuers.find(i=>i.id===id);
    const order=world.paths.orders.find(o=>o.id===channel.id && o.status==="complete" && o.agent===channel.agent);
    const agent=order && agentsOf(world,due,"architect").find(a=>a.id===channel.agent && key(a.name)===key(order.name));
    const cards=agent && world.circle?.people?.filter(p=>key(p.name)===key(agent.name));
    const available=agent && cards?.length===1 && (!personal?.name || key(personal.name)===key(agent.name));
    let orders=world.paths.orders;
    if(available && isListedOn(asset,due) && !asset.model){
      const {price}=priceOn(enterprise.registry,asset,due);
      const text=asset.name+" · £"+(price/100).toFixed(2)+" per share on "+due+
        ". "+(asset.debt>0.3 ? "Review debt before seeking backing." : "Debt is modest. A private audience is available.");
      const intel={issuer:id,date:due,price};
      orders=orders.map(o=>o===order?{...o,intel,result:o.result+". "+text}:o);
      if(world.phone && world.phone.settings?.often!=="never" && !isWaitingOnHim(world.phone,agent.name,due)){
        world={...world,phone:withText(world.phone,{author:agent.name},{from:"them",date:due,
          text:"I’ve checked the figures. The details are in your private network report."})};
      }
    }
    const access=world.paths.access.map(a=>a===channel?{...a,reviewed:due}:a);
    world={...world,paths:{...world.paths,orders,access}};
  }
  return world;
}

function finishNetwork(world, order) {
  if (!agentsOf(world, order.due, "architect").some(a => a.id === order.agent)) return { world, status: "recalled" };
  const paths = pathsOf(world);
  const prior = routeFor(paths, order);
  const route = prior || { agent: order.agent, target: order.target, since: order.due, audiences: 0, backing: 0, trust: 0 };
  const next = { ...route, id: route.id || order.id, trust: Math.min(100, route.trust + 10),
    audiences: route.audiences + Number(order.task === "audience"), backing: route.backing + Number(order.task === "backing") };
  if (!prior && order.agent.startsWith("circle:")) {
    const enterprise=world.ventures?.enterprise;
    const issuer=findIssuer(enterprise,order.target);
    if (issuer && !issuer.model && isListedOn(issuer,order.due) &&
        (!enterprise.registry.created || compareGameDates(enterprise.registry.created,order.due)<=0))
      next.watch={issuer:issuer.id,due:addGameDays(order.due,3)};
  }
  const result = { access: prior ? "Renewed direct access" : "Opened a direct channel. Private audiences now available",
    audience: "Arranged a private audience. You can request backing", backing: "Secured a confidential endorsement" }[order.task];
  return { world: { ...world, paths: { ...paths, access: [...paths.access.filter(a => a !== prior), next] } }, result };
}

export const commanders = (world,date) => [{ id: "player", name: "Lead personally", role: "Command" }, ...agentsOf(world,date,"warlord")];
export const activeRivals = world => (world.character?.rivals || []).filter(r => ["crossed","warned","at war"].includes(r.status));
export const commandOf = world => world.paths?.command || { authority: 0, posts: [], escorts: 0, deterred: 0 };
const held = (world,id) => world.character?.turf?.find(t => t.id === id && t.status !== "lost");
const defence = (world,agent,target) => {
  const command = commandOf(world);
  const shield = agent === "player" && world.character?.powers?.some(p => key(p.name) === "shield" &&
    !powerIsOff(p) && (!p.limits || /^Does not stack with /i.test(p.limits)) && (!p.settings || key(p.setting) === "bubble") && (p.always || /\bactive\b/i.test(p.level)));
  const posted = command.posts.some(p => key(p.target) === key(target) && (!p.turf || held(world,p.turf)));
  return (agent === "mirror:warlord" || shield || posted ? 5 : 1) + command.authority;
};

function planCommand(world,order,input) {
  const agent = commanders(world,order.date).find(a => a.id === order.agent);
  if (!agent) throw Error("Choose an available commander.");
  if (!["escort","guard","secure"].includes(order.task)) throw Error("Choose a duty.");
  const turf = order.task === "secure" && held(world,input.turf);
  if (order.task === "secure" && !turf) throw Error("Select a holding you control.");
  const rival = input.rival && activeRivals(world).find(r => r.id === input.rival);
  if (input.rival && !rival) throw Error("Choose a current rival.");
  const target = turf ? turf.name : order.target;
  const strength = defence(world,agent.id,target);
  return { ...order, target, strength, name: agent.name, rivalName: rival?.name || "", rival: rival?.id || "", turf: turf?.id || "",
    due: addGameDays(order.date, strength >= 3 ? 1 : 3) };
}

function finishCommand(world,order) {
  const { due: date, agent, target, task } = order;
  const turf = order.turf && held(world,order.turf);
  if (!commanders(world,date).some(a => a.id === agent) || (order.turf && !turf)) return { world, status: "recalled" };
  const state = commandOf(world);
  const rival = activeRivals(world).find(r => r.id === order.rival);
  const strength = defence(world,agent,target);
  const bows = rival && strength >= (rival.status === "at war" ? 5 : 3);
  const why = agent === "player" ? "Personal intervention" : "Protection under " + order.name;
  let character = world.character;
  const result = [task === "escort" ? "Escort completed" : "Protection posted"];
  if (rival) {
    const moved = bows || rival.status === "crossed";
    if (moved) character = { ...character, rivals: character.rivals.map(r => r === rival ?
      withStage("rival",r,bows ? "bowed" : "warned",{date,why}) : r) };
    result.push(rival.name + (bows ? " stood down" : " was put on notice. No escalation ordered"));
  }
  if (turf?.status === "contested") {
    const resolved = strength >= 3 && (!turf.contestedBy || (bows && key(turf.contestedBy) === key(rival.name)));
    if (resolved) character = { ...character, turf: character.turf.map(t => t === turf ?
      { ...withStage("turf",t,"held",{date,why}), contestedBy: "" } : t) };
    result.push(resolved ? "Control restored" : "Protected while the claim remains open");
  }
  const posts = task === "escort" ? state.posts : [...state.posts.filter(p => key(p.target) !== key(target)),
    { target, agent, name: order.name, since: date, id: order.id, turf: order.turf }];
  const command = { posts, authority: state.authority + (bows ? 2 : 1),
    escorts: state.escorts + Number(task === "escort"), deterred: state.deterred + Number(Boolean(bows)) };
  return { world: { ...world, ...(character && { character }), paths: { ...world.paths, command } }, result: result.join(". ") };
}

const handlers = { chapter: [planChapter, finishChapter], command: [planCommand, finishCommand], network: [planNetwork, finishNetwork] };
export function issuePath(world, input, date) {
  const paths = pathsOf(world);
  const id = input.id;
  if (!isCanonicalGameDate(date) || typeof id !== "string" || !id || id.length > 120) throw Error("Missing order ID or game date.");
  if (paths.orders.some(o => o.id === id)) return world;
  const target = String(input.target || "").trim().slice(0, 100);
  if ((!target && !(input.kind === "command" && input.task === "secure")) || !Object.hasOwn(handlers, input.kind)) throw Error("Choose an objective.");
  const order = handlers[input.kind][0](world, { id, date, target, kind: input.kind, agent: input.agent, task: input.task, status: "active" }, input);
  if (paths.orders.some(o => o.status === "active" && o.kind === order.kind && o.agent === order.agent &&
    o.scope === order.scope && o.task === order.task && key(o.target) === key(order.target) && o.rival === order.rival && o.turf === order.turf)) return world;
  return { ...world, paths: { ...paths, orders: [...paths.orders, order] } };
}

export function revisePath(world, id, date, inform = "") {
  const paths = pathsOf(world);
  if (!inform && isCanonicalGameDate(date) && paths.command?.posts.some(p => p.id === id && compareGameDates(date,p.since) >= 0)) {
    const command = { ...paths.command, posts: paths.command.posts.filter(p => p.id !== id) };
    return { ...world, paths: { ...paths, command, orders: paths.orders.map(o => o.id === id ? { ...o, status: "withdrawn", ended: date } : o) } };
  }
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
  if (!world.paths || !Array.isArray(world.paths.orders) || !isCanonicalGameDate(stop)) return world;
  let next = world;
  if (world.paths.command?.posts?.length) {
    const command = world.paths.command;
    const available = new Set(commanders(world,stop).map(a => a.id));
    const posts = command.posts.filter(p => available.has(p.agent) && (!p.turf || held(world,p.turf)));
    if (posts.length !== command.posts.length) {
      const removed = new Set(command.posts.filter(p => !posts.includes(p)).map(p => p.id));
      const orders = world.paths.orders.map(o => removed.has(o.id) ? { ...o, status: "recalled", ended: stop } : o);
      next = { ...world, paths: { ...world.paths, orders, command: { ...command, posts } } };
    }
  }
  for (;;) {
    const order = next.paths.orders.filter(o => o.status === "active" && Object.hasOwn(handlers, o.kind) &&
      isCanonicalGameDate(o.due) && compareGameDates(o.due, stop) <= 0).sort((a,b) => compareGameDates(a.due,b.due))[0];
    if (!order) return followChannels(next,stop);
    const { world: changed, status = "complete", result, repeat } = handlers[order.kind][1](next, order);
    if (status === "active" && (!isCanonicalGameDate(repeat?.due) || compareGameDates(repeat.due, order.due) <= 0))
      throw Error("The next meeting must be later than this one.");
    const receipt = { ...order, status, result: result || "Delegate unavailable", ended: order.due, ...repeat };
    next = { ...changed, paths: { ...changed.paths, orders: changed.paths.orders.map(o => o.id === order.id ? receipt : o) } };
  }
}
