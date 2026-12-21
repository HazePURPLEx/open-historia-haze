// Confirms B-2 one field at a time, with a CEO policy and with nobody managing. No AI calls.
//   node repro/action-fields.mjs <absolute path to a checkout of the game>
const r=process.argv[2]+"/src/runtime/"; const V=await import(r+"ventures.js"), C=await import(r+"companyDesk.js");
for (const [label,line] of [["staff +20","staff: +20"],["marketing heavy","marketing: heavy"],["audience +25000","audience: +25000"]]) for (const mode of ["CEO policy","nobody"]) {
 let w={countryStats:{},character:{businesses:[{id:"b",name:"Arc",status:"running",stake:100,account:true,bank:5e6}]},ventures:V.normalizeVentures({settings:{manager:"JAX"},ventures:[{id:"z",name:"Zed",kind:"app",stage:"growing",owner:"Arc",audience:205000,quality:80,subscription:5,paying:100,staff:40,wage:36500,marketing:mode==="nobody"?"light":""}]})};
 let controls; if(mode!=="nobody"){w=C.withPolicy(w,"P","Arc",{mode:"delegate",manager:{kind:"ceo",name:"Lou",style:"ambitious"}}); const m=C.settleCompanyPolicies(w,"P","2016-01-02","2016-01-09"); w=m.world; controls=m.controls;}
 const a=V.settleVentures(w.ventures,"2016-01-02","2016-01-09",{owners:V.venturesOwners(w,"P"),controls,lines:["venture update | name: Zed | "+line]}).ventures.ventures[0];
 console.log(`  ${label} / ${mode}: staff ${a.staff}, marketing "${a.marketing}", users ${a.audience}`); }
