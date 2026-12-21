// Narrow bridge for the first three v1 cards. The core planner follows
// project IDs across edges. The booking ID stays on the verified parent.
// Pass createRegistry from core. No engine or card imports on this branch.
import { effectIds } from "../effects.js";
import { only } from "../state.js";

export function calibrationPath(pack,createRegistry) {
  const [drift,cold,demo]=["roboticist.sensorDrift","roboticist.coldStart","roboticist.prototypeAudience"]
    .map(key=>only(pack.definitions,d=>d.id===key && d.version===1));
  if (!drift || cold?.parent!==drift.id || demo?.parent!==cold.id ||
      cold.requires.bookingEffect!=="scheduleCalibration" || cold.requires.testResultRecorded!==true ||
      demo.requires.lastTestResult!=="passed" || demo.requires.workingPrototype!==true)
    throw Error("Unsupported calibration path");
  // Metadata for the display and per-choice guards is deliberately kept
  // outside the planner allowlist. Do not strip fields from arbitrary packs.
  const project=({outcomes,parent,...d})=>({...d,subject:"projectId",
    choices:d.choices.map(({id,effect})=>({id,effect}))});
  const core=createRegistry([
    {...project(drift),followUps:[cold.id]},
    {...project(cold),requires:{calibrationCompleted:true},followUps:[demo.id]},
    {...project(demo),requires:{workingPrototype:true,calibrationPassed:true}}
  ],{effectIds,templateIds:Object.keys(pack.texts)});
  const guarded={...core.get(cold.id),choices:cold.choices,recordedCalibration:true};
  return {...core,get:key=>key===cold.id ? guarded : core.get(key)};
}
