// 500 million in the bank, 4,000 guards of a security firm, 2,000 Ironclads in the making, a full café and an app.   play.mjs seed seed-war.mjs
export default async (w,{imp,file})=>{
 w={...w,character:{...w.character,born:"1986-03-19"}}; w.person.values.fortune=5e8;
 w=await file(w,"[VENTURE] add | name: Marsh Guard | kind: security | stage: growing | staff: 4000 | owner: him");
 w=await file(w,"[ARMY] do: make | name: Ironclads | count: 2,000 | kind: robots");
 const {normalizeVentures}=await imp("src/runtime/ventures.js");
 return {...w,ventures:normalizeVentures({...w.ventures,ventures:[...w.ventures.ventures,
  {id:"cafe",name:"Corner Coffee",kind:"cafe",stage:"growing",audience:2300,sites:3,siteRent:1500,staff:18,wage:17000,quality:60,orders:1.5,price:6,unitCost:2,started:"2015-01-01"},
  {id:"app",name:"Pump",kind:"app",stage:"growing",audience:24000,staff:3,quality:60,subscription:5,paying:4,started:"2015-01-01"}]})};
};
