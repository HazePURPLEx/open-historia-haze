/*! Open Historia — company operations on the Ventures tab. AGPL-3.0-or-later. */
import React, {useState} from "react";
import {useRuntimeState} from "../../runtime/useRuntimeState.js";
import {mutateWorldState} from "../../runtime/gameState.js";
import {withRecordChange} from "../../runtime/recordChanges.js";
import {assertNoTurnRunning} from "../AI/simulationStatus.js";
import {companyAccountOf, fortuneOf} from "../../runtime/character.js";
import {portfolio,valuation,privateIssuer,operatingStatus,businessCommand, enterpriseOf, marketAt, backlog, receivable, reserved, productionPlan, productionAI, expansionCost, holdingValue, runnerOf} from "../../runtime/enterprise.js";
import { dayOf } from "./window/kit.js";
import "./enterprise.css";

const selectWorld = w=>w;
const read=(form,key)=>String(form.get(key)||"").trim();
const minor=(form,key)=>Math.round(Number(read(form,key))*100);
const submit=(run,make)=>event=>{
  event.preventDefault();
  const form=new FormData(event.currentTarget);
  run(make(form));
};
function Firm({world,f,run,money}) {
  const b=companyAccountOf(world.character,f.name);
  const plan=productionPlan(world,f);
  const equity=valuation(world,f);
  const send=cmd=>run({...cmd,firm:f.id});
  const live=f.stage==="launched";
  const last=f.period;
  const offer=f.candidate;
  const chief=f.executives.find(x=>x.role==="CEO");
  // Who launches it and signs its distribution for him while time passes (enterprise.js runFor).
  const runner=runnerOf(world,f);
  if (!b || b.id!==f.id || ["sold","closed"].includes(b.status)) return <p>{f.name} · Account unavailable</p>;
  return <article>
    <header><strong>{f.name}</strong><span>{operatingStatus(world,f)}</span></header>
    <div className="firmFigures">
      <div>Estimated equity<strong>{money(equity.total)}</strong></div>
      <div>Cash<strong>{money(Math.round(b.bank*100))}</strong></div>
      <div>Last skip operating result<strong>{money(last.sales-last.costs)}</strong></div>
      <div>Awaiting collection<strong>{money(receivable(f))}</strong></div>
      <div>Outstanding units<strong>{backlog(f)}</strong></div>
    </div>
    <p role="status">{f.events.at(-1)?.text}</p>
    {f.stage==="research" && <p>Complete {f.project.tech} in Science to begin prototype work.</p>}
    {!live && f.stage!=="research" && <p>Prototype {dayOf(f.project.prototype)} · Pilot {dayOf(f.project.pilot)}</p>}
    {f.stage==="pilot" && <button onClick={()=>send({type:"launch"})}>Launch and commission for {money(7500000)}</button>}
    {(f.stage==="pilot" || (live && !f.contract && !f.contractStopped)) && runner && (f.deferred
      ? <p>On hold: {runner.name} will not launch it or sign distribution until you hand it back. <button onClick={()=>send({type:"resume"})}>Hand it back to {runner.name}</button></p>
      : <p>{runner.name} will {f.stage==="pilot" ? "launch it and sign distribution" : "sign distribution"} during the next time skip. <button onClick={()=>send({type:"defer"})}>Keep this decision for me</button></p>)}
    {live && <>
      <p>{plan.operator} · {plan.capacity} inputs every 30 days · {plan.defects}% defects · Next run {dayOf(f.next)}</p>
      {f.run && <p>Last run delivered {f.run.delivered} units with {f.run.waste} discarded. Compute {money(f.run.compute)}.</p>}
      {f.contract ? <button onClick={()=>send({type:"stopContract"})}>End recurring orders</button> :
        <button onClick={()=>send({type:"contract"})}>Accept recurring orders · {plan.demand} units every 30 days</button>}
      <p>Partner pays {money(1000000)} per unit 30 days after delivery. Materials cost {money(plan.unitCost)} per input.</p>
      {f.expansion ? <p>{money(reserved(f))} reserved by {f.expansion.by} until {dayOf(f.expansion.date)}</p> :
        backlog(f)>plan.capacity && <details open={!f.deferred}><summary>Expand production</summary>
          <p>Why expand? {backlog(f)} units are waiting against {plan.capacity} base capacity. Add 400 in 14 days.</p>
          <button onClick={()=>send({type:"expand"})}>Approve {money(expansionCost)}</button>
          <button onClick={()=>send({type:"defer"})}>Defer</button>
        </details>}
      <details><summary>Orders and delivery</summary>
        <form onSubmit={submit(send,data=>({type:"order",client:read(data,"client"),units:Number(data.get("units")),price:minor(data,"price"),terms:Number(data.get("terms")),delivery:read(data,"delivery")}))}>
          <label>Buyer<input required name="client" maxLength={80}/></label>
          <label>Units<input required name="units" type="number" min="1" defaultValue="3"/></label>
          <label>Unit price<input name="price" required type="number" min=".01" step=".01" defaultValue="10000"/></label>
          <label>Earliest delivery<input type="date" name="delivery"/></label>
          <label>Credit days<select name="terms">{[0,30,60].map(n=><option key={n}>{n}</option>)}</select></label>
          <button>Record signed order</button>
        </form>
        {f.orders.filter(o=>o.left).map(o=><p key={o.id}>{o.client} · {o.left} remaining <button onClick={()=>send({type:"cancel",order:o.id})}>Cancel balance</button></p>)}
        {f.invoices.map(i=><p key={i.order+i.date}>{i.units} delivered · {money(i.sum)} due {dayOf(i.date)}</p>)}
      </details>
    </>}
    <details open={!!offer}><summary>Leadership and automation</summary>
      {f.executives.map(x=><p key={x.id}>{x.role} · {x.name} · {x.rating}/5 · {money(x.salary*100)} per year
        <button onClick={()=>send({type:"dismiss",executive:x.id})}>Dismiss and settle pay</button></p>)}
      {f.arrears>0 && <p role="alert">Unpaid salaries {money(f.arrears)}. Executive bonuses paused.</p>}
      {f.search ? <p>Search results due {dayOf(f.search.date)}</p> : f.appointment ? <p>{f.appointment.name} starts {dayOf(f.appointment.date)}</p> :
        <form onSubmit={submit(send,data=>({type:"search",role:read(data,"role")}))}>
          <label>Executive role<select name="role">{["CEO","COO","CFO","CTO","CMO"].map(role=><option key={role}>{role}</option>)}</select></label>
          <button>Search for candidates</button>
        </form>}
      {offer && <p>{offer.name} · {offer.role} · {offer.rating}/5 · {money(offer.salary*100)} per year · Earliest start {dayOf(offer.date)}
        <button onClick={()=>send({type:"hire",candidate:offer.id})}>Hire in 7 days</button></p>}
      <p>CEO and CMO increase demand. COO increases throughput. CFO lowers costs. CTO reduces defects.</p>
      <label>Production lead<select value={f.automation} onChange={ev=>send({type:"automate",operator:ev.target.value})}>
        <option>JAX</option><option>Manual</option>
        {productionAI(world,f).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
      </select></label>
      <p>Assign a powered AI to this company for specialist production. Compute costs {money(50000)} per active run.</p>
      {chief && <form key={chief.id} onSubmit={submit(send,data=>({type:"delegate",limit:minor(data,"limit"),reserve:minor(data,"reserve")}))}>
        <label>CEO expansion limit, exclusive<input required name="limit" type="number" min="0" defaultValue={(f.policy?.limit||0)/100}/></label>
        <label>Cash reserve<input required name="reserve" type="number" min="0" defaultValue={f.reserve/100}/></label>
        <button>Save authority</button>
        {f.policy && <button type="button" onClick={()=>send({type:"delegate",limit:0,reserve:f.reserve})}>Revoke</button>}
      </form>}
    </details>
    <details><summary>Investment and books</summary>
      <form onSubmit={submit(send,data=>({type:"invest",sum:minor(data,"sum")}))}>
        <label>Personal contribution<input name="sum" type="number" step=".01" min=".01" required/></label><button>Invest</button>
      </form>
      <form onSubmit={submit(send,data=>({type:"expense",label:read(data,"label"),sum:minor(data,"amount"),due:read(data,"due")}))}>
        <label>Expense<input name="label" required maxLength={80}/></label>
        <label>Amount<input name="amount" type="number" min=".01" step=".01" required/></label>
        <label>Due date<input name="due" type="date" required/></label>
        <button>Schedule payment</button>
      </form>
      {(f.bills||[]).map(bill=><p key={bill.id}>{bill.label} · {money(bill.sum)} · {dayOf(bill.date)}</p>)}
      {live && <form onSubmit={submit(send,data=>({type:"stock",units:Number(data.get("units"))}))}>
        <label>Stock up at {money(plan.unitCost)} per input<input type="number" min="1" required name="units"/></label>
        <button>Buy materials</button>
      </form>}
      {live && <p>Stored inputs {f.materials||0} · Stock value {money(f.stockCost||0)} · Annual maintenance per line {money(150000)}</p>}
      <p>Equipment {money(equity.equipment)} · Liabilities {money(equity.debt)} · Goodwill {money(equity.goodwill)}</p>
      <p>Equity includes cash, equipment, stock, unpaid invoices and twice the positive operating margin from three completed runs, less liabilities.</p>
      <p>Capital {money(f.capital)} · Cash change {money(Math.round(b.bank*100)-f.capital)}</p>
      <p>Last skip collected {money(last.collected)} · Costs {money(last.costs)} · Equipment {money(last.equipment)}</p>
      {f.events.slice(-4).reverse().map((x,i)=><div key={i}>{dayOf(x.date)} · {x.text}</div>)}
      {f.entries.slice(-12).reverse().map((x,i)=><div key={i}>{dayOf(x.date)} · {x.kind} · {money(x.sum)}</div>)}
    </details>
  </article>;
}

// What both of them write with.
const useBusiness=(game,locked)=>{
  const world=useRuntimeState("world",selectWorld);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const date=game.gameDate, player=game.country;
  const run=async cmd=>{
    if (locked || busy) return;
    setBusy(true);
    try {
      const id=globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
      assertNoTurnRunning();
      await mutateWorldState(w=>{
        assertNoTurnRunning();
        return withRecordChange(w,businessCommand(w,player,date,{...cmd,id}),{date,round:game.round,player,source:"Company desk"});
      });
      setMessage("Saved.");
    } catch(err) { setMessage(err.message); }
    finally {setBusy(false);}
  };
  return {world,busy,message,run,date,player};
};
// A company that makes and sells what it builds: its orders, its people and its books, on its own page.
export function FirmDesk({id,game,locked,fmt}) {
  const {world,busy,message,run,player}=useBusiness(game,locked);
  const money=n=>fmt(n/100);
  const f=world && Number.isFinite(fortuneOf(world,player)) && enterpriseOf(world)?.firms.find(one=>one.id===id);
  if (!f) return null;
  return <section className="ohc-card" aria-label="Production" data-oh-production="" style={{order:4}}><small>Production</small><fieldset className="companyDesk" disabled={locked||busy}>
    <div role="status">{message}</div>
    <Firm {...{world,f,run,money}}/>
  </fieldset></section>;
}
// The shares he can trade by hand, on the market's page.
export function SharesPanel({game,locked,fmt}) {
  const {world,busy,message,run,date,player}=useBusiness(game,locked);
  if (!world || !Number.isFinite(fortuneOf(world,player))) return null;
  const e=enterpriseOf(world);
  const money=n=>fmt(n/100);
  const wealth=portfolio(world,player,date);
  const privateFirm=e?.privateHoldings?.[0]||privateIssuer();
  return <fieldset className="companyDesk" disabled={locked||busy}>
    <p>Net worth {money(wealth.total)} · External shares {money(wealth.external)}</p>
    <div role="status">{message}</div>
    <details><summary>Simulated shares · Personal cash {money(Math.round(fortuneOf(world,player)*100))}</summary>
      {(e?.market.length?e.market:marketAt(date)).map(m=><article key={m.id}>
        <header><strong>{m.name}</strong><span>{money(m.price)} · {dayOf(m.date)}</span></header>
        <p>{m.units} shares · Value {money(holdingValue(m))} · Cost {money(m.basis)}</p>
        <p>Realised {money(m.realised)} · Unrealised {money(holdingValue(m)-m.basis)} · Dividends {money(m.dividends)} · Fees {money(m.fees)}</p>
        {m.last?.error && <p>{m.last.error}</p>}
        {m.pending ? <p>{m.pending.side} {m.pending.units} at {money(m.pending.limit)} pending
          <button onClick={()=>run({type:"market",issuer:m.id,side:"cancel"})}>Cancel order</button></p> :
          <form key={m.date} onSubmit={submit(run,data=>({type:"market",issuer:m.id,date:m.date,price:m.price,units:Number(data.get("units")),side:read(data,"side"),limit:minor(data,"limit")}))}>
            <label>Trade<select name="side"><option value="buy">Buy</option><option value="sell">Sell</option></select></label>
            <label>Shares<input name="units" type="number" required min="1"/></label>
            <label>Limit per share<input name="limit" type="number" required min=".01" step=".01" defaultValue={m.price/100}/></label>
            <button>Place order</button>
          </form>}
      </article>)}
      <article>
        <header><strong>{privateFirm.name}</strong><span>Private firm</span></header>
        <p>{privateFirm.units} shares · Value {money(holdingValue(privateFirm))}</p>
        {privateFirm.offer && <p>{privateFirm.offer.side} {privateFirm.offer.units} · {money(privateFirm.offer.price*privateFirm.offer.units)} · Expires {dayOf(privateFirm.offer.expires)}
          <button onClick={()=>run({type:"acceptPrivate",issuer:privateFirm.id,offer:privateFirm.offer.id})}>Accept agreement</button></p>}
        <form onSubmit={submit(run,data=>({type:"privateOffer",issuer:privateFirm.id,side:read(data,"side"),units:Number(data.get("units"))}))}>
          <label>Trade<select name="side"><option value="buy">Buy</option><option value="sell">Sell</option></select></label>
          <label>Shares<input name="units" type="number" required min="1" max="500"/></label>
          <button>Request private terms</button>
        </form>
      </article>
    </details>
  </fieldset>;
}
