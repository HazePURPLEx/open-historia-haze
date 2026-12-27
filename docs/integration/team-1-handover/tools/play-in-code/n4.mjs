export default async (T)=>{ const sum=(w)=>T.norm(w).character.ledger.reduce((s,l)=>s+(l.amount||0),0), cash=(w)=>w.character.cash, csum=(w)=>T.norm(w).character.ledger.reduce((s,l)=>s+(l.cash||0),0);
 const L=`[CHARACTER] identity money | name: Nightshade | amount: 500 | from: him
[CHARACTER] identity money | name: Nightshade | amount: 500 | to: him
[CHARACTER] business money | name: Nova Ltd | amount: 500 | to: him
[CHARACTER] business money | name: Nova Ltd | amount: 500 | from: him
[CHARACTER] item buy | name: Boat | price: 20k
[CHARACTER] item buy | name: Yacht | price: 200k | deposit: 20k | mortgage: 180k | category: Properties
[CHARACTER] item sell | name: Flat in Camden | price: 500000
[CHARACTER] item update | name: Flat in Camden | value: 500000
[CHARACTER] item give | name: Flat in Camden | to: Marta Quill
[CHARACTER] business buy | name: Kite Ltd | price: 50000
[CHARACTER] business sell | name: Corner Shop | price: 90000
[CHARACTER] business sell | name: Nova Ltd | stake: 10 | price: 90000
[CHARACTER] business sell | name: Nova Ltd | price: 90000
[CHARACTER] business close | name: Orion Ltd
[CHARACTER] business update | name: Orion Ltd | status: closed
[CHARACTER] spend | amount: 20 | on: taxi
[CHARACTER] earn | amount: 20 | from: poker
[CHARACTER] cash withdraw | amount: 200
[CHARACTER] cash deposit | amount: 200
[CHARACTER] cash add | amount: 50
[CHARACTER] fortune set | amount: 5000
[CHARACTER] money add | amount: 5000
[HOUSEHOLD] gift add | to: Marta Quill | item: necklace | price: 900
[HOUSEHOLD] arrangement add | with: Marta Quill | every: Friday | price: 300
[LEDGER] gift add | name: Cure | release: sold | price: 50000
[LEDGER] turf add | name: Pier | price: 4000
[LEDGER] tribute | from: Crane | amount: 4000
[VENTURE] add | name: Zed | kind: app | cost: 5000
[VENTURE] fund | name: Wave | amount: 5000
[VENTURE] update | name: Wave | cost: 5000
[VENTURE] promo | name: Wave | spend: 5000
[VENTURE] release add | name: Wave | what: v2 | cost: 700
[VENTURE] sell | name: My Blog | price: 9000
[DEAL] pay | with: Acme Corp | amount: 4000
[DEAL] update | with: Acme Corp | status: ended
[SCIENCE] lab add | name: Area 10 | field: Craft | cost: 90000
[SCIENCE] research start | tech: Better Motors | funding: 5000
[CIRCLE] add | name: Zoe Lane | group: people | role: chef | pay: 3000 a month
[CHARACTER] build add | name: Bolt | does: walks | size: robot | cost: 4000
[AI] add | name: Vex | tier: medium | cost: 4000
[BANK] loan | amount: 50000
[STATS] fortune: +5000
[STATS] customStats.fortune +5000
[PRESS] officer | name: Ann Lee | salary: 40000
[HOUSEHOLD] child add | name: Ivy | mother: Marta Quill | born: 2014-05-01`.split("\n");
 for(const l of L){ let r; try{r=await T.file(T.base,l)}catch(e){console.log("ERR",l,e.message);continue} const df=T.f2(r.world)-T.f2(T.base), dl=sum(r.world)-sum(T.base), dc=cash(r.world)-cash(T.base), dcl=csum(r.world)-csum(T.base); console.log(Math.abs(df-dl)>0.01||Math.abs(dc-dcl)>0.01?"XX":"ok",l,`fortune ${df} ledger ${dl} cash ${dc}/${dcl}`,"|",(r.notes||[]).join("; ").slice(0,140)); } }
