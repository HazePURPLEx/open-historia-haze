/*! Open Historia — dated company operations. AGPL-3.0-or-later. */
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeCharacter, companyAccountOf, withMoneyIn, withMoneyOut, fortuneOf } from "./character.js";
import { normalizeVentures, companyBoost } from "./ventures.js";
import { aisOf, powerAtWork } from "./ais.js";

const requireThat = (ok, message) => { if (!ok) throw new Error(message); };
const amount = (n, min = 0) => {
  requireThat(Number.isSafeInteger(n) && n >= min && n <= 1e12, "Check the amount or quantity.");
  return n;
};
const penny = n => amount(Math.round(n * 100));
const key = s => String(s || "").toLowerCase().replace(/[.,]/g,"").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g,"").replace(/\s+/g," ").trim();
const due = (date, to) => isGameDate(date) && diffGameDays(date,to) >= 0;
export const enterpriseOf = world => normalizeVentures(world.ventures).enterprise;
const save = (w,e) => ({...w,ventures:{...normalizeVentures(w.ventures),enterprise:e}});
const company = (w,f) => {
  const b = companyAccountOf(w.character,f.name);
  return b?.id === f.id && !["closed","sold"].includes(b.status) ? b : null;
};
const cash = (w,f) => penny(company(w,f)?.bank || 0);
const move = (w,e,f,sum,text,date,taxable=false) => {
  if (!sum) return w;
  amount(Math.abs(sum),1);
  if (f) requireThat(company(w,f),"Company account unavailable.");
  else requireThat(Number.isFinite(fortuneOf(w,e.player)),"Personal funds unavailable.");
  const result = (sum > 0 ? withMoneyIn : withMoneyOut)(w,e.player,{
    amount:Math.abs(sum)/100,company:f?.name || "",text,date,taxable
  });
  requireThat(penny(result.paid) === Math.abs(sum),"Insufficient cleared funds.");
  return result.world;
};
export const backlog = f => f.orders.reduce((n,o)=>n+o.left,0);
export const receivable = f => f.invoices.reduce((n,i)=>n+i.sum,0);
export const reserved = f => f.expansion?.cost || 0;
const available = (w,f) => Math.max(0,cash(w,f)-reserved(f)-f.arrears);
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
      && !e.firms.some(f=>key(f.name)===key(name)) && !e.market.some(m=>key(m.name)===key(name)),"Choose a unique company name.");
    const capital=amount(cmd.capital,1);
    w=move(w,e,null,-capital,"Capital for "+name,date);
    const id="plant-"+cmd.id.slice(0,50);
    requireThat(!c.businesses.some(b=>b.id===id),"Company ID in use.");
    const b={name,id,account:true,bank:capital/100,books:[{date,text:"Founder capital",amount:capital/100}],
      kind:"Robotics",status:"setting up",income:0,incomeSet:true,stake:100};
    w={...w,character:normalizeCharacter({...w.character,businesses:[...c.businesses,b]})};
    const f={id,name,capital,stage:"building",project:{id:id+"-prototype",start:date,prototype:addGameDays(date,7),pilot:addGameDays(date,14)},
      orders:[],invoices:[],events:[],entries:[],capacity:0,materials:0,arrears:0,executives:[],automation:"JAX",
      period:blank(),totals:blank(),reserve:0};
    requireThat(cash(w,f)===capital,"Account creation failed.");
    e.firms.push(f);
    report(f,date,"Funded. Prototype under development.");
  } else if (cmd.type==="market") {
    w=marketCommand(w,e,cmd,date);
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
      case "launch":
        requireThat(f.stage==="pilot","Complete the pilot first.");
        w=move(w,e,f,-7500000,"Commission production line",date);
        record(f,date,"equipment",7500000);
        f.stage="launched"; f.capacity=400; f.next=addGameDays(date,30);
        report(f,date,"Launched. First production run due "+f.next);
        break;
      case "order": {
        requireThat(f.stage==="launched","Launch first.");
        const units=amount(cmd.units,1), price=amount(cmd.price,1);
        amount(units*price);
        requireThat(units<=1000000 && [0,30,60].includes(cmd.terms),"Invalid order terms.");
        f.orders.push({id:cmd.id,date,units,left:units,price,terms:cmd.terms,client:String(cmd.client||"Local buyer").slice(0,80)});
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
        requireThat(!cmd.cost && !f.expansion && backlog(f)>f.capacity && available(w,f)>=expansionCost+f.reserve,"Expansion needs excess demand and cleared funds.");
        f.expansion={cost:expansionCost,date:addGameDays(date,14),by:"Player"};
        break;
      case "defer": f.deferred=true; break;
      default: w=management(w,e,f,cmd,date);
    }
  }
  e.receipts.push(cmd.id);
  return save(w,e);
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
  const {capacity,defects,unitCost,operator}=productionPlan(w,f);
  const demand=backlog(f);
  const inputs=Math.min(capacity,Math.floor((demand-1)*100/(100-defects))+1,Math.floor(available(w,f)/unitCost));
  if (!inputs) {
    if (demand) report(f,date,"Waiting for materials funding.");
    return w;
  }
  const expense=inputs*unitCost;
  w=move(w,e,f,-expense,"Materials and production",date,true);
  record(f,date,"costs",expense);
  const waste=Math.floor(inputs*defects/100);
  let left=Math.min(demand,inputs-waste);
  f.run={date,operator,inputs,waste,delivered:left};
  for (const o of f.orders) {
    if (!left) break;
    const units=Math.min(left,o.left);
    if (!units) continue;
    o.left-=units; left-=units;
    const sum=units*o.price;
    record(f,date,"sales",sum);
    f.invoices.push({order:o.id,units,sum,date:addGameDays(date,o.terms)});
    o.delivered=[...(o.delivered||[]),{date,units}];
  }
  report(f,date,operator+" delivered "+f.run.delivered+" units.");
  return collect(w,e,f,date);
}

export function settleEnterprise(world,from,to) {
  const current=enterpriseOf(world);
  if (!current || !due(current.date,to) || current.date===to || !due(from,current.date)) return world;
  const e=structuredClone(current);
  let w=world;
  for (const f of e.firms) {
    if (!company(w,f)) continue;
    f.period=blank();
    f.opening=cash(w,f);
    const dates=()=>[f.stage==="building" && f.project.prototype,f.stage==="prototype" && f.project.pilot,
      f.next,f.expansion?.date,f.search?.date,f.appointment?.date,f.payday,...f.invoices.map(i=>i.date)]
      .filter(d=>due(d,to)).sort((a,b)=>diffGameDays(b,a));
    for (let date=dates()[0];date;date=dates()[0]) {
      if (f.stage==="building" && f.project.prototype===date) { f.stage="prototype"; report(f,date,"Prototype ready for pilot testing."); }
      if (f.stage==="prototype" && f.project.pilot===date) { f.stage="pilot"; report(f,date,"Pilot passed. Launch needs your approval."); }
      w=collect(w,e,f,date);
      w=managePeriod(w,e,f,date);
      if (f.expansion?.date===date) {
        const {cost}=f.expansion;
        if (cash(w,f)>=cost+f.arrears+f.reserve) {
          w=move(w,e,f,-cost,"Expansion commissioned",date);
          record(f,date,"equipment",cost);
          f.capacity+=400;
          report(f,date,"New line commissioned.");
        } else report(f,date,"Expansion cancelled. Insufficient funds.");
        delete f.expansion;
      }
      if (f.next===date) {
        w=produce(w,e,f,date);
        f.next=addGameDays(date,30);
      }
    }
    f.closing=cash(w,f);
  }
  w=settleMarket(w,e,to);
  e.date=to;
  return save(w,e);
}
function management(){throw Error("Unknown instruction.");}
function managePeriod(w){return w;}
function marketCommand(){throw Error("Unknown issuer.");}
function settleMarket(w){return w;}
export function productionPlan(w,f){return {capacity:f.capacity,defects:5,unitCost:400000,operator:"JAX"};}
