// Ten made-up scenes through the game's own counting, no AI: node docs/integration/lust/ten-scenes.mjs
import { beatFromAnswer, newScene, nightByLabel, sceneNightReport, withActsPlayed, withSceneBeat } from "../../../src/runtime/scene.js";
import { nightAhead, withNight } from "../../../src/runtime/sceneNight.js";
import { normalizeHousehold } from "../../../src/runtime/household.js";
const ADA="Ada Example",DAY="2016-02-07";
const bedroom={labels:"Oral (him), Sex, Cum inside (vaginal), Cum outside",practices:[{name:"Missionary",label:"Sex"},{name:"Oral",label:"Oral (him)"},{name:"Inside her",label:"Cum inside (vaginal)",finish:true},{name:"On her stomach",label:"Cum outside",finish:true}]};
const world={character:{born:"1980-01-01"},circle:{people:[{id:"p",name:ADA,born:"1984-03-01",status:"active"}]},household:normalizeHousehold({bedroom})};
const play=(moves)=>{let scene={...newScene({with:[ADA],date:DAY,place:"His flat"}),id:"s1"};scene=withSceneBeat(scene,{text:"…",women:[{name:ADA}]});
 for(const [asked,payload,how={}] of moves){const h={position:"Missionary",closeness:"all",pace:"steady",whom:ADA,...how},turn={kind:"move",response:"welcomes",sexual:true,reason:"",action:""};
  const ahead=nightAhead(world,scene,{asked,how:h,date:DAY,turn});const beat=beatFromAnswer(scene,{text:"…",women:[{name:ADA,bar:50}],him:60,...payload},{asked,turn,how:ahead?.how||h,household:world.household});
  const done=withActsPlayed(withNight(beat,ahead,{world,scene,how:beat.how,date:DAY}),world.household);scene=withSceneBeat(scene,done);}
 return nightByLabel(scene,world.household).map(x=>`${x.label} ${x.count}`).join(", ")+"  | finished: "+scene.beats.map(b=>b.how?.where).filter(Boolean).join(",");};
const T=[["Button: Inside her",[["Go on",{acts:["Missionary"]}],["Finish: Inside her",{acts:["Missionary"]}]]],
["Button: On her stomach",[["Go on",{acts:["Missionary"]}],["Finish: On her stomach",{acts:["Missionary"]}]]],
["Button pressed, AI forgets he finished",[["Go on",{}],["Finish: Inside her",{came:[]}]]],
["Typed inside, AI names it",[["Go on",{}],["I cum inside her",{came:["Him"],acts:["Missionary","Inside her"]}]]],
["Typed inside, AI says only that he came",[["Go on",{}],["I cum inside her",{came:["Him"],acts:["Missionary"]}]]],
["Typed on her stomach, AI names it",[["Go on",{}],["I pull out and finish on her stomach",{came:["Him"],acts:["Missionary","On her stomach"]}]]],
["Typed on her stomach, AI says only that he came",[["Go on",{}],["I pull out and finish on her stomach",{came:["Him"],acts:["Missionary"]}]]],
["Typed inside, AI forgets he came",[["Go on",{}],["I cum inside her",{came:[],acts:["Missionary"]}]]],
["Twice inside by button",[["Go on",{}],["Finish: Inside her",{}],["Go on",{}],["Finish: Inside her",{}]]],
["Oral then sex",[["Go on",{acts:["Oral"]},{position:"Oral"}],["Go on",{acts:["Missionary"]}],["Finish: Inside her",{}]]]];
for(const [n,m] of T){try{console.log(n.padEnd(50),play(m))}catch(e){console.log(n,"ERR",e.message.slice(0,200))}}
