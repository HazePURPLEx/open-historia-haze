import test from "node:test";
import assert from "node:assert/strict";
import { issuePath, revisePath, briefFor, advancePaths } from "./pathOrders.js";
import { settleCults } from "./threeForms.js";
const start = "2016-01-01";
const base = { household: { mirrors: [{ name: "Valeria", form: "architect", back: true }] },
  circle: { people: [{ name: "Ada", id: "a", group: "secret", status: "active", deal: "Introductions", born: "1987" }] } };
const request = { id: "1", kind: "network", task: "access", target: "Guild", agent: "mirror:architect" };
test("private channels survive interruption, reload and replay. Briefing reveals only the selected assignment", () => {
  const w = issuePath(base, request, start);
  assert.equal(issuePath(w,request,start),w);
  assert.equal(briefFor(w,"circle:a").length,0);
  const shared = revisePath(w,"1",start,"circle:a");
  assert.equal(briefFor(shared,"circle:a").length,1);
  assert.deepEqual(briefFor(shared,"stranger"),[]);
  const early = settleCults(shared,start,"2016-01-02").world;
  assert.equal(early.paths.access.length,0);
  const done = settleCults(JSON.parse(JSON.stringify(early)),"2016-01-02","2016-01-03").world;
  assert.equal(done.paths.access.length,1);
  assert.equal(advancePaths(done,"2016-01-03"),done);
  const next = issuePath(done,{...request,id:"2",task:"audience"},"2016-01-03");
  assert.equal(next.paths.orders[1].due,"2016-01-04");
  assert.equal(briefFor(next,"circle:a").length,1);
  assert.equal(advancePaths(next,"2016-01-04").paths.access[0].audiences,1);
  assert.equal(advancePaths(revisePath(w,"1",start),"2016-02-01").paths.access.length,0);
  assert.equal(base.paths,undefined);
});
test("no unrecruited Mirror, invented access or underage agent",()=>{
  assert.throws(()=>issuePath({},request,start));
  assert.throws(()=>issuePath(base,{...request,task:"audience"},start));
  assert.throws(()=>issuePath({ circle:{people:[{...base.circle.people[0],born:"2005"}]} },{...request,agent:"circle:a"},start));
});
