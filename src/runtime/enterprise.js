/*! Open Historia — dated company operations. AGPL-3.0-or-later. */
import { mostOf } from "./rules/numbers.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { beginPrototype } from "./factoryResearch.js";
import { withKnownTechs } from "./science.js";
import { worthOf, normalizeCharacter, sharesAmong, withMoneyIn, withMoneyOut, fortuneOf } from "./character.js";
import { normalizeVentures, companyBoost, directorRoleOf, VENTURES_MOST, withoutVenture } from "./ventures.js";
import { BARGAIN, badTimes, listedAsVenture } from "./firmsForSale.js";
import { whereSaid } from "./regions/whereSaid.js";
import { aisOf, powerAtWork } from "./ais.js";
import { applyMarketLines, dividendPerShare, findIssuer, isListedOn, nextDividendDate, picksOf, priceOn, readMarketLines, registryOf, sectorDemand, SECTORS, withRegistry } from "./marketRegistry.js";
import { futureKnowledgeOf } from "./foresight.js";
import { personStatRow } from "./person.js";
import { aiMay, aisAtWork } from "./ais.js";
import { techAtWork } from "./techAtWork.js";

const requireThat = (ok, message) => { if (!ok) throw new Error(message); };
const amount = (n, min = 0) => {
  requireThat(Number.isSafeInteger(n) && n >= min && n <= Number.MAX_SAFE_INTEGER, "Check the amount or quantity.");
  return n;
};
const penny = n => amount(Math.round(n * 100));
const key = s => String(s || "").toLowerCase().replace(/[.,]/g,"").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g,"").replace(/\s+/g," ").trim();
const due = (date, to) => isGameDate(date) && diffGameDays(date,to) >= 0;
export const enterpriseOf = world => normalizeVentures(world.ventures).enterprise;
// Company bank balances already count separately in netWorthOf. Only the
// non-cash component goes on the company record. Floated prices remain authoritative.
export function valuation(w,f) {
  const b=company(w,f);
  const debt=(f.arrears||0)+(f.bills||[]).reduce((sum,x)=>sum+x.sum,0)+Math.round((b?.taxOwed||0)*100);
  const equipment=f.totals.equipment;
  const trading=(f.runs||[]).slice(-3);
  const margin=trading.reduce((sum,x)=>sum+x,0);
  const goodwill=trading.length===3 ? Math.max(0,margin*2) : 0;
  const net=equipment+(f.stockCost||0)+receivable(f)+goodwill-debt;
  return {equipment,goodwill,debt,net,total:Math.max(0,cash(w,f)+net)};
}
const floated=(w,f)=>w.deals?.floats?.some(x=>key(x.company)===key(f.name));
const save=(w,e)=>{
  const firms=new Map(e.firms.map(f=>[f.id,f]));
  const businesses=w.character?.businesses?.map(b=>{
    const f=firms.get(b.id);
    if (!f || !company(w,f) || floated(w,f)) return b;
    const value=Math.max(0,valuation(w,f).net)/100;
    // Its share of the companies under it stays on top of its own (character.js withHoldingWorths).
    return {...b,value:value+(b.held||0),worthAuto:value};
  });
  return {...w,...(businesses?{character:{...w.character,businesses}}:{}),
    ventures:{...normalizeVentures(w.ventures),enterprise:e}};
};
// (Not of one he took over: that is a company of his, and its worth is on its card, or was paid to him when he sold it.)
const held=w=>{ const e=w?.ventures ? enterpriseOf(w) : null, his=new Set((e?.acquisitions||[]).map(a=>a.issuer)); return [...(e?.market||[]),...(e?.privateHoldings||[])].reduce((sum,m)=>sum+(his.has(m.id)?0:holdingValue(m))+(m.dueDividend||0),0); };
// What the shares he holds are worth, in his money.
export const sharesHeld=w=>held(w)/100;
// What something costs him that he hasn't the money for, and what he has: it was "Insufficient cleared funds.", with no price anywhere.
const short=(w,e,cost)=>{ const sheet=normalizeCharacter(w.character), row=personStatRow(w.person,sheet.settings.fortuneStat), said=n=>(row?.prefix||"")+Math.round(n).toLocaleString("en-GB")+(row?.suffix||""); return "That costs "+said(cost/100)+", and you have "+said(fortuneOf(w,e.player)||0)+"."; };
export function portfolio(w,player,date="") {
  const e=enterpriseOf(w);
  const external=held(w);
  let total=Math.round(worthOf(w,player,{date}).total*100)+external;
  const shares=new Map([...sharesAmong(normalizeCharacter(w.character).businesses.filter(b=>!["closed","sold"].includes(b.status)))].map(([b,share])=>[b.id,share]));
  for (const f of e?.firms||[]) {
    const b=company(w,f);
    if (b && !b.heldBy && !floated(w,f)) total+=Math.round((valuation(w,f).total-Math.round((b.value-(b.held||0)+b.bank)*100))*(shares.get(b.id)??b.stake/100));
  }
  return {external,total};
}

// A scenario can name its own manufacturing technology. Otherwise use the
// lowest matching robotics technology, leaving unrelated science trees alone.
export function manufacturingTech(w) {
  const tree=w.science?.tree || [];
  return tree.filter(t=>/^(robotics|industrial robotics|robot manufacturing|robotic manufacturing|automation)$/i.test(t.name)
    || /^robotics$/i.test(t.field)).sort((a,b)=>a.tier-b.tier)[0]?.name || "";
}
function unlock(w,e,f,to) {
  if (f.stage!=="research") return;
  const science=withKnownTechs(w.science,{world:w,player:e.player});
  beginPrototype(f,science.discoveries,to);
}
const company = (w,f) => {
  const b = w.character?.businesses?.find(b=>b.id===f.id && b.account && key(b.name)===key(f.name));
  return b?.id === f.id && !["closed","sold"].includes(b.status) ? b : null;
};
const cash = (w,f) => penny(company(w,f)?.bank || 0);
const move = (w,e,f,sum,text,date,taxable=false) => {
  if (!sum) return w;
  amount(Math.abs(sum),1);
  if (f) requireThat(company(w,f),"Company account unavailable.");
  else requireThat(Number.isFinite(fortuneOf(w,e.player)),"Personal funds unavailable.");
  // Company postings touch only that account. Pass a single account to the native
  // writer so it never normalizes every other firm's books for each invoice.
  const input = f ? {character:{businesses:[company(w,f)]}} : w;
  const result = (sum > 0 ? withMoneyIn : withMoneyOut)(input,e.player,{
    amount:Math.abs(sum)/100,company:f?.name || "",text,date,taxable
  });
  requireThat(penny(result.paid) === Math.abs(sum),f ? "There isn't enough in its account for that." : short(w,e,Math.abs(sum)));
  const before=f ? cash(w,f) : Math.round(fortuneOf(w,e.player)*100);
  const after=f ? cash(result.world,f) : Math.round(fortuneOf(result.world,e.player)*100);
  requireThat(after-before===sum,"The account cannot post the exact amount.");
  if (!f) return result.world;
  const updated=company(result.world,f);
  requireThat(updated && result.company,"Company movement failed.");
  return {...w,character:{...w.character,businesses:w.character.businesses.map(b=>b.id===f.id?updated:b)}};
};
export const backlog = f => f.orders.reduce((n,o)=>n+o.left,0);
export const receivable = f => f.invoices.reduce((n,i)=>n+i.sum,0);
export const reserved = f => f.expansion?.cost || 0;
const available = (w,f) => Math.max(0,cash(w,f)-reserved(f)-f.arrears);
const committed = f => (f.bills||[]).reduce((sum,b)=>sum+b.sum,0) +
  f.executives.reduce((sum,x)=>sum+Math.max(0,Math.round(x.salary*100*diffGameDays(x.date,f.payday)/365)-(x.accrued||0)),0);
export function operatingStatus(w,f) {
  if (f.stage==="pilot" && available(w,f)-committed(f)-f.reserve<LAUNCH_COST) return "Waiting for the money for its first line";
  if (f.stage!=="launched") return f.stage;
  if (f.arrears || f.bills?.some(b=>b.overdue)) return "Payment overdue";
  if (f.expansion) return "Expanding";
  if (!backlog(f) && !f.contract) return "Awaiting orders";
  if (!f.materials && available(w,f)-committed(f)-f.reserve < productionPlan(w,f).unitCost) return "Materials funding needed";
  if (backlog(f)>productionPlan(w,f).capacity) return "Capacity constrained";
  if (f.capacity>400) return "Scaled production";
  return f.run ? "In production" : "First run scheduled";
}
// What a factory waits for him to say, in his words, or "": to launch it once its pilot has passed, or to take the orders it is offered. Not where
// whoever runs it does it for him in the next skip (runFor).
export const firmAsks = (w,id) => {
  const f=enterpriseOf(w)?.firms.find(one=>one.id===id);
  if (!f || !company(w,f) || (runnerOf(w,f) && !f.deferred)) return "";
  if (f.stage==="pilot") return available(w,f)-committed(f)-f.reserve>=LAUNCH_COST ? "Its pilot has passed: it's ready for you to launch." : "Its pilot has passed, but it hasn't the money for its first line yet.";
  return f.stage==="launched" && !f.contract && !f.contractStopped ? "It has no regular orders yet: they're there to accept." : "";
};
export const expansionCost = 35000000;
const initial = (player,date) => ({version:1,player,date,firms:[],receipts:[],market:[]});
const active = (e,id) => e.firms.find(f=>f.id===id);
const report = (f,date,text) => { f.events = [...f.events,{date,text}].slice(-12); };
const record = (f,date,kind,sum) => {
  f.totals[kind]+=sum;
  f.period[kind]+=sum;
  f.entries = [...f.entries,{date,kind,sum}].slice(-90);
};
const blank = () => ({sales:0,costs:0,equipment:0,collected:0});
// A funded Advisor registration already has an account. Share the manufacturing
// setup with Ventures without withdrawing the founder's capital a second time.
function registerPlant(w,e,id,name,capital,date,requestedTech) {
  const f={id,name,capital,stage:"building",project:{id:id+"-prototype",start:date,prototype:addGameDays(date,7),pilot:addGameDays(date,14)},
    orders:[],invoices:[],events:[],entries:[],capacity:0,materials:0,arrears:0,executives:[],automation:"JAX",
    period:blank(),totals:blank(),reserve:0};
  requireThat(cash(w,f)===capital,"Account creation failed.");
  e.firms.push(f);
  const tech=manufacturingTech(w) || requestedTech;
  if (tech) {
    requireThat(w.science?.tree?.some(t=>t.name===tech),"Unknown manufacturing prerequisite.");
    f.project={id:f.project.id,start:date,tech};
    f.stage="research";
    report(f,date,"Waiting for research in "+tech+".");
    unlock(w,e,f,date);
  } else report(f,date,"Funded. Prototype under development.");
}

export function activateRegisteredPlant(world,player,date,firm) {
  const e=structuredClone(enterpriseOf(world) || initial(player,date));
  requireThat(e.player===player && e.date===date && isGameDate(date),"Refresh the company before funding it.");
  requireThat(company(world,firm) && !e.firms.some(f=>f.id===firm.id || key(f.name)===key(firm.name))
    && ![...marketAt(date),privateIssuer()].some(m=>key(m.name)===key(firm.name)),"Check the registered company name.");
  const capital=amount(cash(world,firm),1);
  registerPlant(world,e,firm.id,firm.name,capital,date);
  const businesses=world.character.businesses.map(b=>b.id===firm.id ? {...b,kind:"Robotics",status:"setting up",income:0,incomeSet:true}:b);
  return save({...world,character:{...world.character,businesses}},e);
}

export function businessCommand(world,player,date,cmd) {
  requireThat(player && isGameDate(date) && typeof cmd.id==="string" && cmd.id.length && cmd.id.length<=80,"Missing instruction identity.");
  const e = structuredClone(enterpriseOf(world) || initial(player,date));
  requireThat(e.player===player,"Different founder.");
  if (e.receipts.includes(cmd.id)) return world;
  requireThat(date===e.date,"Refresh the company before continuing.");
  let w=world;
  if (cmd.type==="found") {
    const name=String(cmd.name||"").trim().replace(/\s+/g," ");
    const c=normalizeCharacter(w.character);
    requireThat(key(name) && name.length<=80 && c.businesses.length<100 && !c.businesses.some(b=>key(b.name)===key(name))
      && !e.firms.some(f=>key(f.name)===key(name)) && ![...marketAt(date),privateIssuer()].some(m=>key(m.name)===key(name)),"Choose a unique company name.");
    const capital=amount(cmd.capital,1);
    w=move(w,e,null,-capital,"Capital for "+name,date);
    const id="plant-"+cmd.id.slice(0,50);
    requireThat(!c.businesses.some(b=>b.id===id),"Company ID in use.");
    const b={name,id,account:true,bank:capital/100,books:[{date,text:"Founder capital",amount:capital/100}],
      kind:"Robotics",status:"setting up",income:0,incomeSet:true,stake:100};
    w={...w,character:normalizeCharacter({...w.character,businesses:[...c.businesses,b]})};
    registerPlant(w,e,id,name,capital,date,cmd.tech);
  } else if (cmd.type==="privateOffer" || cmd.type==="acceptPrivate") {
    w=privateTransaction(w,e,cmd,date);
  } else if (cmd.type==="market") {
    w=marketCommand(w,e,cmd,date);
  } else if (["stake","takeover","board","mandate","mandateStop"].includes(cmd.type)) {
    w=investmentCommand(w,e,cmd,date);
  } else {
    const f=active(e,cmd.firm);
    requireThat(f && company(w,f),"Company unavailable.");
    switch(cmd.type) {
      case "invest": {
        const sum=amount(cmd.sum,1);
        w=move(move(w,e,null,-sum,"Investment in "+f.name,date),e,f,sum,"Founder investment",date);
        f.capital+=sum;
        break;
      }
      case "stock": {
        const units=amount(cmd.units,1);
        const cost=amount(units*productionPlan(w,f).unitCost,1);
        requireThat(f.stage==="launched" && cost<=available(w,f)-committed(f)-f.reserve,"Insufficient free cash for materials.");
        w=move(w,e,f,-cost,"Materials inventory",date,true);
        f.materials=(f.materials||0)+units;
        f.stockCost=(f.stockCost||0)+cost;
        report(f,date,units+" inputs added to inventory.");
        break;
      }
      case "expense": {
        requireThat(due(date,cmd.due) && cmd.due!==date,"Choose a future due date.");
        f.bills ||= [];
        f.bills.push({id:cmd.id,date:cmd.due,sum:amount(cmd.sum,1),label:String(cmd.label||"Operating expense").slice(0,80)});
        break;
      }
      case "launch":
        requireThat(f.stage==="pilot","Complete the pilot first.");
        requireThat(available(w,f)>=LAUNCH_COST+committed(f)+f.reserve,shortOfLine(available(w,f)-committed(f)-f.reserve,f.name));
        w=launchLine(w,e,f,date);
        break;
      case "contract":
        requireThat(f.stage==="launched" && !f.contract,"Already contracted or not launched.");
        f.contract=true;
        delete f.contractStopped;
        break;
      // Ended by him: whoever runs the firm for him never signs it again on their own.
      case "stopContract": f.contract=false; f.contractStopped=true; break;
      case "order": {
        requireThat(f.stage==="launched","Launch first.");
        const units=amount(cmd.units,1), price=amount(cmd.price,1);
        amount(units*price);
        requireThat(units<=1000000 && [0,30,60].includes(cmd.terms),"Invalid order terms.");
        if (cmd.delivery) requireThat(due(date,cmd.delivery),"Invalid delivery date.");
        f.orders.push({id:cmd.id,date,earliest:cmd.delivery||date,units,left:units,price,terms:cmd.terms,client:String(cmd.client||"Local buyer").slice(0,80)});
        report(f,date,"Signed for "+units+" units. Payment follows delivery.");
        f.deferred=false;
        break;
      }
      case "cancel": {
        const order=f.orders.find(o=>o.id===cmd.order && o.left);
        requireThat(order,"No open order.");
        order.cancelled=order.left; order.left=0;
        break;
      }
      case "expand":
        requireThat(!cmd.cost && !f.expansion && backlog(f)>productionPlan(w,f).capacity && available(w,f)>=expansionCost+f.reserve+committed(f),"Expansion needs excess demand and cleared funds.");
        f.expansion={cost:expansionCost,date:addGameDays(date,14),by:"Player"};
        break;
      case "defer": f.deferred=true; break;
      // Handing the decisions back to whoever runs it for him (runFor).
      case "resume": f.deferred=false; break;
      default: w=management(w,e,f,cmd,date);
    }
  }
  e.receipts.push(cmd.id);
  return save(w,e);
}

// Commissioning the first production line (his "launch", or whoever runs the firm for him: runFor).
export const LAUNCH_COST=7500000;
// What a firm is short of for its first line, in words.
const lineShort=free=>pounds(Math.ceil((LAUNCH_COST-Math.max(0,free))/100)*100);
const shortOfLine=(free,name)=>"The first production line costs "+pounds(LAUNCH_COST)+", and "+name+" is "+lineShort(free)+" short of it, with what is committed and kept back. Put more into it first.";
function launchLine(w,e,f,date) {
  w=move(w,e,f,-LAUNCH_COST,"Commission production line",date);
  record(f,date,"equipment",LAUNCH_COST);
  f.stage="launched"; f.capacity=400; f.next=addGameDays(date,30);
  report(f,date,"Launched. First production run due "+f.next);
  // His sheet says it too: the engine owns this business's status (engineRun.js).
  return {...w,character:{...w.character,businesses:(w.character?.businesses||[]).map(b=>b.id===f.id && b.status==="setting up" ? {...b,status:"running"} : b)}};
}
// Who runs the firm for him while time passes (the event-intelligence rework: a world-class CEO and an advanced AI used
// to sit through a six-month skip while the firm waited on his approval): its CEO, else a powered Advanced or Core AI
// he set to run it (or to run everything). { name, role } or null. Read from the save only.
const appointedCEO=(w,f)=>company(w,f)?.directors?.find(d=>directorRoleOf(d.role)==="ceo" && (d.executiveDeal || d.recruited));
export function runnerOf(w,f,date=enterpriseOf(w)?.date) {
  const ceo=chief(f);
  if (ceo && !f.arrears) return {name:ceo.name,role:"CEO"};
  const director=appointedCEO(w,f);
  if (director && !f.arrears && (!director.since || due(director.since,date))) return {name:director.name,role:"CEO"};
  const ai=productionAI(w,f).find(a=>["advanced","core"].includes(a.tier));
  return ai ? {name:ai.name,role:"AI"} : null;
}
// What it does for him, by its own authority and within the firm's own free money: approves the launch once the pilot
// has passed, and signs the standing distribution contract once launched. Never while he has put the firm on hold
// (defer), never a contract he ended himself, never his own money. Each step is reported in the firm's own words.
function runFor(w,e,f,date) {
  const runner=runnerOf(w,f,date);
  if (!runner || f.deferred) return w;
  const by=runner.role==="CEO" ? runner.name+" (CEO)" : runner.name;
  if (f.stage==="pilot" && available(w,f)>=LAUNCH_COST+committed(f)+f.reserve) {
    report(f,date,by+" approved the launch.");
    w=launchLine(w,e,f,date);
  }
  if (f.stage==="launched" && !f.contract && !f.contractStopped) {
    f.contract=true;
    report(f,date,by+" signed a standing distribution contract.");
  }
  return w;
}

function collect(w,e,f,date) {
  for (const i of f.invoices.filter(i=>due(i.date,date))) {
    w=move(w,e,f,i.sum,"Collected "+i.order,i.date,true);
    record(f,i.date,"collected",i.sum);
  }
  f.invoices=f.invoices.filter(i=>!due(i.date,date));
  return w;
}
function produce(w,e,f,date) {
  const {capacity,defects,unitCost,operator,compute}=productionPlan(w,f);
  const demand=f.orders.reduce((n,o)=>n+(due(o.earliest||o.date,date)?o.left:0),0);
  if (!demand) return w;
  const free=available(w,f)-committed(f)-f.reserve-compute;
  const inputs=free<0?0:Math.min(capacity,Math.floor((demand-1)*100/(100-defects))+1,(f.materials||0)+Math.floor(free/unitCost));
  if (!inputs) {
    if (demand) report(f,date,"Waiting for materials funding.");
    return w;
  }
  const stored=Math.min(f.materials||0,inputs);
  const consumed=stored ? Math.round(f.stockCost*stored/f.materials) : 0;
  f.materials=(f.materials||0)-stored;
  f.stockCost=(f.stockCost||0)-consumed;
  const expense=(inputs-stored)*unitCost+compute;
  w=move(w,e,f,-expense,"Materials and production",date,true);
  record(f,date,"costs",expense+consumed);
  const waste=Math.floor(inputs*defects/100);
  let left=Math.min(demand,inputs-waste);
  f.run={date,operator,inputs,waste,compute,delivered:left};
  for (const o of f.orders) {
    if (!left) break;
    if (!due(o.earliest||o.date,date)) continue;
    const units=Math.min(left,o.left);
    if (!units) continue;
    o.left-=units; left-=units;
    const sum=units*o.price;
    record(f,date,"sales",sum);
    f.invoices.push({order:o.id,units,sum,date:addGameDays(date,o.terms)});
    o.delivered=[...(o.delivered||[]),{date,units}];
  }
  report(f,date,operator+" delivered "+f.run.delivered+(f.run.delivered===1?" unit.":" units."));
  return collect(w,e,f,date);
}

export function settleEnterprise(world,from,to) {
  const current=enterpriseOf(world);
  if (!current || !due(current.date,to) || current.date===to || !due(from,current.date)) return world;
  const e=structuredClone(current);
  let w=world;
  for (const f of e.firms) {
    if (!company(w,f)) continue;
    unlock(w,e,f,to);
    f.period=blank();
    f.opening=cash(w,f);
    // A firm already waiting on its launch when the period starts is run for him from its first day.
    w=runFor(w,e,f,current.date);
    const starts=appointedCEO(w,f)?.since;
    let appointmentDay=due(starts,to) && diffGameDays(current.date,starts)>0 ? starts : null;
    const dates=()=>[appointmentDay,f.stage==="building" && f.project.prototype,f.stage==="prototype" && f.project.pilot,
      f.next,f.expansion?.review,f.expansion?.date,f.search?.date,f.appointment?.date,f.payday,...f.invoices.map(i=>i.date),...(f.bills||[]).map(b=>b.date)]
      .filter(d=>due(d,to)).sort((a,b)=>diffGameDays(b,a));
    for (let date=dates()[0];date;date=dates()[0]) {
      if (appointmentDay===date) appointmentDay=null;
      if (f.stage==="building" && f.project.prototype===date) { f.stage="prototype"; report(f,date,"Prototype ready for pilot testing."); }
      if (f.stage==="prototype" && f.project.pilot===date) { f.stage="pilot"; report(f,date,available(w,f)-committed(f)-f.reserve<LAUNCH_COST ? "Pilot passed. "+lineShort(available(w,f)-committed(f)-f.reserve)+" short to launch." : runnerOf(w,f,date) && !f.deferred ? "Pilot passed." : "Pilot passed. Launch needs your approval."); }
      w=collect(w,e,f,date);
      if (f.next===date && f.contract) {
        const units=productionPlan(w,f).demand;
        f.orders.push({id:f.id+"-"+date,client:"Distribution partner",date,units,left:units,price:1000000,terms:30});
      }
      w=managePeriod(w,e,f,date);
      w=runFor(w,e,f,date);
      for (const bill of (f.bills||[]).filter(b=>b.date===date)) {
        const paid=Math.min(available(w,f),bill.sum);
        w=move(w,e,f,-paid,bill.label,date,true);
        // Expense the entire amount on its due date. Later retries clear debt only.
        if (!bill.overdue) {
          record(f,date,"costs",bill.sum);
          f.cycleBills=(f.cycleBills||0)+bill.sum;
        }
        bill.sum-=paid;
        if (bill.sum) {
          bill.overdue=true;
          bill.date=addGameDays(date,7);
          report(f,date,bill.label+" partly unpaid. Retrying in seven days.");
        }
      }
      if (f.bills) f.bills=f.bills.filter(b=>b.sum);
      if (f.expansion?.review===date) reviewLine(w,f,date);
      if (f.expansion?.date===date) {
        const {cost}=f.expansion;
        if (cash(w,f)>=cost+f.arrears+f.reserve+committed(f)) {
          w=move(w,e,f,-cost,"Expansion commissioned",date);
          record(f,date,"equipment",cost);
          f.capacity+=400;
          report(f,date,"New line commissioned.");
          delete f.expansion;
        } else if (f.expansion.originalDate && diffGameDays(date,f.expansion.originalDate)>0) {
          f.expansion.date=f.expansion.originalDate;
          delete f.expansion.originalDate;
          report(f,date,"Early installation would use reserved funds. Keeping the original commissioning date.");
        } else {
          report(f,date,"Expansion cancelled. Insufficient funds.");
          delete f.expansion;
        }
      }
      if (f.next===date) {
        const before=f.totals.sales-f.totals.costs;
        w=produce(w,e,f,date);
        const payroll=f.executives.reduce((n,x)=>n+Math.round(x.salary*100*30/365),0);
        f.runs=[...(f.runs||[]),f.totals.sales-f.totals.costs-before-payroll-(f.cycleBills||0)].slice(-3);
        f.cycles=(f.cycles||0)+1;
        f.cycleBills=0;
        if (f.cycles%12===0) {
          f.bills ||= [];
          f.bills.push({id:f.id+"-service-"+date,date:date,sum:Math.ceil(f.capacity/400)*150000,label:"Annual line maintenance"});
        }
        f.next=addGameDays(date,30);
      }
    }
    f.closing=cash(w,f);
  }
  // A mandate reviews on its own anniversary, never merely because the
  // player split a skip. Settle dividends through each review before trading.
  const reviews = new Map();
  for (const m of e.mandates || []) {
    if (!m.active) continue;
    const start = isGameDate(m.created) ? m.created : current.date;
    const elapsed = Math.max(0,diffGameDays(start,current.date));
    const offset = Math.ceil(elapsed / MANDATE_EVERY_DAYS) * MANDATE_EVERY_DAYS;
    for (let day=addGameDays(start,offset); day && diffGameDays(day,to)>0; day=addGameDays(day,MANDATE_EVERY_DAYS)) {
      if (!reviews.has(day)) reviews.set(day,new Set());
      reviews.get(day).add(m.id);
    }
  }
  // Check revoked permissions immediately, even between reviews.
  if (reviews.size || e.mandates?.some(m => m.active)) {
    if (!reviews.has(current.date)) reviews.set(current.date,new Set());
    for (const day of [...reviews.keys()].sort((a,b)=>diffGameDays(b,a))) {
      if (day!==current.date) w=settleMarket(w,e,day);
      w=runMandates(w,e,day,reviews.get(day));
    }
  }
  w=settleAcquisitions(w,e,current.date,to);
  w=settleMarket(w,e,to);
  e.date=to;
  return save(w,e);
}

const names=["Eden Shaw","Sam Ali","Morgan Chen","Taylor Wells","Jamie Silva","Avery Patel"];
const roles=["CEO","COO","CFO","CTO","CMO"];
const chief=f=>f.executives.find(x=>x.role==="CEO");
const seed=text=>Array.from(text).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,7);
export const qualifies=(phases,limit)=>phases.length>0 && phases.every(n=>Number.isSafeInteger(n)&&n>0)
  && phases.reduce((a,b)=>a+b,0)<limit;
export const productionAI=(w,f)=>aisOf(w.character).filter(a=>powerAtWork(w.character,a)>0 &&
  (a.job.kind==="everything" || (a.job.kind==="company" && key(a.job.company)===key(f.name))));
function officeReserved(w,f,role) {
  return company(w,f)?.directors?.some(d => directorRoleOf(d.role) === role.toLowerCase()) ||
    w.advisorOrders?.appointments?.some(a => a.firm === f.id && a.op?.role === role);
}
function management(w,e,f,cmd,date) {
  switch(cmd.type) {
    case "search":
      requireThat(roles.includes(cmd.role) && !f.search && !f.appointment,"Check the current search.");
      f.search={role:cmd.role,id:cmd.id,date:addGameDays(date,3)};
      delete f.candidate;
      break;
    case "hire":
      requireThat(f.candidate && f.candidate.id===cmd.candidate,"Candidate unavailable.");
      requireThat(!officeReserved(w,f,f.candidate.role),"That office already has a director or a pending appointment.");
      f.appointment={...f.candidate,date:addGameDays(date,7)};
      delete f.candidate;
      break;
    case "dismiss": {
      const director=f.executives.find(x=>x.id===cmd.executive);
      requireThat(director,"Executive unavailable.");
      const owed=Math.round(director.salary*100*diffGameDays(director.date,date)/365)-(director.accrued||0);
      const paid=Math.min(owed,available(w,f));
      w=move(w,e,f,-paid,"Final salary for "+director.name,date,true);
      record(f,date,"costs",owed);
      f.arrears+=owed-paid;
      f.executives=f.executives.filter(x=>x.id!==director.id);
      if (director.role==="CEO") f.policy=null;
      report(f,date,director.name+" left the company.");
      break;
    }
    case "delegate": {
      const limit=amount(cmd.limit);
      requireThat(!limit || chief(f),"Appoint a CEO first.");
      f.reserve=amount(cmd.reserve || 0);
      f.policy=limit ? {limit,holder:chief(f).id} : null;
      f.deferred=false;
      break;
    }
    case "automate":
      requireThat(["JAX","Manual"].includes(cmd.operator) || productionAI(w,f).some(a=>a.id===cmd.operator),"Assign a powered AI to this company first.");
      f.automation=cmd.operator;
      f.automationSet=true;
      break;
    default: throw Error("Unknown business instruction.");
  }
  return w;
}
// Only a signed, delegated line has a review date. Coordinating installation
// changes the due date. Commissioning remains the sole charge and capacity writer.
function reviewLine(w,f,date) {
  const line=f.expansion, ceo=chief(f);
  delete line.review;
  if (!ceo || !line.holder || ceo.id!==line.holder || f.policy?.holder!==ceo.id ||
      f.deferred || f.arrears || !qualifies([line.cost],f.policy.limit) ||
      cash(w,f)<line.cost+f.reserve+committed(f)) return;
  const ops=f.executives.find(x=>x.role==="COO");
  const ai=productionAI(w,f).find(a=>a.id===f.automation && /production|manufacturing|robotics/i.test(a.good));
  const skill=x=>Math.min(5,Math.max(1,Math.floor(Number(x?.rating)||1)));
  const saved=skill(ceo)-1+Math.floor(skill(ops)/2)+Number(Boolean(ai));
  const team=[ceo.name,skill(ops)>=2 && ops.name,ai?.name].filter(Boolean).join(", ");
  if (saved) line.originalDate=line.date;
  line.date=addGameDays(line.date,-saved);
  report(f,date,team+(saved ? " coordinated installation. Commissioning brought forward to " :
    " checked the installation plan. Commissioning remains on ")+line.date+".");
}
function managePeriod(w,e,f,date) {
  if (f.search?.date===date) {
    const {role,id}=f.search, n=seed(f.id+id);
    const rating=1+n%5;
    const pool=names.filter(name=>!f.executives.some(x=>x.name===name));
    const name=pool[n%pool.length];
    f.candidate={role,id,rating,name,salary:30000+rating*18000,date:addGameDays(date,7)};
    delete f.search;
    report(f,date,name+" available for "+role+".");
  }
  if (f.appointment?.date===date && officeReserved(w,f,f.appointment.role)) {
    report(f,date,"Appointment cancelled because the office is already reserved.");
    delete f.appointment;
  }
  if (f.appointment?.date===date) {
    const hire=f.appointment;
    const prior=f.executives.find(x=>x.role===hire.role);
    if (prior) {
      const finalPay=Math.round(prior.salary*100*diffGameDays(prior.date,date)/365)-(prior.accrued||0);
      f.arrears+=finalPay;
      record(f,date,"costs",finalPay);
    }
    f.executives=f.executives.filter(x=>x.role!==hire.role).concat(hire);
    if (hire.role==="CEO") f.policy=null;
    delete f.appointment;
    f.payday ||= addGameDays(date,30);
    report(f,date,hire.name+" started as "+hire.role+".");
  }
  if (f.payday===date || (f.arrears && f.executives.some(x=>x.date===date))) {
    let bill=f.arrears;
    for (const x of f.executives) {
      const elapsed=diffGameDays(x.date,date);
      const accrued=Math.round(x.salary*100*elapsed/365);
      bill+=accrued-(x.accrued||0);
      x.accrued=accrued;
    }
    const paid=Math.min(bill,Math.max(0,cash(w,f)-reserved(f)));
    w=move(w,e,f,-paid,"Executive payroll",date,true);
    record(f,date,"costs",bill-f.arrears);
    f.arrears=bill-paid;
    if (f.arrears) report(f,date,"Unpaid executive salaries carried forward.");
    if (f.payday===date) f.payday=f.executives.length||f.arrears ? addGameDays(date,30) : null;
  }
  if (f.next===date && f.policy && chief(f)?.id===f.policy.holder && !f.deferred && !f.arrears
    && !f.expansion && backlog(f)>productionPlan(w,f).capacity && qualifies([expansionCost],f.policy.limit)
    && available(w,f)>=expansionCost+f.reserve+committed(f)) {
    f.expansion={cost:expansionCost,date:addGameDays(date,14),by:chief(f).name,
      holder:chief(f).id,review:addGameDays(date,4)};
    report(f,date,"CEO reserved funding for an additional line.");
  }
  return w;
}
export function productionPlan(w,f) {
  const boost=companyBoost([...(company(w,f)?.directors||[]),...(f.arrears?[]:f.executives)]);
  // (What he has discovered of making things: techAtWork.js.)
  const {making,companies}=techAtWork(w);
  // His own choice of operator stands; left as the default, a powered AI he set to run this firm runs its line.
  const ai=productionAI(w,f).find(a=>a.id===f.automation) || (!f.automationSet && f.automation==="JAX" ? productionAI(w,f).find(a=>a.job.kind==="company") : null);
  const specialist=ai && /production|manufacturing|robotics/i.test(ai.good);
  const operator=ai?.name || (f.automation==="Manual"?"Manual":"JAX");
  const defects=Math.max(0,(specialist?2:operator==="Manual"?7:5)-Number(((boost.release-1)*10).toFixed(3)));
  // Preserve the introductory supplier quote for the first quarter.
  const cycles=f.cycles||0;
  const index=cycles<3 ? 100 : 95+seed(f.id+"-supplier-"+cycles)%11;
  return {operator,defects,capacity:Math.floor(f.capacity*boost.capacity*making.capacity),
    unitCost:Math.round(4000*index*boost.costs*making.cost),compute:ai?50000:0,
    demand:Math.round(440*boost.growth*boost.promo*companies.growth)};
}

// Prices and costs are in minor units. Dated simulated quotes use no provider calls.
const issuers=[["northstar","Northstar",1000],["linden","Linden Systems",1600]];
export const marketAt=date=>issuers.map(([id,name,base])=>({id,name,base,date,price:base,outstanding:1000000,
  eligible:true,units:0,basis:0,realised:0,dividends:0,fees:0,next:addGameDays(date,30)}));
export const holdingValue=m=>m.units*m.price;
function fill(w,e,m,o,date) {
  const buy=o.side==="buy", value=amount(o.units*m.price,1);
  requireThat(m.eligible && (buy ? m.units+o.units<=m.outstanding : o.units<=m.units),"Insufficient shares.");
  const fee=o.fee||0;
  requireThat(buy || value>fee,"Fees exceed proceeds.");
  w=move(w,e,null,buy?-(value+fee):value-fee,m.name+" "+o.side,date);
  if (buy) { m.basis+=value+fee; m.units+=o.units; }
  else {
    const cost=Math.round(m.basis*o.units/m.units);
    m.realised+=value-fee-cost;
    m.basis-=cost; m.units-=o.units;
  }
  m.fees+=fee;
  m.last={date,side:o.side,units:o.units,value,fee};
  return w;
}
export const privateIssuer=()=>({id:"orbit-private",name:"Orbit Tools",price:2500,outstanding:10000,
  units:0,basis:0,realised:0,dividends:0,fees:0,eligible:true});
function privateTransaction(w,e,cmd,date) {
  e.privateHoldings ||= [privateIssuer()];
  const m=e.privateHoldings.find(x=>x.id===cmd.issuer);
  requireThat(m && !normalizeCharacter(w.character).businesses.some(b=>key(b.name)===key(m.name)),"Issuer unavailable.");
  if (cmd.type==="privateOffer") {
    requireThat(["buy","sell"].includes(cmd.side),"Invalid side.");
    const units=amount(cmd.units,1);
    requireThat(units<=Math.min(500,cmd.side==="buy"?m.outstanding-m.units:m.units),"Private block unavailable.");
    m.offer={id:cmd.id,side:cmd.side,units,price:m.price,fee:0,expires:addGameDays(date,7)};
    return w;
  }
  const o=m.offer;
  requireThat(o && cmd.offer===o.id && due(date,o.expires) && o.price===m.price,"Request a fresh agreement.");
  const next=fill(w,e,m,o,date);
  delete m.offer;
  return next;
}
// A registry company traded for the first time gets its holding record, priced as the registry prices it that day
// (marketRegistry.js). The legacy pair keep their own records and prices.
function listedRecord(e,issuer,date) {
  const q=priceOn(registryOf(e),issuer,date);
  return {id:issuer.id,name:issuer.name,ticker:issuer.ticker,base:issuer.base,date,price:q.price,drivers:q.drivers,model:"drivers",
    outstanding:Math.floor(issuer.shares*issuer.float),eligible:true,units:0,basis:0,realised:0,dividends:0,fees:0,next:addGameDays(date,30),
    divNext:nextDividendDate(issuer,date)};
}
function marketCommand(w,e,cmd,date) {
  if (!e.market.length) e.market=marketAt(date);
  if (!e.market.some(x=>x.id===cmd.issuer)) {
    const issuer=registryOf(e)?.issuers.find(x=>x.id===cmd.issuer);
    requireThat(issuer && isListedOn(issuer,date) && !issuer.model,"Issuer unavailable.");
    e.market.push(listedRecord(e,issuer,date));
  }
  const m=e.market.find(x=>x.id===cmd.issuer);
  requireThat(m && m.eligible && !normalizeCharacter(w.character).businesses.some(b=>key(b.name)===key(m.name)),"Issuer unavailable.");
  if (cmd.side==="cancel") { delete m.pending; return w; }
  requireThat(cmd.date===m.date && cmd.price===m.price && !m.pending,"Quote changed or an order is pending.");
  requireThat(["buy","sell"].includes(cmd.side),"Invalid side.");
  const o={side:cmd.side,id:cmd.id,units:amount(cmd.units,1),fee:amount(cmd.fee??0),limit:amount(cmd.limit??m.price,1)};
  requireThat(o.side==="buy"? o.units<=m.outstanding-m.units : o.units<=m.units,"Insufficient shares.");
  if (o.side==="buy" ? m.price>o.limit : m.price<o.limit) { m.pending=o; return w; }
  return fill(w,e,m,o,date);
}
function settleMarket(w,e,to) {
  for (const m of e.privateHoldings||[]) if (m.offer && diffGameDays(m.offer.expires,to)>0) delete m.offer;
  for (const m of e.market) {
    while (due(m.next,to)) {
      const date=m.next;
      const issuer=m.model==="drivers" ? registryOf(e)?.issuers.find(x=>x.id===m.id) : null;
      if (issuer) {
        // A quarter's dividend from earnings, once for each date (divNext moves past it), on the shares held that day.
        while (m.divNext && due(m.divNext,date)) {
          if (m.units) m.dueDividend=(m.dueDividend||0)+m.units*dividendPerShare(registryOf(e),issuer,m.divNext);
          m.divNext=addGameDays(m.divNext,91);
        }
      } else if (m.units) {
        const sum=m.units*20;
        m.dueDividend=(m.dueDividend||0)+sum;
      }
      if (m.dueDividend) {
        try {
          w=move(w,e,null,m.dueDividend,m.name+" dividend",date,true);
          m.dividends+=m.dueDividend;
          delete m.dueDividend;
        } catch (err) { m.last={date,error:err.message}; }
      }
      if (issuer) {
        const q=priceOn(registryOf(e),issuer,date);
        m.price=q.price; m.drivers=q.drivers;
        if (!isListedOn(issuer,date)) m.eligible=false;
      } else m.price=Math.round(m.base*(80+seed(m.id+date)%41)/100);
      m.date=date;
      m.next=addGameDays(date,30);
      const o=m.pending;
      if (o && (o.side==="buy" ? m.price<=o.limit : m.price>=o.limit)) {
        try { w=fill(w,e,m,o,date); }
        catch (err) { m.last={date,error:err.message}; }
        delete m.pending;
      }
    }
    // A registry company's dividends due since its last price day, up to the stop, on the shares held then: once each.
    const issuer=m.model==="drivers" ? registryOf(e)?.issuers.find(x=>x.id===m.id) : null;
    while (issuer && m.divNext && due(m.divNext,to)) {
      const day=m.divNext;
      const sum=m.units*dividendPerShare(registryOf(e),issuer,day);
      m.divNext=addGameDays(day,91);
      if (!sum) continue;
      try { w=move(w,e,null,sum,m.name+" dividend",day,true); m.dividends+=sum; }
      catch (err) { m.dueDividend=(m.dueDividend||0)+sum; m.last={date:day,error:err.message}; }
    }
  }
  return w;
}

// The market for a campaign (marketRegistry.js): the enterprise record made if he has none yet (no company is founded),
// its registry generated once, from the campaign's first day, and every other source added by id.
export function ensureMarket(world,player,date) {
  const current=enterpriseOf(world);
  if (current && current.player!==player) return world;
  if (current && registryOf(current) && !(world.advisorQuotes||[]).some(q=>!registryOf(current).issuers.some(x=>x.quoteId===q?.id))) return world;
  const e=structuredClone(current||initial(player,date));
  if (!e.market.length) e.market=marketAt(e.date);
  withRegistry(e,{seed:player+"|"+(registryOf(e)?.seed||e.date),date:e.date,world});
  return save(world,e);
}
// One quote for the panel and the Advisor: { id, name, ticker, sector, price, date, drivers, simulated, tradable, held }.
export function quoteOf(world,said,date) {
  const e=enterpriseOf(world);
  const issuer=registryOf(e) && (registryOf(e).issuers.find(x=>x.id===said) || findIssuer(e,said));
  if (!issuer) return null;
  const held=e.market.find(x=>x.id===issuer.id);
  const q=held && held.date===date ? {price:held.price,drivers:held.drivers||[]} : issuer.model==="legacy" ? {price:held?.price||issuer.base,drivers:[]} : priceOn(registryOf(e),issuer,date);
  return {id:issuer.id,name:issuer.name,ticker:issuer.ticker,sector:issuer.sector,location:issuer.location,price:q.price,date,drivers:q.drivers,
    simulated:issuer.simulated!==false,provenance:issuer.provenance,tradable:isListedOn(issuer,date)&&issuer.model!=="scenario"&&!normalizeCharacter(world.character).businesses.some(b=>key(b.name)===key(issuer.name)),
    held:held?.units||0,available:held?held.outstanding-held.units:Math.floor(issuer.shares*issuer.float),scenario:issuer.model==="scenario"};
}
// What a time skip's story listed, delisted, renamed or disrupted ([MARKET] lines: marketRegistry.js), once each.
export function withMarketLines(world,player,date,lines) {
  const ops=readMarketLines(lines);
  if (!ops.length) return {world,notes:[]};
  const ready=ensureMarket(world,player,date);
  const e=structuredClone(enterpriseOf(ready));
  if (!e || e.player!==player) return {world,notes:[]};
  const {notes}=applyMarketLines(e,ops,{date});
  return {world:notes.length?save(ready,e):world,notes};
}
// i18n-ignore: the model's instructions, never shown. One line for a skip whose player keeps a market.
export const SKIP_MARKET_RULE = "Listed companies (simulated): where the period lists or drops a company, renames one, or disrupts a sector's supply, add a characterUpdates line: \"[MARKET] list | name: <name> | sector: <"+SECTORS.map(x=>x.key).join(", ")+"> | price: <pounds a share> | shares: <how many>\", \"[MARKET] delist | name: <name>\", \"[MARKET] rename | name: <old> | to: <new>\" or \"[MARKET] shock | sector: <sector> | effect: <-15%> | until: YYYY-MM-DD | text: <what happened>\". The game prices every share itself; never state a share price.";

// --- Stakes, boards, takeovers and mandates (the Roboticist sprint, 9X.5) -----------------------------------------------
// Ownership is what he holds of all its shares. A seat on the board from BOARD_SEAT, a say in its dividend from
// INFLUENCE, and control only by a takeover his offer wins. A takeover makes it a company of his with its own account:
// its earnings go into that account, never his own. Shares beyond what trades openly come from willing holders at a
// premium his negotiator narrows. A mandate lets the chief or one of his AIs trade for him within a budget, sectors and a
// cash floor, each period, with no model call.
export const BOARD_SEAT = 0.1;
// How often a mandate looks again within one long time skip, in days.
export const MANDATE_EVERY_DAYS = 91;
export const INFLUENCE = 0.25;
export const BLOCK_PREMIUM = 0.15;
export const TAKEOVER_PREMIUM = 0.3;
const issuerById = (e,id) => registryOf(e)?.issuers.find(x=>x.id===id);
const holdingOf = (e,issuer,date) => {
  let m=e.market.find(x=>x.id===issuer.id);
  if (!m) { requireThat(isListedOn(issuer,date)&&!issuer.model,"Issuer unavailable."); m=listedRecord(e,issuer,date); e.market.push(m); }
  return m;
};
export const stakeOf = (e,id) => { const issuer=issuerById(e,id); const m=e?.market?.find(x=>x.id===id); return issuer?.shares&&m ? m.units/issuer.shares : 0; };
export const boardRoleOf = stake => stake>=0.5 ? "control" : stake>=INFLUENCE ? "influence" : stake>=BOARD_SEAT ? "seat" : "";
// How much of a premium his negotiator gives away: a Core intelligence (his Advisor from his future, or a Core AI)
// knows the seller's floor.
const negotiator = w => {
  const core=futureKnowledgeOf(w).advisorYear || aisOf(w.character).some(ai=>ai.tier==="core"&&aiMay(ai,"trade")&&(aisAtWork(w.character)[ai.id]||0)>0);
  return core ? 1/3 : 1;
};
function investmentCommand(w,e,cmd,date) {
  requireThat(registryOf(e),"Open the market first.");
  if (cmd.type==="mandate") {
    const budget=amount(cmd.budget,100), floor=amount(cmd.floor??0);
    const manager=cmd.manager?.kind==="ai" ? aisOf(w.character).find(ai=>ai.id===cmd.manager.id) : null;
    requireThat(cmd.manager?.kind!=="ai" || (manager && aiMay(manager,"trade")),"That AI may not trade.");
    e.mandates=[...(e.mandates||[]).filter(x=>x.id!==cmd.id),{id:cmd.id,manager:manager?{kind:"ai",id:manager.id,name:manager.name}:{kind:"advisor",name:cmd.manager?.name||"JAX"},
      budget,floor,sectors:(cmd.sectors||[]).map(String).slice(0,8),top:Math.max(1,Math.min(8,cmd.top||4)),active:true,created:date,positions:{},spent:0,proceeds:0,log:[]}];
    return w;
  }
  if (cmd.type==="mandateStop") {
    const mandate=(e.mandates||[]).find(x=>x.id===cmd.mandate&&x.active);
    requireThat(mandate,"No such mandate running.");
    mandate.active=false; mandate.ended=date;
    return w;
  }
  const issuer=issuerById(e,cmd.issuer);
  requireThat(issuer && !issuer.model && isListedOn(issuer,date),"Issuer unavailable.");
  const m=holdingOf(e,issuer,date);
  if (cmd.type==="board") {
    requireThat(stakeOf(e,issuer.id)>=INFLUENCE,"You need a quarter of its shares for a say in its dividend.");
    const payout=Number(cmd.payout);
    requireThat(payout>=0.1 && payout<=0.9,"Choose a payout between 10% and 90% of earnings.");
    issuer.payout=payout; issuer.payoutBy="you";
    return w;
  }
  const price=priceOn(registryOf(e),issuer,date).price;
  if (cmd.type==="stake") {
    const want=Math.round(Number(cmd.percent)*issuer.shares/100);
    requireThat(Number(cmd.percent)>0 && Number(cmd.percent)<50,"A stake is under half: for control, make a takeover offer.");
    const more=want-m.units;
    requireThat(more>0,"You already hold that much.");
    const open=Math.max(0,Math.min(more,m.outstanding-m.units));
    const block=more-open;
    const blockPrice=Math.round(price*(1+BLOCK_PREMIUM*negotiator(w)));
    const cost=open*price+block*blockPrice;
    requireThat(Math.round(fortuneOf(w,e.player)*100)>=cost,short(w,e,cost));
    w=move(w,e,null,-cost,issuer.name+" stake",date);
    m.basis+=cost; m.units+=more; m.outstanding=Math.max(m.outstanding,m.units);
    m.last={date,side:"buy",units:more,value:cost,fee:0,block};
    return w;
  }
  // A takeover: every share he does not hold, at the offer. Accepted at or past what the board will take: less with the
  // influence he has, and less still with a Core negotiator. Refused offers cost nothing.
  const premium=Number(cmd.premium ?? TAKEOVER_PREMIUM);
  const needed=Math.max(0.1,(TAKEOVER_PREMIUM-(stakeOf(e,issuer.id)>=INFLUENCE?0.1:0))*negotiator(w));
  requireThat(premium>=needed,"The board turned the offer down: it wants at least "+Math.ceil(needed*100)+"% over the price. Nothing was paid.");
  const rest=issuer.shares-m.units;
  // (Half of it where the country it is in is having bad times: firmsForSale.js.)
  const cost=Math.round(rest*price*(1+premium)*(badTimes(w,whereSaid(issuer.location)?.country)?BARGAIN:1));
  const parent=cmd.company ? normalizeCharacter(w.character).businesses.find(b=>b.account&&key(b.name)===key(cmd.company)) : null;
  requireThat(!cmd.company || parent,"Choose one of your companies with an account.");
  if (parent) { const firm={id:parent.id,name:parent.name}; requireThat(cash(w,firm)>=cost,parent.name+" cannot pay "+(cost/100)+"."); w=move(w,e,firm,-cost,"Takeover of "+issuer.name,date); }
  else { requireThat(Math.round(fortuneOf(w,e.player)*100)>=cost,short(w,e,cost)); w=move(w,e,null,-cost,"Takeover of "+issuer.name,date); }
  const id="acq-"+issuer.id;
  const value=issuer.shares*price/100;
  const earnings=Math.round(issuer.revenue*issuer.margin);
  const business={id,name:issuer.name,kind:(SECTORS.find(x=>x.key===issuer.sector)?.label||"")+" company",status:"running",account:true,bank:Math.round(earnings*0.25),stake:100,
    since:date,acquired:date,value,books:[{date,text:"Acquired",amount:0}],...(parent?{heldBy:"",parent:parent.name}:{})};
  w={...w,character:normalizeCharacter({...w.character,businesses:[...normalizeCharacter(w.character).businesses.filter(b=>b.id!==id),business]})};
  const bought={issuer:issuer.id,business:id,name:issuer.name,date,cost,earnings,parent:parent?.name||""};
  w=withItsPeople(w,issuer,bought,date);
  e.acquisitions=[...(e.acquisitions||[]),bought];
  issuer.delisted=date; issuer.acquiredBy=e.player;
  m.realised+=0; m.basis+=cost; m.units=issuer.shares; m.eligible=false; m.last={date,side:"takeover",units:rest,value:cost,fee:0};
  return w;
}
// It comes with its people, its places and its share of the trade, as a company of his to run (firmsForSale.js), which earns what it earned.
// Where he has as many companies as there can be, it stays an income, as every takeover was before 23 December.
function withItsPeople(w,issuer,bought,date) {
  const v=normalizeVentures(w.ventures);
  if (v.ventures.length>=mostOf("m-ventures") || v.ventures.some(x=>x.id===bought.business || key(x.name)===key(issuer.name))) return w;
  bought.venture=bought.business;
  return {...w,ventures:{...w.ventures,ventures:[...v.ventures,listedAsVenture({name:issuer.name,sector:issuer.sector,revenue:issuer.revenue,margin:issuer.margin,location:issuer.location,owner:issuer.name},bought.business,date)]}};
}
// Each acquired company earns into its own account, at its sector's demand that month. One from before it came with its people has them from
// here on, and earns by them.
function settleAcquisitions(w,e,from,to) {
  const days=diffGameDays(from,to);
  if (!(days>0)) return w;
  for (const a of e.acquisitions||[]) {
    // Once he has sold it, or closed it, the company it came with goes with it: nobody there works for him any more.
    if (a.venture) {
      const firms=normalizeCharacter(w.character).businesses, firm=firms.find(b=>b.id===a.business)||firms.find(b=>key(b.name)===key(a.name));
      if (firm?.status==="closed") w={...w,ventures:{...w.ventures,ventures:normalizeVentures(w.ventures).ventures.map(v=>v.id===a.venture?{...v,stage:"closed"}:v)}};
      else if (!firm || firm.status==="sold") w={...w,ventures:withoutVenture(w.ventures,a.venture)};
    }
    const issuer=issuerById(e,a.issuer);
    const f={id:a.business,name:a.name};
    if (a.venture || !company(w,f) || !issuer) continue;
    const sum=Math.round(a.earnings*days/365*sectorDemand(registryOf(e).seed,issuer.sector,to)*100);
    if (sum>0) w=move(w,e,f,sum,a.name+" earnings",to,true);
    w=withItsPeople(w,{...issuer,name:a.name},a,to);
  }
  return w;
}
// The chief or an AI trading for him: on the period's first day it sells what it holds that is no longer among its
// picks and buys its picks up to an equal share of the budget, never taking his account below the floor. With his
// foresight (or a Core AI's) it picks by how the coming months went; otherwise by momentum.
function runMandates(w,e,date,reviews) {
  if (!registryOf(e)) return w;
  for (const mandate of (e.mandates||[]).filter(x=>x.active)) {
    const ai=mandate.manager.kind==="ai" ? aisOf(w.character).find(x=>x.id===mandate.manager.id) : null;
    if (mandate.manager.kind==="ai" && !(ai && aiMay(ai,"trade") && (aisAtWork(w.character)[ai.id]||0)>0)) { mandate.log=[...mandate.log,{date,text:"Paused: its manager may not trade."}].slice(-20); continue; }
    if (!reviews.has(mandate.id)) continue;
    const foresight=futureKnowledgeOf(w).known || ai?.tier==="core";
    const picks=picksOf(e,date,{foresight,sectors:mandate.sectors,top:mandate.top}).map(x=>x.issuer);
    const keep=new Set(picks.map(x=>x.id));
    for (const [id,units] of Object.entries(mandate.positions)) {
      if (keep.has(id) || !units) continue;
      const m=e.market.find(x=>x.id===id);
      const issuer=issuerById(e,id);
      if (!m || !issuer || !isListedOn(issuer,date)) continue;
      m.price=priceOn(registryOf(e),issuer,date).price;
      const sell=Math.min(units,m.units);
      try { w=fill(w,e,m,{side:"sell",units:sell,fee:0},date); mandate.positions[id]=units-sell; mandate.tradeCount=(mandate.tradeCount||0)+1; mandate.proceeds+=sell*m.price; mandate.log=[...mandate.log,{date,text:"Sold "+sell+" "+m.name}].slice(-20); }
      catch (err) { mandate.log=[...mandate.log,{date,text:err.message}].slice(-20); }
    }
    const share=Math.floor(mandate.budget/Math.max(1,picks.length));
    for (const issuer of picks) {
      const m=holdingOf(e,issuer,date);
      m.price=priceOn(registryOf(e),issuer,date).price; m.date=date;
      const held=(mandate.positions[issuer.id]||0)*m.price;
      const free=Math.round(fortuneOf(w,e.player)*100)-mandate.floor;
      const budgetLeft=mandate.budget-Object.entries(mandate.positions).reduce((sum,[id,u])=>sum+u*(e.market.find(x=>x.id===id)?.price||0),0);
      const units=Math.min(Math.floor(Math.min(share-held,free,budgetLeft)/m.price),m.outstanding-m.units);
      if (units<1) continue;
      try { w=fill(w,e,m,{side:"buy",units,fee:0},date); mandate.positions[issuer.id]=(mandate.positions[issuer.id]||0)+units; mandate.tradeCount=(mandate.tradeCount||0)+1; mandate.spent+=units*m.price; mandate.log=[...mandate.log,{date,text:"Bought "+units+" "+m.name}].slice(-20); }
      catch (err) { mandate.log=[...mandate.log,{date,text:err.message}].slice(-20); }
    }
  }
  return w;
}
// What a mandate has done: { value, spent, proceeds, gain } in minor units.
export const mandateReturn = (e,mandate) => {
  const value=Object.entries(mandate.positions||{}).reduce((sum,[id,units])=>sum+units*(e.market.find(x=>x.id===id)?.price||0),0);
  return {value,spent:mandate.spent,proceeds:mandate.proceeds,gain:value+mandate.proceeds-mandate.spent};
};
// His holdings with what they are of each company and what they have earned him: [{ id, name, units, stake, role,
// value, basis, realised, dividends, gain, returnPct }].
export const portfolioReport = (world) => {
  const e=enterpriseOf(world);
  if (!e) return [];
  return e.market.filter(m=>m.units>0||m.realised||m.dividends).map(m=>{
    const stake=stakeOf(e,m.id);
    // (One he took over is a company of his now: its worth is on its card; here its cost stands for it.)
    const acquired=Boolean(issuerById(e,m.id)?.acquiredBy);
    const value=acquired ? m.basis : m.units*m.price;
    const gain=value-m.basis+m.realised+m.dividends;
    return {id:m.id,name:m.name,units:m.units,stake,role:boardRoleOf(stake),value,basis:m.basis,realised:m.realised,dividends:m.dividends,gain,returnPct:m.basis?Math.round(gain/m.basis*1000)/10:0,acquired:Boolean(issuerById(e,m.id)?.acquiredBy)};
  });
};

// --- What the period does to his firms, told to the skip before it is written (the event-intelligence rework) ---------
// A time skip's story used to be told a firm was "setting up" and to open it, while this engine settled its stage,
// output and sales by itself: the two told different stories. Here the period is run first, on a copy (nothing is
// kept), and the skip is told what happened by the game's own reckoning, dated, as its land war and its Projects are.
// `origin`: the skip's first day (the engine's own date); `from`..`to`: the days this request writes (a later segment
// of a long skip reports only its own). i18n-ignore: model instructions.
const pounds = pence => "£"+Math.round(pence/100).toLocaleString("en-GB");
const NOTABLE=/approved the launch|Launched|distribution contract|started as|left the company|available for|Pilot passed|Prototype ready|Research confirmed|Waiting for|Insufficient|unpaid|cancelled|New line commissioned|reserved funding/i;
export function firmsForecastText(world,{origin,from=origin,to}={}) {
  const before=enterpriseOf(world);
  if (!before?.firms?.length || !isGameDate(origin) || !isGameDate(to) || diffGameDays(origin,to)<=0) return "";
  let after;
  try { after=enterpriseOf(settleEnterprise(structuredClone(world),origin,to)); } catch { return ""; }
  const lines=[];
  for (const f of after.firms) {
    const was=before.firms.find(x=>x.id===f.id);
    if (!was || !company(world,was)) continue;
    const runner=runnerOf(world,was,to);
    const who=[...(runner?.role==="CEO" && !chief(f) ? [runner.name+" (CEO)"] : []),...(f.executives||[]).map(x=>x.name+" ("+x.role+")"),
      ...productionAI(world,f).map(a=>a.name+" ("+(a.tier||"AI")+" AI)")];
    const inPeriod=(f.events||[]).filter(ev=>due(from,ev.date) && due(ev.date,to) && !(was.events||[]).some(old=>old.date===ev.date && old.text===ev.text));
    const notable=inPeriod.filter(ev=>NOTABLE.test(ev.text));
    const runsIn=inPeriod.filter(ev=>/ delivered \d+ units/.test(ev.text));
    const runs=runsIn.length;
    const delivered=runsIn.reduce((n,ev)=>n+(Number(ev.text.match(/delivered (\d+)/)?.[1])||0),0);
    lines.push([
      `- ${f.name} (robotics manufacturer): ${was.stage===f.stage ? f.stage : was.stage+" → "+f.stage}${f.stage==="pilot" ? ", waiting for HIS approval to launch" : ""}${f.deferred ? " (on hold by him)" : ""}.`,
      who.length ? ` Run by ${who.join(", ")}${runner ? `; ${runner.name} acts for him` : ""}.` : " Nobody runs it for him: decisions wait for him.",
      ...notable.map(ev=>` ${ev.date}: ${ev.text}`),
      runs ? ` ${runs} production run${runs===1?"":"s"}${delivered ? `, ${delivered.toLocaleString("en-GB")} units delivered` : ""} in these days.` : "",
      (f.period?.sales||f.period?.costs||f.period?.equipment) ? ` From the skip's start: sales ${pounds(f.period.sales||0)}, costs ${pounds((f.period.costs||0)+(f.period.equipment||0))}; its account ${pounds(f.opening||0)} → ${pounds(f.closing||0)}.` : "",
    ].filter(Boolean).join("\n "));
  }
  if (!lines.length) return "";
  return ["[His Firms This Period — decided by the game]",
    "What his robotics firms do over these days, by the game's own reckoning, already decided: the people who run them for him, their launches, contracts, production runs and money. Tell what fits the period's events as it is, on its dates (where the period stops earlier, only what is dated up to then happened). Never contradict it, never add output, orders, launches or money of your own, and never write business update lines for these firms: the game sets their stage and earnings.",
    ...lines].join("\n");
}
