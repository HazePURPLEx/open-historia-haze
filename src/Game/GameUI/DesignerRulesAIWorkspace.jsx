/*! Scenario rules and prompt guidance share the Designer's native draft. */
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from "react";
import DesignerDocumentEditor from "./DesignerDocumentEditor.jsx";
import {PROMPT_EDITOR_SECTIONS,PROMPT_GUIDANCE_DEFAULTS,editablePromptPack,guidanceLimitFor,localizedGuidanceDefaults,materializePromptPack,overLimitEdits} from "../AI/gameplayPrompts.js";
import {guidanceSegmentsFor,promptCharCount} from "../AI/promptGuidance.js";
import {patchPromptGuidance,promptPackFromImport} from "../AI/promptAuthoring.js";
import {generatePromptWriting,planPromptWriting,sameWritingPlan,applyPromptWriting,validatePromptWriting,WRITING_MODES,WRITING_INTENT_CHARS} from "../AI/scenarioPromptWriting.js";
import {promptTranslationsVersion,subscribePromptTranslations} from "../../runtime/promptTranslations.js";
import {saveTextToDisk} from "../../runtime/saveFile.js";
import {acceptFor} from "../../runtime/fileAccept.js";
import {uiString} from "../../runtime/translator.js";
import {documentOutline} from "../../runtime/documentOutline.js";
import {generationBlock} from "../../runtime/generationLimits.js";
import {ALWAYS,PRESET} from "../../SceneMaker/js/page/describe.js";
import {CHECKED_TOO,FIXED_RULES,sceneRulesBlock} from "../../runtime/sceneRules.js";
import BuiltInRules,{rulesOfSection,useBuiltInRules} from "./BuiltInRules.jsx";
import GlobalRules,{AdminBar,AdminDoor,GlobalRulesNotes,useAdmin} from "./GlobalRules.jsx";
import {MARKS_MEAN,Padlock} from "./RuleRow.jsx";
import {adminOpen} from "../../runtime/rules/adminSide.js";
import {lockedRulesOf} from "../../runtime/rules/locks.js";
import "./designerRulesAI.css";

// In every game and every scenario, and only the admin's to change (GlobalRules.jsx).
const GLOBAL={key:"globalRules",label:"Global rules"},GLOBAL_SEGMENT={id:"rules",label:"Global rules"};
const RULES={key:"simulationRules",label:"Simulation Rules",description:"Scenario-wide instructions for how this world should develop."};
const RULE_SEGMENT={id:"rules",label:"Scenario-wide guidance",hint:"Describe the intended simulation, not new engine mechanics."};
// Rules only the Advisor and the household's private channels read (AI/promptContext.js chatOnlyRules), so the time
// skips and the world's other tasks are not sent them.
const CHAT_RULES={key:"chatRules",label:"Chat-only Rules",description:"Read only by the Advisor and the channels People's settings keep private, after the Simulation Rules. Time skips and every other task never see them."};
const CHAT_RULE_SEGMENT={id:"rules",label:"The Advisor and private channels",hint:"What only those chats need: how they speak, their commands, their own rules."};
// What the AI can and can't make up, in the player's own words: two fields of the world (runtime/generationLimits.js).
const LIMITS={key:"generationLimits",label:"What can be generated",description:"Your AI reads these before it makes anything up for this game: events, people, companies, news, messages and scenes. What the player does himself always happens as he wrote it."};
const LIMIT_SEGMENTS=[{id:"can",field:"canGenerate",label:"Can be generated",hint:"One thing a line, in your own words: startups, street festivals, strange inventions. Anything you don't list is still allowed, unless you write \"only\"."},{id:"cannot",field:"cannotGenerate",label:"Can't be generated",hint:"One thing a line, in your own words: zombies, pandemics, car crashes, anybody called Dave. If both lists name something, this one wins."}];
// The scene maker's Describe somebody: the preset rules it gives the AI, his to change (SceneMaker/js/page/describe.js).
const PEOPLE={key:"makerRules",label:"Rules for the editor",description:"The rules your AI is given when you describe somebody in the scene maker and press Generate. Change them as you like."};
const PEOPLE_SEGMENT={id:"rules",label:"Your rules",hint:"One rule a line. Your two lists of what can and can't be generated are sent along with these.",preset:PRESET};
// His own rules for the scene screen (runtime/sceneRules.js).
const INTIMACY={key:"intimacyRules",label:"Fate scenes",description:"Your Advisor is given these with every message, and so is every message of a scene on the scene screen. Change or delete any of them."};
const INTIMACY_SEGMENT={id:"rules",label:"Your rules",hint:"One rule a line, in your own words. Delete a line and it's gone."};
const sections=[GLOBAL,RULES,CHAT_RULES,LIMITS,PEOPLE,INTIMACY,...PROMPT_EDITOR_SECTIONS];
// The documents saved with the world, not passages of the prompt pack.
const isDocument=section=>section===GLOBAL||section===RULES||section===CHAT_RULES||section===LIMITS||section===PEOPLE||section===INTIMACY;
const fieldOf=(section,segment)=>segment.field??section.key;
const bucket=(tree,section)=>section.type==="root"?tree?.[section.key]??{}:tree?.tasks?.[section.key]??{};
const segmentsFor=section=>section===GLOBAL?[GLOBAL_SEGMENT]:section===RULES?[RULE_SEGMENT]:section===CHAT_RULES?[CHAT_RULE_SEGMENT]:section===LIMITS?LIMIT_SEGMENTS:section===PEOPLE?[PEOPLE_SEGMENT]:section===INTIMACY?[INTIMACY_SEGMENT]:guidanceSegmentsFor(section.key);
const buttonClass="oh-ad-back";
// The rules of the game itself, in a list of their own beside what is written in the section (BuiltInRules.jsx).
const BUILT_IN="built-in";
const EMPTY_PACK=Object.freeze({});
// The four rules that hold whatever a scenario writes, first on their page so that nobody has to look for them. No others are ever fixed.
function FixedRules(){
 return <section className="oh-rules-fixed" aria-label={uiString("Always on")}>
  <header><strong>Always on</strong><small>The same in every scenario</small></header>
  <ol>{FIXED_RULES.map(rule=><li key={rule}>{rule}</li>)}</ol>
  <small>{CHECKED_TOO}</small>
 </section>;
}
function WritingAssistant({form,scenarioId,section,segment,value,englishDefault,busy,onApply}){
 const [mode,setMode]=useState("improve"),[intent,setIntent]=useState(""),[running,setRunning]=useState(false),[proposal,setProposal]=useState(null),[error,setError]=useState("");
 const controller=useRef(null);
 const [followup,setFollowup]=useState("");
 const [scope,setScope]=useState(null);
 const headings=isDocument(section)?documentOutline(value):[];
 const selectedHeading=scope?headings.find(h=>h.start===scope.start&&h.header===scope.header):null;
 useEffect(()=>()=>{controller.current?.abort();controller.current=null;},[]);
 const planArgs={form,scenarioId,sectionKey:section.key,segmentId:segment.id,englishDefault,current:value,mode,intent,scope};
 let plan=null,planError="";
 try{plan=planPromptWriting(planArgs);}catch(e){planError=e.message;}
 const stale=proposal&&!sameWritingPlan(proposal.plan,plan);
 const previewVersion=p=>({result:p.result,validationPlan:p.validationPlan});
 const appendVersion=(p,result,validationPlan)=>({...p,result,validationPlan,past:[...p.past,previewVersion(p)].slice(-12),future:[],editing:false});
 const discard=()=>{setProposal(null);setFollowup("");setError("");};
 const editPreview=text=>setProposal(p=>p?{...p,result:{...p.result,proposal:text},past:p.editing?p.past:[...p.past,previewVersion(p)].slice(-12),future:[],editing:true}:p);
 const replayPreview=redo=>setProposal(p=>{
  if(!p)return p;
  const stack=redo?p.future:p.past,next=stack.at(-1);
  if(!next)return p;
  return {...p,...next,past:redo?[...p.past,previewVersion(p)].slice(-12):p.past.slice(0,-1),future:redo?p.future.slice(0,-1):[...p.future,previewVersion(p)],editing:false};
 });
 const cancel=()=>{controller.current?.abort();controller.current=null;setRunning(false);};
 let previewError="";
 if(proposal?.plan.mode!=="review"&&proposal)try{validatePromptWriting(proposal.result,proposal.validationPlan);}catch(e){previewError=e.message;}
 let refinePlan=null,refineError="";
 if(proposal&&proposal.plan.mode!=="review"&&!stale&&followup.trim())try{refinePlan=planPromptWriting({...planArgs,priorProposal:proposal.result.proposal,followup});}catch(e){refineError=e.message;}
 const generate=async(refine=false)=>{
  const request=refine?refinePlan:plan;
  if(busy||controller.current||!request||(refine&&stale))return;
  const token=new AbortController();controller.current=token;setRunning(true);setError("");
  if(!refine)discard();
  try{
   const result=await generatePromptWriting(request,{signal:token.signal});
   if(controller.current===token&&!token.signal.aborted){
    if(refine){setProposal(p=>p?appendVersion(p,result,request):p);setFollowup("");}
    else setProposal({plan:request,result,validationPlan:request,past:[],future:[],editing:false});
   }
  }catch(e){if(controller.current===token&&!token.signal.aborted)setError(e.message||"Writing assistance failed.");}
  finally{if(controller.current===token){controller.current=null;setRunning(false);}}
 };
 const apply=()=>{if(busy||running||!proposal||stale||previewError||!proposal.result.proposal)return;const validated=validatePromptWriting(proposal.result,proposal.validationPlan);onApply(applyPromptWriting(proposal.plan,value,validated.proposal));discard();};
 return <section className="oh-rules-assistant">
  <header><div><h2><span className="oh-rules-spark" aria-hidden="true">&#10023;</span> Writing assistant</h2><p>Use your configured AI to draft or review the selected passage.</p></div></header>
  {!proposal&&<>
  {isDocument(section)&&(headings.length>0||scope)&&<label className="oh-ad-field oh-rules-scope"><span>Writing scope</span><select aria-label={uiString("Writing scope")} value={scope?(selectedHeading?String(scope.start):"stale"):""} disabled={busy||running||!!proposal} onChange={e=>{const h=headings.find(x=>String(x.start)===e.target.value);setScope(h?{start:h.start,header:h.header}:null);discard();}}>
   <option value="">Entire document</option>{scope&&!selectedHeading&&<option value="stale" disabled>Section changed</option>}
   {headings.map(h=><option key={h.start} value={String(h.start)} data-no-translate>{"\u00a0\u00a0".repeat(Math.min(h.depth,5))+h.title}</option>)}
  </select><small>Choose a heading to rewrite only its section body, or work on the entire document.</small></label>}
  <div className="oh-rules-modes">{WRITING_MODES.map(m=><button type="button" className={buttonClass} key={m.key} aria-pressed={mode===m.key} disabled={busy||running||!!proposal} onClick={()=>{setMode(m.key);discard();}}>{m.label}</button>)}</div>
  <label className="oh-ad-field"><span>What would you like to change?</span><textarea rows={4} aria-label={uiString("Writing brief")} maxLength={WRITING_INTENT_CHARS} value={intent} disabled={busy||running||!!proposal} onChange={e=>setIntent(e.target.value)} placeholder={uiString("Describe your intended simulation behaviour...")} data-no-translate/><small data-no-translate>{intent.length} / {WRITING_INTENT_CHARS}</small></label>
  <p>One selected passage and bounded scenario context are sent to your AI. Provider fallback and request accounting still apply. Nothing is saved automatically.</p>
  {plan&&mode!=="review"&&<div className="oh-rules-budget"><span>Maximum AI proposal</span><strong data-no-translate>{plan.limit}</strong></div>}
  {plan&&mode!=="review"&&promptCharCount(plan.current)>plan.limit&&<p>This passage exceeds the assistant's output budget. Review any shortening carefully; manual editing is unaffected.</p>}
  {!running&&<button className="oh-ad-primary" type="button" disabled={busy||!plan} onClick={()=>generate()}>{mode==="review"?"Review passage":"Generate proposal"}</button>}
  {!plan&&planError&&<p role="status">{planError}</p>}
  </>}
  {running&&<button type="button" className={buttonClass} onClick={cancel}>Cancel request</button>}
  {error&&<div role="alert" className="oh-ad-error">{error}</div>}
  {running&&<p role="status">Waiting for the writing assistant...</p>}
  {proposal&&<div className="oh-rules-review" role="region" aria-label={uiString("Writing proposal")}>
   <h3>{proposal.plan.mode==="review"?"Review findings":"Review proposal"}</h3>
   {stale&&<div role="alert" className="oh-ad-error">The passage or scenario context changed. Generate a new proposal before applying.</div>}
   {isDocument(section)&&<div className="oh-rules-budget"><span>Writing scope</span><strong data-no-translate>{proposal.plan.scope?(selectedHeading?.title??uiString("Section changed")):uiString("Entire document")}</strong></div>}
   {proposal.plan.mode!=="review"&&<>
    <div className="oh-rules-comparison"><div><details open={proposal.plan.current.length<=1500}><summary>Original</summary><pre data-no-translate>{proposal.plan.current||"(Empty)"}</pre></details></div><div><label className="oh-ad-field"><strong>Proposed text</strong><textarea className="oh-rules-preview-text" aria-label={uiString("Edit proposed text")} data-no-translate rows={10} value={proposal.result.proposal} disabled={busy||running||stale} onChange={e=>editPreview(e.target.value)}/></label><small data-no-translate>{promptCharCount(proposal.result.proposal)} / {proposal.validationPlan.limit}</small></div></div>
    <div className="oh-rules-actions"><button type="button" className={buttonClass} disabled={busy||running||stale||!proposal.past.length} onClick={()=>replayPreview(false)}>Undo preview</button><button type="button" className={buttonClass} disabled={busy||running||stale||!proposal.future.length} onClick={()=>replayPreview(true)}>Redo preview</button></div>
    {previewError&&<p role="alert" className="oh-ad-error">{previewError}</p>}
    <label className="oh-ad-field"><span>Refinement guidance</span><textarea rows={3} aria-label={uiString("Refinement guidance")} data-no-translate maxLength={WRITING_INTENT_CHARS} value={followup} disabled={busy||running||stale} onChange={e=>setFollowup(e.target.value)} placeholder={uiString("Make it 20% longer...")}/></label>
    <p>The original and current working proposal are sent together. Your scenario is unchanged until you apply.</p>
    {refineError&&<p role="status">{refineError}</p>}
    <button className={buttonClass} type="button" disabled={busy||running||stale||!refinePlan} onClick={()=>generate(true)}>Refine proposal</button>
   </>}
   {proposal.result.notes.length>0&&<ul>{proposal.result.notes.map((note,i)=><li data-no-translate key={i}>{note}</li>)}</ul>}
   <div className="oh-rules-actions">{proposal.plan.mode!=="review"&&<button type="button" className="oh-ad-primary" disabled={busy||stale||running||!!previewError} onClick={apply}>Apply to draft</button>}<button type="button" className={buttonClass} disabled={running} onClick={discard}>{proposal.plan.mode==="review"?"Dismiss":"Discard preview"}</button></div>
  </div>}
  <p>Leaving this passage cancels a pending request and discards unapplied proposals.</p>
 </section>;
}
export default function DesignerRulesAIWorkspace({form,details,onChange,busy,focused,onFocusChange,editorHistory}){
 useSyncExternalStore(subscribePromptTranslations,promptTranslationsVersion,promptTranslationsVersion);
 const [sectionKey,setSectionKey]=useState(RULES.key),[segmentId,setSegmentId]=useState(RULE_SEGMENT.id),[transfer,setTransfer]=useState(null),[transferring,setTransferring]=useState(false);
 const [outlineHost,setOutlineHost]=useState(null);
 const file=useRef(null),latest=useRef(null),transferToken=useRef(null);
 const scenarioId=details?.scenario?.id??"";
 const pack=form.prompts??EMPTY_PACK,bypass=pack.bypassLengthLimit===true;
 useLayoutEffect(()=>{latest.current={pack,scenarioId,busy};},[pack,scenarioId,busy]);
 useEffect(()=>()=>{transferToken.current=null;},[]);
 const section=sections.find(s=>s.key===sectionKey)??RULES,segments=segmentsFor(section),segment=segments.find(s=>s.id===segmentId)??segments[0];
 const english=bucket(PROMPT_GUIDANCE_DEFAULTS,section),defaults=bucket(localizedGuidanceDefaults(),section),edits=bucket(pack.guidance,section);
 const current=isDocument(section)?(form[fieldOf(section,segment)]||segment.preset)??"":typeof edits[segment.id]==="string"?edits[segment.id]:defaults[segment.id]??"";
 const admin=useAdmin(),asAdmin=adminOpen(admin),[lockError,setLockError]=useState("");
 const catalog=useBuiltInRules(),builtIn=useMemo(()=>rulesOfSection(catalog,section.key),[catalog,section.key]),builtInCount=builtIn.reduce((sum,group)=>sum+group.rules.length,0),showBuiltIn=segmentId===BUILT_IN&&builtInCount>0;
 const isEdited=s=>typeof edits[s.id]==="string"&&edits[s.id].trim()!==(defaults[s.id]??"").trim()&&edits[s.id].trim()!==(english[s.id]??"").trim();
 const edited=isDocument(section)?!!String(form[fieldOf(section,segment)]??"").trim():isEdited(segment);
 const over=overLimitEdits(pack.guidance,bypass),limit=isDocument(section)?null:guidanceLimitFor(section.key,segment.id),count=promptCharCount(current);
 const invalid=limit!==null&&!bypass&&count>limit;
 const update=(value,options)=>{if(busy||transferring)return;isDocument(section)?onChange(fieldOf(section,segment),value===segment.preset?"":value,options):onChange("prompts",patchPromptGuidance(pack,section,segment.id,value),options);};
 const choose=s=>{setSectionKey(s.key);setSegmentId(segmentsFor(s)[0].id);};
 const importPack=async event=>{
  const selected=event.target.files?.[0];event.target.value="";
  if(!selected||busy||transferToken.current)return;
  const token={},base=pack;transferToken.current=token;setTransferring(true);setTransfer(null);
  try{
   const next=editablePromptPack(promptPackFromImport(JSON.parse(await selected.text())));
   if(transferToken.current!==token)return;
   if(latest.current.scenarioId!==scenarioId||latest.current.pack!==base||latest.current.busy)throw new Error("The prompt draft changed during import. Try again.");
   onChange("prompts",next);
   setTransfer({error:false,text:"Imported prompt guidance into the shared draft. Save the scenario to keep it."});
  }catch(e){if(transferToken.current===token)setTransfer({error:true,text:e.message});}
  finally{if(transferToken.current===token){transferToken.current=null;setTransferring(false);}}
 };
 const exportPack=async()=>{
  if(busy||transferring||over.length)return;
  try{
   await saveTextToDisk(JSON.stringify({schema:"open-historia-prompt-pack",version:2,exportedAt:new Date().toISOString(),scenario:{id:scenarioId,name:form.name},prompts:materializePromptPack(pack)},null,2),scenarioId+"-prompts.json");
   setTransfer({error:false,text:"Exported every editable prompt passage. Technical contracts remain app-owned."});
  }catch(e){setTransfer({error:true,text:e.message});}
 };
 const disabled=busy||transferring;
 const passages=(segments.length>1||builtInCount>0)&&<div className="oh-rules-passages">{segments.map(s=><button type="button" key={s.id} aria-pressed={!showBuiltIn&&s.id===segment.id} className={buttonClass} disabled={disabled} onClick={()=>setSegmentId(s.id)}>{s.label}{over.some(o=>o.sectionKey===section.key&&o.segmentId===s.id)?" !":(section===LIMITS?String(form[s.field]??"").trim():isEdited(s))?" *":""}</button>)}{builtInCount>0&&<button type="button" aria-pressed={showBuiltIn} className={buttonClass} disabled={disabled} onClick={()=>setSegmentId(BUILT_IN)}><span>Built into the game</span> (<span data-no-translate>{builtInCount}</span>)</button>}</div>;
 return <div className="oh-rules-layout oh-rules">
   <aside className="oh-start-roster oh-rules-directory">
    <header><strong>Guidance</strong></header>
    <nav className="oh-start-roster-list" aria-label={uiString("Guidance sections")}>{sections.map(s=><button type="button" key={s.key} aria-pressed={section.key===s.key} disabled={disabled} onClick={()=>choose(s)}>{s===GLOBAL&&<span className="oh-rule-lock" data-global><Padlock size={13}/></span>}<span>{s.label}</span>{over.some(o=>o.sectionKey===s.key)&&<span className="oh-rules-over" aria-label={uiString("Over limit")}>!</span>}</button>)}</nav>
    <div className="oh-rules-outline-host" ref={setOutlineHost}/>
   </aside>
   {section===GLOBAL?<section className="oh-context-writer">
    <header><h1>Global rules</h1><p>{asAdmin?"In every game and every scenario. Only you can change these.":"In every game and every scenario. You can read them, not change them."}</p></header>
    <GlobalRules admin={admin} catalog={catalog} busy={disabled}/>
   </section>:showBuiltIn?<section className="oh-context-writer">
    <header><h1>{section.label}</h1><p>{section.description}</p>{passages}{section===INTIMACY&&<FixedRules/>}<div className="oh-rules-passage-heading"><strong>Built into the game</strong><small>What the game itself tells your AI. Change or delete any of it for this scenario. Words in {"{ }"} are filled in by the game.</small>{asAdmin&&<small>Pick for each rule who can change it, then save the scenario.</small>}</div></header>
    {asAdmin&&<AdminBar admin={admin}/>}
    {lockError&&<p role="alert" className="oh-ad-error">{lockError}</p>}
    <BuiltInRules key={section.key} groups={builtIn} form={form} busy={disabled} onChange={onChange} admin={admin} onError={setLockError}/>
   </section>:<DesignerDocumentEditor key={section.key+":"+segment.id} title={section.label} description={section.description} label={segment.label} text={current} editLabel="Edit" busy={disabled} focused={focused} onFocusChange={onFocusChange} editorHistory={editorHistory} onChange={update} invalid={invalid} outlineHost={outlineHost}
    headerContent={<>
     {passages}
     {section===INTIMACY&&<FixedRules/>}
     <div className="oh-rules-passage-heading"><strong>{segment.label}</strong><small>{segment.hint}</small></div>
     {over.length>0&&<div role="alert" className="oh-ad-error">Some prompt passages exceed their limits. Shorten or reset them before saving or exporting.</div>}
    </>}
    footerContent={<><span className="oh-rules-count">{edited?"Edited":"Default"}</span>{invalid&&<strong className="oh-rules-over"> &middot; Over limit</strong>}{limit!==null&&<span data-no-translate>{count} / {limit}</span>}
     {!isDocument(section)&&<div className="oh-rules-actions oh-rules-reset"><button type="button" className={buttonClass} disabled={disabled||typeof edits[segment.id]!=="string"} onClick={()=>update(null)}>Reset to default</button><button type="button" className={buttonClass} disabled={disabled||!segments.some(s=>typeof edits[s.id]==="string")} onClick={()=>onChange("prompts",patchPromptGuidance(pack,section,null,null))}>Reset every passage in this section</button></div>}
    </>}/>}
   <aside className="oh-context-inspector oh-rules-inspector">
    {(section===GLOBAL||showBuiltIn)&&MARKS_MEAN}
    {section===GLOBAL&&<GlobalRulesNotes admin={admin}/>}
    {showBuiltIn&&asAdmin&&<section className="oh-world-tools"><strong>Who can change it</strong><p>Open: any player.</p><p>Locked: only you, in this scenario.</p><p>Global: only you, in every game.</p></section>}
    {showBuiltIn&&!asAdmin&&Object.keys(lockedRulesOf(form)).length>0&&<section className="oh-world-tools"><strong>Why some are locked</strong><p>Whoever made this scenario locked them. They hold in every game you start from it.</p></section>}
    {(section===GLOBAL||showBuiltIn)&&<AdminDoor admin={admin}/>}
    {section===LIMITS&&<section className="oh-world-tools"><strong>Exactly what is sent</strong><p>This is the whole of it, word for word, in front of each request that makes something up. The words around your lists only tell the AI how to use them.</p>{generationBlock(form)?<pre className="oh-rules-sent" tabIndex={0} data-no-translate>{generationBlock(form)}</pre>:<p>Both lists are empty, so nothing is sent.</p>}<p>Keep them short: they go with every one of those requests. The AI debug console shows every request in full.</p></section>}
    {section===INTIMACY&&<section className="oh-world-tools"><strong>Exactly what is sent</strong>{sceneRulesBlock(form)?<pre className="oh-rules-sent" tabIndex={0} data-no-translate>{sceneRulesBlock(form)}</pre>:<p>Nothing is written here, so nothing is sent.</p>}</section>}
    {section===PEOPLE&&<section className="oh-world-tools"><strong>What else is sent</strong><p>{ALWAYS.join(" ")}</p><p>The rest is the lists to choose from: sliders, hair, clothes and colours. Press "See the rules it's given" beside Generate in the scene maker to read all of it.</p><button type="button" className={buttonClass} disabled={disabled||!form.makerRules} onClick={()=>update("")}>Reset to default</button></section>}
    {section!==GLOBAL&&!showBuiltIn&&<WritingAssistant key={scenarioId+":"+section.key+":"+segment.id} form={form} scenarioId={scenarioId} section={section} segment={segment} value={current} englishDefault={english[segment.id]??""} busy={disabled} onApply={value=>update(value,{discrete:true})}/>}
    {section!==GLOBAL&&<><section className="oh-world-tools oh-rules-contract"><strong>How long a passage can be</strong><p>Each passage you write has its own limit. What the game itself tells your AI is in each section, under "Built into the game".</p><label><input type="checkbox" checked={bypass} disabled={disabled} onChange={e=>onChange("prompts",{...pack,bypassLengthLimit:e.target.checked})}/><span><strong>Bypass prompt length limit</strong><small>Passages can be any length. Players are warned when they start a game that it will use a lot more tokens.</small></span></label></section>
    <section className="oh-world-tools"><strong>Prompt pack</strong><p>Import or export editable guidance only. The Simulation Rules and Chat-only Rules are saved with the world, not in this pack.</p><button type="button" className={buttonClass} disabled={disabled||over.length>0} onClick={exportPack}>Export all prompts</button><button type="button" className={buttonClass} disabled={disabled} onClick={()=>file.current?.click()}>Import all prompts</button><input ref={file} type="file" hidden accept={acceptFor(".json,application/json")} onChange={importPack}/>
     {transfer&&<p role={transfer.error?"alert":"status"} className={transfer.error?"oh-ad-error":"oh-ad-note"}>{transfer.text}</p>}
    </section></>}
   </aside>
 </div>;
}
