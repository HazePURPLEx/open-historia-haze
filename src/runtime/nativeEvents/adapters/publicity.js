import { normalizePress } from "../../press.js";
import { id } from "../state.js";

// Record only the public attribution. No civilian link, audience or fame award.
// Use the same normalized shape as a reported press story with a stable ID.
export function publish(world,op) {
  const entries=normalizePress(world.deals?.press);
  if (entries.some(e=>e.id===op.id)) return null;
  const press=normalizePress([...entries,{id:op.id,outlet:op.outlet,headline:op.headline,kind:"interview",
    date:op.date,made:op.date,size:"online",status:"out",told:true}]);
  const saved=press.at(-1);
  if (saved?.id!==op.id || saved.outlet!==op.outlet || saved.headline!==op.headline) return null;
  return {...world,deals:{...world.deals,press}};
}

export function story(effect,facts,choice,source,date) {
  const name=choice.identity ?? facts.identity;
  if (!id(name) || !id(facts.outlet) || (effect==="recordPublicity" &&
      !(facts.faceVisible && facts.visibleIdentity))) return null;
  const headline=effect==="recordPublicity" ? `Photograph of ${name}` : `Statement from ${name}`;
  return {type:"press",id:source,date,outlet:facts.outlet,headline};
}
