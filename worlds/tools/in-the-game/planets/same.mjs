const S="/home/user/open-historia-haze/src/";const {madeOf}=await import(S+"Game/Space/made/ofPlace.js");const {chartsOf}=await import(S+"Game/Space/made/join/charts.js");const {starNamed,starOf,worldsRound}=await import(S+"runtime/space/age/stars.js");
import fs from "node:fs";
const [place,out,id=0]=process.argv.slice(2),m=madeOf(place),row=worldsRound(starOf(place)).find(o=>o.key===place),R=6371*Math.cbrt(row?.heavy||.3)*1000;
const o=[0,0,0];const c=chartsOf(R);c.back(+id,m.start.x,m.start.z,o);const lng=Math.atan2(o[0],o[2])*180/Math.PI,lat=Math.asin(o[1])*180/Math.PI;
const {placeAt}=await import(S+"runtime/space/places.js"),b=placeAt(place).bars.map(v=>v/100),[up,way]=m.sky.light.from,t=m.start.turn*180/Math.PI,cc=c.chart(+id);
console.error(row,R,lng,lat,"sun",up,way,"turn",t,"chart0",cc.x,cc.z,m.finds.slice(0,2));
fs.writeFileSync(out,JSON.stringify({world:{place,bars:{air:b[0],warmth:b[1],water:b[2],life:b[3]},empty:true,base:{key:"base",name:"Base",lng:lng-.7,lat:lat-.4},sun:{high:up,way},off:[lng,lat,t]},shots:{a:{turn:t},b:{turn:t+ -45},c:{turn:t+120},d:{turn:way,up:4},up:{turn:t,up:-8,eye:120}}}));
