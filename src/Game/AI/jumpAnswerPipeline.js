/*! Open Historia - pure Timeline answer preparation, shared by live decoding and QA. */
// No provider, game store, or native mutation. Schema and native validation
// remain the callers' authority; only transport representation is reconciled.
import { answerInShape } from "./answerShape.js";
import { GAMEPLAY_SCHEMAS, PLAYER_RECORD_LIST_KEYS, normalizeGameplayPayload, rehomeCustomTurnReadings, validateGameplayPayload } from "./gameplaySchemas.js";
import { unwrapMimickedToolCall } from "./jsonSalvage.js";
import { settleMarkerOps, settleTerritoryBasis } from "./answerImpactOps.js";
import { reshelveJumpAnswer } from "./jumpAnswerShelves.js";
import { completeFixedJumpMetadata } from "./timelineDates.js";
import { placesAsWritten } from "./eventPlaces.js";
import { decodeTaskFixedCompositions } from "./customStatsAssessment.js";
import { isCanonicalGameDate, isGameDate } from "../../runtime/gameDates.js";
import { plainLine } from "../../runtime/recordLine.js";
import { dateWritten } from "../../runtime/storyDate.js";

export const prepareJumpAnswer = (taskKey, value, {fixedJumpWindow=null,customTurnRows=null,statSheetDefinition=null}={}) => {
  // A single slip in how a part is written ("Others" for others, one name where a list was asked, lines as a list) cost
  // that part: it was cut out, a new government or who was there with it (answerShape.js).
  const inShape=(answer)=>answerInShape(GAMEPLAY_SCHEMAS[taskKey],answer,{keep:true});
  const shaped=inShape(normalizeGameplayPayload(taskKey,inShape(structuredClone(value))));
  // Nothing said is nothing written: the fixed jump's own metadata, below.
  for(const field of ["stopDate","summary"])if(shaped?.[field]===null)delete shaped[field];
  // "20 July 2023" for 2023-07-20: a day that couldn't be read was made the period's last, and every later event's with it.
  for(const event of Array.isArray(shaped?.events)&&(!fixedJumpWindow||isGameDate(fixedJumpWindow.originDate))?shaped.events:[]){
    if(typeof event?.date==="string"&&!isCanonicalGameDate(event.date))event.date=dateWritten(event.date)||event.date;
  }
  // One line of his records that is no line costs that line, not all of them. (A law may come as a record.)
  const unread=[];
  for(const key of PLAYER_RECORD_LIST_KEYS){
    if(key==="lawUpdates"||!Array.isArray(shaped?.[key]))continue;
    const lines=shaped[key].filter((line)=>typeof line==="string");
    if(lines.length===shaped[key].length)continue;
    unread.push({field:key,to:`${shaped[key].length-lines.length} left out: not written as a line`});
    shaped[key]=lines;
  }
  // A missing headline or body may use the provider's own digest. Recover
  // presentation before completing the fixed jump's engine-owned metadata.
  const narrative=[];
  for(const [index,event] of (Array.isArray(shaped?.events)?shaped.events:[]).entries()){
    if(!event||typeof event!=="object"||typeof event.digest!=="string"||!event.digest.trim())continue;
    for(const field of ["title","description"]){
      if(!Object.hasOwn(event,field)||(typeof event[field]==="string"&&!event[field].trim())){
        event[field]=event.digest;
        narrative.push({event:index,field:"digest",to:field});
      }
    }
  }
  const completed=taskKey==="jumpForward"&&fixedJumpWindow ? completeFixedJumpMetadata(shaped,fixedJumpWindow):shaped;
  const shelved=reshelveJumpAnswer(completed);
  // Shelving may expose operations that were not yet under impacts when the
  // first normalization pass ran. Apply the same existing shape rules to them.
  const nested=shelved.moved.length?normalizeGameplayPayload(taskKey,shelved.payload):shelved.payload;
  const readings=rehomeCustomTurnReadings(shelved.moved.length?inShape(nested):nested,customTurnRows);
  const placed=placesAsWritten(readings.payload);
  // His records' lines, each without its bullet, bold or table bars: some readers took such a line for none, and a text to him was lost.
  for(const key of PLAYER_RECORD_LIST_KEYS){
    const lines=placed.payload?.[key];
    if(typeof lines==="string")placed.payload[key]=lines.split("\n").map(plainLine).join("\n");
    else if(Array.isArray(lines))placed.payload[key]=lines.map((line)=>typeof line==="string"?line.split("\n").map(plainLine).join("\n"):line);
  }
  if(statSheetDefinition)decodeTaskFixedCompositions(taskKey,placed.payload,statSheetDefinition);
  return {payload:placed.payload,moved:[...shelved.moved,...readings.moved,...narrative,...unread],completedMetadata:completed!==shaped,rewrittenPlaces:placed.rewritten};
};

// Use the same decoded representation when selecting a complete answer
// from provider prose and when validating its actual transaction.
export const jumpAnswerContractFit = (value,{taskKey,tool,validate,...options}) => {
  const required=Array.isArray(tool?.schema?.required)?tool.schema.required:[];
  const {payload}=prepareJumpAnswer(taskKey,unwrapMimickedToolCall(value,tool?.name),options);
  if(!payload||typeof payload!=="object"||Array.isArray(payload))return 0;
  settleMarkerOps(payload);
  settleTerritoryBasis(payload);
  const held=required.filter(key=>payload[key]!==undefined).length;
  if(!held)return 0;
  try {
    const verdict=validate?validate(payload):validateGameplayPayload(taskKey,payload,{customTurnRows:options.customTurnRows});
    if(verdict.valid===true)return required.length+1;
  }catch{/* Same candidate scoring as the task runner. */}
  return held;
};

export const timelineTransactionHoldError = detail => Object.assign(
  new Error("Timeline transaction could not be reconciled; nothing was written: "+String(detail||"Malformed canonical answer.")),
  {preventDeterministicFallback:true,canonicalIntegrity:"timeline-transaction"}
);
