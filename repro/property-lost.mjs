// node repro/property-lost.mjs <absolute path of a game checkout>: a home at sea lost after skips, with a second island, with no old home, and after a move abroad. No AI is called.
const R=process.argv[2]+"/src/runtime/";
const C=await import(R+"character.js"),P=await import(R+"placeProperty.js"),L=await import(R+"lifeOnMap.js"),PE=await import(R+"person.js"),O=await import(R+"ownPlace.js");
const o={player:"Rowan Marsh",date:"2016-01-01"};
const W=(poss=[],rest={})=>({schedule:{settings:{home:"London"}},groups:{"Rowan Marsh":{kind:"person"}},person:{home:"United Kingdom"},character:{possessions:[{id:"r",name:"Room in Hackney",category:"Properties",location:"London",home:true},...poss]},countryStats:{"Rowan Marsh":{customStats:{fortune:1e9}}},...rest});
const isl=(name)=>({name,category:"Properties",price:1000000,homeKind:"island",home:true});
const buy=(w,name,town,lng,lat)=>P.withPropertyBought(w,isl(name),{lng,lat,atSea:true,town},o);
const file=(w,l)=>C.fileCharacterReply(w,"[CHARACTER] "+l,o).world;
const show=(t,w)=>console.log(t.padEnd(52),"| diary:",w.schedule?.settings?.home,"| country:",w.person?.home,"| at:",w.person?.at||"-","| homes:",C.normalizeCharacter(w.character).possessions.filter(i=>i.home).map(i=>i.name).join(",")||"none");
const settle=(w,country)=>PE.withHomeSettled(w,country,{date:"2016-02-01",player:"Rowan Marsh"}).world;
let a=buy(W(),"Haze Island","Nassau",-76,24); show("buys the island",a);
let b=settle(settle(a,"United Kingdom"),"United Kingdom"); show("two skips at sea (map says UK)",b);
show("  then sells it",file(b,"item sell | name: Haze Island | price: 5"));
let c=buy(b,"Second Isle","Suva",170,-18); show("moves to a second island",c);
show("  loses the second, first still his",file(c,"item remove | name: Second Isle"));
show("  sells the first, living on the second",file(c,"item sell | name: Haze Island | price: 5"));
let d=file(c,"item sell | name: Haze Island | price: 5"); show("  then loses the second too",file(d,"item remove | name: Second Isle"));
let nohome=buy({...W(),character:{possessions:[]},schedule:undefined},"Haze Island","Nassau",-76,24); show("no old home, no diary: buys",nohome);
show("  then sells it",file(nohome,"item sell | name: Haze Island | price: 5"));
let noold=buy(W(),"Haze Island","Nassau",-76,24); noold=file(noold,"item sell | name: Room in Hackney | price: 5"); show("sold the room first",noold);
show("  then the island goes",file(noold,"item remove | name: Haze Island"));
let us=PE.withHome(a,"United States",{date:"2016-02-01",player:"Rowan Marsh",countries:["United States","United Kingdom"]}).world; show("[HOME] United States while on it",us);
show("  then sells it",file(us,"item sell | name: Haze Island | price: 5"));
let ny=PE.withHome(a,"United States",{date:"2016-02-01",player:"Rowan Marsh",countries:["United States","United Kingdom"],place:"New York"}).world; show("[HOME] United States, New York",ny);
show("  then sells it",file(ny,"item sell | name: Haze Island | price: 5"));
let back=file(a,"item update | name: Room in Hackney | home: yes"); show("moves back to the room",back); show("  then sells the island",file(back,"item sell | name: Haze Island | price: 5"));
// by hand on its card
const it=C.normalizeCharacter(a.character).possessions.find(i=>i.name==="Haze Island");
const without={...a.character,possessions:a.character.possessions.filter(i=>i.id!==it.id)}; show("removed on its card",{...C.withHomeFollowed(a,a.character,without),character:without});
