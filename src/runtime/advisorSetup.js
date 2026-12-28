// The London form owns the starting kit. Never infer a grant from chat text.
import { mostOf } from "./rules/numbers.js";
import { CHARACTER_MOST, normalizeCharacter, readCharacterLines } from "./character.js";
import { slotOf } from "./belongings.js";
import { withRecordChange } from "./recordChanges.js";
import { actorStamp, assertActorStamp } from "../../server/runtimeActorTransition.js";

export function londonForm(world) {
  const form=world?.startForm;
  return form?.heading==="[NEW LIFE]" && form.fields?.some(field=>field.id==="start" &&
    field.options?.some(o=>o.value==="london" && /Imperial/.test(o.label) && /Hackney/.test(o.label))) &&
    /National Insurance card/.test(world.chatRules) && /Waterloo Bridge/.test(world.chatRules);
}

// UI-independent keys also bind a reviewed recovery selection to its preview.
const kit=[
  ["birth","Birth certificate",/birth certificate/i],
  ["passport","Passport",/passport/i],
  ["insurance","National Insurance card",/national insurance|\bNI (card|number)\b/i],
  ["licence","Provisional driving licence",/driv(?:ing|er.s?) licen[sc]e/i],
  ["card","Bank card",/(?:debit|bank|credit) card/i],
  ["phone","Mobile phone",/phone|mobile handset/i,"Gear",85],
  ["laptop","Laptop",/laptop|notebook computer|macbook/i,"Gear",240],
  ["coat","Dark wool coat",/\b(?:coat|parka|jacket)\b/i,"Wardrobe",60],
  ["top","Grey jumper",/\b(?:jumper|shirt|sweater|hoodie)\b/i,"Wardrobe",15],
  ["bottoms","Dark jeans",/\b(?:jeans|trousers)\b/i,"Wardrobe",25],
  ["shoes","Leather boots",/\b(?:boots|trainers|shoes)\b/i,"Wardrobe",35],
].map(([id,name,match,category="Documents",value=0])=>({id,name,match,category,value}));

export function missingKit(world) {
  if (!londonForm(world) || world.advisorSetup?.initial ||
      (world.advisorSetup?.repair && !world.recordChanges?.some(r=>r.id===world.advisorSetup.repair && r.undone))) return [];
  const items=world.character?.possessions || [];
  return kit.filter(k=>!items.some(i=>k.match.test(i.name) || i.slot && i.slot===slotOf(k.id) || i.id==="london-"+k.id))
    .map(({id,name})=>({id,name}));
}

export function installKit(world,game,id,selected=null) {
  const initial=selected===null;
  if (!londonForm(world) || !id || world.advisorSetup?.initial || initial && world.advisorSetup?.repair) return world;
  const missing=missingKit(world).filter(k=>initial || selected.includes(k.id));
  if (!initial && !missing.length) return world;
  const character=normalizeCharacter(world.character);
  const items=[...character.possessions];
  if (items.length+missing.length>mostOf("m-possessions")) throw Error("There is no room for the starting items.");
  for (const {id:key} of missing) {
    const {category,name,value}=kit.find(k=>k.id===key);
    const wardrobe=category==="Wardrobe";
    items.push({id:"london-"+key,name,category,value,quantity:1,
      ...(wardrobe ? {slot:key,wearing:initial} : {}),
      carried:initial && ["phone","card"].includes(key),
      ...(category==="Documents" ? {notes:game.country} : {})});
  }
  const after={...world,character:normalizeCharacter({...character,possessions:items}),
    advisorSetup:initial ? {initial:id} : {repair:id}};
  return initial ? after : withRecordChange(world,after,{id,source:"Recovered belongings",player:game.country,
    date:game.gameDate,round:Number(game.round)});
}

// Provider may describe the outfit. Do not accept prices, other effects,
// replacements or extra inventory from a model, even on a real submission.
export function finishKit(world,id,lines) {
  if (!id || world.advisorSetup?.initial!==id || world.advisorSetup.finished) return world;
  const styles=new Map();
  for (const op of readCharacterLines(lines.join("\n"))) {
    const f=op.fields;
    if (op.kind!=="item" || op.op!=="add" || f?.category!=="Wardrobe" || f.price!==undefined ||
        !/^[\p{L}][\p{L} '-]{1,48}$/u.test(f.name || "") || styles.has(slotOf(f.slot))) continue;
    const slot=slotOf(f.slot) && kit.find(k=>k.category==="Wardrobe" && slotOf(k.id)===slotOf(f.slot));
    if (slot && slot.match.test(f.name)) styles.set(slotOf(f.slot),f.name);
  }
  const possessions=world.character.possessions.map(item=>{
    const name=styles.get(item.slot);
    return name && kit.some(k=>item.id==="london-"+k.id && slotOf(k.id)===item.slot) && item.wearing &&
      !world.character.possessions.some(i=>i.name.toLowerCase()===name.toLowerCase()) ? {...item,name} : item;
  });
  return {...world,character:{...world.character,possessions},advisorSetup:{initial:id,finished:true}};
}

// Save this object on the outgoing message before dispatch. Retry after a
// lost acknowledgement must keep the original ID and the original clock.
export function advisorRequest(previous,game,campaignId,id,opening=false) {
  if (previous) {
    const saved=previous.advisorRequest;
    if (!saved?.id || saved.campaignId!==campaignId) throw Error("Check Changes before sending this request again.");
    assertActorStamp(saved.actor,game);
    return saved;
  }
  return {id,campaignId,actor:actorStamp(game),opening};
}
