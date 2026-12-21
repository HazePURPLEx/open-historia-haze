// B-2 as fixed: the skip's line names his Action by its id. The older scripts write no id, so they still show the
// story's own line being held, as it should be. No AI calls.
//   node repro/his-action-line.mjs <absolute path to a checkout of the game>
const r=process.argv[2]+"/src/runtime/"; const V=await import(r+"ventures.js"), C=await import(r+"companyDesk.js");
for (const mode of ["CEO policy","JAX (auto)","nobody"]) for (const [label,id] of [["his Action","action: a-1 | "],["the story's own",""]]) {
 let w={countryStats:{},character:{businesses:[{id:"b",name:"Arc",status:"running",stake:100,account:true,bank:5e6}]},ventures:V.normalizeVentures({settings:{manager:"JAX"},ventures:[{id:"z",name:"Zed",kind:"app",stage:"growing",owner:"Arc",crowd:true,audience:205000,quality:80,subscription:5,paying:100,staff:40,wage:36500,marketing:mode==="nobody"?"light":"",auto:mode==="JAX (auto)"}]})};
 if(mode==="CEO policy") w=C.withPolicy(w,"P","Arc",{mode:"delegate",manager:{kind:"ceo",name:"Lou",style:"ambitious"}});
 const m=C.settleCompanyPolicies(w,"P","2016-01-02","2016-01-09");
 const a=V.settleVentures(m.world.ventures,"2016-01-02","2016-01-09",{owners:V.venturesOwners(w,"P"),controls:m.controls,unmanaged:w.ventures,orders:["a-1"],lines:[`venture update | name: Zed | ${id}staff: +20 | marketing: national`]}).ventures.ventures[0];
 console.log(`  ${mode} / ${label}: staff ${a.staff} (his Action says 60), marketing "${a.marketing}" (his says national)`); }
