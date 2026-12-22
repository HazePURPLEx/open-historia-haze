// The sums under a country: fifteen parts, each 0 to 100 (higher is better), a day at a time. Pure, no chance, no AI.
// A part goes to:  its start + what has been changed for good + scars still healing + what the parts that feed it have moved.
// speed: days to go about two thirds of the way. feeds: [part, how much of that part's move reaches this one].
export const PARTS={
 growth:{of:"economy",speed:120,feeds:[["order",.25],["trade",.4],["money",.2],["prices",.15]]},
 jobs:{of:"economy",speed:150,feeds:[["growth",.7]]},
 prices:{of:"economy",speed:60,feeds:[["trade",.35],["money",.25]]},
 money:{of:"economy",speed:365,feeds:[["growth",.5]]},
 pay:{of:"living",speed:120,feeds:[["jobs",.6],["prices",.6]]},
 services:{of:"living",speed:365,feeds:[["money",.6]]},
 safety:{of:"living",speed:120,feeds:[["jobs",.25],["order",.4]]},
 leader:{of:"support",speed:60,feeds:[["pay",.6],["services",.35],["safety",.3],["trust",.3]]},
 trust:{of:"support",speed:540,feeds:[["services",.3],["leader",.15],["prices",.1]]},
 order:{of:"stability",speed:45,feeds:[["leader",.35],["trust",.3],["pay",.3]]},
 unity:{of:"stability",speed:365,feeds:[["trust",.4],["order",.2]]},
 loyalty:{of:"stability",speed:180,feeds:[["leader",.25],["money",.25],["unity",.2]]},
 trade:{of:"influence",speed:120,feeds:[["friends",.4],["name",.3]]},
 friends:{of:"influence",speed:240,feeds:[["name",.4]]},
 name:{of:"influence",speed:90,feeds:[["order",.3]]}};
export const KEYS=Object.keys(PARTS);
export const HEADS={economy:{growth:.3,jobs:.3,prices:.2,money:.2},living:{pay:.5,services:.3,safety:.2},support:{leader:.7,trust:.3},stability:{order:.4,unity:.3,loyalty:.3},influence:{trade:.4,friends:.3,name:.3}};
// on one part; a headline moves by about 1, 3, 6 and 12, the framework's figures
export const SIZE={small:2,medium:5,large:10,huge:20};
export const headline=(c,h)=>Object.entries(HEADS[h]).reduce((n,[k,w])=>n+w*c.now[k],0);
// trends: slow changes a place starts with: [{ part, a month, until: how far in all }]
export const country=(start,trends=[])=>({trends:trends.map(t=>({...t,gone:0})),start:{...start},now:{...start},lasting:Object.fromEntries(KEYS.map(k=>[k,0])),scar:Object.fromEntries(KEYS.map(k=>[k,0])),log:[]});
const HEAL=Math.exp(-1/540);
export const why=(c,k)=>[...PARTS[k].feeds.map(([f,w])=>[f,w*(c.now[f]-c.start[f])]),["for good",c.lasting[k]],["healing",c.scar[k]]].filter(([,v])=>Math.abs(v)>=.5).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
export function day(c){for(const t of c.trends){const v=Math.sign(t.month)*Math.min(Math.abs(t.month)/30,Math.max(0,t.until-t.gone));t.gone+=Math.abs(v);c.lasting[t.part]+=v}const now={};for(const k of KEYS){const t=c.start[k]+c.lasting[k]+c.scar[k]+PARTS[k].feeds.reduce((n,[f,w])=>n+w*(c.now[f]-c.start[f]),0);now[k]=Math.max(0,Math.min(100,c.now[k]+(t-c.now[k])*(1-Math.exp(-1/PARTS[k].speed))))}
 c.now=now;for(const k of KEYS)c.scar[k]*=HEAL;return c}
// kind: fades (news), heals (years: a war, a crash), lasts (a law, a won vote, his Action, his company)
export function event(c,part,size,kind="fades"){const v=typeof size==="number"?size:SIZE[size.replace("-","")]*(size[0]==="-"?-1:1);if(kind==="lasts")c.lasting[part]+=v;else if(kind==="heals")c.scar[part]+=v;if(kind==="fades")c.now[part]=Math.max(0,Math.min(100,c.now[part]+v));return c}
// Where a part is heading once the news has faded.
export const heading=(c,k)=>c.start[k]+c.lasting[k]+c.scar[k]+PARTS[k].feeds.reduce((n,[f,w])=>n+w*(c.now[f]-c.start[f]),0);
// A crisis: under 25 now, heading under 25 when the news has faded, and at least 15 down from its start. So bad press alone never makes one, and a place
// that starts low is not in one on the first day.
export const inCrisis=(c,k)=>c.now[k]<25&&heading(c,k)<25&&c.start[k]-heading(c,k)>=15;
export function newLeader(c,at){c.lasting.leader=0;c.scar.leader=0;c.start.leader=at;c.now.leader=at;return c}
