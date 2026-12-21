// Edges of feature/skip-nights. Run from the root of a checkout: node <board>/repro/nights-edges.mjs. No AI calls, invented people.
import {pathToFileURL as u} from "node:url";const L=f=>import(u(process.cwd()+"/src/runtime/"+f));
const S=await L("skipNights.js"),H=await L("household.js"),D=await L("dicksBook.js"),T=await L("tidyLife.js");
const mk=(born,extra={},hh={})=>({character:{born:"1990-01-01"},circle:{people:[{id:"p1",name:"Ada Example",group:"people",stage:"girlfriend",status:"active",born,...extra}]},household:{girlfriends:[{name:"Ada Example",since:"2015-12-01"}],settings:{tiersBy:"scenes"},log:{rows:[{name:"Ada Example",times:1,counts:{},lastNight:"2015-12-21"}],nights:[{name:"Ada Example",date:"2015-12-21"}]},...hh}});
const P={from:"2016-01-01",to:"2016-02-01"},line=["night | with: Ada Example | dates: 2016-01-09"];
const go=(n,w,l=line,p=P)=>{const r=S.withSkipNights(w,l,p);console.log(n.padEnd(46),JSON.stringify(r.nights));return r.world};
go("turns 18 on 20 Jan, night dated 9 Jan",mk("1998-01-20"));
go("turned 18 on 1 Jan",mk("1998-01-01"));
go("year only 1998",mk("1998"));
go("dead",mk("1990-01-01",{status:"dead"}));
go("ex",mk("1990-01-01",{stage:"ex"}));
go("missing",mk("1990-01-01",{status:"missing"}));
go("case and spaces",mk("1990-01-01"),["NIGHT | With:  ada   example | Dates: 2016-01-09;2016-01-10"]);
go("two names in one line",mk("1990-01-01"),["night | with: Ada Example and Bea | dates: 2016-01-09"]);
go("garbage",mk("1990-01-01"),[null,{},"night |","night | with: Ada Example | dates: soon"]);
go("1-day skip",mk("1990-01-01"),["night | with: Ada Example | dates: 2016-01-01"],{from:"2016-01-01",to:"2016-01-02"});
go("6-hour skip same day",mk("1990-01-01"),["night | with: Ada Example | dates: 2016-01-01"],{from:"2016-01-01",to:"2016-01-01"});
const w=go("base",mk("1990-01-01"));
for(const [n,f] of [["Advisor's report of that night",{report:"rep-1"}],["played/plain night added that day",{}]]){
 const ops=H.applyOps(w.household,[{kind:"night",op:"add",resolved:true,fields:{name:"Ada Example",date:"2016-01-09",...(f.report?{__report:"rep-1",report:"rep-1"}:{})}}],{date:"2016-02-01"});
 console.log(n,ops.household.log.rows[0].times,JSON.stringify(ops.household.log.nights.slice(1)));}
