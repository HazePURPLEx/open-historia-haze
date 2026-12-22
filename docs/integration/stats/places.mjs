// Where the six places start on 1 January 2016: real figures, and the one rule that turns each into 0 to 100. Sources: starting-figures.md. Pure. No AI.
// real: growth %, unemployment %, inflation %, budget balance and debt (% of GDP), GNI a head (2011 PPP $), life expectancy, years at school,
// homicides per 100,000, Corruption Perceptions Index, Global Peace Index, Soft Power 30. support, stability: the 6.6 scenario's own.
export const REAL={
"United Kingdom":{growth:2.2,out:5.4,inflation:.1,balance:-4.4,debt:89,gni:37931,life:80.8,school:13.3,killed:1.20,cpi:81,gpi:1.830,soft:75.97,support:42,stability:80},
France:{growth:1.0,out:10.4,inflation:0,balance:-3.5,debt:95.6,gni:38085,life:82.4,school:11.6,killed:1.35,cpi:70,gpi:1.829,soft:72.14,support:40,stability:70},
Germany:{growth:1.5,out:4.6,inflation:.2,balance:.7,debt:71.2,gni:45000,life:81.1,school:13.2,killed:1.18,cpi:81,gpi:1.486,soft:72.60,support:55,stability:85},
"United States":{growth:2.6,out:5.3,inflation:.1,balance:-3.5,debt:105.2,gni:53245,life:79.2,school:13.2,killed:5.35,cpi:76,gpi:2.154,soft:77.96,support:45,stability:75},
China:{growth:6.9,out:4.05,inflation:1.4,balance:-2.8,debt:46,gni:13345,life:76.0,school:7.6,killed:.62,cpi:37,gpi:2.288,soft:45.04,support:85,stability:90},
Russia:{growth:-2.8,out:5.6,inflation:12.9,balance:-3.4,debt:9.1,gni:23286,life:70.3,school:12.0,killed:10.82,cpi:29,gpi:3.079,soft:46.58,support:82,stability:75},
"Saudi Arabia":{growth:4.1,out:11.4,inflation:2.2,balance:-15.8,debt:14.8,gni:51320,life:74.4,school:9.6,killed:1.27,cpi:52,gpi:2.338,soft:40,support:70,stability:80}};
// What no figure gives: how far apart unity and the army stand, trade, friends abroad. JUDGEMENT, to be argued with.
export const JUDGED={"United Kingdom":{gap:24,trade:70,friends:80},France:{gap:18,trade:70,friends:80},Germany:{gap:8,trade:85,friends:80},"United States":{gap:16,trade:80,friends:85},China:{gap:2,trade:88,friends:45},Russia:{gap:12,trade:45,friends:35},"Saudi Arabia":{gap:9,trade:62,friends:60}};
const clamp=(n)=>Math.round(Math.max(2,Math.min(98,n)));
export const RULES={
 growth:r=>40+7*r.growth,
 jobs:r=>100-6*r.out,
 prices:r=>100-5*Math.abs(r.inflation-2),
 money:r=>75+3*r.balance-.25*Math.max(0,r.debt-60),
 pay:r=>20*Math.log2(r.gni/5000),
 services:r=>.8*((r.life-50)/35*50+r.school/14*50),
 safety:r=>85-4.5*r.killed,
 name:r=>r.soft};
export const startOf=(place)=>{const r=REAL[place],j=JUDGED[place];const s=Object.fromEntries(Object.entries(RULES).map(([k,f])=>[k,clamp(f(r))]));
 s.trust=clamp(.25*r.cpi+.75*r.support);s.leader=clamp((r.support-.3*s.trust)/.7);          // so that Support is the scenario's
 s.order=clamp((100-(r.gpi-1)*25+r.stability)/2);const rest=(r.stability-.4*s.order)/.6;   // so that Stability is the scenario's
 s.unity=clamp(rest-j.gap/2);s.loyalty=clamp(2*rest-s.unity);s.trade=j.trade;s.friends=j.friends;return s};
// What was already on its way, a month, and how far in all. The first four are 2016 as it really went (growth and prices, by the same rules).
export const TRENDS={
 Russia:[{part:"growth",month:1.5,until:18},{part:"prices",month:2.3,until:28}],
 "Saudi Arabia":[{part:"growth",month:-1.6,until:19},{part:"money",month:-.8,until:14}],
 "United States":[{part:"growth",month:-.6,until:7},{part:"trust",month:-.4,until:8}],
 China:[{part:"growth",month:-.3,until:8}],
 "United Kingdom":[{part:"services",month:-.3,until:8},{part:"unity",month:-.2,until:6}],
 France:[{part:"trust",month:-.4,until:8}],Germany:[{part:"trust",month:-.3,until:6}]};
// Back to a real figure, to show him: "5.4% out of work".
export const SHOWN={jobs:v=>`${((100-v)/6).toFixed(1)}% out of work`,growth:v=>`growing ${((v-40)/7).toFixed(1)}% a year`};
// Everywhere else, from the two numbers every country has: the light way.
export const lightStart=({support,stability})=>{const m=clamp(35+.3*stability);return{growth:m,jobs:m,prices:clamp(m+15),money:m,pay:clamp(m-10),services:clamp(m-5),safety:clamp(.4*m+.5*stability),leader:clamp(support),trust:clamp(support),order:clamp(stability),unity:clamp(stability),loyalty:clamp(stability),trade:m,friends:m,name:m}};
