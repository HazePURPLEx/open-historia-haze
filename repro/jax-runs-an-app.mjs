// Confirms B-3 through whole weekly skips, with an AI really running the app. No AI calls.
//   node repro/jax-runs-an-app.mjs <absolute path to a checkout of the game>
const r=process.argv[2]+"/src/runtime/"; const V=await import(r+"ventures.js"), A=await import(r+"ais.js"), D=await import(r+"gameDates.js");
let W=4,Q=90;
const go=(ai,staff)=>{ const character={businesses:[{id:"b",name:"Arc",status:"running",stake:100,account:true,bank:5e6}],ais:ai?[{id:"jax",name:"JAX",tier:"core",good:"",job:{kind:"venture",venture:"Zed"}}]:[]};
 let v=V.normalizeVentures({settings:{},ventures:[{id:"z",name:"Zed",kind:"app",stage:"growing",owner:"Arc",audience:50000,quality:Q,subscription:5,paying:2500,staff,wage:36500}]}); let d="2016-01-02", notes=[];
 for(let i=0;i<W;i++){const to=D.addGameDays(d,7); const s=V.settleVentures(v,d,to,{owners:V.venturesOwners({character},"P"),routines:ai?A.aiRoutines(character,["Zed"]):[]}); v=s.ventures; notes.push(...(s.notes||[])); d=to;}
 const x=v.ventures[0]; return {users:x.audience,staff:x.staff,quality:x.quality,note:notes.find(n=>/run by AI/.test(n))||""}; };
for (const [q,weeks] of [[70,4],[70,13],[95,4],[95,13]]) { Q=q; W=weeks; const a=go(false,10), b=go(true,10); console.log(`  quality ${q}, ${weeks} weekly skips: 10 staff ${a.users} (quality ${a.quality}) | JAX ${b.users} (quality ${b.quality})`); }
