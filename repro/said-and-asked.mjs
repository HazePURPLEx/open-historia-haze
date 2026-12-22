// node repro/said-and-asked.mjs <game checkout>: which money and gift lines wait for "do it" (B-35). No AI is called.
const root=process.argv[2]; const A=await import(root+"/src/runtime/advisorProposals.js"), C=await import(root+"/src/runtime/character.js");
const {fortuneOf}=await import(root+"/src/runtime/fortune.js").catch(()=>({}));
const say=(asked,lines)=>{const v=A.vetAdvisorReply(lines.map(l=>"[CHARACTER] "+l).join("\n"),{asked});return `${(v.kind||"").padEnd(10)} held ${v.held.length}/${lines.length}`};
const P=[
 ["I buy two coffees for £8. How's Mia today?",["spend | amount: 8 | on: two coffees"]],
 ["I take Mia to dinner and pay the £90 bill. What does she say?",["spend | amount: 90 | on: dinner with Mia"]],
 ["I sell my old laptop to Tom for £300. What should I do next?",["item sell | name: Old laptop | price: 300"]],
 ["I give Mia the necklace. How does she react?",["item give | name: Necklace | to: Mia"]],
 ["I give Mia the necklace and she smiles, maybe she'll wear it tonight",["item give | name: Necklace | to: Mia"]],
 ["My uncle gives me £20,000 and I buy a Mini for £20,000. What colour is it?",["earn | amount: 20000 | from: his uncle","spend | amount: 20000 | on: Mini","item add | name: Mini | price: 20000"]],
 ["Should I buy a coffee?",["spend | amount: 4 | on: coffee"]],
 ["What's my day looking like?",["earn | amount: 2400 | from: monthly wages"]],
 ["Can you order me a pizza?",["spend | amount: 18 | on: pizza"]],
 ["“I buy a Mini for £20,000.”",["spend | amount: 20000 | on: Mini","item add | name: Mini | price: 20000"]],
];
P.push(["Should I ask my uncle for £20,000 and buy a Mini?",P[5][1]],["Hey JAX. Should I buy a Mini?",P[9][1]]);
for(const [a,l] of P) console.log(say(a,l).padEnd(24),a);
