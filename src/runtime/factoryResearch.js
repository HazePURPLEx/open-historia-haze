/*! Open Historia — dated manufacturing milestones. AGPL-3.0-or-later. */
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";

export function beginPrototype(f,discoveries,to) {
  if (f.stage!=="research") return;
  const found=discoveries.find(x=>x.name===f.project.tech);
  if (!found || (found.date && (!isGameDate(found.date) || diffGameDays(found.date,to)<0))) return;
  const start=found.date && diffGameDays(f.project.start,found.date)>0 ? found.date : f.project.start;
  f.stage="building";
  f.project.prototype=addGameDays(start,7);
  f.project.pilot=addGameDays(start,14);
  f.events=[...f.events,{date:start,text:"Research confirmed. Prototype under development."}].slice(-12);
}

// Science posts after companies in a turn. Catch up only milestone dates for
// newly discovered technologies. Never rerun trading, payroll or collection.
export function afterDiscovery(world,discoveries,to) {
  const e=world.ventures?.enterprise;
  if (!discoveries.length || !e?.firms?.some(f=>f.stage==="research")) return world;
  const firms=e.firms.map(original=>{
    if (original.stage!=="research") return original;
    const f=structuredClone(original);
    beginPrototype(f,discoveries,to);
    if (f.stage==="research") return original;
    for (const [stage,text] of [["prototype","Prototype ready for pilot testing."],["pilot","Pilot passed. Launch needs your approval."]]) {
      const date=f.project[stage];
      if (diffGameDays(date,to)<0) break;
      f.stage=stage;
      f.events.push({date,text});
    }
    f.events=f.events.slice(-12);
    return f;
  });
  return {...world,ventures:{...world.ventures,enterprise:{...e,firms}}};
}
