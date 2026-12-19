import test from "node:test";
import assert from "node:assert/strict";
import { settleVentures, venturesOwners } from "./ventures.js";
import { withMoneyIn, companyAccountOf, fortuneOf } from "./character.js";
import { addGameDays } from "./gameDates.js";
const start = "2016-01-01", day = n => addGameDays(start,n);
const reload = w => JSON.parse(JSON.stringify(w));
test("fractional orders reconcile to the penny after each JSON reload", () => {
  for (const step of [30,7,1]) {
    let w = {character:{businesses:[{name:"North Ltd",account:true,bank:0,status:"running"}]},
      ventures:{ventures:[{owner:"North Ltd",name:"Kit",stage:"launched",kind:"business",audience:1000,orders:1,capacity:1,price:100,rate:0}]}};
    for (let i=0;i<30;i+=step) {
      const to = day(Math.min(30,i+step));
      const s = settleVentures(w.ventures,day(i),to,{owners:venturesOwners(w,"A")});
      w.ventures = s.ventures;
      for (const e of s.payments) w = withMoneyIn(w,"A",{...e,text:"sale",date:to}).world;
      w = reload(w);
    }
    assert.equal(companyAccountOf(w.character,"North Ltd").bank,428.57);
  }
});
