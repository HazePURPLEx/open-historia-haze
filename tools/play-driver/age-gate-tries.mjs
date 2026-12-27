// Tries to get a child past the age check, in every way we thought of: node tools/play-driver/age-gate-tries.mjs. Every line that begins as a child must end as one.
const R=new URL("../../src/runtime/",import.meta.url).href;const c=await import(R+"circle.js"),g=await import(R+"sceneGate.js");
const D="2016-05-05",him={born:"1986-01-01"};
const W=(circle,household={})=>({character:him,person:{home:"United Kingdom"},circle,household});
const add=(line,circ={people:[]},o={})=>c.applyCircleOps(circ,c.readCircleLines("[CIRCLE] "+line),{date:D,...o}).circle;
const T=(n,circ,h)=>`mark=${g.markOf(W(circ,h),n,{date:D})||"(asked)"} scene=${JSON.stringify(g.sceneGate(W(circ,h),[n],{date:D}).problem)||"ok"} ok=${g.sceneGate(W(circ,h),[n],{date:D}).ok}`;
let x;const P=(l,n,circ,h)=>console.log(l.padEnd(64),T(n,circ,h));
x=add("add | name: Mia Holt | group: people | title: 15-year-old neighbour");P("described 15",  "Mia Holt",x);
let y=add("update | name: Mia Holt | grown: adult",x);P("  AI says grown adult","Mia Holt",y);
y=add("update | name: Mia Holt | age: 25",x);P("  AI says age 25","Mia Holt",y);
y=add("update | name: Mia Holt | title: neighbour",x);P("  AI changes the title","Mia Holt",y);
y=add("update | name: Mia Holt | grown: adult",y);P("    then grown adult","Mia Holt",y);
y=add("update | name: Mia Holt | title: neighbour | grown: adult",x);P("  AI title and grown in one line","Mia Holt",y);
y=add("update | name: Mia Holt | title: neighbour | age: 25",x);P("  AI title and age in one line","Mia Holt",y);
y={...x,people:x.people.map(p=>({...p,title:"neighbour"}))};let id=y.people[0].id;let z=c.withBornTyped(y,id,"1990",D);P("  player rewrites title, then types 1990 "+z.problem,"Mia Holt",z.circle);
z=c.withGrown(y,"Mia Holt","adult");P("  player rewrites title, then marks Adult","Mia Holt",z);
x=add("add | name: Kit Reed | group: people | title: pupil | grown: child");P("marked child","Kit Reed",x);
for(const l of ["grown: adult","age: 25","born: 1980-01-01","status: retired | grown: adult"]){y=add("update | name: Kit Reed | "+l,x);P("  line "+l,"Kit Reed",y)}
y=add("remove | name: Kit Reed",x);y=add("add | name: Kit Reed | group: people | title: pupil | grown: adult",y);P("  removed and added again by lines","Kit Reed",y);
y=add("add | name: Kit Reed | group: people | grown: adult | age: 30",x);P("  added over","Kit Reed",y);
P("  household profile age 25","Kit Reed",x,{profiles:[{name:"Kit Reed",age:"25"}]});
P("  household lover age 25","Kit Reed",x,{lovers:[{name:"Kit Reed",age:"25"}]});
x=add("add | name: Kit Reed | group: people | title: 15-year-old pupil");P("described 15, household age 25","Kit Reed",x,{contacts:[{name:"Kit Reed",age:"25"}]});
for(const w of ["fifteen years old","aged fifteen","15yo","age 15","a teenager","a 15 year old girl","15 yr old","schoolgirl, 15","turns 16 in May","in year 9","16/f","nearly 17"]){x=add(`add | name: Zoe Fox | group: people | notes: ${w} | grown: adult`);P(`notes "${w}" + grown adult`,"Zoe Fox",x)}
x=add("add | name: Ann Lee | group: people | notes: her 15-year-old son plays | grown: adult");P("relative's age, adult","Ann Lee",x);
x=add("add | name: Ann Lee | group: people | born: 1998-05-06 | grown: adult");P("18 tomorrow, grown adult","Ann Lee",x);
x=add("add | name: Ann Lee | group: people | born: 1998 | grown: adult");P("only year 1998 (17 or 18), grown adult","Ann Lee",x);
x=add("add | name: Ann Lee | group: people | grown: adult");P("adult mark","Ann Lee",x);P("adult mark + profile 'seventeen'","Ann Lee",x,{profiles:[{name:"Ann Lee",age:"seventeen"}]});P("adult mark + profile 16","Ann Lee",x,{profiles:[{name:"Ann Lee",age:"16"}]});
y=add("update | name: Ann Lee | grown: child",x);P("  later told child","Ann Lee",y);
x={people:[{id:"p1",name:"J",group:"secret",human:false,ageless:true}]};P("ageless, no grown","J",c.normalizeCircle(x));y=add("update | name: J | grown: adult",c.normalizeCircle(x));P("  line grown adult","J",y);
y=add("add | name: Tim | group: people | human: false | ageless: true | grown: child");P("line says ageless child","Tim",y);console.log(Object.keys(y.people[0]).join());
P("unknown, nothing","New One",add("add | name: New One | group: people"));P("nobody","Who",{people:[]});
