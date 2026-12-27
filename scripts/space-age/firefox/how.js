// Helpers to put before the steps sent to open.mjs. Everything here runs in open.mjs, and `js(...)` in the page.
// What a page counts for itself, from its opening on: `window.__held()` says how many textures, buffers and programs every WebGL picture has now (what grows with
// every trip is a leak), and `window.__path` is one row for each picture of the map of space: ms since the last, how far off, the middle, the turn, the star, the world, the steps of a flight left.
const COUNTS = `
// in the page: counts what each WebGL context holds, and writes down where the view is at every picture
if(!window.__gl){ const live=window.__gl=new Map(); let n=0; const P=WebGL2RenderingContext.prototype, of=(g)=>{ if(!live.has(g)) live.set(g,{id:n++,Texture:0,Buffer:0,Program:0,Framebuffer:0,VertexArray:0}); return live.get(g); };
 for(const k of ["Texture","Buffer","Program","Framebuffer","VertexArray"]){ const c=P["create"+k], d=P["delete"+k]; P["create"+k]=function(...a){ of(this)[k]++; return c.apply(this,a); }; P["delete"+k]=function(o){ if(o) of(this)[k]--; return d.call(this,o); }; }
 window.__held=()=>{ const out={contexts:0,Texture:0,Buffer:0,Program:0,Framebuffer:0,VertexArray:0}; for(const [g,c] of live){ if(g.isContextLost()){ live.delete(g); continue; } out.contexts++; for(const k in c) if(k!=="id") out[k]+=c[k]; } return out; };
 window.__path=[]; let was=0; const see=(t)=>{ requestAnimationFrame(see); const o=window.ohSpace; if(!o) { was=t; return; } const a=o.at(), far=Math.exp(a.l), st=a.star, w=a.world; window.__path.push([+(t-was).toFixed(1),+a.l.toFixed(4),+((a.x-st.x)/far).toFixed(4),+((a.y-st.y)/far).toFixed(4),+a.lon.toFixed(4),+a.tilt.toFixed(4),st.key,w?w.key:"",a.fly]); was=t; }; requestAnimationFrame(see); }
`;
// The game from its first page to where he plays, on the save it was left at. A mock AI at 3190 is named (no paid AI), so an Advisor that is asked says nothing.
const start = async () => {
  await open(); await wait(4000); await js(`const s=localStorage;for(const [k,v] of Object.entries({Globe:"false",Terrain:"false","oh:mapFillProbe":"1",api_provider:"openai-compatible",provider:"openai-compatible",openai_compatible_endpoint:"http://127.0.0.1:3190/v1",openai_compatible_model:"mock",openai_compatible_api_key:"x"})) s.setItem(k,v);`);
  await open(); await wait(6000); const key = (k) => act([{ type: "key", id: "k", actions: [{ type: "keyDown", value: k }, { type: "keyUp", value: k }] }]);
  // (A new Firefox is asked for a language first.)
  await press("English$").catch(() => {}); await wait(1500); for (let i = 0; i < 4; i++) { await press("Continue$").catch(() => {}); await wait(800); }
  // (The vault door comes a while after the page; what it opens onto is the notice.)
  for (let i = 0; i < 12; i++) { if (await js('const b=document.querySelector("[data-oh-vault=closed] button");b?.click();return Boolean(b)')) { await wait(4000); await key("\uE00C"); await wait(1500); break; } await wait(1000); }
  await js("window.ohSpaceTest=true;" + COUNTS); await press("Resume$"); await wait(13000); await press("Not now").catch(() => {});
};
// A button of the bars at the bottom, by the word on it: bar("Space"), bar("People").
const bar = (t) => js('const all=[...document.querySelectorAll("button")].filter(x=>x.innerText.trim().startsWith(a[0])&&x.offsetParent);all.at(-1).click();return all.length', t);
// Somewhere at once, or by the way there (the map of space open): put({ level: 0, place: "mars", spot: "isidis" }), to({ level: 4 }).
const put = (to) => js("window.ohSpace.put(a[0])", to), to = (where) => js("window.ohSpace.to(a[0])", where);
// The rows since they were last read, and what they come to: the longest stop, and whether the view ever went against his hand or jumped.
const read=()=>js(`const p=window.__path;window.__path=[];return p`);
// how it went: longest gap, steps against the hand, jumps of the middle or the turn between two pictures
const say=(p,name)=>{ let long=0,back=0,jumpM=0,jumpT=0,worst=null,signs=0,last=0; const gaps=[]; for(let i=1;i<p.length;i++){ const [g,l,x,y,lon,tilt,s,w]=p[i],q=p[i-1]; gaps.push(g); long=Math.max(long,g); const d=l-q[1]; if(Math.abs(d)>1e-3){ const k=Math.sign(d); if(last&&k!==last) signs++; last=k; } if(s===q[6]&&w===q[7]){ const m=Math.hypot(x-q[2]*Math.exp(q[1]-l),y-q[3]*Math.exp(q[1]-l)), t=Math.hypot(lon-q[4],tilt-q[5]); if(m>jumpM&&Math.abs(d)<.35){ jumpM=m; worst=[i,q.slice(1),p[i].slice(1)]; } jumpT=Math.max(jumpT,t); } } gaps.sort((a,b)=>a-b); return {name,pictures:p.length,from:p[0]?.[1],to:p.at(-1)?.[1],mid:gaps[gaps.length>>1],long,turnsAbout:signs,middleMost:+jumpM.toFixed(3),turnMost:+jumpT.toFixed(3),worst}; };
// Waits till nothing moves.
const rest=async(most=100)=>{ let was=null,same=0; for(let i=0;i<most;i++){ await wait(700); const a=await at(); if(a&&was&&Math.abs(a.l-was.l)<1e-4&&!a.fly&&Math.abs(a.aim-a.l)<1e-3){ if((same+=1)>1) return a; } else same=0; was=a; } return {...was,NOT:"at rest"}; };

// Between the galaxy and the ground, `times` times, and what the page holds after: it has to be the same after 10 and after 80. (In several calls: one lasts two minutes at most.)
const trips = async (times, places = [["sun", "moon", "shackleton"], ["sun", "mars", "isidis"]]) => {
  for (let n = 0; n < times; n++) { const [star, place, spot] = places[n % places.length]; await put({ level: 4 }); await wait(700); await put({ level: 0, star, place, spot }); for (let k = 0; k < 40; k++) { await wait(300); if ((await at()).ground) break; } await wait(1500); }
  await js("window.__path=[]"); return js("return window.__held()");
};
