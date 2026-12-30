/*! Player-owned Project spending authority, with a separate review step. */
import React, { useMemo, useState, useRef, useLayoutEffect } from "react";
import { ECONOMIC_DISPLAY_CURRENCIES, getActiveEconomicDisplayCurrency, formatEconomicDisplayMinor, formatEconomicDisplayValue } from "../../runtime/economicDisplayCurrency.js";
import { parseProjectBudgetInput, projectBudgetInputValue, prepareProjectBudgetAmendment, applyProjectBudgetAmendment } from "../../runtime/projectBudgetAuthority.js";
import { readGameData, readWorldState, mutateWorldState } from "../../runtime/gameState.js";
import { loadStatSheetDefinition } from "../../runtime/statsSheet.js";
import { getLibraryState } from "../../runtime/library.js";
import { playerWriteOptions } from "../../runtime/playerControlActions.js";
import { assertActorStamp } from "../../../server/runtimeActorTransition.js";
import { unseenEvents } from "../../runtime/unseenEvents.js";
import { isSimulationBusy, enterSimulation, endSimulation } from "../AI/simulationStatus.js";
import { isSharedMultiplayerSession } from "../../multiplayer/client/sharedGameBridge.js";
import { PROJECT_BENEFIT_VERSION } from "../../runtime/projectEngine.js";
import { moneyWith } from "./characterScreen.jsx";
import { personMoneyOf } from "../../runtime/personFunds.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { uiString } from "../../runtime/translator.js";

const field={background:"var(--oh-ui-surface, #192b3b)",border:"1px solid var(--oh-ui-line, rgba(255,255,255,.2))",borderRadius:9,color:"inherit",padding:".45rem .6rem",font:"inherit",minWidth:0};
const label={display:"flex",flexDirection:"column",gap:".3rem",fontSize:".85rem"};
const line={display:"flex",alignItems:"center",justifyContent:"space-between",gap:".5rem",flexWrap:"wrap"};
// Group only the displayed integer part. Keep the underlying decimal text
// unchanged so exact-cent parsing and the existing approval path stay intact.
const groupAmount = value => /^\d+(?:\.\d*)?$/.test(value)
  ? value.replace(/^\d+/, digits => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ","))
  : value;
const BudgetAmountInput = ({value,onChange,...props}) => {
  const ref=useRef(null);
  const caret=useRef(null);
  const [editTick,setEditTick]=useState(0);
  useLayoutEffect(()=>{
    if(caret.current===null||!ref.current)return;
    const target=caret.current;
    caret.current=null;
    const text=ref.current.value;
    let pos=0,seen=0;
    while(pos<text.length&&seen<target){if(text[pos]!==",")seen++;pos++;}
    ref.current.setSelectionRange(pos,pos);
  },[value,editTick]);
  const change=e=>{
    const text=e.target.value;
    // Commas are display separators, never decimal input. Invalid pasted
    // formats remain invalid rather than being silently reinterpreted.
    if(e.nativeEvent?.data?.includes(",") && !/^\d{1,3}(?:,\d{3})+(?:\.\d{0,2})?$/.test(text)){
      caret.current=null;onChange(text);return;
    }
    const raw=groupAmount(value)===value && value.includes(",") && !/^\d+(?:\.\d*)?$/.test(value)
      ? text : text.replaceAll(",","");
    caret.current=text.slice(0,e.target.selectionStart??text.length).replaceAll(",","").length;
    onChange(raw);setEditTick(n=>n+1);
  };
  return <input {...props} ref={ref} inputMode="decimal" maxLength={32}
    value={groupAmount(value)} onChange={change}
    onPaste={e=>{
      const text=e.clipboardData.getData("text").trim();
      if(text.includes(",")&&!/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)){
        e.preventDefault();caret.current=null;onChange(text);
      }
    }}/>;
};

// (One person's project is priced in his own money, `hisMoney`: its sign stands before the sum, and there is no currency to choose. The sum is kept
// as typed: turned from pounds into dollars it would have been a limit other than his.)
export const ProjectBudgetInput = ({amount,onAmount,currency,onCurrency,hisMoney=null,disabled=false,amendment=false,compact=false,inputChrome=field}) => (
  <div style={{...label, ...(compact?{padding:".35rem .82rem",background:"var(--oh-ui-header, #101a26)"}:{})}}>
    <label style={line}>
      <span>{uiString("The most it may cost a month")}</span>
      <span style={{display:"flex",alignItems:"center",gap:".3rem",flex:"1 1 11rem"}}>
        {hisMoney?.prefix&&<span data-no-translate>{hisMoney.prefix}</span>}
        <BudgetAmountInput style={{...inputChrome,flex:1,width:"100%",minWidth:0}} value={amount} onChange={onAmount}
          disabled={disabled} aria-label={uiString("The most it may cost a month")} placeholder={uiString("Optional")}/>
        {hisMoney?.suffix&&<span data-no-translate>{hisMoney.suffix}</span>}
        {!hisMoney&&<select aria-label={uiString("Currency")} style={{...inputChrome,width:"auto",minWidth:0}} value={currency} disabled={disabled} onChange={e=>onCurrency(e.target.value)}>
          {ECONOMIC_DISPLAY_CURRENCIES.map(row=><option key={row.code} value={row.code}>{row.code}</option>)}
        </select>}
      </span>
    </label>
    <span style={{opacity:.75,fontSize:".78rem"}}>{amendment?uiString("Blank removes the ceiling after approval."):uiString("Leave it empty for no limit. Overruns and loans count towards it.")}</span>
  </div>
);

// How `owner`'s own money is written where he is one person whose Fortune pays his projects; null for a country.
export const useHisMoney = (owner) => {
  const said = useRuntimeState("world", (world) => JSON.stringify(personMoneyOf(world, owner)), owner);
  return useMemo(() => JSON.parse(said ?? "null"), [said]);
};
export const shownCeilingSum = (minor, currency, hisMoney) => hisMoney ? moneyWith(hisMoney)(minor / 100, { pence: true }) : formatEconomicDisplayMinor(minor, currency);
// The limit he asked a project within, beside his own message to the Advisor.
export const AskedCeiling = ({ minor }) => {
  const game = useRuntimeState("game"), hisMoney = useHisMoney(String(game?.country || ""));
  return <> · {uiString("The most it may cost a month")}: <span data-no-translate>{shownCeilingSum(minor, getActiveEconomicDisplayCurrency(), hisMoney)}</span></>;
};
const shownCeiling=(plan,currency,hisMoney)=>plan?.monthlyCeilingMinor===undefined?uiString("No ceiling"):shownCeilingSum(plan.monthlyCeilingMinor,currency,hisMoney);
export const ProjectBudgetReviewFacts = ({draft,currency,hisMoney=null,shown=value=>hisMoney?moneyWith(hisMoney)(value,{pence:true}):formatEconomicDisplayValue(value,currency)}) => <div style={{display:"flex",flexDirection:"column",gap:".35rem",fontSize:".72rem"}}>
  <div style={line}><span>{uiString("Current monthly commitment")}</span><strong>{shown(draft.previousCommitment)}</strong></div>
  <div style={line}><span>{uiString("Proposed monthly commitment")}</span><strong>{shown(draft.proposedCommitment)}</strong></div>
  <div style={line}><span>{uiString("The most it may cost a month")}</span><strong>{shownCeiling(draft.previousPlan,currency,hisMoney)} → {shownCeiling(draft.plan,currency,hisMoney)}</strong></div>
  <div style={line}><span>{uiString("Base monthly cost")}</span><strong>{shown(draft.previousPlan.monthlyCost)} → {shown(draft.plan.monthlyCost)}</strong></div>
  <div style={line}><span>{uiString("Days of work")}</span><strong>{draft.previousPlan.durationDays} → {draft.plan.durationDays}</strong></div>
  <span style={{opacity:.75}}>{uiString("Completed work and historical payments are preserved. Lower funding may slow work or reduce recurring benefits.")}</span>
</div>;

const currentCampaign=()=>String(getLibraryState()?.activeGameId||"");
export const commitManualBudgetAmendment = async ({draft,campaign}) => {
  const ready=()=>{
    if(!campaign||currentCampaign()!==campaign||isSharedMultiplayerSession())throw new Error("Another game was opened before the Project was approved.");
  };
  ready();
  if(isSimulationBusy())throw new Error("Wait for the time skip to end before you start the Project.");
  await enterSimulation();
  try{
    ready();
    const game=await readGameData({force:true});
    assertActorStamp(draft.scope,game);
    await mutateWorldState(async world=>{
      ready();
      const latest=await readGameData({force:true});
      assertActorStamp(draft.scope,latest);
      if(world.activeInteractive||unseenEvents.unseenFor(world).size)throw new Error("Finish the current event reveal before starting the Project.");
      const statDefinition=await loadStatSheetDefinition();
      ready();
      return applyProjectBudgetAmendment({world,game:latest,draft,statDefinition});
    },playerWriteOptions(game,campaign));
  }finally{endSimulation();}
};

export const ProjectBudgetEditor = ({project,displayCurrency:chosenCurrency,hisMoney=null,disabled=false,chrome,Chevron}) => {
  // (His own money is counted as it stands, which for these sums is what "USD" does.)
  const displayCurrency=hisMoney?"USD":chosenCurrency;
  const {ghostButtonStyle,accentButtonStyle,inputStyle,smallLabel}=chrome;
  const [open,setOpen]=useState(false);
  const [amount,setAmount]=useState("");
  const [currency,setCurrency]=useState(displayCurrency);
  const [cost,setCost]=useState("");
  const [duration,setDuration]=useState("");
  const [review,setReview]=useState(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const pending=useRef(false);
  const toggle=()=>{
    if(pending.current)return;
    setOpen(!open);setReview(null);setError("");setCost("");setDuration("");
    setCurrency(displayCurrency);setAmount(projectBudgetInputValue(project.plan.monthlyCeilingMinor,displayCurrency));
  };
  const change=setter=>value=>{setter(value);setReview(null);setError("");};
  const prepare=async()=>{
    if(disabled||pending.current)return;
    pending.current=true;setBusy(true);setError("");setReview(null);
    try{
      const campaign=currentCampaign();
      if(!campaign||isSharedMultiplayerSession()||isSimulationBusy())throw new Error("Wait for the time skip to end before you start the Project.");
      const game=await readGameData({force:true});
      const world=await readWorldState({force:true});
      if(currentCampaign()!==campaign)throw new Error("Another game was opened before the Project was approved.");
      const current=world.projects.find(row=>row.id===project.id);
      if(!current||JSON.stringify(current.plan)!==JSON.stringify(project.plan))throw new Error("Project changed since budget review. Review again.");
      const proposal={projectId:project.id};
      const currentInput=projectBudgetInputValue(current.plan.monthlyCeilingMinor,currency);
      if(amount!==currentInput)proposal.monthlyCeilingMinor=parseProjectBudgetInput(amount,currency)??null;
      if(cost.trim())proposal.monthlyCost=parseProjectBudgetInput(cost,currency)/100;
      if(duration.trim())proposal.durationDays=Number(duration);
      const statDefinition=await loadStatSheetDefinition();
      if(currentCampaign()!==campaign)throw new Error("Another game was opened before the Project was approved.");
      const draft=prepareProjectBudgetAmendment({world,game,proposal,statDefinition});
      setReview({draft,campaign});
    }catch(error){setError(String(error.message||error));}
    finally{pending.current=false;setBusy(false);}
  };
  const approve=async()=>{
    if(!review||disabled||pending.current)return;
    pending.current=true;setBusy(true);setError("");
    try{await commitManualBudgetAmendment(review);setReview(null);setOpen(false);}
    catch(error){setError(String(error.message||error));}
    finally{pending.current=false;setBusy(false);}
  };
  return <section style={{marginTop:".6rem",paddingTop:".55rem",borderTop:"1px solid rgba(255,255,255,0.07)",minWidth:0}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:".5rem"}}>
      <div style={{minWidth:0,display:"flex",flexDirection:"column",gap:".2rem"}}>
        <span style={smallLabel}>{uiString("The most it may cost a month")}</span>
        <span style={{fontSize:".75rem",fontWeight:600,overflowWrap:"anywhere"}}>{shownCeiling(project.plan,displayCurrency,hisMoney)}</span>
      </div>
      <button className="oh-tap-row" style={{...ghostButtonStyle,display:"inline-flex",alignItems:"center",gap:".35rem",flexShrink:0,opacity:disabled||busy ? .5 : 1}}
        type="button" aria-expanded={open} aria-label={uiString("Edit Project budget")} disabled={disabled||busy} onClick={toggle}>
        {open?uiString("Collapse"):uiString("Edit")} <Chevron open={open}/>
      </button>
    </div>
    {open&&<div style={{display:"flex",flexDirection:"column",gap:".5rem",marginTop:".55rem",padding:".65rem",border:"1px solid var(--oh-ui-line, rgba(255,255,255,0.12))",borderRadius:"8px",background:"rgba(255,255,255,0.025)"}}>
      <ProjectBudgetInput amount={amount} onAmount={change(setAmount)} currency={currency} onCurrency={change(setCurrency)} hisMoney={hisMoney} amendment disabled={busy} inputChrome={inputStyle}/>
      {project.plan.benefitVersion===PROJECT_BENEFIT_VERSION&&<>
        <label style={label}>{uiString("New base monthly cost (optional)")}{!hisMoney&&` (${currency})`}
          <BudgetAmountInput style={inputStyle} value={cost} onChange={change(setCost)} disabled={busy}/>
        </label>
        {!project.established&&<label style={label}>{uiString("New duration in days (optional)")}
          <input style={inputStyle} inputMode="numeric" maxLength={4} value={duration} onChange={e=>change(setDuration)(e.target.value)} disabled={busy}/>
        </label>}
      </>}
      {review&&<ProjectBudgetReviewFacts draft={review.draft} currency={currency} hisMoney={hisMoney}/>}
      {error&&<div role="alert" style={{color:"#fca5a5"}}>{error}</div>}
      <div style={{display:"flex",justifyContent:"flex-end"}}>
        <button className="oh-tap-row" style={{...accentButtonStyle,opacity:disabled||busy ? .5 : 1}} type="button" disabled={disabled||busy}
          onClick={review?approve:prepare}>{review?uiString("Approve amendment"):uiString("Review budget amendment")}</button>
      </div>
    </div>}
  </section>;
};
