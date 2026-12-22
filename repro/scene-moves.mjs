// node repro/scene-moves.mjs <absolute path of a game checkout>: how the scene screen reads his moves, her limits, two women, and whom the check lets through. No AI is called.
const R=process.argv[2]+"/src/runtime/";
const D=await import(R+"sceneDrive.js"),B=await import(R+"sceneBars.js"),G=await import(R+"sceneGate.js"),S=await import(R+"scene.js");
const show=(m,o={})=>{const k=D.moveKindOf(m,o);const t=D.partnerTurn({desire:75,stamina:90,satisfaction:60,familiar:true},{desire:75},m,{name:"Ada",sceneId:"s",beatIndex:3,previous:[],...o});console.log(`${m}`.padEnd(46),k.padEnd(9),t.response.padEnd(10),"sexual:",t.sexual)};
console.log("== ordinary moves");
for(const m of ["Hold her wrists","Hold her against the wall and kiss her","Hold on to her hips","Rest my hand on her thigh","Wait for her to undress","Stop teasing and kiss her","Stay close and kiss her neck","Tell her more about how she looks","Take a break from talking and kiss her","Kiss her","Undress her slowly","Rest","Stop","I want to stop","No, let's not","Not tonight"]) show(m);
console.log("== her limits, however her profile words them");
for(const [l,m] of [["filming","Film us"],["being filmed","Film the two of us"],["No filming, nothing in public","I start filming"],["choking","Put a hand on her throat"],["rough","Be rough with her"],["She does not want to be tied up","Tie her up"],["pain","Spain is lovely, let's go there one day"]]){process.stdout.write(`[${l}] `);show(m,{limits:l})}
console.log("== two women: one beat, he is with the first");
const h={bedroom:{body:"x"},profiles:[{name:"Ada Reed",attraction:7},{name:"Bea Cole",attraction:7}]};
let s={id:"a",started:"2016-02-01",with:["Ada Reed","Bea Cole"],beats:[{text:"x",him:30,women:[{name:"Ada Reed",pct:40},{name:"Bea Cole",pct:40}],depth:60}]};
console.log(JSON.stringify(B.barsAhead(s,h,{},{asked:"move"})));
console.log("== who the check lets through");
const w=(card,hh={})=>({person:{name:"Rowan"},character:{born:"1990-01-01"},circle:{people:[card]},household:hh});
for(const [t,c,hh] of [["adult",{name:"Ada Reed",born:"1990-01-01"}],["17",{name:"Ada Reed",born:"1999-06-01"}],["no age",{name:"Ada Reed"}],["sister, adult",{name:"Ada Reed",born:"1990-01-01",stage:"family",relation:"sister",role:"Sister"}],["mother, adult",{name:"Ada Reed",born:"1970-01-01",stage:"family",role:"Mother"}],["adult daughter on Children",{name:"Ada Reed",born:"1996-01-01"},{children:[{name:"Ada Reed",born:"1996-01-01",mother:"X"}]}],["dead",{name:"Ada Reed",born:"1990-01-01",status:"dead"}]]) {const g=G.sceneGate(w(c,hh||{}),["Ada Reed"],{date:"2016-02-01"});console.log(t.padEnd(28),g.ok,g.problem)}
