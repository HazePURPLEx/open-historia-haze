// Are two captures of play.mjs (CAP=file) the same? If not, which lines of which request differ.   node same.mjs before.txt after.txt
import fs from "node:fs";
const [a,b]=process.argv.slice(2).map((file)=>fs.readFileSync(file,"utf8").trim().split("\n").map((line)=>JSON.parse(line)));
const lines=(one)=>JSON.stringify(one,null,1).split(/\\n|\n/), size=(all)=>JSON.stringify(all).length;
if(a.length!==b.length) console.log(`${a.length} requests before, ${b.length} after`);
let same=a.length===b.length;
a.forEach((one,at)=>{if(!b[at]||JSON.stringify(one)===JSON.stringify(b[at]))return; same=false; const x=lines(one),y=lines(b[at]),had=new Set(x),has=new Set(y);
 console.log(`request ${at+1} (${one[0]}): ${size(one)} characters before, ${size(b[at])} after`);
 // (Each from where it begins to differ from the line across from it.)
 const gone=x.filter((l)=>!has.has(l)),come=y.filter((l)=>!had.has(l)),from=(l,other="")=>{let i=0;while(i<l.length&&l[i]===other[i])i+=1;const start=Math.max(0,i-60);return (start?"…":"")+l.slice(start,start+400)};
 gone.forEach((l,i)=>console.log(" -",from(l,come[i]))); come.forEach((l,i)=>console.log(" +",from(l,gone[i])))});
console.log(same?`The same: ${a.length} requests, ${size(a)} characters.`:"NOT the same."); process.exitCode=same?0:1;
