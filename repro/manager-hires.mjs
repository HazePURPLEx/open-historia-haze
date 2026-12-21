// B-20: four companies under JAX for six months. node repro/manager-hires.mjs <absolute path to a checkout>. No AI calls.
import {pathToFileURL as u} from "node:url";const R=process.argv[2]+"/src/runtime/";const L=f=>import(u(R+f));
const D=await L("companyDesk.js"),V=await L("ventures.js"),C=await L("character.js"),G=await L("gameDates.js"),S=await L("ais.js").catch(()=>({}));
const VA=await L("businessPeriod.js");const P="P",co="Arc";
const play=(name,v,bank0,days=30,n=6)=>{
 let w={countryStats:{P:{customStats:{fortune:500}}},character:{settings:{fortuneStat:"fortune"},businesses:[{id:"b",name:co,status:"running",stake:100,account:true,bank:bank0}]},ventures:{ventures:[{id:"v",name:"Z",kind:"app",owner:co,stage:"growing",started:"2016-01-01",staff:0,wage:36500,auto:true,...v}],settings:{manager:"JAX"}}};
 w=D.withPolicy(w,P,co,{mode:"delegate",manager:{kind:"advisor",name:"JAX",style:"balanced"}});let from="2016-01-02";console.log(" ",name,"bank",bank0);
 for(let s=0;s<n;s++){const to=G.addGameDays(from,days);const m=D.settleCompanyPolicies(w,P,from,to);const un=w.ventures;w=m.world;
  const owners=V.venturesOwners(w,P);const r=V.settleVentures(w.ventures,from,to,{lines:[],plans:[],routines:[],owners,funds:()=>w.character.businesses[0].bank,controls:m.controls,unmanaged:un});w={...w,ventures:r.ventures};let ins=0,out=0,short=0;
  for(const e of r.payments){const d=C.withMoneyIn(w,P,{amount:e.amount,text:e.name,date:to,company:e.company||"",cash:!!e.cash,taxable:!e.cash});w=d.world;ins+=d.paid||0;}
  for(const e of r.costs){const d=C.withMoneyOut(w,P,{amount:e.amount,text:e.name,date:to,company:e.company||"",cash:!!e.cash,taxable:!e.cash});w=d.world;out+=d.paid||0;const sh=Math.round((e.amount-(d.paid||0))*100)/100;if(sh>0){short+=sh;w={...w,ventures:VA.withVentureArrears(w.ventures,e,sh)};}}
  const x=w.ventures.ventures[0];console.log("   ",to,"staff",x.staff,"users",x.audience,"q",x.quality,"in",Math.round(ins),"out",Math.round(out),"UNPAID",Math.round(short),"bank",Math.round(w.character.businesses[0].bank));from=to;}
};
play("free app, 260k users, no income",{audience:260000,quality:95},60000);
play("free app, 260k users, big bank",{audience:260000,quality:95},200000);
play("small paid app",{audience:100000,quality:80,subscription:5,paying:3},20000);
play("Z-ed as in B-20",{audience:290036,quality:92,subscription:5,paying:100},1275357);
