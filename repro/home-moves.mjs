const R=process.argv[2]; const P=await import(R+"/src/runtime/advisorProposals.js");
const S=(w)=>`[SCHEDULE] home set | where: ${w}`, H=(n)=>`[CHARACTER] item update | name: ${n} | home: yes`, ADD=(n)=>`[CHARACTER] item add | name: ${n} | category: Properties | price: 400000 | home: yes`;
const T=[
["says","I move into the Hackney flat I already own today.",S("Hackney flat"),1],
["says","I move to Hackney flat today.",H("Hackney flat"),1],
["ask","Could I move to another flat in Hackney?",S("Hackney flat"),0],
["ask","Hey JAX. Could I move into the Hackney flat?",H("Hackney flat"),0],
["ask","Should I move into the Hackney flat or stay?",S("Hackney flat"),0],
["ask","What if I moved into the Hackney flat?",S("Hackney flat"),0],
["both","I move into the Hackney flat. What should I buy for it?",H("Hackney flat"),1],
["both, my flat","I move into my flat today. What should I buy for it?",H("Hackney flat"),1],
["both, place","I'm moving to my Hackney place today. What do I need?",H("Hackney flat"),1],
["both, buy named","I buy the Camden flat and move in. How much have I got left?",ADD("Camden flat"),1],
["both, buy unnamed","I buy a flat in Camden and move in. How much have I got left?",ADD("Two-bed flat, Camden High Street"),1],
["both, buy a house","I buy a big house in Kensington and move in today. What's my balance now?",ADD("Kensington townhouse"),1],
["buy, no question","I buy a flat in Camden and move in.",ADD("Two-bed flat, Camden High Street"),1],
["both, country","I move to Tokyo today. What's the weather like?","[HOME] Japan | in: Tokyo",1],
["both, there","Is the Hackney flat empty? If so I move in there today.",H("Hackney flat"),null],
["yes to an offer","Yes, do it.",H("Hackney flat"),1],
["ask after liking","I love the Hackney flat. Could I move in?",H("Hackney flat"),0],
["ask after naming area","I like Hackney. Could I move into the flat there?",H("Hackney flat"),0],
["ask after a day there","I spent today in Hackney. Should I live there?",S("Hackney flat"),0],
["ask buy","How much would a flat in Camden cost me?",ADD("Camden flat"),0],
];
for (const [k,a,l,want] of T){ const r=P.vetAdvisorReply("Done.\n[RECORDS]\n"+l,{asked:a}); const kept=r.reply.includes(l)?1:0; console.log((want===null?"?  ":kept===want?"ok ":"BAD"),kept?"filed":"held ",r.kind.padEnd(10),k.padEnd(20),a); }
