import {country,day,event,inCrisis} from "./country.mjs";const UK={growth:58,jobs:68,prices:93,money:52,pay:55,services:62,safety:70,leader:40,trust:47,order:85,unity:66,loyalty:88,trade:75,friends:78,name:74};
const go=(n,f,s=UK)=>{const c=country(s);let low=0,cr=0;for(let d=0;d<730;d++){f(c,d);day(c);if(!low&&c.now.leader<25)low=d+1;if(!cr&&inCrisis(c,"leader"))cr=d+1}console.log(n.padEnd(42),"leader under 25 on day",low||"never","| crisis on day",cr||"never")};
go("a medium news knock every fortnight",(c,d)=>d%14===0&&event(c,"leader","-medium"));
go("a losing war",(c,d)=>d%30===0&&event(c,"leader","-medium","heals"));
go("one huge scandal",(c,d)=>d===0&&event(c,"leader","-huge"));
go("a leader who starts at 15, nothing happens",()=>{},{...UK,leader:15});
go("the same, with a losing war",(c,d)=>d%30===0&&event(c,"leader","-medium","heals"),{...UK,leader:15});
