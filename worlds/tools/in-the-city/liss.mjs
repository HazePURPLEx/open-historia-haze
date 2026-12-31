import fs from "node:fs";
const R="/home/user/open-historia-haze/src/runtime/";
const {normalizeSpace}=await import(R+"space/atWork.js"); const {withRace}=await import(R+"space/age/races.js"); const K=await import(R+"space/age/others.js"); const {stationsOn}=await import(R+"space/age/stations.js");
const {marketAt}=await import(R+"space/age/buying.js"), {spaceHolds}=await import(R+"space/age/credits.js"), {jobsPart,jobsAt}=await import(R+"space/age/jobs.js"), {himOn}=await import(R+"space/age/him.js"), {shipWithHim}=await import(R+"space/age/shipStays.js");
const f=process.argv[2]; let w=JSON.parse(fs.readFileSync(f)); const d="2016-01-01";
w=K.withKnown(w,"liss","met","2015-12-01"); w=withRace(w,"liss",d); console.log(stationsOn(w,d).map(s=>[s.id,s.owner,s.place]));
const a=w.hisSpace.age, id="race-celestial-ring"; a.him={at:id,with:[],since:"2015-12-20",from:"",left:"2015-12-19",due:"2015-12-20",back:null}; a.pilot.at=null; a.credits=400000;
w.hisSpace=normalizeSpace(w.hisSpace); w=jobsPart.onDay(w,d,{player:"Alex Carter"}).world; const p="Alex Carter"; console.log(himOn(w,d),shipWithHim(w,d),"credits",a.credits,spaceHolds(w,p),marketAt(w,id,d).length,jobsAt(w,id,d).length);
fs.writeFileSync(f,JSON.stringify(w));
