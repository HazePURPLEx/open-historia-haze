export default async (w,{imp,player,date,file})=>{
 const c=await imp("src/runtime/character.js"), g=await imp("src/runtime/turf/ground.js"), t=await imp("src/runtime/turf/trade.js"), n=await imp("src/runtime/net/program.js"), a=await imp("src/runtime/ais.js"), shop=await imp("src/runtime/shop.js"), areas=await imp("src/runtime/turf/areas.js"), sup=await imp("src/runtime/turf/suppliers.js");
 w=c.withMoneyIn(w,player,{amount:60e6,text:"start",date}).world;
 w=await file(w,`[CHARACTER] job add | employer: The Crown | role: barman | salary: 18,250 | hours: Saturdays | started: 2016-01-01
[CHARACTER] regular add | name: Trust fund | kind: income | amount: 1000 | every: 3 months
[CHARACTER] regular add | name: Car lease | kind: cost | amount: 400 | every: month
[CHARACTER] regular add | name: Paper | kind: cost | amount: 7 | every: week
[CHARACTER] item buy | name: Flat in Camden | category: Properties | price: 400000 | home: yes | upkeep: 2400
[CHARACTER] item buy | name: House in Leeds | category: Properties | price: 200000 | rent: 1200
[CHARACTER] business add | name: Nova Ltd | account: yes | stake: 100
[CHARACTER] business add | name: Orion Ltd | account: yes | stake: 60
[CHARACTER] business money | name: Nova Ltd | amount: 2000000 | from: him
[CHARACTER] business money | name: Orion Ltd | amount: 1000000 | from: him
[CHARACTER] business add | name: Corner Shop | kind: newsagent | income: 40000
[CHARACTER] identity add | name: Nightshade | cover: a fixer
[CHARACTER] identity money | name: Nightshade | amount: 100000 | from: him
[VENTURE] add | name: Wave | owner: Nova Ltd | kind: app | stage: growing | quality: 70 | staff: 20 | wage: 36500 | audience: 200000 | subscription: 5 | paying: 3
[VENTURE] add | name: Beanery | owner: Orion Ltd | kind: cafe | stage: launched | quality: 60 | staff: 6 | wage: 22000 | audience: 3000
[VENTURE] add | name: My Blog | kind: website | stage: growing | quality: 50 | audience: 50000
[DEAL] add | with: Acme Corp | about: licence for Wave | into: Nova Ltd
[DEAL] offer | with: Acme Corp | from: them | once: 10000 | amount: 3000 | every: month
[DEAL] update | with: Acme Corp | status: signed
[LEDGER] gift add | name: Halcyon cell | release: patented | royalty: £2,000 a month | status: released
[LEDGER] turf add | name: Dock Gate | pays: 500 | per: week | status: held
[SCHEDULE] routine add | what: the gym | every: Mon, Wed, Fri | builds: fitness +2, stress -1
[SCHEDULE] plan add | date: 2016-01-15 | part: evening | what: Union debate | where: Oxford Union
[SCIENCE] lab add | name: Area 9 | field: Craft | quality: 40
[SCIENCE] tech add | name: Better Motors | field: Craft | tier: 3
[SCIENCE] research start | tech: Better Motors | funding: standard | lab: Area 9
[CIRCLE] add | name: Marta Quill | group: people | role: driver | age: 34 | stage: friend | pay: 3000 a month`);
 const ids=areas.CITIES?null:null;

 let ar; ar=areas.cityById("london").areas.slice(0,3).map(x=>x.id);
 console.log("areas",ar);
 if(ar?.length){ const r=g.withAreas(w,ar,{date}); w=r.world||r; for(const [i,x] of ar.entries()){let q=t.setUpRacket(w,player,{id:"r"+i,area:x,kind:t.RACKETS[0].id,date});if(q.problem)console.log(q.problem);w=q.world; q=t.hireDealer(w,player,{id:"d"+i,area:x,drug:"cocaine",date});if(q.problem)console.log(q.problem);w=q.world;} }
 let q=n.withSite(w,{name:"DC",town:"London",country:"United Kingdom",lng:-0.1,lat:51.5},{date,player}); console.log("site",q.problem); w=q.world;
 q=n.withAisOnNet(w,a.aisOf(w.character).map(x=>x.id),{date,player}); console.log("ais",q.problem,a.aisOf(w.character).map(x=>x.name+x.tier)); w=q.world;
 q=n.withBreakIn(w,{country:"Belgium",systems:["banks","cameras"]},{date,player}); console.log("breakin",q.problem); w=q.world;
 return w; };
