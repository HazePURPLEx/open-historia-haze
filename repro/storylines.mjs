// node repro/storylines.mjs <absolute path of a game checkout>: names an AI may write for a storyline, and a careless AI's year. No AI is called.
const R=process.argv[2]+"/src/";const T=await import(R+"runtime/lifeThreads.js");
const ev=(date,thread,x={})=>({id:date+Math.random(),date,title:"t",description:"d",life:"life",thread,...x});
const S=(evs,o={})=>T.lifeThreads(evs,{date:"2016-03-01",...o}).map(t=>`${t.name} [${t.state} x${t.steps}] ${t.now}`);
console.log("exact",S([ev("2016-01-01","The Bupa offer | new | open"),ev("2016-01-08","the bupa offer | moved | raised")]));
for(const n of ['"The Bupa offer"',"<The Bupa offer>","“The Bupa offer”","The Bupa offer.","- The Bupa offer","The  Bupa offer","**The Bupa offer**","The Bupa offer (moved)","Bupa offer","The Bupa’s offer"])
 console.log(n.padEnd(26),S([ev("2016-01-01","The Bupa offer | new | open"),ev("2016-01-08",n+" | ended | settled")]));
console.log("apostrophe",S([ev("2016-01-01","Mia's secret | new | open"),ev("2016-01-08","Mia’s secret | ended | told")]));
for(const st of ["End","closed","resolved","Ended.","ended ","started","New"]) console.log("step",st,S([ev("2016-01-01","X | new | open"),ev("2016-01-08",`X | ${st} | settled`)]));
console.log("same day stored newest first",S([ev("2016-01-08","X | ended | over"),ev("2016-01-08","X | new | begins")]));
console.log("same day oldest first",S([ev("2016-01-08","X | new | begins"),ev("2016-01-08","X | ended | over")]));
console.log("placeholder",S([ev("2016-01-08","none"),ev("2016-01-08","N/A"),ev("2016-01-08","null | moved | "),ev("2016-01-09","<name> | new | x")]));
const d=T.withThreadDropped(null,"X");console.log("dropped then new",S([ev("2016-01-01","X | new | a"),ev("2016-02-20","X | new | something else now")],{dropped:d}));
const E=[ev("2016-01-01","The Bupa offer | new | open")];
for(const l of ["[STORYLINE] drop | name: The Bupa offer",'[STORYLINE] drop | name: "The Bupa offer"',"[STORYLINE] drop | name: The Bupa offer | why: bored","[STORYLINE] drop | The Bupa offer","[STORYLINE] drop | name: Bupa","1. [STORYLINE] drop | name: The Bupa offer","[STORYLINE] remove | name: The Bupa offer","[STORYLINE] drop | name: <The Bupa offer>"]){const r=T.fileThreadReply({},"Done, it's gone.\n"+l,{events:E});console.log(l.padEnd(56),r.changed,JSON.stringify(r.notes),JSON.stringify(r.reply));}
const D=await import(R+"runtime/gameDates.js");

const run=(name,make)=>{const evs=[];let d="2016-01-01";const seen=[];for(let w=0;w<52;w++){for(let i=0;i<4;i++)evs.push({id:`${w}-${i}`,date:D.addGameDays(d,i),title:`Event ${w}-${i}`,life:"life",thread:make(w,i)});d=D.addGameDays(d,7);seen.push(T.skipThreadsBlock(evs,{player:"Zed",date:d}).length);}
 const r=T.lifeThreads(evs,{date:d});const c={};r.forEach(t=>c[t.state]=(c[t.state]||0)+1);console.log(name,JSON.stringify(c),"block",Math.max(...seen),"\n   told live:",r.filter(t=>t.state==="live").map(t=>t.name+" x"+t.steps).join(" ; "));};
run("fills 'none' on idle events",(w,i)=>i===0&&w%4===0?`Story ${w} | new | it begins`:"none");
run("fills 'none | none | none'",(w,i)=>i===0&&w%4===0?`Story ${w} | new | it begins`:"none | none | none");
run("one story, renamed each week",(w,i)=>i===0?["The Bupa offer","Bupa's offer","“The Bupa offer”","The offer from Bupa","The Bupa licence"][w%5]+" | "+(w?"moved":"new")+" | talks go on":undefined);
run("ends with a curly apostrophe",(w,i)=>i===0&&w%2===0?`Mia's secret ${w} | new | open`:i===0?`Mia’s secret ${w-1} | ended | told`:undefined);
