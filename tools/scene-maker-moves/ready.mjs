// How long six moves take to be ready, best of three, in ms: node ready.mjs
import { moverFor, blankAnimation } from "./lab.mjs"; import { SCENES } from "./scenes.mjs"; let all = 0; const R = [];
for (const [p,s] of [["usual","hug"],["usual","dance"],["tallshort","kiss"],["broad","sofa"],["usual","greet"],["shorttall","dances"]]) { const S=SCENES[s],m=await moverFor(p,S.place); m.places_=()=>m.room.places; const an=S.make(m,blankAnimation); let best=1e9; for(let i=0;i<3;i++){ const c=m.compile(an),t0=performance.now(); c.prepare(); best=Math.min(best,performance.now()-t0);} all+=best; R.push(`${p} ${s} ${best.toFixed(0)}`); }
console.log(R.join(", "),"| all",all.toFixed(0)); process.exit(0);
