/*! Open Historia — evidence for individual domestic careers, AGPL-3.0-or-later. */
import {addGameMonths,compareGameDates,isCanonicalGameDate} from "./gameDates.js";

// A live home flag is required. A former lease or an investment is insufficient.
export function hackneyResidence(world,polity){
  const items=world.character?.possessions;
  const homes=Array.isArray(items)?items.filter(item=>item?.home===true):[];
  const home=homes[0];
  const town=world.schedule?.settings?.home;
  return polity==="United Kingdom" && world.person?.home===polity && homes.length===1 &&
    (!town || town==="London") && home.location==="London" &&
    home.name==="Rented room in a shared house in Hackney" ? home.id : null;
}

// This preview comes from the save. It has no provider-controlled fields.
// A separate affirmative answer, captured by the live review handler, is required.
export function londonEligibilityReview(world,c,id){
  const homeId=hackneyResidence(world,c?.polity);
  if(!homeId || !c.campaignId || c.shared || c.life===false || !c.playerId ||
     !c.player || c.player===c.polity || !isCanonicalGameDate(c.date) ||
     typeof id!=="string" || !id.trim() || id.length>120 || !Number.isSafeInteger(c.round)) return null;
  return {id,campaignId:c.campaignId,personId:c.playerId,player:c.player,round:c.round,
    polity:c.polity,date:c.date,homeId,district:"Hackney",basis:"confirmed-council-eligibility",
    question:"Your home is in Hackney. Can you confirm that you meet the citizenship and other eligibility requirements to stand for the local council? This records eligibility only."};
}

// Call only from a confirmed player fact review, never a provider record.
// This is a scenario declaration, not a real-world citizenship determination.
export function confirmLondonEligibility(world,c,review){
  const homeId=hackneyResidence(world,c?.polity);
  const refuse=reason=>({world,outcome:"blocked",reason});
  if(!londonEligibilityReview(world,c,review?.id) ||
     !isCanonicalGameDate(c.date) || !c.playerId || !c.player || !review?.id ||
     review.personId!==c.playerId || review.player!==c.player || review.campaignId!==c.campaignId ||
     review.date!==c.date || review.round!==c.round || review.homeId!==homeId ||
     review.polity!==c.polity || review.confirmed!==true || review.district!=="Hackney" ||
     review.basis!=="confirmed-council-eligibility" ||
     (world.domesticPolitics && world.domesticPolitics.campaignId!==c.campaignId))
    return refuse("Confirm the current Hackney residence and council eligibility.");
  const rows=Array.isArray(world.domesticEligibility)?world.domesticEligibility:[];
  const current=rows.filter(x=>x?.personId===c.playerId&&x.polity===c.polity);
  if(current.some(x=>x.reviewId===review.id)) return {...refuse("Already confirmed."),outcome:"replay"};
  if(current.length>1 || current.some(x=>x.source!=="london-review" || x.campaignId!==c.campaignId ||
      x.eligible!==true || x.removed || !isCanonicalGameDate(x.checked) || compareGameDates(x.checked,c.date)>0))
    return refuse("Resolve the conflicting eligibility evidence first.");
  const row={personId:c.playerId,polity:c.polity,district:"Hackney",eligible:true,officeId:"council",
    source:"london-review",homeId,reviewId:review.id,campaignId:c.campaignId,checked:c.date,
    expires:addGameMonths(c.date,48)};
  return {outcome:"saved",world:{...world,domesticEligibility:[...rows.filter(x=>!current.includes(x)),row]}};
}

export function liveFact(row,c){
  return (!row.campaignId || row.campaignId===c.campaignId) &&
    (row.checked==null || (isCanonicalGameDate(row.checked)&&compareGameDates(row.checked,c.date)<=0)) &&
    (row.expires==null || (isCanonicalGameDate(row.expires)&&compareGameDates(c.date,row.expires)<0));
}

// Check saved evidence again even if an older Advisor adapter projected only
// eligible and district. Never allow conflicting rows to choose a winner.
export function withDomesticEvidence(world,c){
  if(!Array.isArray(c?.people)) return {...c,people:[]};
  const rows=Array.isArray(world.domesticEligibility)?world.domesticEligibility:[];
  if(!rows.length) return c;
  const byId=new Map();
  for(const row of rows){
    if(!row || row.polity!==c.polity) continue;
    byId.set(row.personId,byId.has(row.personId)?null:row);
  }
  return {...c,people:c.people.map(p=>{
    if(!byId.has(p.id)) return p;
    const row=byId.get(p.id);
    if(!row || !liveFact(row,c) || (row.district && p.district && row.district!==p.district) ||
       (row.source==="london-review" && (row.personId!==c.playerId || row.officeId!=="council" ||
        row.district!=="Hackney" || !row.checked || !row.expires || !row.campaignId || !row.homeId ||
        row.homeId!==hackneyResidence(world,c.polity))))
      return {...p,eligible:null,consent:null,ambition:null,invalidEvidence:true};
    return {...row,...p,eligible:row.eligible===false || p.eligible===false?false:row.eligible,
      officeId:row.officeId,removed:row.removed===true||p.removed===true};
  })};
}
