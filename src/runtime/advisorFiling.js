// The router supplies actionable player clauses. Provider lines are proposals,
// never a capability. Only an independent application callback can widen scope.
import { fortuneOf, livingHomeOf, normalizeCharacter, readCharacterLines, wornIdentity, companyAccountOf, holderOf } from "./character.js";
import { slotOf } from "./belongings.js";
import { takesOf, takesWord } from "./taking.js";
import { homeOfLine } from "./advisorProposals.js";
import { isProperty } from "./property.js";
import { householdPeople } from "./household.js";
import { giftedOnCards } from "./people.js";
import { isGameDate } from "./gameDates.js";
import { describeRecordChanges, withRecordChange } from "./recordChanges.js";

const list = x => Array.isArray(x) ? x : [];
const key = x => String(x ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const validId = x => typeof x === "string" && /^[\w:.-]{1,120}$/.test(x);
const penny = n => n == null ? NaN : Math.round(n*100);
const amount = x => {
  const m = String(x ?? "").trim().match(/^(?:£|GBP\s*)?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/i);
  if (!m) return NaN;
  const n = Number(m[1].replaceAll(",","")+(m[2] || "").padEnd(2,"0"));
  return Number.isSafeInteger(n) ? n : NaN;
};

export function validFilingTurn(t) {
  return validId(t?.turnId) && t.speaker === "chief" && t.threadId === "chief" &&
    typeof t.campaign === "string" && t.campaign.trim() && typeof t.player === "string" && t.player.trim() &&
    isGameDate(t.date) && Number.isSafeInteger(t.round) && typeof t.guard === "function" &&
    list(t.steps).length > 0 && t.steps.length <= 40 && t.steps.every(s=>validId(s?.id)) &&
    new Set(t.steps.map(s=>s.id)).size === t.steps.length;
}
const result = (step,status,text,outcome=status==="saved"?"completed":status) => ({id:step?.id,status,text,outcome});
function summary(rows) {
  if (rows.every(r=>r.status==="saved")) return "completed";
  if (rows.some(r=>r.status==="saved")) return "partially_completed";
  return ["rolled_back","failed","pending","blocked","already_processed"].find(v=>rows.some(r=>r.outcome===v)) || "blocked";
}
export const rejectedTurn = (turn,text,status="blocked") => ({
  outcome:status,saved:false, recoverable:status==="failed" || status==="pending",
  results:list(turn?.steps).map(s=>result(s,status,text)),
});

const lineKey = line => line.trim().toLowerCase().replace(/\s+/g," ").replace(/\s*([|:])\s*/g,"$1");
const affirmative = /^(yes|true|1|on|worn)$/i;
const wear = /\b(?:slip on|don|wear(?:ing)?|put (?:it |them )?on|put .+ on|equip|dress in|change into)\b/i;
const carry = /\b(?:tuck|stow|grab|collect|carry|take|pick up|pack|in(?:to)? my (?:bag|pocket|wallet|satchel))\b/i;
const buying = /\b(?:buy|bought|buying|purchase|purchased|order|pay|paid|hand over|handed over|pick up|spend)\b/i;
const unsafe = /[?\r\n`“”"<>\[\]]|\b(?:if|unless|suppose|imagine|example|pretend|hypothetical(?:ly)?|draft|maybe|perhaps|should|would|could|never|not|without|don['’]t|didn['’]t|cancel|instead|or|says?|said|quote|consider(?:ing)?|plan to|want to|might)\b/i;
const named = (text,name) => key(name) && (" "+key(text)+" ").includes(" "+key(name)+" ");
const findItems = (w,name) => normalizeCharacter(w.character).possessions.filter(i=>key(i.name)===key(name));
const reject = text => ({error:text});
const invalid = () => reject("The proposed record does not match this instruction.");
const itemFields = new Set(["with","name","category","slot","wearing","carried","price","value","quantity","notes","colour","color","hand","in","takes","unit","per"]);
const tags = /^\[(?:AI|HOUSEHOLD|CHARACTER|SCIENCE|SCHEDULE|CIRCLE|VENTURES?|DEALS?|DECISIONS?|PRESS|INVESTORS?|GOVERNMENT|STORYLINES?|PUSH|COUNTRY|STAND|LAW|ARMY|NET|RELIGION|LEDGER|MIRROR|WAR|WARLORD'?S? LEDGER|SHADOW LEDGER|PARAGON'?S? LEDGER|HOME|STATS?|YOU(?=\][^\n]*\|))\]\s+\S/i;

// Reject embedded commands, pasted transcripts, and duplicate keys before the
// legacy forgiving parsers can reinterpret them as another operation.
function validLine(line) {
  if (typeof line !== "string" || line.length>4096 || !tags.test(line) ||
      /[\r\n\u0000-\u001f`]|~~~|\[|\]/.test(line.slice(line.indexOf("]")+1))) return false;
  const seen = new Set();
  for (const part of line.split("|").slice(1)) {
    if (!part.trim()) return false;
    const field = part.match(/^\s*([^:]+):/);
    if (!field) continue;
    const raw = key(field[1]);
    const k = /^(price|paid|cost|for|sold|sale)$/.test(raw) ? "price" : raw;
    if (!k || seen.has(k)) return false;
    seen.add(k);
  }
  return true;
}

const singlePrice = text => {
  const sums=[...text.matchAll(/(?:£|\bGBP\s*)\s*\d+(?:,\d{3})*(?:\.\d+)?(?!\w|[.,]\d)/gi)];
  return sums.length===1 ? amount(sums[0][0]) : NaN;
};
// A bare debit is only complete when the authorised object is itself
// an expense. Unknown consideration is pending, never an inferred free item.
const expense = /\b(?:taxi|cab|bus|train fare|fare|fares|toll|parking|ticket fee|ride|delivery fee|meal|lunch|dinner|breakfast|coffee|drinks|bill|bills|rent|utilities|electricity|gas bill|water bill|insurance|subscription|service|services|repair|repairs|cleaning|haircut|consultation|admission|tip|fee|fees|postage|hotel stay|tuition)$/i;
function expenseObject(text,on) {
  const object=key(text.replace(/(?:£|GBP\s*)\s*\d+(?:,\d{3})*(?:\.\d+)?/i," ").replace(/\b(?:in cash|by card|with cash)\b/gi," "));
  const target=object.replace(/^(?:(?:i|we) )?(?:buy|bought|purchase|purchased|order|pay|paid|hand over|handed over|pick up|spend|spent) (?:for |on )?(?:a |an |my |the )?/,"").replace(/ (?:at|for)$/,"");
  return target===key(on).replace(/^(?:a |an |my |the )/,"") && !/\b(?:and|plus|including|with|coat|suit|laptop|equipment|clothing|vehicle|property)\b/i.test(target);
}
const reserved = /\b(?:deposit|down payment|instalments?|mortgage|loan|transfer|invest(?:ment)?|fund(?:ing)?|payroll|salary|shares?|stock|equity|stake|dividends?|hire|wages?|on credit|on behalf of)\b/i;
const purchaseVerb = /^(?:(?:I|we)\s+)?(?:buy|bought|purchase[d]?|order|pay|paid|hand(?:ed)? over|pick up|spend|spent)\b/i;
const pending = text => ({error:text,pending:true});
const cashPayment = text => /\b(?:in cash|with cash|from my wallet|cash for|cash payment)\b/i.test(text);
function originalClause(asked,text) {
  if (!text || unsafe.test(text) || typeof asked!=="string" || /[“”"‘\[\]\x60]|(?:^|\s)'/.test(asked)) return false;
  const i=asked.indexOf(text);
  if (i<0) return false;
  const prefix=asked.slice(0,i).trim().replace(/(?:\*|(?:jax|chief|advisor|please)[, ]*)+$/i,"").trim();
  return !prefix || /(?:[.;!?]|\b(?:and|then|but))$/i.test(prefix);
}

// Scope ordinary, non-inventory records by operation and by each individual
// value. Never infer pay, social status, technical progress or another person's
// agreement from a name alone. Broader updates need independent approval.
const rules = [
  ["[character] job add", /^(?:accept|take|start|join)\b/i, "name", ["role","pay","employer"]],
  ["[character] study add", /^(?:start|enrol[l]?|study|begin|join|attend|sign up)\b/i, "name", ["subject","kind"]],
  ["[household] contact add", /^(?:add|meet|save|record|note)\b/i, "name", ["met","role"]],
  ["[circle] add", /^(?:add|save|record)\b.*\bcircle\b/i, "name", ["role"]],
  ["[schedule] home set", /^(?:move (?:house |home )?to|set my home|relocate to)\b/i, "where", []],
  ["[venture] add", /^(?:start|create|set up|open|launch)\b/i, "name", ["kind","platform"]],
  ["[deal] add", /^(?:open|start|begin)\b.*\b(?:talks|deal|negotiations)\b/i, "with", ["about"]],
  ["[science] tech add", /^(?:add|record)\b.*\b(?:technology|tech tree)\b/i, "name", ["field"]],
  ["[ai] add", /^(?:build|create|develop)\b.*\bai\b/i, "name", []],
];
function ordinaryRecord(text,lines,hasRouterPolicy,terms) {
  if (lines.length!==1) return invalid();
  const [op,...parts]=lines[0].split("|").map(s=>s.trim());
  const direct=text.replace(/^(?:i|we)\s+/i,"");
  const fields=new Map();
  for (const part of parts) {
    const pair=part.match(/^([a-z]+):\s*([^:|]+)$/i);
    if (!pair) return invalid();
    fields.set(pair[1].toLowerCase(),pair[2].trim());
  }
  if (fields.size!==parts.length) return invalid();
  if (op.toLowerCase()==="[character] spend") {
    const price=amount(fields.get("amount")), on=fields.get("on"), cash=cashPayment(text);
    if (!terms && !purchaseVerb.test(direct) || !on || !named(text,on) ||
        price!==singlePrice(text) || !(price>0) || [...fields.keys()].some(k=>!["on","amount","with","drinks"].includes(k)) || fields.has("drinks") && !/^[1-9]\d?$/.test(fields.get("drinks")) ||
        fields.has("with") && key(fields.get("with"))!==(cash?"cash":"card")) return invalid();
    if (reserved.test(text) || wear.test(text) || carry.test(text) ||
        (terms ? terms.kind!=="expense" || terms.totalMinor!==price || key(terms.name)!==key(on) :
         !expense.test(key(on)) || !expenseObject(text,on) || /\b(?:buy|purchase|order|collect|acquire|keep|own)\b/i.test(text) && !/\b(?:meal|lunch|dinner|breakfast|coffee|drinks|fare|ride|service)\b/i.test(on)))
      return pending("Payment held. The required delivery or obligation has not been verified.");
    return {lines:["[CHARACTER] spend | amount: "+price/100+" | on: "+on+(fields.has("drinks")?" | drinks: "+fields.get("drinks"):"")+(cash?" | with: cash":"")],price,cash};
  }
  // With the router installed, its contextual checks for existing contacts,
  // jobs, courses and ventures must not be bypassed by a looser fallback.
  if (hasRouterPolicy && ["[character] study add","[household] contact add","[circle] add","[venture] add"].includes(op.toLowerCase())) return invalid();
  if (hasRouterPolicy && op.toLowerCase()==="[character] job add" && !fields.has("pay")) return invalid();
  const rule=rules.find(([name,verb])=>op.toLowerCase()===name && verb.test(direct));
  if (!rule || !fields.has(rule[2])) return invalid();
  for (const [field,value] of fields) {
    if (field!==rule[2] && !rule[3].includes(field)) return invalid();
    if (field==="pay" ? !(amount(value)>0 && amount(value)===singlePrice(text)) : !named(text,value)) return invalid();
  }
  return {lines};
}

const counts="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
function recipientName(world,raw) {
  if (!raw) return "";
  const names=[...new Set([...householdPeople(world.household),...giftedOnCards(world)])];
  const matches=names.filter(n=>key(n)===key(raw) || key(n).split(" ")[0]===key(raw));
  return matches.length===1 && !/[|:\[\]\r\n]/.test(matches[0]) ? matches[0] : "";
}
function merchandise(world,text,name,terms) {
  const noun=key(name);
  if (!noun) return null;
  // Check the source clause, including modifiers omitted by the provider.
  // A quote may supply a missing name or price but cannot change an explicit count.
  const words=key(text.replace(/(?:£|\bGBP\s*)\s*\d+(?:,\d{3})*(?:\.\d+)?/gi," money "));
  const match=words.match(new RegExp("(?:^| )"+noun+"(?:s|es)?(?: |$)"));
  if (!match && !terms) return null;
  const prefix=match ? words.slice(0,match.index) : "";
  const suffix=match ? words.slice(match.index+match[0].length).replace(/\bpay(?:ing)? for (?:it|them)\b/g,"").trim() : "";
  if (suffix && !/^(?:for|at|priced|costing|and|then|with|in|by|on|to|using|each|apiece|money|paying|from|today)\b/.test(suffix)) return null;
  if (/\b(?:several|many|dozen|pair of|multiple|hundred|thousand|all|both|twenty [a-z]+)\b/i.test(prefix)) return null;
  const amounts=prefix.split(" ").filter(t=>/^\d+$/.test(t)||counts.includes(t));
  if (amounts.length>1) return null;
  const token=amounts[0];
  let quantity=token===undefined ? 1 : counts.includes(token) ? counts.indexOf(token) : Number(token);
  if (terms) {
    if (terms.kind!=="purchase" || key(terms.name)!==noun) return null;
    if (/£|\bGBP\b/i.test(text)) {
      const quote=singlePrice(text);
      const each=/\b(?:each|apiece|per (?:unit|item))\b/i.test(text);
      if (quote*(each ? terms.quantity ?? 1 : 1)!==terms.totalMinor) return null;
    }
    const count=terms.quantity ?? 1;
    const recipient=recipientName(world,terms.recipient);
    if (terms.recipient && (!recipient || terms.giftQuantity===0)) return null;
    const shared=suffix.match(/^for me and (?:another|one) for (.+?)(?= (?:at|costing|for|each|priced) |$)/);
    if (shared) {
      if (quantity!==1 || count!==2 || !recipient || recipientName(world,shared[1])!==recipient ||
          (terms.giftQuantity ?? 1)!==1) return null;
    } else if (token!==undefined && quantity!==count) return null;
    return {quantity:count,recipient,given:recipient ? terms.giftQuantity ?? 1 : 0,total:terms.totalMinor};
  }
  const split=suffix.match(/^for me and (?:another|one) for (.+?)(?= (?:at|costing|for|each|priced) |$)/);
  let recipient="";
  if (split) {
    if (quantity!==1 || !(recipient=recipientName(world,split[1]))) return null;
    quantity=2;
  } else if (/\b(?:another|for (?!me\b|myself\b|money\b|gbp\b|\d)|give|gift|send|deliver)\b/.test(suffix)) return null;
  const quoted=singlePrice(text);
  const each=/\b(?:each|apiece|per (?:unit|item))\b/i.test(text);
  if (quantity>1 && !each && !/\b(?:total|altogether|in all|combined)\b/i.test(text)) return null;
  return {quantity,recipient,given:recipient?1:0,total:each ? quoted*quantity : quoted};
}
function disposal(world,text,item,fields) {
  const name=fields.name;
  if (!item || item.heldBy || item.owed || !named(text,name) ||
      Object.keys(fields).some(k=>!["name","how","to","price","quantity"].includes(k)) ||
      fields.quantity && fields.quantity!=="1" || /\b(?:all|both|every|another|each|two|three|four|five|\d+\s+of)\b/i.test(text)) return invalid();
  if (/^(?:I )?(?:sell|sold)\b/i.test(text) && !fields.to && !cashPayment(text)) {
    const credit=amount(fields.price);
    if (!(credit>0) || credit!==singlePrice(text)) return pending("Sale held until the proceeds are verified.");
    return {name,credit,delta:-1,lines:["[CHARACTER] item sell | name: "+name+" | price: "+credit/100]};
  }
  if (/^(?:I )?(?:give|gift|hand)\b/i.test(text) && fields.how==="give" && !fields.price &&
      named(text,fields.to) && !/£|\bGBP\b/i.test(text)) {
    const recipient=recipientName(world,fields.to);
    if (!recipient) return pending("Gift held until the recipient is identified.");
    return {name,recipient,given:1,delta:-1,lines:["[CHARACTER] item give | name: "+name+" | to: "+recipient]};
  }
  return invalid();
}

// A glass, a cigarette or a pill of what he has (taking.js), said in his own words: the thing is named by a word of its name ("two glasses of the
// whisky" for his Bottle of whisky), and what he does with it is the Advisor's reading, as where he moves is. Nothing is paid by it.
function takingOf(text,item,fields) {
  const words=(" "+key(text)+" ");
  if (!item || item.heldBy || !key(item.name).split(" ").some(word=>word.length>2 && words.includes(" "+word+" ")) || /£|\bGBP\b/i.test(text) ||
      !(takesOf(item) || takesWord(fields.takes)) || Object.keys(fields).some(k=>!["name","how","quantity","takes","unit","per","with"].includes(k)) ||
      fields.quantity && !/^(?:[1-9]\d?|all)$/i.test(fields.quantity)) return null;
  return {lines:["[CHARACTER] item use | name: "+item.name+["quantity","takes","unit","per","with"].filter(k=>fields[k]).map(k=>" | "+k+": "+fields[k]).join("")]};
}
// Validate both accounts. The legacy writers can settle a smaller transfer
// when funds run out, which is inappropriate for a fixed Advisor instruction.
function accountEffect(world,text,record,reviewed,lines) {
  const {kind,op,fields:f}=record;
  const sum=amount(f.amount);
  const c=normalizeCharacter(world.character);
  if (lines.length!==1 || !(sum>0) || sum!==singlePrice(text)) return invalid();
  if (kind==="cash") {
    const deposit=op==="deposit";
    if (!["withdraw","deposit"].includes(op) || Object.keys(f).length!==1 || wornIdentity(c) ||
        !reviewed && !(deposit ? /^(?:I )?(?:deposit|bank|pay in)\b/i : /^(?:I )?(?:withdraw|draw out|take out)\b/i).test(text) ||
        /\b(?:down payment|on|towards?|for|company|business|loan|mortgage|shares?|salary|services?)\b/i.test(text)) return invalid();
    const direction=deposit ? -1 : 1;
    const wallet=penny(c.cash);
    if (deposit && wallet<sum) return reject("There is not enough cash for that deposit.");
    return {lines,operation:op,sum,verify:(w,before,after)=>
      before-after===direction*sum && penny(w.character.cash)-wallet===direction*sum};
  }
  if (!reviewed || !f.name || Boolean(f.from)===Boolean(f.to) || key(f.from || f.to)!=="him" ||
      Object.keys(f).some(k=>!["name","from","to","amount"].includes(k))) return invalid();
  const matches=c.identities.filter(x=>key(x.name)===key(f.name));
  if (matches.length!==1) return invalid();
  const direction=f.from ? 1 : -1;
  const account=penny(matches[0].fortune);
  return {lines,operation:"identity_transfer",sum,verify:(w,before,after)=>
    before-after===direction*sum &&
    penny(w.character.identities.find(x=>x.id===matches[0].id)?.fortune)-account===direction*sum};
}
function acquireBusiness(world,text,f,lines) {
  const price=amount(f.price);
  const c=normalizeCharacter(world.character);
  if (lines.length!==1 || !f.name || !named(text,f.name) || !(price>0) || price!==singlePrice(text) ||
      wornIdentity(c) || c.businesses.some(b=>key(b.name)===key(f.name)) ||
      Object.keys(f).some(k=>!["name","price","kind","location","value","account"].includes(k)) ||
      f.value && !(amount(f.value)<=price) || reserved.test(text)) return invalid();
  return {lines,operation:"business_purchase",price,verify:(w,before,after)=>
    before-after===price && w.character.businesses.filter(b=>key(b.name)===key(f.name) && !b.heldBy).length===1};
}

// A move into a property he already has: every line only makes that one property his home, and his own words name it.
// Whether he moves in is the Advisor's reading of them, however he put it; a question, a supposition or somebody
// else's words never get this far (originalClause). One line is written for it, whichever the Advisor sent.
function homeMove(world,text,lines) {
  const places=lines.map(homeOfLine);
  if (!places.every(p=>p.length===1 && key(p[0])===key(places[0][0]) && named(text,p[0]))) return null;
  if (!lines.every(line=>line.split("|").length===(/^\[SCHEDULE\]/i.test(line) ? 2 : 3) && !/^\[CHARACTER\] item add\b/i.test(line))) return null;
  const matches=findItems(world,places[0][0]).filter(i=>isProperty(i) && !i.heldBy);
  if (matches.length!==1) return null;
  const [home]=matches;
  return {lines:[livingHomeOf(world.character)?.id===home.id ? "[SCHEDULE] home set | where: "+home.name :
      "[CHARACTER] item update | name: "+home.name+" | home: yes"],
    verify:(w,before,after)=>Object.is(before,after) && livingHomeOf(w.character)?.id===home.id};
}

function proposedEffect(world,turn,step,lines) {
  if (!lines.length || lines.length>32 || !lines.every(validLine)) return invalid();
  const text = String(step.text || "").trim();
  const reviewed = typeof turn.authorize === "function" && lines.every(l=>turn.authorize(step,l,world)===true);
  const move = originalClause(turn.asked,text) && homeMove(world,text,lines);
  if (move) return move;
  const ops = lines.map(line=>/^\[CHARACTER\]/i.test(line) ? readCharacterLines(line) : []);
  if (ops.some(a=>a.length>1)) return invalid();
  const records = ops.flat();
  const items = records.filter(x=>x.kind==="item");
  const buys = items.filter(x=>x.op==="add" && x.fields.price!==undefined);
  if (buys.length>1 || (buys.length && records.some(x=>x.kind==="spend"))) return invalid();
  const terms=turn.resolveTransaction?.(step,world);
  const transfer=records.find(x=>x.kind==="cash" || x.kind==="identity" && x.op==="money");
  if (transfer) return reviewed || originalClause(turn.asked,text) ? accountEffect(world,text,transfer,reviewed,lines) : invalid();
  const firm=records.find(x=>x.kind==="business" && x.fields.price!==undefined);
  if (firm) return reviewed && firm.op==="add" ? acquireBusiness(world,text,firm.fields,lines) : invalid();
  if (records.some(x=>x.kind==="spend")) {
    if (!originalClause(turn.asked,text) || /\b(?:company account|from .* account)\b/i.test(text)) return invalid();
    return ordinaryRecord(text,lines,typeof turn.authorize==="function",terms);
  }
  if (items.length===1 && lines.length===1 && items[0].op==="remove" && originalClause(turn.asked,text)) {
    const matches=findItems(world,items[0].fields.name);
    return matches.length===1 ? items[0].fields.how==="use" && takingOf(text,matches[0],items[0].fields) || disposal(world,text,matches[0],items[0].fields) : invalid();
  }
  // The router reconstructs indirect payments and deferred wear. Execute
  // its exact reviewed effects without reinterpreting "tomorrow" as now.
  if (reviewed && buys.length) {
    const f=buys[0].fields;
    if (items.length!==lines.length || items.some(i=>key(i.fields.name)!==key(f.name) || !["add","wear","carry"].includes(i.op)) ||
        f.quantity && f.quantity!=="1" || reserved.test(text) ||
        !f.heldBy && amount(f.price)!==singlePrice(text)) return invalid();
    const order=merchandise(world,text,f.name,terms);
    if (!f.heldBy && (!order || order.quantity!==1 || order.recipient)) return pending("Check the authorised quantity and recipient.");
    return {lines,price:amount(f.price),name:f.name,payer:f,cash:key(f.with)==="cash",quantity:1,
      wantsWear:items.some(i=>i.op==="wear" || affirmative.test(i.fields.wearing)),
      wantsCarry:items.some(i=>i.op==="carry" || affirmative.test(i.fields.carried))};
  }
  if (reviewed && items.some(i=>i.op==="remove" || i.op==="add" && (buying.test(text) || /£|\bGBP\b/i.test(text)))) return invalid();
  if (reviewed) return {lines};
  if (!originalClause(turn.asked,text) || /\b(?:company account|on credit|from .* account|on behalf of)\b/i.test(text)) return invalid();
  if (items.length!==lines.length) return ordinaryRecord(text,lines,typeof turn.authorize==="function",terms);
  if (!terms && !purchaseVerb.test(text) && !/^(?:(?:I|we)\s+)?(?:wear|put|equip|take|carry|pack|tuck|stow|leave|remove|set down|change into|dress in|grab|collect|slip on|don)\b/i.test(text)) return invalid();
  const cash=cashPayment(text);
  const name = items[0].fields.name;
  if (typeof turn.authorize==="function" && /^(?:(?:i|we) )?(?:tuck|stow|leave|remove|take off)\b/i.test(text)) return invalid();
  const order=buys.length ? merchandise(world,text,name,terms) : null;
  if (buys.length && !order) return pending("Check the purchase quantity, price and recipient.");
  if (!name || !order && !named(text,name) || items.some(i=>key(i.fields.name)!==key(name) ||
      Object.keys(i.fields).some(k=>!itemFields.has(k)))) return invalid();
  const matches = findItems(world,name);
  const owner=wornIdentity(world.character);
  if (matches.length>1 || matches.length && key(matches[0].heldBy)!==key(owner?.name)) return reject("Choose the exact item and its owner first.");
  if (items.length===1 && matches.length===1 && !buys.length && !buying.test(text)) {
    const {op,fields}=items[0];
    if (op==="leave" && Object.keys(fields).length===1 && /\b(?:leave|set down|put down|put .+ down)\b/i.test(text))
      return {lines:["[CHARACTER] item leave | name: "+name],name,leave:true};
    if (op==="wear" && fields.wearing==="no" && Object.keys(fields).length===2 && /\b(?:take off|take .+ off|remove)\b/i.test(text))
      return {lines:["[CHARACTER] item unwear | name: "+name],name,remove:true};
  }
  if (/\b(?:take off|take .+ off|remove|leave|set down|put down)\b/i.test(text)) return invalid();
  const wantsWear = wear.test(text), wantsCarry = carry.test(text);
  for (const {op,fields:f} of items) {
    if (op==="wear" && !wantsWear || op==="carry" && !wantsCarry ||
        f.wearing && (!wantsWear || !affirmative.test(f.wearing)) ||
        f.carried && (!wantsCarry || !affirmative.test(f.carried)) ||
        f.with && key(f.with)!==(cash?"cash":"card") ||
        f.quantity && Number(f.quantity)!==(order?.quantity ?? 1) ||
        !["add","carry","wear","update"].includes(op) ||
        op!=="add" && Object.keys(f).some(k=>!["name","wearing","carried"].includes(k) && !(op==="wear" && k==="slot") && !(op==="carry" && ["hand","in"].includes(k)))) return invalid();
    // (Where: a place on him, or a bag of his own; how he put it is the Advisor's reading, and it moves nothing else.)
    if (f.slot && op==="wear" && !slotOf(f.slot) || f.hand && !/^(?:right|left)(?: hand)?$/i.test(f.hand)) return invalid();
  }
  const effects=[];
  let price;
  if (buys.length) {
    const f=buys[0].fields;
    const {quantity,given,total}=order;
    if (!Number.isSafeInteger(quantity) || quantity<1 || quantity>1000000 ||
        !Number.isSafeInteger(given) || given<0 || given>quantity || given===quantity && (wantsWear || wantsCarry) ||
        !Number.isSafeInteger(total) || total<=0) return pending("Check quantities and the total before payment.");
    price=total;
    if (!terms && !purchaseVerb.test(text) || reserved.test(text) || ![total,total/quantity].includes(amount(f.price)) ||
        items.filter(i=>i.op==="add").length!==1 ||
        f.value!==undefined && !(amount(f.value)<=price) || /[|:\[\]]/.test(name)) return invalid();
    // Do not let the provider set a second payer, an inflated appraisal, upkeep or title.
    const row=["[CHARACTER] item add","name: "+name,"price: "+(price/100),"value: "+(price/100/quantity).toFixed(2),"quantity: "+quantity];
    if (cash) row.push("with: cash");
    if (f.category) row.push("category: "+f.category);
    if (f.slot) row.push("slot: "+f.slot);
    effects.push(row.join(" | "));
    if (given) effects.push("[CHARACTER] item give | name: "+name+" | quantity: "+given+" | to: "+order.recipient);
  } else if (matches.length!==1 || items.some(i=>i.op==="add") || /\b(?:buy|purchase|pay)\b/i.test(text)) {
    return reject("No matching owned item or verified purchase price.");
  }
  const at=(op,...fields)=>fields.map(k=>{const v=items.find(i=>i.op===op && i.fields[k])?.fields[k]; return v ? " | "+k+": "+v : "";}).join("");
  if (wantsWear) effects.push("[CHARACTER] item wear | name: "+name+at("wear","slot"));
  if (wantsCarry && !wantsWear) effects.push("[CHARACTER] item carry | name: "+name+at("carry","hand","in"));
  return effects.length ? {lines:effects,name,price,cash,wantsWear,wantsCarry,quantity:order?.quantity,recipient:order?.recipient,given:order?.given,delta:order ? order.quantity-order.given : undefined} : invalid();
}

export async function prepareFilingSteps(turn,game,prepare) {
  return Promise.all(turn.steps.map(async step=>{
    const unique=new Map();
    if (list(step.lines).length>32) return {step,lines:[""],prepared:new Map()};
    for (const raw of list(step.lines)) {
      const line=typeof raw==="string" ? raw.trim() : "";
      unique.set(lineKey(line),line);
    }
    const lines=[...unique.values()];
    const prepared=new Map();
    // Science may need asynchronous stat bounds. Complete all reads before
    // entering the canonical world write queue.
    for (const line of lines) if (validLine(line)) prepared.set(line,await prepare(line,{advisor:true},game));
    return {step,lines,prepared};
  }));
}

// Native order IDs and filing IDs share the same campaign clock. Keep the
// idempotency marker outside undoable effects, even after history rotates.
const handled = (world,id) => Boolean(id) && (
  list(world.advisorOrders?.processed).some(r=>r?.id===id) ||
  list(world.advisorOrders?.receipts).some(r=>r?.id===id)
);

export function filingReplay(world,turn) {
  const previous=list(world.recordChanges).find(r=>r.id===turn.turnId || r.messageId===turn.turnId);
  if (previous?.filing && !previous.undone && previous.player===turn.player && previous.date===turn.date &&
      previous.round===turn.round && previous.filing.length===turn.steps.length &&
      previous.filing.every((r,i)=>r.id===turn.steps[i].id)) {
    return {outcome:"already_processed",saved:true,duplicate:true,recordChangeId:previous.id,results:previous.filing};
  }
  if (previous || handled(world,turn.turnId) || handled(world,turn.messageId) ||
      turn.messageId && list(world.recordChanges).some(r=>r.messageId===turn.messageId || r.id===turn.messageId))
    return {...rejectedTurn(turn,"Already processed or undone. Check Changes."),outcome:"already_processed",
      results:turn.steps.map(s=>result(s,"blocked","Already processed or undone. Check Changes.","already_processed"))};
  return null;
}

// Reproduce the writer's order of payment for verification only. The
// character writer remains the sole owner of transfers and ledger entries.
function paymentCheck(world,plan,before) {
  if (plan.verify) return (candidate,after)=>plan.verify(candidate,before,after);
  if (plan.delta===-1) return (candidate,after)=>after-before===(plan.credit || 0) &&
    penny(candidate.character.cash)===penny(world.character.cash);
  if (plan.price===undefined) return ()=>true;
  if (!(plan.price>0)) return null;
  const c=normalizeCharacter(world.character);
  const f=plan.payer || {};
  const own=/^(?:him|me|himself|his own|his|myself|mine|the player)$/i.test(f.heldBy || "");
  const companyName=f.paidby || f.account || (!own && f.heldBy);
  const company=companyName && companyAccountOf(c,companyName);
  const identity=own || company ? null : holderOf(c,f) || wornIdentity(c);
  if (companyName && !company && key(identity?.name)!==key(companyName)) return null;
  const wallet=penny(identity?.cash ?? c.cash);
  const cash=plan.cash ? Math.min(wallet,plan.price) : 0;
  const account=penny(company?.bank ?? identity?.fortune ?? 0);
  const secondary=Math.min(account,plan.price-cash);
  const personal=plan.price-cash-secondary;
  if (personal && (company || identity)) return null;
  if (personal && (!Number.isSafeInteger(before) || before<personal)) return null;
  return (candidate,after)=>{
    const updated=normalizeCharacter(candidate.character);
    const person=identity && updated.identities.find(row=>row.id===identity.id);
    const firm=company && companyAccountOf(updated,company.name);
    return (!identity || person) && (!company || firm) &&
      wallet-penny(person?.cash ?? updated.cash)===cash &&
      account-penny(firm?.bank ?? person?.fortune ?? 0)===secondary &&
      (personal ? before-after===personal : Object.is(before,after));
  };
}

// Settle a connected dependency chain against a private candidate. No
// independent step gets to use its proceeds until every dependency succeeds.
function batches(steps) {
  const parent=new Map(steps.map(({step})=>[step.id,step.id]));
  const root=id=>parent.get(id)===id ? id : root(parent.get(id));
  for (const {step} of steps) for (const dep of list(step.dependsOn))
    if (parent.has(dep)) parent.set(root(step.id),root(dep));
  const groups=new Map();
  for (const entry of steps) {
    const id=root(entry.step.id);
    if (!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(entry);
  }
  return groups.values();
}

export async function applyFilingSteps(world,turn,game,steps,prepare) {
  let next=world;
  const results=[],used=new Set(),claimed=[];
  // Distinct step IDs alone do not prove that the player ordered twice.
  // Consume non-overlapping occurrences in the original player message.
  function claim(text) {
    if (!text || !turn.asked) return false;
    for (let start=turn.asked.indexOf(text);start>=0;start=turn.asked.indexOf(text,start+1)) {
      const end=start+text.length;
      if (claimed.some(range=>range.start<end && start<range.end)) continue;
      claimed.push({start,end});
      return true;
    }
    return false;
  }
  for (const group of batches(steps)) {
    const snapshot=next, start=results.length, prior=new Set(used), priorClaims=claimed.length;
    for (const {step,lines,prepared} of group) {
      const blocked = reason => results.push(result(step,"blocked",reason));
      if (list(turn.completedStepIds).includes(step.id) || handled(world,step.id) ||
          list(world.recordChanges).some(r=>r.id===step.id)) { results.push(result(step,"blocked","Already handled by a native order.","already_processed")); continue; }
      if (list(step.dependsOn).some(id=>!list(turn.completedStepIds).includes(id) && !results.some(r=>r.id===id && r.status==="saved"))) {
        blocked("A required step did not complete."); continue;
      }
      if (!lines.length) { results.push(result(step,"pending","No record supplied. Check this step.")); continue; }
      try {
        const plan=proposedEffect(next,turn,step,lines);
        if (plan.error) { results.push(result(step,plan.pending?"pending":"blocked",plan.error)); continue; }
        if (plan.price!==undefined || plan.operation || plan.delta===-1 ? !claim(step.text) : plan.lines.some(l=>used.has(lineKey(l)))) { blocked("Duplicate effect in this reply."); continue; }
        const before=penny(fortuneOf(next,turn.player));
        const paid=paymentCheck(next,plan,before);
        const qty=plan.name ? findItems(next,plan.name)[0]?.quantity || 0 : 0;
        if (!paid) {
          blocked("Insufficient personal funds or invalid price."); continue;
        }
        let candidate=next;
        const notes=[];
        for (const line of plan.lines) {
          const run=prepared.get(line) || await prepare(line,{advisor:true},game);
          const out=run(candidate);
          if (out.world===candidate || !describeRecordChanges(candidate,out.world,{player:turn.player}).sections.length) {
            // A second intentional purchase may stack with an already worn item.
            const existing=plan.price && findItems(candidate,plan.name)[0];
            if (existing && ((line.startsWith("[CHARACTER] item wear |") && existing.wearing) ||
                (line.startsWith("[CHARACTER] item carry |") && existing.carried))) continue;
            candidate=null; break;
          }
          candidate=out.world;
          notes.push(...out.notes);
        }
        if (!candidate) { blocked("A record could not be applied. No changes for this step."); continue; }
        const after=penny(fortuneOf(candidate,turn.player));
        const item=plan.name && findItems(candidate,plan.name)[0];
        const gift=plan.recipient && candidate.household?.profiles?.find(p=>key(p.name)===key(plan.recipient))?.gifts?.at(-1);
        if (!paid(candidate,after) || plan.name && (plan.price!==undefined || plan.delta===-1) &&
            ((item?.quantity || 0)!==qty+(plan.delta ?? 1) ||
              item && key(item.heldBy)!==key(plan.payer?.heldBy || wornIdentity(next.character)?.name)) ||
            plan.recipient && (key(gift?.item)!==key(plan.name) || gift?.quantity!==plan.given || gift.date!==turn.date ||
              !notes.some(n=>n.startsWith("gift to "))) ||
            plan.leave && (!item || item.carried) || plan.remove && (!item || item.wearing) ||
            Number.isFinite(after) && after<0 && after<before ||
            plan.wantsWear && !item?.wearing || plan.wantsCarry && !plan.wantsWear && !item?.carried) {
          blocked("Account or inventory verification failed. Nothing saved for this step."); continue;
        }
        next=candidate;
        plan.lines.forEach(l=>used.add(lineKey(l)));
        const receipt=result(step,"saved",notes.join("; ").slice(0,300) || "Recorded in Changes.");
        if (plan.price || plan.operation || plan.delta===-1) {
          receipt.operation=plan.operation || (plan.credit ? "sale" : plan.delta===-1 ? "gift" : plan.name ? "purchase" : "expense");
          receipt.totalMinor=plan.sum || plan.credit || plan.price || 0;
          if (plan.name) receipt.quantity=plan.quantity || 1;
          if (plan.recipient) receipt.recipient=plan.recipient;
        }
        results.push(receipt);
      } catch {
        results.push(result(step,"failed","Could not validate this step. Check the records."));
      }
    }
    if (results.slice(start).some(row=>row.status!=="saved")) {
      next=snapshot;
      used.clear();
      prior.forEach(v=>used.add(v));
      claimed.length=priorClaims;
      for (let i=start;i<results.length;i++) if (results[i].status==="saved")
        results[i]=result(results[i],"blocked","Rolled back because a linked step did not complete.","rolled_back");
    }
  }
  const order=new Map(steps.map(({step},i)=>[step.id,i]));
  results.sort((a,b)=>order.get(a.id)-order.get(b.id));
  const outcome=summary(results);
  if (next===world) return {world,results,outcome,saved:false,recoverable:results.some(r=>["pending","failed"].includes(r.status))};
  const changed=withRecordChange(world,next,{id:turn.turnId,messageId:turn.messageId || turn.turnId,
    player:turn.player,date:turn.date,round:turn.round,source:"Advisor",filing:results});
  if (!changed.recordChanges?.some(r=>r.id===turn.turnId)) return {world,...rejectedTurn(turn,"No persistent change.")};
  const {date,round}=turn;
  const processed=list(changed.advisorOrders?.processed).filter(r=>r?.date===date && r.round===round);
  for (const id of new Set([turn.turnId,turn.messageId])) {
    if (validId(id)) processed.push({id,date,round});
  }
  return {world:{...changed,advisorOrders:{...changed.advisorOrders,processed}},
    outcome,saved:true,results,recordChangeId:turn.turnId};
}
