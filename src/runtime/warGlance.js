/*! Open Historia — a war at one look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the Wars page says first of a war: who is stronger there, what each side is doing, what the last skip brought, and the one order
// that would help most, with why. Every figure is the war's own, asked for as wars.js asks for it when it works out a day, so what is
// said here is what will happen if nobody changes anything. It decides nothing and keeps nothing, and nothing of it is sent to the AI.
//
//   warGlance(world, land, war, { date, player, beats })
//     mine      which side is his, 0 or 1; -1 for neither
//     tells     { country, side, how, leads } the army there that does as he says; null where none does
//     sides     [{ who, does, part (0 to 1, how much of the strength there is its own), condition }, …]
//     odds      who is stronger where they fight, and by how much, in a sentence
//     doing     what each side does and what comes of it, a sentence each
//     best      { do, label, why, orders: [rows for withWarOrder] }; no `orders` where there is nothing to change
//
// `land`: the ground the wars are fought over (warLand.js). Without it there are no figures and no advice. Pure.
import { compareGameDates } from "./gameDates.js";
import { forcesOf, saysIn } from "./hisPart.js";
import { armyOf, conditionWord } from "./warForces.js";
import { normalizeWarOrders } from "./warOrders.js";
import { HOME, isOwn, landLost, leadsOf, normalizeFight, ownArmy, sideIn, strengthOf, WORN_OUT } from "./wars.js";
import { withThe } from "./withThe.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").trim();
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const name = (country) => upper(withThe(country));
const TOLD = new Set(["attack", "hold", "leave", "talk"]);
const LOSING = 0.25;  // of its land gone, with nobody left to send: time to talk

// The army in it that does as he says: the one that leads his side first, then any that leads, then a friend's.
const tellsIn = (world, war, mine, { date, player, beats }) => {
  const leads = leadsOf(war), home = clean(world?.person?.home), all = [...new Set([...leads, home].filter(Boolean))];
  const found = all.map((country) => ({ country, side: sideIn(war, country), leads: leads.includes(country) })).filter((one) => one.side >= 0 && !(isOwn(war, 0) && one.side === 1))
    .map((one) => ({ ...one, how: saysIn(world, one.country, { date, player, beats }).how })).filter((one) => one.how);
  return found.sort((a, b) => Number(b.leads) - Number(a.leads) || Number(b.side === mine) - Number(a.side === mine) || Number(a.how === "owes") - Number(b.how === "owes"))[0] || null;
};
const sideOfHis = (world, war) => {
  if (isOwn(war, 0)) return 0;
  const home = sideIn(war, clean(world?.person?.home));
  return home >= 0 ? home : list(war.fight?.help).find((one) => one.his && !one.to)?.side ?? -1;
};

// How two sides would stand if `side` did something else: { mine, theirs } as the war weighs them, whoever holds on ground of its own.
const weighed = (world, land, war, date, side, aim, lost) => {
  const with_ = aim ? { ...war, fight: { ...war.fight, aims: war.fight.aims.map((one, at) => (at === side ? { ...one, ...aim } : one)) } } : war, strength = strengthOf(world, land, with_, date, { lost });
  return { strength, go: strength[side].go, stay: strength[side].stay * HOME, theirGo: strength[1 - side].go, theirStay: strength[1 - side].stay * HOME };
};

const beside = (value, what) => (value >= 10 ? `more than ten times as strong as ${what}` : value >= 1.95 ? `about ${Math.round(value * 10) / 10} times as strong as ${what}` : value >= 1.45 ? `about half as strong again as ${what}` : `a little stronger than ${what}`);

export const warGlance = (world, land, raw, { date = "", player = "", beats = [] } = {}) => {
  const fight = normalizeFight(raw?.fight);
  if (!fight || !["active", "ceasefire"].includes(raw.status)) return null;
  const war = { ...raw, fight }, leads = leadsOf(war), on = fight.on, his = sideOfHis(world, war), tells = tellsIn(world, war, his, { date: date || on, player, beats }), mine = tells ? tells.side : his;
  const order = tells ? normalizeWarOrders(world?.warOrders).filter((one) => one.war === war.id && TOLD.has(one.do) && one.country === tells.country).at(-1) || null : null;
  const base = { mine, tells, order, sides: null, odds: "", doing: [], best: null };
  if (!land) return base;
  const lost = landLost(world, land, war), now = strengthOf(world, land, war, on, { lost }), aims = fight.aims;
  // (An army that holds has its own ground to help it, and one that attacks has not.)
  const worth = now.map((one, side) => (aims[side].do === "attack" ? one.go : one.stay * HOME));
  const condition = [0, 1].map((side) => (isOwn(war, side) ? ownArmy(fight, on).condition : armyOf(world, leads[side]).condition));
  const barred = (side) => armyOf(world, leads[1 - side]).nuclear && !aims[side].into && lost[side].lost === 0;
  const sides = [0, 1].map((side) => ({ who: leads[side], does: fight.asked ? "talk" : aims[side].do, part: worth[side] / Math.max(0.001, worth[0] + worth[1]), condition: conditionWord(condition[side]) }));
  const gains = (side) => now[side].go > now[1 - side].stay * HOME && condition[side] >= WORN_OUT && !barred(side);
  const doing = fight.asked || war.status === "ceasefire" ? [] : [0, 1].map((side) => {
    const who = side === mine && isOwn(war, side) ? leads[side] : name(leads[side]);
    if (aims[side].do === "leave") return `${who} is going home.`;
    if (aims[side].do === "attack") return condition[side] < WORN_OUT ? `${who} has worn itself out attacking.` : barred(side) ? `${who} attacks, but can't go into a country with nuclear weapons.` : gains(side) ? `${who} attacks, and is strong enough to take ground.` : `${who} attacks, but isn't strong enough to get through.`;
    return lost[side].lost && gains(side) ? `${who} is taking its own land back.` : `${who} holds, and doesn't attack.`;
  });
  const strong = worth[0] >= worth[1] ? 0 : 1, by = worth[strong] / Math.max(0.001, worth[1 - strong]);
  const odds = fight.asked || war.status === "ceasefire" ? "" : by < 1.1 ? "The two sides are about as strong as each other where they fight." : `${name(leads[strong])} is ${by >= 3 ? "far" : by >= 1.5 ? "much" : "a little"} stronger than ${withThe(leads[1 - strong])} where they fight.`;
  return { ...base, sides, odds, doing, best: order ? null : bestOf({ world, land, war, lost, mine, tells, date: date || on, condition, barred }) };
};

// The one order that would help his side most. Only what the war's own sums bear out is said.
const bestOf = ({ world, land, war, lost, mine, tells, date, condition, barred }) => {
  const { fight } = war, leads = leadsOf(war);
  if (mine < 0 || war.status === "ceasefire") return null;
  const them = withThe(leads[1 - mine]), us = withThe(leads[mine]), free = forcesOf(world, { date }).filter((one) => one.free > 0), more = free.reduce((sum, one) => sum + (one.free * one.each * one.condition) / 100000, 0);
  if (fight.asked) return { do: "", label: "Wait", why: fight.asked.side === mine ? "Your side has asked for peace. Pass the time, and it comes." : `${name(leads[1 - mine])} has asked for peace. Pass the time, and the war ends with each side keeping what it holds.` };
  const to = leads[mine], send = { do: "send", country: to, name: "all" }, says = Boolean(tells?.leads), attacks = fight.aims[mine].do === "attack";
  const go = weighed(world, land, war, fight.on, mine, { do: "attack", size: "large" }, lost), rate = go.go / Math.max(0.001, go.theirStay), aided = (go.go + more) / Math.max(0.001, go.theirStay);
  const hold = weighed(world, land, war, fight.on, mine, attacks ? { do: "hold" } : null, lost), pressed = fight.aims[1 - mine].do === "attack" && hold.theirGo > hold.stay, safe = hold.theirGo <= hold.stay + more * HOME;
  if (pressed && !attacks) {
    if (more > 0) return { do: "send", label: "Send everybody you have", why: safe ? `${name(leads[1 - mine])} is breaking through. Yours are enough to stop it.` : `${name(leads[1 - mine])} is breaking through. Yours won't stop it, but they slow it down.`, orders: [send] };
    if (says && rate <= 1 && lost[mine].lost > lost[mine].of * LOSING) return { do: "talk", label: "Ask for peace", why: `${name(leads[1 - mine])} is too strong for ${us}, and each day it takes more. In thirty days of talks nobody fights, and each side keeps what it holds.`, orders: [{ do: "talk", country: to }] };
    if (!says) return null;
  }
  if (!says) return more > 0 && !attacks ? { do: "send", label: "Send everybody you have", why: `${name(to)} would be stronger for it. What it does with them is its own to say.`, orders: [send] } : more > 0 ? { do: "send", label: "Send everybody you have", why: aided > 1 && rate <= 1 ? `${name(to)} can't get through alone. With yours it can.` : `${name(to)} would be stronger for it.`, orders: [send] } : null;
  if (barred(mine)) return { do: "", label: "Hold", why: `${name(leads[1 - mine])} has nuclear weapons, so no army goes in.`, ...(attacks ? { do: "hold", orders: [{ do: "hold", country: to }] } : {}) };
  if (condition[mine] < WORN_OUT + 10) return attacks ? { do: "hold", label: "Hold and rest", why: "Your army is nearly worn out. Let it mend before it goes on.", orders: [{ do: "hold", country: to }] } : { do: "", label: "Keep holding", why: "Your army is mending. Attack once it is rested." };
  if (rate > 1.05) return attacks ? { do: "", label: "Keep attacking", why: `Your side is ${beside(rate, `what ${them} has in the way`)}. Pass the time.` }
    : { do: "attack", label: "Attack", why: `Your side is ${beside(rate, `what ${them} has in the way`)}, and only holds.`, orders: [{ do: "attack", country: to, size: "large" }] };
  if (aided > 1.05) return { do: "send", label: attacks ? "Send everybody you have" : "Send everybody you have, and attack", why: "Your side isn't strong enough to take ground alone. With yours it is.", orders: [send, ...(attacks ? [] : [{ do: "attack", country: to, size: "large" }])] };
  if (attacks) return { do: "hold", label: "Hold", why: `${name(leads[1 - mine])} is too strong to break through now. Attacking only wears your army down.`, orders: [{ do: "hold", country: to }] };
  return { do: "", label: "Keep holding", why: `${name(leads[1 - mine])} can't get through, and you aren't strong enough to go in. More of your own there would change that.` };
};

// What the last skip did to it, in a few lines: ground, who came or went, and how his own are.
export const lastSkipIn = (world, raw) => {
  const fight = normalizeFight(raw?.fight), { from = "", to = "" } = world?.whatChanged || {};
  if (!fight || !from || compareGameDates(fight.on, from) <= 0) return null;
  const rows = fight.news.filter((one) => compareGameDates(one.date, from) > 0 && (!to || compareGameDates(one.date, to) <= 0)), leads = leadsOf(raw), lines = [];
  for (const side of [0, 1]) {
    const places = [...new Set(rows.filter((one) => ["took", "freed"].includes(one.did) && one.side === side).map((one) => (one.capital ? `${one.place}, the capital` : one.place)))];
    if (places.length) lines.push(`${name(leads[side])} took ${places.length > 4 ? `${places.slice(0, 3).join(", ")} and ${places.length - 3} more places` : places.length > 1 ? `${places.slice(0, -1).join(", ")} and ${places.at(-1)}` : places[0]}.`);
  }
  if (!lines.length) lines.push("No place changed hands.");
  for (const side of [0, 1]) { const came = [...new Set(rows.filter((one) => one.did === "joined" && one.side === side).map((one) => one.who))]; if (came.length) lines.push(`${came.length > 3 ? `${came.slice(0, 2).join(", ")} and ${came.length - 2} more` : came.join(" and ")} came in on ${withThe(leads[side])}'s side.`); }
  for (const one of rows) if (one.did === "home") lines.push(`${one.who} came home, worn out.`); else if (one.did === "asked") lines.push(`${name(one.who)} asked for peace.`);
  return { from, to: to || fight.on, lines: lines.slice(0, 4) };
};
