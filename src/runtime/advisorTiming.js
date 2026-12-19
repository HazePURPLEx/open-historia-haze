import { dayFrom } from "./commitments.js";
import { wornIdentity } from "./character.js";

// Dates live on individual effects, not the whole chat message.
const dateWords = /\b(tomorrow|(?:(?:this|next|on) )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{4}-\d\d-\d\d)\b/i;
const future = /\b(?:later|tonight|next (?:week|month|year)|in \d+ (?:days?|weeks?|months?|hours?)|every|daily|weekly|monthly|once|when|after|before|until|provided|as soon as|at \d{1,2}(?::\d\d)?(?:am|pm)?)\b/i;
const linkedWear = /\b(?:and |then |,\s*)(?:i )?(?:put it on|wear it|change into it|equip it)\b/i;
export function timingOf(text) {
  const hold=text.match(/^(?:i )?(?:keep|leave|hold) (.+?) (?:free|clear|open)[.!]*$/i);
  if (hold && dateWords.exec(hold[1])?.[0]===hold[1])
    return {plan:{when:hold[1],task:"Keep free",wholeDay:true}};
  const driver=text.match(/^(?:sort out|arrange|find) a driver(?: for me)? and arrange for (?:him|her|them) to start (.+?)[.!]*$/i);
  if (driver && dateWords.exec(driver[1])?.[0]===driver[1])
    return {plan:{when:driver[1],task:"Check driver availability and agree terms",unfilled:true}};
  const split=text.search(linkedWear);
  const when=dateWords.exec(text);
  if (split>0 && when?.index>split && !future.test(text) && !dateWords.test(text.slice(0,split)))
    return {laterWear:when[1]};
  if (future.test(text)) return {pending:"No immediate change. This timing or condition needs a supported standing order."};
  if (when) {
    if (!/^(?:(?:I|we) )?(?:visit|attend|wear|buy|pay|purchase|order|pick up|start|establish|register|plan|schedule|book|collect|take|put|meet|go|call|change|move|enrol|practise|practice|remind)\b/i.test(text))
      return {pending:"No action taken. A dated instruction is needed."};
    const task=text.replace(when[0],"").replace(/^(?:i |we )?visit (?:the )?/i,"").replace(/^[ ,]*((?:I|we) )?|[ .,]+$/gi,"").trim();
    if (task.length && task.length<=90 && !/[|:\[\]\r\n]/.test(task))
      return {plan:{when:when[1], task}};
    return {pending:"No immediate change. Please specify a planner entry."};
  }
  return {};
}

export function datedPlan(task,when,date) {
  const day=dayFrom(when,date);
  return day && day>date ? "[SCHEDULE] plan add | date: "+day+" | what: "+task : "";
}

const fold=s=>String(s).toLowerCase().replace(/\s+/g," ").trim();
const priceOf=s=>{
  const v=String(s).trim().replace(/^£\s*/,"");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(v)) return 0;
  const n=Math.round(Number(v.replaceAll(",",""))*100);
  return Number.isSafeInteger(n) ? n : 0;
};

// A provider may identify the product in a long description. Ground the
// consideration and the object on opposite sides of the exchange, and
// reconstruct only the fields the inventory writer needs. Never approve the
// original provider line wholesale.
export function exchange(step,lines) {
  const text=step.text.replace(/^(?:i|we)\s+/i,"");
  const sums=[...text.matchAll(/£\s*\d+(?:,\d{3})*(?:\.\d{1,2})?(?!\w|[.,]\d)/g)];
  const tender=/^(?:hand over|pay|paid|spend|spent|give (?:the )?(?:clerk|cashier|seller))\s+£/i.test(text);
  const described=/\bpay(?:ing)? for (?:it|them)\b/i.test(text) && /^(?:i|we)\b/i.test(step.text);
  const replacement=/^buy /i.test(text) && step.revised;
  if (!tender && !described && !step.laterWear && !replacement) return null;
  if (!lines.some(l=>/^\[character\] item add\b/i.test(l)) && !step.laterWear) return null;
  if ((!tender && !described && !/^(?:buy|purchase|order)\b/i.test(text)) ||
      /\b(?:if|would|should|might|or|instead of|credit|account|debt|budget|refund|pretend|lend|loan|deposit|rent|offer|quote|tip|owe)\b|[?<>|]/i.test(text) ||
      sums.length!==1 || !priceOf(sums[0][0]) || (text.match(/£/g)||[]).length!==1) return false;
  const [before,after]=text.split(sums[0][0]);
  const fragment=tender ? after.match(/^\s*(?:in cash )?(?:for|on)\s+(.+)$/i)?.[1] :
    before.split(/,\s*|\band\b/i).at(-1).replace(/\s+(?:for|at)\s*$/i,"");
  if (!fragment) return false;
  const item=fragment.split(/\s+(?:and|then|in cash)\b|,/i)[0].trim().replace(/[.!]$/,"");
  const wear=/\b(?:put it on|wear it|change into it|equip it)\b/i.test(text);
  const cash=/\b(?:in|with) cash\b/i.test(text);
  const rows=[...new Set(lines)];
  const adds=rows.filter(l=>/^\[character\] item add\s*\|/i.test(l));
  if (adds.length!==1) return false;
  const fields=new Map();
  for (const part of adds[0].split("|").slice(1)) {
    const m=part.trim().match(/^(name|price|value|category|slot|wearing|with|quantity):\s*([^:\[\]\n\r;<>]+)$/i);
    if (!m || fields.has(m[1].toLowerCase())) return false;
    fields.set(m[1].toLowerCase(),m[2].trim());
  }
  const name=fields.get("name"), price=priceOf(sums[0][0]);
  if (!name || name.length>80 || !(" "+fold(item)).endsWith(" "+fold(name)) ||
      !/^[\p{L}\d .’'-]+$/u.test(name) ||
      fields.has("price") && priceOf(fields.get("price"))!==price ||
      fields.has("value") && priceOf(fields.get("value"))>price ||
      fields.has("quantity") && fields.get("quantity")!=="1" ||
      fields.has("with") && fold(fields.get("with"))!==(cash?"cash":"card") ||
      fields.has("wearing") && !/^(?:yes|true|1|no|false|0)$/i.test(fields.get("wearing")) ||
      rows.some(l=>l!==adds[0] && (!wear || fold(l)!=="[character] item wear | name: "+fold(name)))) return false;
  const parts=["[CHARACTER] item add","name: "+name,"price: "+price/100,"value: "+price/100];
  for (const field of ["category","slot"]) if (fields.has(field)) {
    if (!/^[\p{L} -]{1,32}$/u.test(fields.get(field))) return false;
    parts.push(field+": "+fields.get(field));
  }
  if (cash) parts.push("with: cash");
  const effects=[parts.join(" | ")];
  if (wear && !step.laterWear) effects.push("[CHARACTER] item wear | name: "+name);
  const amended=step.source && /\b(?:one|a|an|the)\b/i.test(step.source) &&
    !/\b(?:two|three|four|several|multiple|each|both|for (?:him|her|them))\b|\b\d+\s+(?:suits?|coats?)/i.test(step.source);
  return {name, effects, terms:amended ? {kind:"purchase",name,totalMinor:price,quantity:1} : null, valid:world=>{
    const held=(world.character?.possessions || []).filter(row=>fold(row.name)===fold(name));
    return !held.length || held.length===1 && fold(held[0].heldBy||"")===fold(wornIdentity(world.character)?.name||"");
  }};
}

// Only a current, single-product proposal for this player can resolve "the
// car". A model's recollection is not a quote. Resolved again inside the lock.
export function vehicleQuote(world,turn) {
  const held=(world?.advisorOrders?.proposals || []).filter(p=>p.player===turn.player && p.status==="held" && p.date===turn.date);
  if (held.length!==1 || held[0].lines?.length!==1 || !held[0].id) return null;
  const match=held[0].lines[0].match(/^\[CHARACTER\] item add \| name: ([\p{L}\d .’'-]{1,80}) \| category: (Cars?|Vehicles?) \| price: (£?[\d,.]+)$/iu);
  if (!match || !priceOf(match[3]) || world.character?.possessions?.some(p=>fold(p.name)===fold(match[1]))) return null;
  const line="[CHARACTER] item add | name: "+match[1]+" | category: "+match[2]+" | price: "+priceOf(match[3])/100;
  return {line,key:JSON.stringify([held[0].id,line]),terms:{kind:"purchase",name:match[1],quantity:1,totalMinor:priceOf(match[3])}};
}
